// TAILORED INTERVENTION PLANNER
//
// Turns one student's evidence (released mock results, quiz and set-work
// performance, grade gap, completion) into their own intervention plan. Two
// students never get the same plan unless their evidence is the same:
//   - which topics: their weakest, gaps seen in the mock first;
//   - how many: 3 when well below target, 2 when close, 1 for stretch;
//   - what for each topic depends on how weak it is:
//       under 40%  -> re-teach lesson + retrieval quiz + exam questions
//       40-59%     -> retrieval quiz + exam questions (+ lesson if mock-only gap)
//       60-69%     -> exam questions + quiz
//       stretch    -> higher-mark exam questions on their weakest secure topic
//   - descriptions quote their own mock: the questions where they dropped
//     marks and the teacher-approved "how to improve" guidance.
// Pure: no Firebase, so it is testable and shown as a preview first.

import { unitForTopic, type ActionStudent, type ActionTopic } from "@/lib/analytics/actionCentre";
import type { ReleasedMock } from "@/lib/analytics/mockEvidence";
import { lessonTopicId } from "@/lib/curriculum/lessonLink";
import { matchLessons, type MatchableLesson } from "@/lib/lessons/match";
import { specReference, unitCodeOf } from "@/lib/question-bank/specReferences";

export type PlanStep = {
  type: "lesson" | "quiz" | "exam" | "review";
  title: string;
  description: string;
  href: string;
};

export type PlanItem = {
  key: string;
  topic: string;
  unit: string;
  pct: number;
  fromMock: boolean;
  priority: "high" | "medium" | "low";
  dueInDays: number;
  title: string;
  reason: string;
  steps: PlanStep[];
};

export type StudentPlan = {
  studentId: string;
  name: string;
  classId: string;
  className: string;
  summary: string;
  items: PlanItem[];
  /** Why no plan was made (e.g. not enough evidence). */
  skipped?: string;
};

type MockQuestionEvidence = { label: string; lost: number; guidance: string };

/** Questions in the student's released mocks for one curriculum topic, where marks were dropped. */
function droppedQuestions(mocks: ReleasedMock[], topicId: string): MockQuestionEvidence[] {
  const out: MockQuestionEvidence[] = [];
  for (const mock of mocks) {
    const multiPaper = (mock.papers ?? []).length > 1;
    for (const paper of mock.papers ?? []) {
      for (const q of paper.questions ?? []) {
        const lost = (q.max ?? 0) - (q.awarded ?? 0);
        if (lost <= 0) continue;
        const qTopic = lessonTopicId(q.topic?.trim() || q.heading?.trim() || "");
        if (qTopic !== topicId) continue;
        out.push({ label: `${multiPaper ? `${paper.title} ` : ""}Q${q.id}`, lost, guidance: (q.guidance ?? "").trim() });
      }
    }
  }
  return out.sort((a, b) => b.lost - a.lost);
}

function unitFor(topic: ActionTopic, student: ActionStudent): string | null {
  const direct = unitCodeOf(topic.unit);
  if (direct) return direct;
  const viaBank = specReference({
    qualification: student.qualification === "A_LEVEL" ? "A Level" : "GCSE",
    examBoard: student.board,
    question: { topic: topic.topic },
  });
  return unitCodeOf(viaBank) ?? unitCodeOf(unitForTopic(topic.topic, student.qualification, student.board));
}

const quote = (text: string, max = 200) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/**
 * library: the teacher's Lesson Library. A matching lesson that is already
 * shared with the student's class replaces the generic lesson link, so the
 * student re-learns from the slides they were taught with.
 */
