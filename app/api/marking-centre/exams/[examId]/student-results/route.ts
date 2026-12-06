import { NextResponse } from "next/server";
import { FieldValue, type DocumentReference } from "firebase-admin/firestore";
import { requireAuthenticatedUser } from "@/lib/auth/requireUser";
import { centreCollection, centreError, requireCentreTeacher } from "@/lib/marking/centre";
import { buildReleasedResults, releasedCollection, releasedId, teacherStudents } from "@/lib/marking/studentLinks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;
const headers = { "Cache-Control": "private, no-store" };
type Context = { params: Promise<{ examId: string }> };
const CODE = /^[A-Z0-9][A-Z0-9_-]{0,127}$/;

// STUDENT RESULTS: link candidate codes to student accounts, then release or withdraw.
// GET    codes, current links, the teacher's students and the release state
// PUT    save links { links: { "0042": "<studentId>" | "" } }
// POST   { action: "release" | "withdraw" }

async function owned(request: Request, context: Context) {
  const actor = await requireAuthenticatedUser(request);
  requireCentreTeacher(actor);
  const { examId } = await context.params;
  if (!/^[\w-]{1,128}$/.test(examId)) throw new Error("CENTRE_NOT_FOUND");
  const ref = centreCollection.doc(examId);
  const exam = await ref.get();
  if (!exam.exists || exam.data()?.ownerId !== actor.uid) throw new Error("CENTRE_NOT_FOUND");
  return { actor, ref, exam };
}

async function currentLinks(ref: DocumentReference) {
  const docs = await ref.collection("studentLinks").limit(1000).get();
  return Object.fromEntries(docs.docs.map(d => [d.id, String(d.data().studentId ?? "")]).filter(([, v]) => v)) as Record<string, string>;
}

export async function GET(request: Request, context: Context) {
  try {
    const { actor, ref, exam } = await owned(request, context);
    const [candidates, links, students] = await Promise.all([
      ref.collection("candidates").limit(1000).get(), currentLinks(ref), teacherStudents(actor.uid, actor.schoolId),
    ]);
    const release = exam.data()?.studentRelease ?? {};
    return NextResponse.json({
      codes: candidates.docs.map(d => d.id).sort(), links, students,
      release: { released: Boolean(release.released), count: Number(release.count ?? 0), stale: Boolean(release.stale), releasedAt: release.releasedAt?.toDate?.()?.toISOString?.() ?? null },
    }, { headers });
  } catch (error) {
    const result = centreError(error);
    return NextResponse.json({ error: result.error }, { status: result.status, headers });
  }
}

export async function PUT(request: Request, context: Context) {
  try {
    const { actor, ref, exam } = await owned(request, context);
    const body = await request.json() as { links?: Record<string, string> };
    const links = body?.links;
    if (!links || typeof links !== "object" || Array.isArray(links) || Object.keys(links).length > 1000) throw new Error("CENTRE_INVALID");
    const allowed = new Set((await teacherStudents(actor.uid, actor.schoolId)).map(s => s.studentId));
    const codes = new Set((await ref.collection("candidates").limit(1000).get()).docs.map(d => d.id));
    const used = new Set<string>();
    for (const [code, studentId] of Object.entries(links)) {
      if (!CODE.test(code) || !codes.has(code) || typeof studentId !== "string") throw new Error("CENTRE_INVALID");
      if (studentId && (!allowed.has(studentId) || used.has(studentId))) {
        return NextResponse.json({ error: "Each student can be linked to one code only, and only students in your classes can be linked." }, { status: 400, headers });
      }
      if (studentId) used.add(studentId);
    }
    const batch = ref.firestore.batch();
    for (const [code, studentId] of Object.entries(links)) {
      const doc = ref.collection("studentLinks").doc(code);
      if (studentId) batch.set(doc, { studentId, linkedBy: actor.uid, linkedAt: FieldValue.serverTimestamp() });
      else batch.delete(doc);
    }
    if (exam.data()?.studentRelease?.released) batch.update(ref, { "studentRelease.stale": true });
    batch.set(ref.collection("resultsAudit").doc(), { action: "student_links_updated", actorId: actor.uid, at: FieldValue.serverTimestamp(), count: Object.values(links).filter(Boolean).length });
    await batch.commit();
    return NextResponse.json({ ok: true }, { headers });
  } catch (error) {
    const result = centreError(error);
    return NextResponse.json({ error: result.error }, { status: result.status, headers });
  }
}

export async function POST(request: Request, context: Context) {
  try {
    const { actor, ref } = await owned(request, context);
    const body = await request.json() as { action?: string };
    const existing = await releasedCollection.where("examId", "==", ref.id).get();

    if (body?.action === "withdraw") {
      const batch = ref.firestore.batch();
      existing.docs.forEach(d => batch.delete(d.ref));
      batch.update(ref, { studentRelease: { released: false, count: 0, stale: false, withdrawnAt: FieldValue.serverTimestamp() } });
      batch.set(ref.collection("resultsAudit").doc(), { action: "student_results_withdrawn", actorId: actor.uid, at: FieldValue.serverTimestamp() });
      await batch.commit();
      return NextResponse.json({ ok: true, released: 0 }, { headers });
    }
    if (body?.action !== "release") throw new Error("CENTRE_INVALID");

    // Only students still in the teacher's classes are released to.
    const allowed = new Set((await teacherStudents(actor.uid, actor.schoolId)).map(s => s.studentId));
    const links = Object.fromEntries(Object.entries(await currentLinks(ref)).filter(([, id]) => allowed.has(id)));
    const results = await buildReleasedResults(ref, links);
    const keep = new Set(results.map(r => releasedId(ref.id, r.studentId)));
    const batch = ref.firestore.batch();
    existing.docs.filter(d => !keep.has(d.id)).forEach(d => batch.delete(d.ref));
    for (const r of results) {
      batch.set(releasedCollection.doc(releasedId(ref.id, r.studentId)), {
        examId: ref.id, studentId: r.studentId, teacherId: actor.uid, schoolId: actor.schoolId,
        // JSON round trip drops undefined fields, which Firestore rejects.
        result: JSON.parse(JSON.stringify(r.result)), releasedAt: FieldValue.serverTimestamp(),
      });
    }
    batch.update(ref, { studentRelease: { released: true, count: results.length, stale: false, releasedAt: FieldValue.serverTimestamp() } });
    batch.set(ref.collection("resultsAudit").doc(), { action: "student_results_released", actorId: actor.uid, at: FieldValue.serverTimestamp(), count: results.length });
    await batch.commit();
    const linked = Object.keys(links).length;
    return NextResponse.json({ ok: true, released: results.length, linked, notReady: linked - results.length }, { headers });
  } catch (error) {
    const result = centreError(error);
    return NextResponse.json({ error: result.error }, { status: result.status, headers });
  }
}
