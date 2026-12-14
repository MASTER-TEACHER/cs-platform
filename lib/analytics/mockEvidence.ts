// Turns released AI-marked mock results into analytics evidence.
// Pure: no Firebase. Used by student analytics, teacher analytics and the
// Action Centre so the same mock counts the same way everywhere.

import { curriculumTopicById } from "@/data/curriculum/curriculumRegistry";
import { unitTitleOf } from "@/lib/question-bank/specReferences";
import { normaliseTopic } from "@/services/topicNormalisationService";
import type { AnalyticsEvidence } from "@/types/analytics";
import type { StudentResult } from "@/lib/marking/studentResults";

export type ReleasedMock = StudentResult & { releasedAt: string | null; studentId?: string };

/** Mock evidence ids start with this, so the grade engine can anchor on them. */
export const MOCK_EVIDENCE_PREFIX = "mock:";

/** A full exam paper is the best single predictor of the final grade. */
export const MOCK_PAPER_WEIGHT = 2;

export function isMockEvidence(item: Pick<AnalyticsEvidence, "id">): boolean {
  return item.id.startsWith(MOCK_EVIDENCE_PREFIX);
}

const stripSpec = (topic: string) => unitTitleOf(topic);

/** A curriculum topic title for free text, or "" when nothing matches. */
function curriculumTopicFor(text: string): string {
  try {
    const n = normaliseTopic(unitTitleOf(text));
    return n.topicId && curriculumTopicById.has(n.topicId) ? n.topicTitle : "";
  } catch {
    return "";
  }
}

/** Same topic naming as quizzes and lessons, so evidence groups together. */
function canonicalTopic(topic: string): string {
  const plain = stripSpec(topic);
  try {
    return normaliseTopic(plain).topicTitle || plain;
  } catch {
    return plain;
  }
}

function toDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** One whole-paper record per released paper (grade, trend, confidence). */
export function mockPaperEvidence(results: ReleasedMock[]): AnalyticsEvidence[] {
  const out: AnalyticsEvidence[] = [];
  for (const result of results) {
    const completedAt = toDate(result.releasedAt);
    for (const paper of result.papers ?? []) {
      if (!paper.max) continue;
      out.push({
        id: `${MOCK_EVIDENCE_PREFIX}${result.examId}:${paper.paperId}`,
        type: "written_exam",
        title: `${result.examTitle} – ${paper.title}`,
        topic: "Mock exam",
        percentage: Math.round((paper.total / paper.max) * 100),
        rawScore: paper.total,
        totalMarks: paper.max,
        completedAt,
        dueDate: null,
        weight: MOCK_PAPER_WEIGHT,
        graded: true,
        sourceAssignmentId: `${MOCK_EVIDENCE_PREFIX}${result.examId}`,
        sourceAssessmentId: result.examId,
        sourceQuestionId: null,
        sourceQuestionNumber: null,
        sourceLabel: "AI-marked mock (teacher approved)",
      });
    }
  }
  return out;
}

export type MockTopic = { topic: string; got: number; max: number; pct: number; tagged: boolean };

/**
 * Topic results for one released mock. Uses the teacher's topic tags; for
 * untagged questions the AI question heading ("Binary to hexadecimal") is
 * matched to a curriculum topic. Questions that match nothing are skipped,
 * so the whole paper is never reported as one "Mock exam" topic.
 */
export function mockTopics(result: ReleasedMock): MockTopic[] {
  const byTopic = new Map<string, MockTopic>();
  for (const paper of result.papers ?? []) {
    for (const question of paper.questions ?? []) {
      if (!question.max) continue;
      let topic = "";
      let tagged = false;
      if (question.topic?.trim()) {
        topic = canonicalTopic(question.topic);
        tagged = true;
      } else if (question.heading?.trim()) {
        topic = curriculumTopicFor(question.heading);
      }
      if (!topic) continue;
      const entry = byTopic.get(topic) ?? { topic, got: 0, max: 0, pct: 0, tagged };
      entry.got += question.awarded;
      entry.max += question.max;
      entry.tagged = entry.tagged || tagged;
      byTopic.set(topic, entry);
    }
  }
  return [...byTopic.values()]
    .map((entry) => ({ ...entry, pct: entry.max ? entry.got / entry.max : 0 }))
    .sort((a, b) => a.pct - b.pct || b.max - a.max);
}

/** One record per topic per mock, for topic mastery. */
export function mockTopicEvidence(results: ReleasedMock[]): AnalyticsEvidence[] {
  const out: AnalyticsEvidence[] = [];
  for (const result of results) {
    const completedAt = toDate(result.releasedAt);
    for (const topic of mockTopics(result)) {
      out.push({
        id: `${MOCK_EVIDENCE_PREFIX}${result.examId}:topic:${topic.topic}`,
        type: "written_exam",
        title: topic.topic,
        topic: topic.topic,
        percentage: Math.round(topic.pct * 100),
        rawScore: topic.got,
        totalMarks: topic.max,
        completedAt,
        dueDate: null,
        weight: MOCK_PAPER_WEIGHT,
        graded: true,
        sourceAssignmentId: `${MOCK_EVIDENCE_PREFIX}${result.examId}`,
        sourceAssessmentId: result.examId,
        sourceQuestionId: null,
        sourceQuestionNumber: null,
        sourceLabel: "AI-marked mock (teacher approved)",
      });
    }
  }
  return out;
}

/** Whole-paper mock records count towards the grade, never towards a topic. */
export function isMockPaperEvidence(item: Pick<AnalyticsEvidence, "id">): boolean {
  return isMockEvidence(item) && !item.id.includes(":topic:");
}

/** Short mock summary for interventions and the Action Centre. */
export function latestMockSummary(results: ReleasedMock[]) {
  const sorted = [...results].sort((a, b) => String(b.releasedAt ?? "").localeCompare(String(a.releasedAt ?? "")));
  const latest = sorted[0];
  if (!latest) return null;
  const topics = mockTopics(latest);
  return {
    examTitle: latest.examTitle,
    pct: latest.max ? Math.round((latest.total / latest.max) * 100) : null,
    grade: latest.grade ?? null,
    targetGrade: latest.targetGrade ?? null,
    gradeGap: latest.gradeGap ?? null,
    weakTopics: topics.filter((t) => t.pct < 0.7).slice(0, 3).map((t) => ({ topic: t.topic, pct: Math.round(t.pct * 100) })),
    untagged: topics.length === 0,
  };
}
