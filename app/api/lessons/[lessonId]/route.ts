import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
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
  signedImageMap,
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
    const folder = lessonFolder(String(data.teacherId), lessonId);

    // Editor: the stored lesson (picture paths that never expire) plus preview URLs.
    if (new URL(request.url).searchParams.get("edit") === "1") {
      if (data.teacherId !== actor.uid) throw new Error("LESSON_NOT_FOUND");
      const images = Object.fromEntries(await signedImageMap(lesson, folder));
      return NextResponse.json({ id: lessonId, lesson, images }, { headers });
    }

    const signed = await withSignedImages(forViewer(lesson, role), folder);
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

const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp" };

/** POST {action:"sign-image", contentType, size}: upload a picture for the editor. */
export async function POST(request: Request, context: Context) {
  try {
    const actor = await requireAuthenticatedUser(request);
    if (!isTeacher(actor)) throw new Error("LESSON_FORBIDDEN");
    const { lessonId } = await context.params;
    const { data } = await load(lessonId);
    if (data.teacherId !== actor.uid) throw new Error("LESSON_NOT_FOUND");
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (body.action !== "sign-image") throw new Error("LESSON_INVALID");
    const contentType = String(body.contentType ?? "");
    const ext = IMAGE_TYPES[contentType];
    const size = Number(body.size);
    if (!ext || !Number.isFinite(size) || size <= 0 || size > 8 * 1024 * 1024) throw new Error("LESSON_INVALID");
    const path = `${lessonFolder(actor.uid, lessonId)}/edit-${randomBytes(8).toString("hex")}.${ext}`;
    const file = lessonBucket().file(path);
    const [uploadUrl] = await file.getSignedUrl({ version: "v4", action: "write", expires: Date.now() + 15 * 60 * 1000, contentType });
    const [previewUrl] = await file.getSignedUrl({ version: "v4", action: "read", expires: Date.now() + 12 * 60 * 60 * 1000 });
    return NextResponse.json({ path, uploadUrl, previewUrl }, { headers });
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
