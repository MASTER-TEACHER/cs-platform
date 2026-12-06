import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { Storage } from "@google-cloud/storage";
import { requireAuthenticatedUser } from "@/lib/auth/requireUser";
import { centreCollection, centreError, requireCentreTeacher } from "@/lib/marking/centre";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };
type Context = { params: Promise<{ examId: string }> };

// MARKED SCRIPTS
// For one paper: the approved questions in order and, for every APPROVED script, its
// approved marks and a 60-minute read-only link to its PDF. The browser writes the
// marks onto a copy of each script; nothing is changed in storage.

function bucket() {
  const name = process.env.FIREBASE_ADMIN_STORAGE_BUCKET || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  if (!name) throw new Error("CENTRE_STORAGE_UNAVAILABLE");
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
  const encodedKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY_BASE64?.trim();
  if (projectId && clientEmail && encodedKey) {
    return new Storage({ projectId, credentials: { client_email: clientEmail, private_key: Buffer.from(encodedKey, "base64").toString("utf8") } }).bucket(name);
  }
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) return new Storage({ projectId: projectId || process.env.GOOGLE_CLOUD_PROJECT }).bucket(name);
  throw new Error("CENTRE_STORAGE_UNAVAILABLE");
}

export async function GET(request: Request, context: Context) {
  try {
    const actor = await requireAuthenticatedUser(request);
    requireCentreTeacher(actor);
    const { examId } = await context.params;
    const url = new URL(request.url);
    const paperId = url.searchParams.get("paperId") ?? "";
    const only = url.searchParams.get("candidateCode") ?? "";
    if (!/^[\w-]{1,128}$/.test(examId) || !/^paper-\d{1,2}$/.test(paperId) || (only && !/^[A-Z0-9][A-Z0-9_-]{0,127}$/.test(only))) throw new Error("CENTRE_NOT_FOUND");
    const ref = centreCollection.doc(examId);
    const exam = await ref.get();
    if (!exam.exists || exam.data()?.ownerId !== actor.uid) throw new Error("CENTRE_NOT_FOUND");

    const structure = await ref.collection("paperStructures").doc(paperId).get();
    const questions = (Array.isArray(structure.data()?.questions) ? structure.data()!.questions : []) as { id: string; maxMarks: number }[];
    if (structure.data()?.status !== "approved" || !questions.length) {
      return NextResponse.json({ error: "This paper's question structure is not approved yet." }, { status: 409, headers });
    }
    const currentHash = createHash("sha256").update(JSON.stringify(questions)).digest("hex");
    const reviews = await ref.collection("markingReviews").where("paperId", "==", paperId).get();
    const storage = bucket();
    const scripts = [];
    for (const doc of reviews.docs) {
      const r = doc.data();
      const code = String(r.candidateCode ?? "");
      if (r.status !== "approved" || (r.structureHash && r.structureHash !== currentHash)) continue;
      if (only && code !== only) continue;
      const marks = Object.fromEntries(((r.marks ?? []) as { questionId: string; awardedMarks: number }[]).map(m => [m.questionId, Number(m.awardedMarks) || 0]));
      const stored = (await ref.collection("candidateScripts").doc(`${paperId}_${code}`).get()).data()?.path;
      const path = typeof stored === "string" && stored.startsWith(`marking-centre/${actor.uid}/${examId}/`) ? stored : `marking-centre/${actor.uid}/${examId}/scripts/${paperId}/${code}.pdf`;
      const [link] = await storage.file(path).getSignedUrl({ version: "v4", action: "read", expires: Date.now() + 60 * 60 * 1000, responseType: "application/pdf" });
      scripts.push({ candidateCode: code, marks, url: link });
    }
    scripts.sort((a, b) => a.candidateCode.localeCompare(b.candidateCode));
    const paper = ((exam.data()?.papers ?? []) as { id: string; title?: string }[]).find(p => p.id === paperId);
    return NextResponse.json({
      examTitle: String(exam.data()?.title ?? "Exam"), paperTitle: paper?.title ?? paperId,
      questions: questions.map(q => ({ id: q.id, max: q.maxMarks })), scripts,
    }, { headers });
  } catch (error) {
    const result = centreError(error);
    return NextResponse.json({ error: result.error }, { status: result.status, headers });
  }
}
