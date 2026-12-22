import "server-only";

// Lesson library storage. Lessons live in Firestore "teacherLessons" (no
// client rule, so server-only) and pictures in Cloud Storage under
// lessons/<teacherId>/<lessonId>/. Students read a lesson only through the
// API, and only when it is shared with one of their classes.

import { Storage } from "@google-cloud/storage";
import type { DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebaseAdmin";
import type { AuthenticatedActor } from "@/lib/auth/requireUser";
import { studentCopy, type Block, type LessonContent } from "@/lib/lessons/schema";

export const lessonsCollection = adminDb.collection("teacherLessons");
export const MAX_PPTX_BYTES = 60 * 1024 * 1024;

export function isTeacher(actor: AuthenticatedActor) {
  return ["teacher", "admin"].includes(actor.role.toLowerCase());
}

function storageClient() {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
  const encodedKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY_BASE64?.trim();
  if (projectId && clientEmail && encodedKey) {
    return new Storage({
      projectId,
      credentials: { client_email: clientEmail, private_key: Buffer.from(encodedKey, "base64").toString("utf8") },
    });
  }
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return new Storage({ projectId: projectId || process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT });
  }
  throw new Error("LESSON_STORAGE_UNAVAILABLE");
}

export function lessonBucket() {
  const name = process.env.FIREBASE_ADMIN_STORAGE_BUCKET || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  if (!name) throw new Error("LESSON_STORAGE_UNAVAILABLE");
  return storageClient().bucket(name);
}

/** Classes the teacher owns or co-teaches: id + name. */
export async function teacherClasses(teacherId: string) {
  const [own, co] = await Promise.all([
    adminDb.collection("classes").where("teacherId", "==", teacherId).get(),
    adminDb.collection("classes").where("coTeacherIds", "array-contains", teacherId).get().catch(() => null),
  ]);
  const map = new Map<string, string>();
  for (const d of [...own.docs, ...(co?.docs ?? [])]) {
    if (d.data().status === "archived") continue;
    map.set(d.id, String(d.data().name || d.data().className || "Class"));
  }
  return [...map.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
}

/** Class ids a student belongs to. */
export async function studentClassIds(studentId: string): Promise<string[]> {
  const snap = await adminDb.collection("classes").where("studentIds", "array-contains", studentId).limit(30).get();
  return snap.docs.map((d) => d.id);
}

/** Can this user open this lesson? Owner always; students via a shared class. */
export async function canOpen(actor: AuthenticatedActor, data: DocumentData): Promise<"owner" | "student" | null> {
  if (data.teacherId === actor.uid) return "owner";
  const shared: string[] = Array.isArray(data.sharedClassIds) ? data.sharedClassIds : [];
  if (!shared.length) return null;
  if (isTeacher(actor)) {
    // A co-teacher of a shared class may present it too.
    const mine = new Set((await teacherClasses(actor.uid)).map((c) => c.id));
    return shared.some((id) => mine.has(id)) ? "owner" : null;
  }
  const mine = new Set(await studentClassIds(actor.uid));
  return shared.some((id) => mine.has(id)) ? "student" : null;
}

function imagePaths(lesson: LessonContent): Set<string> {
  const paths = new Set<string>();
  const collect = (blocks: Block[]) =>
    blocks.forEach((b) => {
      if (b.type === "image" && b.src.startsWith("storage:")) paths.add(b.src.slice(8));
      if (b.type === "columns") b.columns.forEach((c) => collect(c.blocks));
    });
  lesson.slides.forEach((s) => collect(s.blocks));
  return paths;
}

/** storage path -> 12-hour signed URL, for this lesson's own pictures only. */
export async function signedImageMap(lesson: LessonContent, ownerFolder: string): Promise<Map<string, string>> {
  const paths = imagePaths(lesson);
  const signed = new Map<string, string>();
  if (!paths.size) return signed;
  const bucket = lessonBucket();
  const expires = Date.now() + 12 * 60 * 60 * 1000;
  await Promise.all(
    [...paths].map(async (path) => {
      if (!path.startsWith(`${ownerFolder}/`) || path.includes("..")) return;
      const [url] = await bucket.file(path).getSignedUrl({ version: "v4", action: "read", expires });
      signed.set(path, url);
    }),
  );
  return signed;
}

/** Replace storage:<path> image sources with short-lived signed URLs. */
export async function withSignedImages(lesson: LessonContent, ownerFolder: string): Promise<LessonContent> {
  const signed = await signedImageMap(lesson, ownerFolder);
  if (!signed.size && !imagePaths(lesson).size) return lesson;
  const swap = (blocks: Block[]): Block[] =>
    blocks
      .map((b) => {
        if (b.type === "image" && b.src.startsWith("storage:")) {
          const url = signed.get(b.src.slice(8));
          return url ? { ...b, src: url } : null;
        }
        if (b.type === "columns") return { ...b, columns: b.columns.map((c) => ({ ...c, blocks: swap(c.blocks) })) };
        return b;
      })
      .filter((b): b is Block => b !== null);
  return { ...lesson, slides: lesson.slides.map((s) => ({ ...s, blocks: swap(s.blocks) })) };
}

export function lessonFolder(teacherId: string, lessonId: string) {
  return `lessons/${teacherId}/${lessonId}`;
}

export function forViewer(lesson: LessonContent, role: "owner" | "student") {
  return role === "student" ? studentCopy(lesson) : lesson;
}

export function lessonError(error: unknown): { status: number; error: string } {
  const code = error instanceof Error ? error.message : "";
  if (["AUTH_REQUIRED", "AUTH_INVALID"].includes(code)) return { status: 401, error: "Please sign in again." };
  if (["ACCOUNT_DISABLED", "PROFILE_NOT_FOUND"].includes(code)) return { status: 403, error: "Account unavailable." };
  if (code === "LESSON_FORBIDDEN") return { status: 403, error: "Teacher access is required." };
  if (code === "LESSON_NOT_FOUND") return { status: 404, error: "Lesson not found." };
  if (code === "LESSON_INVALID") return { status: 400, error: "Invalid lesson details." };
  if (code === "LESSON_LIMIT") return { status: 400, error: "You have reached the 500-lesson limit. Delete some lessons first." };
  if (code === "LESSON_STORAGE_UNAVAILABLE") return { status: 503, error: "File storage is not available on the server." };
  if (code === "PPTX_TOO_BIG") return { status: 400, error: "That PowerPoint is over 60 MB. Compress the pictures (File > Compress Pictures) and try again." };
  if (["PPTX_NOT_ZIP", "PPTX_BAD_ZIP", "PPTX_NOT_PRESENTATION"].includes(code)) return { status: 400, error: "That file isn't a PowerPoint (.pptx). Old .ppt files must be saved as .pptx first." };
  if (code === "PPTX_EMPTY") return { status: 400, error: "No slides with text or pictures were found in that PowerPoint." };
  if (code === "CENTRE_BUDGET") return { status: 402, error: "This month's AI budget has been reached. The lesson can still be converted without AI extras." };
  if (code === "AUTO_NO_KEY") return { status: 503, error: "AI is not configured on the server." };
  if (["AUTO_PROVIDER", "AUTO_INVALID"].includes(code)) return { status: 502, error: "The AI service didn't return a usable lesson. Try again." };
  console.error("[Lessons]", error);
  return { status: 500, error: "Unable to complete this request." };
}
