"use client";

import { useParams } from "next/navigation";
import SlideEditor from "@/components/lessons/editor/SlideEditor";

export default function EditLessonPage() {
  const params = useParams<{ lessonId: string }>();
  return <SlideEditor lessonId={String(params.lessonId ?? "")} />;
}
