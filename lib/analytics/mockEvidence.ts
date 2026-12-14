// Turns released AI-marked mock results into analytics evidence.
// Pure: no Firebase. Used by student analytics, teacher analytics and the
// Action Centre so the same mock counts the same way everywhere.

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

/** One record per tagged topic per mock, for topic mastery. */
export function mockTopicEvidence(results: ReleasedMock[]): AnalyticsEvidence[] {
  const out: AnalyticsEvidence[] = [];
  for (const result of results) {
    const completedAt = toDate(result.releasedAt);
    for (const topic of result.topics ?? []) {
      if (!topic.max || topic.topic === "Not yet tagged") continue;
      out.push({
        id: `${MOCK_EVIDENCE_PREFIX}${result.examId}:topic:${topic.topic}`,
        type: "written_exam",
        title: stripSpec(topic.topic),
        topic: canonicalTopic(topic.topic),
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
