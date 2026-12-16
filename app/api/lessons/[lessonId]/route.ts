import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requireAuthenticatedUser } from "@/lib/auth/requireUser";
import { sanitiseLesson } from "@/lib/lessons/schema";
import {
  canOpen,
  forViewer,
  isTeacher,
  lessonBucket,
  lessonError,
  lessonFolder,
  lessonsCollection,
  teacherClasses,
  withSignedImages,
} from "@/lib/lessons/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };
type Context = { params: Promise<{ lessonId: string }> };

/*
 * ONE LESSON
 * GET     the lesson to present (owner/co-teacher) or revisit (student in a shared class)
 * PATCH   owner: { title?, qualification?, examBoard?, unit?, topic?, sharedClassIds?, content? }
 * DELETE  owner: remove the lesson and its pictures
 */

async function load(lessonId: string) {
  if (!/^[\w-]{1,128}$/.test(lessonId)) throw new Error("LESSON_NOT_FOUND");
  const ref = lessonsCollection.doc(lessonId);
  const snap = await ref.get();
  if (!snap.exists) throw new Error("LESSON_NOT_FOUND");
  return { ref, data: snap.data() ?? {} };
}

export async function GET(request: Request, context: Context) {
  try {
    const actor = await requireAuthenticatedUser(request);
    const { lessonId } = await context.params;
    const { data } = await load(lessonId);
    const role = await canOpen(actor, data);
    if (!role) throw new Error("LESSON_NOT_FOUND");
    const lesson = sanitiseLesson(data.content, String(data.title ?? "Lesson"));
    const signed = await withSignedImages(forViewer(lesson, role), lessonFolder(String(data.teacherId), lessonId));
    return NextResponse.json(
      {
        id: lessonId,
        role: role === "owner" ? "teacher" : "student",
        isOwner: data.teacherId === actor.uid,
        warnings: role === "owner" && Array.isArray(data.warnings) ? data.warnings : [],
        lesson: signed,
      },
      { headers },
    );
  } catch (error) {
    const r = lessonError(error);
    return NextResponse.json({ error: r.error }, { status: r.status, headers });
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const actor = await requireAuthenticatedUser(request);
    if (!isTeacher(actor)) throw new Error("LESSON_FORBIDDEN");
    const { lessonId } = await context.params;
    const { ref, data } = await load(lessonId);
    if (data.teacherId !== actor.uid) throw new Error("LESSON_NOT_FOUND");
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

    const current = sanitiseLesson(data.content, String(data.title ?? "Lesson"));
    const next = sanitiseLesson(
      {
        ...current,
        ...(body.content && typeof body.content === "object" ? body.content : {}),
        title: typeof body.title === "string" ? body.title : current.title,
        qualification: body.qualification ?? current.qualification,
        examBoard: body.examBoard ?? current.examBoard,
        unit: typeof body.unit === "string" ? body.unit : current.unit,
        topic: typeof body.topic === "string" ? body.topic : current.topic,
      },
      current.title,
    );
    // Edited content may only reference this lesson's own pictures.
    const folder = `storage:${lessonFolder(actor.uid, lessonId)}/`;
    const json = JSON.stringify(next);
    if (/"src":"storage:/.test(json) && json.split('"src":"storage:').slice(1).some((part) => !`storage:${part}`.startsWith(folder))) {
      throw new Error("LESSON_INVALID");
    }

    const update: Record<string, unknown> = {
      title: next.title,
      qualification: next.qualification,
      examBoard: next.examBoard,
      unit: next.unit ?? "",
      topic: next.topic ?? "",
      slideCount: next.slides.length,
      content: JSON.parse(json),
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (Array.isArray(body.sharedClassIds)) {
      const allowed = new Set((await teacherClasses(actor.uid)).map((c) => c.id));
      const ids = [...new Set(body.sharedClassIds.filter((id): id is string => typeof id === "string" && allowed.has(id)))].slice(0, 30);
      update.sharedClassIds = ids;
    }
    await ref.update(update);
    return NextResponse.json({ ok: true, sharedClassIds: update.sharedClassIds ?? data.sharedClassIds ?? [] }, { headers });
  } catch (error) {
    const r = lessonError(error);
    return NextResponse.json({ error: r.error }, { status: r.status, headers });
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const actor = await requireAuthenticatedUser(request);
    if (!isTeacher(actor)) throw new Error("LESSON_FORBIDDEN");
    const { lessonId } = await context.params;
    const { ref, data } = await load(lessonId);
    if (data.teacherId !== actor.uid) throw new Error("LESSON_NOT_FOUND");
    await lessonBucket()
      .deleteFiles({ prefix: `${lessonFolder(actor.uid, lessonId)}/` })
      .catch((error) => console.warn("[Lessons] picture cleanup failed", error));
    await ref.delete();
    return NextResponse.json({ ok: true }, { headers });
  } catch (error) {
    const r = lessonError(error);
    return NextResponse.json({ error: r.error }, { status: r.status, headers });
  }
}
