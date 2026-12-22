import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { requireAuthenticatedUser } from "@/lib/auth/requireUser";
import { beginUsage } from "@/lib/marking/usage";
import { clampMinutes } from "@/lib/lessons/timing";
import { addInteractiveExtras, generateLesson } from "@/lib/lessons/ai";
import { bindImagePaths, convertPptx } from "@/lib/lessons/pptx";
import {
  isTeacher,
  lessonBucket,
  lessonError,
  lessonFolder,
  lessonsCollection,
  MAX_PPTX_BYTES,
  studentClassIds,
  teacherClasses,
} from "@/lib/lessons/store";
import type { LessonContent } from "@/lib/lessons/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;
const headers = { "Cache-Control": "private, no-store" };
const MAX_LESSONS = 500;

/*
 * LESSON LIBRARY
 * GET                       teacher: own lessons + classes; student: lessons shared with them
 * POST {action:"sign"}      15-minute upload URL for a .pptx (browser uploads straight to storage)
 * POST {action:"convert"}   convert the uploaded .pptx (optionally add AI extras) and save
 * POST {action:"generate"}  build a whole lesson from a topic with AI and save
 */

type Meta = { qualification: "GCSE" | "A_LEVEL"; examBoard: "OCR" | "AQA" | "EDEXCEL"; unit?: string; topic?: string };

function readMeta(body: Record<string, unknown>): Meta {
  const board = String(body.examBoard ?? "OCR").toUpperCase();
  return {
    qualification: body.qualification === "A_LEVEL" ? "A_LEVEL" : "GCSE",
    examBoard: board === "AQA" ? "AQA" : board === "EDEXCEL" ? "EDEXCEL" : "OCR",
    unit: typeof body.unit === "string" ? body.unit.trim().slice(0, 160) || undefined : undefined,
    topic: typeof body.topic === "string" ? body.topic.trim().slice(0, 160) || undefined : undefined,
  };
}

function summary(id: string, data: FirebaseDocument) {
  return {
    id,
    title: String(data.title ?? "Untitled lesson"),
    qualification: data.qualification === "A_LEVEL" ? "A_LEVEL" : "GCSE",
    examBoard: String(data.examBoard ?? "OCR"),
    unit: String(data.unit ?? ""),
    topic: String(data.topic ?? ""),
    slideCount: Number(data.slideCount ?? 0),
    source: String(data.source ?? ""),
    sharedClassIds: Array.isArray(data.sharedClassIds) ? data.sharedClassIds : [],
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? null,
  };
}
type FirebaseDocument = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

