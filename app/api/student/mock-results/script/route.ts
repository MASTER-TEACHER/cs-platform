import { NextResponse } from "next/server";
import { Storage } from "@google-cloud/storage";
import { requireAuthenticatedUser } from "@/lib/auth/requireUser";
import { centreCollection } from "@/lib/marking/centre";
import { releasedCollection, releasedId, teachesStudent } from "@/lib/marking/studentLinks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };

// A student's own marked script (released results only): the released marks and a
// 60-minute read-only link to their script. The browser writes the marks on a copy.

function bucket() {
  const name = process.env.FIREBASE_ADMIN_STORAGE_BUCKET || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  if (!name) throw new Error("STORAGE");
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
  const encodedKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY_BASE64?.trim();
  if (projectId && clientEmail && encodedKey) {
    return new Storage({ projectId, credentials: { client_email: clientEmail, private_key: Buffer.from(encodedKey, "base64").toString("utf8") } }).bucket(name);
  }
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) return new Storage({ projectId: projectId || process.env.GOOGLE_CLOUD_PROJECT }).bucket(name);
  throw new Error("STORAGE");
}

export async function GET(request: Request) {
  try {
    const actor = await requireAuthenticatedUser(request);
    const url = new URL(request.url);
    const examId = url.searchParams.get("examId") ?? "";
    const paperId = url.searchParams.get("paperId") ?? "";
    const requested = url.searchParams.get("studentId") ?? "";
    if (!/^[\w-]{1,128}$/.test(examId) || !/^paper-\d{1,2}$/.test(paperId) || (requested && !/^[A-Za-z0-9_-]{1,200}$/.test(requested))) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400, headers });
    }
    const studentId = requested || actor.uid;
    const released = (await releasedCollection.doc(releasedId(examId, studentId)).get()).data();
    if (!released) return NextResponse.json({ error: "Not found." }, { status: 404, headers });
    if (studentId !== actor.uid) {
      const teacher = ["teacher", "admin"].includes(actor.role.toLowerCase());
      if (!teacher || (released.teacherId !== actor.uid && !(await teachesStudent(actor.uid, actor.schoolId, studentId)))) {
        return NextResponse.json({ error: "Access denied." }, { status: 403, headers });
      }
    }
    const result = released.result as { examTitle: string; candidateCode: string; papers: { paperId: string; title: string; questions: { id: string; max: number; awarded: number }[] }[] };
    const paper = result.papers.find(p => p.paperId === paperId);
    if (!paper) return NextResponse.json({ error: "Not found." }, { status: 404, headers });
    const exam = await centreCollection.doc(examId).get();
    const owner = String(exam.data()?.ownerId ?? "");
    const stored = (await centreCollection.doc(examId).collection("candidateScripts").doc(`${paperId}_${result.candidateCode}`).get()).data()?.path;
    if (typeof stored !== "string" || !stored.startsWith(`marking-centre/${owner}/${examId}/`)) {
      return NextResponse.json({ error: "Script not available." }, { status: 404, headers });
    }
    const [link] = await bucket().file(stored).getSignedUrl({ version: "v4", action: "read", expires: Date.now() + 60 * 60 * 1000, responseType: "application/pdf" });
    return NextResponse.json({
      examTitle: result.examTitle, paperTitle: paper.title,
      questions: paper.questions.map(q => ({ id: q.id, max: q.max })),
      scripts: [{ candidateCode: result.candidateCode, marks: Object.fromEntries(paper.questions.map(q => [q.id, q.awarded])), url: link }],
    }, { headers });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (["AUTH_REQUIRED", "AUTH_INVALID"].includes(code)) return NextResponse.json({ error: "Please sign in again." }, { status: 401, headers });
    console.error("[Mock results script]", error);
    return NextResponse.json({ error: "Unable to load the script." }, { status: 500, headers });
  }
}
