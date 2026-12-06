import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/requireUser";
import { releasedCollection, teachesStudent } from "@/lib/marking/studentLinks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };

// RELEASED MOCK RESULTS for a student's profile.
// A student sees their own; a teacher sees a student they teach (?studentId=...).

export async function GET(request: Request) {
  try {
    const actor = await requireAuthenticatedUser(request);
    const role = actor.role.toLowerCase();
    const requested = new URL(request.url).searchParams.get("studentId") ?? "";
    let studentId = actor.uid;
    if (requested && requested !== actor.uid) {
      if (!["teacher", "admin"].includes(role) || !/^[A-Za-z0-9_-]{1,200}$/.test(requested)) {
        return NextResponse.json({ error: "Access denied." }, { status: 403, headers });
      }
      studentId = requested;
    }
    const docs = await releasedCollection.where("studentId", "==", studentId).limit(100).get();
    const teaches = studentId === actor.uid ? true : await teachesStudent(actor.uid, actor.schoolId, studentId);
    const results = docs.docs
      .map(d => d.data())
      // A teacher sees results they released, or for students in their classes.
      .filter(d => studentId === actor.uid || d.teacherId === actor.uid || teaches)
      .map(d => ({ ...d.result, releasedAt: d.releasedAt?.toDate?.()?.toISOString?.() ?? null }))
      .sort((a, b) => String(b.releasedAt).localeCompare(String(a.releasedAt)));
    return NextResponse.json({ results }, { headers });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (["AUTH_REQUIRED", "AUTH_INVALID"].includes(code)) return NextResponse.json({ error: "Please sign in again." }, { status: 401, headers });
    console.error("[Mock results]", error);
    return NextResponse.json({ error: "Unable to load mock results." }, { status: 500, headers });
  }
}