async function save(teacherId: string, schoolId: string, id: string, lesson: LessonContent, source: string, warnings: string[]) {
  await lessonsCollection.doc(id).set({
    teacherId,
    schoolId,
    title: lesson.title,
    qualification: lesson.qualification,
    examBoard: lesson.examBoard,
    unit: lesson.unit ?? "",
    topic: lesson.topic ?? "",
    slideCount: lesson.slides.length,
    source,
    warnings,
    sharedClassIds: [],
    // Firestore rejects undefined values: round-trip through JSON.
    content: JSON.parse(JSON.stringify(lesson)),
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
}

async function underLimit(teacherId: string) {
  const count = await lessonsCollection.where("teacherId", "==", teacherId).count().get();
  if (count.data().count >= MAX_LESSONS) throw new Error("LESSON_LIMIT");
}

export async function GET(request: Request) {
  try {
    const actor = await requireAuthenticatedUser(request);
    if (isTeacher(actor)) {
      const [own, classes] = await Promise.all([
        lessonsCollection.where("teacherId", "==", actor.uid).select("title", "qualification", "examBoard", "unit", "topic", "slideCount", "source", "sharedClassIds", "updatedAt").get(),
        teacherClasses(actor.uid),
      ]);
      const lessons = own.docs.map((d) => summary(d.id, d.data())).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
      return NextResponse.json({ role: "teacher", lessons, classes }, { headers });
    }
    const classIds = await studentClassIds(actor.uid);
    if (!classIds.length) return NextResponse.json({ role: "student", lessons: [] }, { headers });
    const snaps = await Promise.all(
      // array-contains-any accepts up to 30 values.
      [classIds.slice(0, 30)].map((ids) =>
        lessonsCollection.where("sharedClassIds", "array-contains-any", ids).select("title", "qualification", "examBoard", "unit", "topic", "slideCount", "updatedAt").get(),
      ),
    );
    const lessons = snaps.flatMap((s) => s.docs.map((d) => ({ ...summary(d.id, d.data()), sharedClassIds: [] })));
    return NextResponse.json({ role: "student", lessons }, { headers });
  } catch (error) {
    const r = lessonError(error);
    return NextResponse.json({ error: r.error }, { status: r.status, headers });
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireAuthenticatedUser(request);
    if (!isTeacher(actor)) throw new Error("LESSON_FORBIDDEN");
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const action = String(body.action ?? "");

    if (action === "sign") {
      const size = Number(body.size);
      if (!Number.isFinite(size) || size <= 0) throw new Error("LESSON_INVALID");
      if (size > MAX_PPTX_BYTES) throw new Error("PPTX_TOO_BIG");
      await underLimit(actor.uid);
      const uploadId = randomBytes(12).toString("hex");
      const path = `lessons/${actor.uid}/uploads/${uploadId}.pptx`;
      const [url] = await lessonBucket().file(path).getSignedUrl({
        version: "v4",
        action: "write",
        expires: Date.now() + 15 * 60 * 1000,
        contentType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      });
      return NextResponse.json({ uploadId, url }, { headers });
    }

    if (action === "convert") {
      const uploadId = String(body.uploadId ?? "");
      if (!/^[a-f0-9]{24}$/.test(uploadId)) throw new Error("LESSON_INVALID");
      const meta = readMeta(body);
      const fileName = String(body.fileName ?? "Lesson").replace(/\.pptx$/i, "").slice(0, 120) || "Lesson";
      const bucket = lessonBucket();
      const upload = bucket.file(`lessons/${actor.uid}/uploads/${uploadId}.pptx`);
      const [exists] = await upload.exists();
      if (!exists) throw new Error("LESSON_NOT_FOUND");
      const [metadata] = await upload.getMetadata();
      if (Number(metadata.size) > MAX_PPTX_BYTES) {
        await upload.delete().catch(() => undefined);
        throw new Error("PPTX_TOO_BIG");
      }
      const [buffer] = await upload.download();
      await upload.delete().catch(() => undefined); // the original file is not kept

      const converted = convertPptx(buffer, fileName);
      if (!converted.lesson.slides.length) throw new Error("PPTX_EMPTY");
      const id = lessonsCollection.doc().id;
      const folder = lessonFolder(actor.uid, id);
      let lesson: LessonContent = {
        ...bindImagePaths(converted.lesson, folder),
        qualification: meta.qualification,
        examBoard: meta.examBoard,
        unit: meta.unit,
        topic: meta.topic ?? converted.lesson.title,
      };
      await Promise.all(
        converted.images.map((img) =>
          bucket.file(`${folder}/${img.name}`).save(img.data, { contentType: img.contentType, resumable: false, metadata: { cacheControl: "private, max-age=3600" } }),
        ),
      );

      const warnings = [...converted.warnings];
      let added = 0;
      if (body.aiExtras === true) {
        try {
          await beginUsage(actor.uid);
          const result = await addInteractiveExtras(lesson);
          lesson = result.lesson;
          added = result.added;
        } catch (error) {
          // The conversion is still saved; AI extras are optional.
          warnings.push(lessonError(error).error.replace("The lesson can still be converted without AI extras.", "AI extras were skipped."));
        }
      }
      await save(actor.uid, actor.schoolId, id, lesson, body.aiExtras === true ? "pptx+ai" : "pptx", warnings);
      return NextResponse.json({ id, title: lesson.title, slideCount: lesson.slides.length, added, warnings }, { headers });
    }

    if (action === "generate") {
      const topic = String(body.topic ?? "").trim().slice(0, 160);
      if (topic.length < 3) throw new Error("LESSON_INVALID");
      await underLimit(actor.uid);
      const meta = readMeta(body);
      const minutes = clampMinutes(body.minutes);
      await beginUsage(actor.uid);
      const lesson = await generateLesson({ ...meta, topic, minutes, notes: String(body.notes ?? "") });
      const id = lessonsCollection.doc().id;
      await save(actor.uid, actor.schoolId, id, lesson, "ai", []);
      return NextResponse.json({ id, title: lesson.title, slideCount: lesson.slides.length }, { headers });
    }

    throw new Error("LESSON_INVALID");
  } catch (error) {
    const r = lessonError(error);
    return NextResponse.json({ error: r.error }, { status: r.status, headers });
  }
}
