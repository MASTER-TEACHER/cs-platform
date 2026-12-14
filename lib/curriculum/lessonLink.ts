// The lesson page for a topic name ("logic gates", "J277 2.1 Algorithms",
// "legal, cpu, algorithm"), or null when there is no matching lesson.
// Used by the Action Centre and interventions so links never 404.

import { curriculumTopicById } from "@/data/curriculum/curriculumRegistry";
import { unitTitleOf } from "@/lib/question-bank/specReferences";
import { normaliseTopic } from "@/services/topicNormalisationService";

export function lessonTopicId(topic: string): string | null {
  const parts = [topic, ...topic.split(/[,;/&]| and /i)]
    .map((part) => unitTitleOf(part.trim()))
    .filter(Boolean);
  for (const part of parts) {
    try {
      const id = normaliseTopic(part).topicId;
      if (id && curriculumTopicById.has(id)) return id;
    } catch {
      // try the next part
    }
  }
  return null;
}

export function lessonHrefForTopic(topic: string): string | null {
  const id = lessonTopicId(topic);
  return id ? `/learn/${encodeURIComponent(id)}` : null;
}
