"use client";

import { useParams } from "next/navigation";
import LessonViewer from "@/components/lessons/LessonViewer";

export default function StudentLessonPage() {
  const params = useParams<{ lessonId: string }>();
  return <LessonViewer lessonId={String(params.lessonId ?? "")} backHref="/lessons" />;
}