export function planForStudent(student: ActionStudent, mocks: ReleasedMock[] = [], library: MatchableLesson[] = []): StudentPlan {
  const base = { studentId: student.studentId, name: student.name, classId: student.classId, className: student.className };

  if (student.priority === "evidence" && !student.weakTopics.length) {
    return { ...base, summary: "", items: [], skipped: "Not enough marked work yet. Set a short quiz first, then plan again." };
  }

  const gap = student.gradeGap ?? 0;
  let topics: ActionTopic[] = student.weakTopics;
  let stretch = false;
  if (!topics.length) {
    // Nothing weak: stretch on their lowest secure topic, if any.
    const lowestSecure = [...student.strongTopics].sort((a, b) => a.pct - b.pct)[0];
    if (!lowestSecure) return { ...base, summary: "", items: [], skipped: "No weak topics found. Nothing to assign." };
    topics = [lowestSecure];
    stretch = true;
  }
  const count = stretch ? 1 : gap <= -2 || student.priority === "urgent" ? 3 : gap <= -1 || student.priority === "focus" ? 2 : 1;
  const chosen = topics.slice(0, count);

  const dueInDays = student.priority === "urgent" ? 7 : stretch ? 14 : 10;
  const qualLabel = student.qualification === "A_LEVEL" ? "A Level" : "GCSE";

  const items: PlanItem[] = chosen.map((topic) => {
    const topicId = lessonTopicId(topic.topic);
    const code = unitFor(topic, student);
    const dropped = topicId ? droppedQuestions(mocks, topicId) : [];
    const where = dropped.slice(0, 3).map((d) => d.label).join(", ");
    const tips = [...new Set(dropped.map((d) => d.guidance).filter(Boolean))].slice(0, 2).map((t) => quote(t));
    const severity = stretch ? "stretch" : topic.pct < 40 ? "reteach" : topic.pct < 60 ? "practise" : "secure";

    const [ownLesson] = matchLessons(
      library.filter((l) => (l.sharedClassIds ?? []).includes(student.classId)),
      { topic: topic.topic, unit: topic.unit, qualification: student.qualification, board: student.board },
      1,
    );
    const lessonHref = ownLesson ? `/lessons/${encodeURIComponent(ownLesson.id)}` : topicId ? `/learn/${encodeURIComponent(topicId)}` : "";
    const quizHref = topicId ? `/quiz?topic=${encodeURIComponent(topicId)}` : "";
    const examHref = code ? `/student-question-bank?spec=${encodeURIComponent(code)}` : "/student-question-bank";

    const steps: PlanStep[] = [];
    const evidence = topic.fromMock ? `You scored ${topic.pct}% on ${topic.topic} in your mock${where ? ` and dropped marks on ${where}` : ""}.` : `Your recent quizzes and set work on ${topic.topic} average ${topic.pct}%.`;

    if ((severity === "reteach" || (severity === "practise" && topic.fromMock && topic.evidenceCount <= 1)) && lessonHref) {
      steps.push({
        type: "lesson",
        title: ownLesson ? `Re-learn: ${ownLesson.title}` : `Re-learn: ${topic.topic}`,
        description: `${evidence} ${ownLesson ? "Go back through your class lesson slides and answer each question before revealing it" : "Work through the lesson and examples before practising"}.${tips[0] ? ` Focus on: ${tips[0]}` : ""}`,
        href: lessonHref,
      });
    }
    if (severity !== "stretch" && quizHref) {
      steps.push({
        type: "quiz",
        title: `Retrieval quiz: ${topic.topic}`,
        description: severity === "reteach" ? "Check the key facts have stuck. Aim for 80% or more, and redo it if not." : "Quick retrieval practice to close the gaps. Aim for 80% or more.",
        href: quizHref,
      });
    }
    steps.push({
      type: "exam",
      title: stretch ? `Stretch: higher-mark exam questions on ${topic.topic}` : `Exam questions: ${topic.topic}`,
      description: stretch
        ? `You're working at or above target. Attempt the longest questions in ${code ?? "this unit"} and use the feedback to reach full marks.`
        : `Answer ${severity === "reteach" ? "3" : "4"} exam-style questions${code ? ` from ${code}` : ""} and check each against the AI feedback.${tips[1] ? ` Remember: ${tips[1]}` : tips[0] && severity !== "reteach" ? ` Remember: ${tips[0]}` : ""}`,
      href: examHref,
    });
    steps.push({
      type: "review",
      title: "Review progress",
      description: "Tell your teacher what improved and what still needs work.",
      href: "/revision-plan",
    });

    const priority: PlanItem["priority"] = stretch ? "low" : topic.pct < 40 || student.priority === "urgent" ? "high" : topic.pct < 60 ? "medium" : "low";
    const reasonParts = [evidence];
    if (student.workingGrade && student.targetGrade) reasonParts.push(`Working at ${student.workingGrade} against a target of ${student.targetGrade}.`);
    if (student.completionRate < 60) reasonParts.push(`Only ${student.completionRate}% of set work completed.`);
    if (tips.length) reasonParts.push(`Mock feedback: ${tips.join(" ")}`);

    return {
      key: `${student.studentId}:${topic.topic}`,
      topic: topic.topic,
      unit: topic.unit,
      pct: topic.pct,
      fromMock: topic.fromMock,
      priority,
      dueInDays,
      title: stretch ? `Stretch: ${topic.topic}` : `${topic.topic} intervention`,
      reason: reasonParts.join(" "),
      steps,
    };
  });

  const summary = stretch
    ? `Above target (${qualLabel}): one stretch task on ${chosen[0].topic}.`
    : `${items.length} topic${items.length === 1 ? "" : "s"}: ${items.map((i) => `${i.topic} ${i.pct}%${i.fromMock ? " (mock)" : ""}`).join(", ")}.`;
  return { ...base, summary, items };
}

export function planForStudents(students: ActionStudent[], mocksByStudent: Map<string, ReleasedMock[]>, library: MatchableLesson[] = []): StudentPlan[] {
  return students.map((s) => planForStudent(s, mocksByStudent.get(s.studentId) ?? [], library));
}
