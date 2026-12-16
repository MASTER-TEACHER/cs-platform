"use client";

// Loads one lesson and shows it in the presenter (teacher or student).

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LessonPresenter from "@/components/lessons/LessonPresenter";
import { getLesson } from "@/lib/lessons/client";
import type { LessonContent } from "@/lib/lessons/schema";

export default function LessonViewer({ lessonId, backHref }: { lessonId: string; backHref: string }) {
  const router = useRouter();
  const [lesson, setLesson] = useState<LessonContent | null>(null);
  const [role, setRole] = useState<"teacher" | "student">("student");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getLesson(lessonId)
      .then((data) => {
        if (cancelled) return;
        setLesson(data.lesson);
        setRole(data.role);
      })
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : "This lesson could not be opened."));
    return () => { cancelled = true; };
  }, [lessonId]);

  if (error) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-7">
        <p className="font-bold text-red-800">{error}</p>
        <button type="button" onClick={() => router.push(backHref)} className="mt-4 rounded-xl bg-slate-900 px-4 py-2 font-bold text-white">Back</button>
      </div>
    );
  }
  if (!lesson) return <p className="p-6 text-sm text-slate-500">Opening lesson…</p>;
  return <LessonPresenter lesson={lesson} mode={role} onExit={() => router.push(backHref)} />;
}
