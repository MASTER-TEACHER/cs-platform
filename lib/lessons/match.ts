// Which Lesson Library lessons fit a topic? Used by the Action Centre
// ("▶ Present lesson") and tailored interventions. Pure: no Firebase.

import { lessonTopicId } from "@/lib/curriculum/lessonLink";
import { unitCodeOf, unitTitleOf } from "@/lib/question-bank/specReferences";

export type MatchableLesson = {
  id: string;
  title: string;
  qualification: string;
  examBoard: string;
  unit: string;
  topic: string;
  sharedClassIds?: string[];
};

export type LessonTarget = { topic: string; unit?: string; qualification: string; board?: string };

const STOP = new Set(["and", "the", "for", "with", "into", "from", "of", "to", "in", "on", "a", "an", "lesson", "introduction", "intro", "part", "unit", "topic", "computer", "science", "systems", "gcse", "level"]);

function words(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9 ]+/g, " ")
      .split(/\s+/)
      .map((w) => w.replace(/(ies)$/, "y").replace(/(?<=[a-z]{3})s$/, ""))
      .filter((w) => w.length >= 3 && !STOP.has(w) && !/^\d+$/.test(w)),
  );
}

const topicIdCache = new Map<string, string | null>();
function topicId(text: string): string | null {
  if (!text.trim()) return null;
  if (!topicIdCache.has(text)) {
    let id: string | null = null;
    try { id = lessonTopicId(text); } catch { id = null; }
    topicIdCache.set(text, id);
  }
  return topicIdCache.get(text) ?? null;
}

/** 0 = no match. Unit code +3, same curriculum topic +2, shared words +1 each (max 2). */
export function lessonMatchScore(lesson: MatchableLesson, target: LessonTarget): number {
  if (lesson.qualification !== target.qualification) return 0;
  if (target.board && lesson.examBoard && lesson.examBoard.toUpperCase() !== target.board.toUpperCase()) return 0;

  let score = 0;
  const targetUnit = unitCodeOf((target.unit ?? "").trim()) ?? unitCodeOf(target.topic.trim());
  const lessonUnit = unitCodeOf(lesson.unit.trim());
  if (targetUnit && lessonUnit && targetUnit === lessonUnit) score += 3;

  const wanted = topicId(target.topic);
  if (wanted && (topicId(lesson.topic) === wanted || topicId(lesson.title) === wanted)) score += 2;

  const targetWords = words(target.topic);
  const lessonWords = words(`${lesson.title} ${lesson.topic} ${unitTitleOf(lesson.unit)}`);
  let shared = 0;
  targetWords.forEach((w) => { if (lessonWords.has(w)) shared += 1; });
  score += Math.min(2, shared);

  // A unit match alone is broad (a unit has many topics); ask for a topic signal too
  // unless the target itself is a whole unit.
  const targetIsUnit = Boolean(unitCodeOf(target.topic.trim()));
  if (score === 3 && !targetIsUnit) return 0;
  return score >= 2 ? score : 0;
}

/** Best matching lessons, highest score first, then most recently listed. */
export function matchLessons<T extends MatchableLesson>(lessons: T[], target: LessonTarget, limit = 3): T[] {
  return lessons
    .map((lesson, index) => ({ lesson, index, score: lessonMatchScore(lesson, target) }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((m) => m.lesson);
}
