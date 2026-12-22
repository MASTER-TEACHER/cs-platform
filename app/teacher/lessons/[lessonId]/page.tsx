"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import LessonViewer from "@/components/lessons/LessonViewer";

// Only these pages may be returned to with ?back= (no open redirects).
const BACK_PAGES = new Set(["/teacher/lessons", "/teacher/action-centre"]);

export default function PresentLessonPage() {
  const params = useParams<{ lessonId: string }>();
  const [backHref, setBackHref] = useState("/teacher/lessons");
  useEffect(() => {
    const back = new URLSearchParams(window.location.search).get("back") ?? "";
    if (BACK_PAGES.has(back)) setBackHref(back);
  }, []);
  return <LessonViewer lessonId={String(params.lessonId ?? "")} backHref={backHref} />;
}
