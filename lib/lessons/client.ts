"use client";

// Browser calls to the lesson API with the signed-in user's token.

import { auth } from "@/lib/firebase";
import type { LessonContent } from "@/lib/lessons/schema";

export type LessonSummary = {
  id: string;
  title: string;
  qualification: "GCSE" | "A_LEVEL";
  examBoard: string;
  unit: string;
  topic: string;
  slideCount: number;
  source: string;
  sharedClassIds: string[];
  updatedAt: string | null;
};

async function waitForUser() {
  if (auth.currentUser) return auth.currentUser;
  await new Promise<void>((resolve) => {
    const stop = auth.onAuthStateChanged(() => { stop(); resolve(); });
  });
  return auth.currentUser;
}

export async function lessonApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const user = await waitForUser();
  if (!user) throw new Error("Please sign in again.");
  const response = await fetch(path, {
    ...init,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}), Authorization: `Bearer ${await user.getIdToken()}` },
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}

export const listLessons = () =>
  lessonApi<{ role: "teacher" | "student"; lessons: LessonSummary[]; classes?: { id: string; name: string }[] }>("/api/lessons");

export const getLesson = (id: string) =>
  lessonApi<{ id: string; role: "teacher" | "student"; isOwner: boolean; warnings: string[]; lesson: LessonContent }>(`/api/lessons/${encodeURIComponent(id)}`);

export const getLessonForEdit = (id: string) =>
  lessonApi<{ id: string; lesson: LessonContent; images: Record<string, string> }>(`/api/lessons/${encodeURIComponent(id)}?edit=1`);

export const updateLesson = (id: string, body: Record<string, unknown>) =>
  lessonApi<{ ok: true; sharedClassIds: string[] }>(`/api/lessons/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) });

export const deleteLesson = (id: string) => lessonApi<{ ok: true }>(`/api/lessons/${encodeURIComponent(id)}`, { method: "DELETE" });

export type ConvertOptions = { qualification: string; examBoard: string; unit?: string; aiExtras: boolean };

/** Upload a .pptx straight to storage, then convert it. */
export async function uploadPowerPoint(file: File, options: ConvertOptions, onStatus: (text: string) => void) {
  if (!/\.pptx$/i.test(file.name)) throw new Error("Only .pptx files can be converted. Save older .ppt files as .pptx first.");
  onStatus("Preparing upload…");
  const { uploadId, url } = await lessonApi<{ uploadId: string; url: string }>("/api/lessons", {
    method: "POST",
    body: JSON.stringify({ action: "sign", size: file.size }),
  });
  onStatus("Uploading…");
  const put = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
    body: file,
  });
  if (!put.ok) throw new Error("The upload didn't reach storage. Check your connection and try again.");
  onStatus(options.aiExtras ? "Converting and adding activities with AI (up to a minute)…" : "Converting…");
  return lessonApi<{ id: string; title: string; slideCount: number; added: number; warnings: string[] }>("/api/lessons", {
    method: "POST",
    body: JSON.stringify({ action: "convert", uploadId, fileName: file.name, ...options }),
  });
}

export const generateLesson = (body: { topic: string; qualification: string; examBoard: string; unit?: string; minutes: number; notes?: string }) =>
  lessonApi<{ id: string; title: string; slideCount: number }>("/api/lessons", { method: "POST", body: JSON.stringify({ action: "generate", ...body }) });

/** Upload a picture into a lesson (editor). Returns the storage path to save and a preview URL. */
export async function uploadLessonImage(lessonId: string, file: File) {
  if (!["image/png", "image/jpeg", "image/gif", "image/webp"].includes(file.type)) throw new Error("Use a PNG, JPG, GIF or WebP picture.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Pictures must be under 8 MB.");
  const { path, uploadUrl, previewUrl } = await lessonApi<{ path: string; uploadUrl: string; previewUrl: string }>(
    `/api/lessons/${encodeURIComponent(lessonId)}`,
    { method: "POST", body: JSON.stringify({ action: "sign-image", contentType: file.type, size: file.size }) },
  );
  const put = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
  if (!put.ok) throw new Error("The picture didn't upload. Try again.");
  return { path, previewUrl };
}
