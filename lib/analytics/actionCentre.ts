// ACTION CENTRE: turns teacher analytics (quizzes, assignments, written exams
// and released AI-marked mocks) into a prioritised to-do list per student,
// per topic and per specification unit. Pure: no Firebase, so it is testable.

import { isMockEvidence } from "@/lib/analytics/mockEvidence";
import { detectBoard, specReference, unitCodeOf } from "@/lib/question-bank/specReferences";
import type { TeacherStudentAnalyticsRow } from "@/types/teacherAnalytics";

export type ActionPriority = "urgent" | "focus" | "evidence" | "stretch" | "on-track";

export const PRIORITY_LABEL: Record<ActionPriority, string> = {
  urgent: "Act now",
  focus: "Targeted support",
  evidence: "Needs more evidence",
  stretch: "Stretch",
  "on-track": "On track",
};

export type ActionTopic = {
  topic: string;
  unit: string;
  pct: number;
  status: "priority" | "developing" | "secure";
  evidenceCount: number;
  fromMock: boolean;
};

export type ActionStudent = {
  studentId: string;
  name: string;
  classId: string;
  className: string;
  qualification: "GCSE" | "A_LEVEL";
  board: Board;
  workingGrade: string | null;
  targetGrade: string | null;
  gradeGap: number | null;
  workingPct: number | null;
  trend: string;
  confidence: string;
  completionRate: number;
  hasMock: boolean;
  priority: ActionPriority;
  reasons: string[];
  weakTopics: ActionTopic[];
  strongTopics: ActionTopic[];
};

export type TopicGroup = {
  topic: string;
  board?: Board;
  unit: string;
  qualification: "GCSE" | "A_LEVEL";
  students: { studentId: string; name: string; className: string; pct: number }[];
  averagePct: number;
};

export type UnitGroup = {
  unit: string;
  board?: Board;
  qualification: "GCSE" | "A_LEVEL";
  topics: string[];
  students: { studentId: string; name: string; className: string; pct: number }[];
  averagePct: number;
};

/* Curriculum topic -> OCR specification unit. */
const GCSE_UNITS: [RegExp, string][] = [
  [/cpu|processor|architecture|embedded/i, "J277 1.1 Systems architecture"],
  [/binary|hex|character|image|sound|compression|memory|storage|data representation|number/i, "J277 1.2 Memory and storage"],
  [/cyber|security|malware|attack/i, "J277 1.4 Network security"],
  [/network|protocol|internet|topolog/i, "J277 1.3 Networks, connections and protocols"],
  [/systems software|operating system|utility/i, "J277 1.5 Systems software"],
  [/ethic|legal|environment|cultural|privacy/i, "J277 1.6 Ethical, legal, cultural and environmental impacts"],
  [/boolean|logic gate|truth table/i, "J277 2.4 Boolean logic"],
  [/language|ide|translator|compiler|interpreter/i, "J277 2.5 Programming languages and IDEs"],
  [/robust|defensive|testing|validation|software development/i, "J277 2.3 Producing robust programs"],
  [/algorithm|search|sort|computational thinking|flowchart|pseudocode/i, "J277 2.1 Algorithms"],
  [/program|sql|database|variable|iteration|selection|array|string|file/i, "J277 2.2 Programming fundamentals"],
];
const A_LEVEL_UNITS: [RegExp, string][] = [
  [/cpu|processor|architecture|advanced computer systems|input|output|storage/i, "H446 1.1 Processors, input, output and storage"],
  [/systems software|operating system|software development|programming language|functional|translator|compiler/i, "H446 1.2 Software and software development"],
  [/network|database|sql|web|cyber|security|big data|exchanging/i, "H446 1.3 Exchanging data"],
  [/binary|hex|data representation|data structure|data type|boolean|floating|character|image|sound|compression/i, "H446 1.4 Data types, data structures and algorithms"],
  [/ethic|legal|moral|cultural|environment/i, "H446 1.5 Legal, moral, cultural and ethical issues"],
  [/computational thinking|abstraction|decomposition/i, "H446 2.1 Elements of computational thinking"],
  [/algorithm|theory of computation|complexity|search|sort|graph|path/i, "H446 2.3 Algorithms"],
  [/program|recursion|object|oop/i, "H446 2.2 Problem solving and programming"],
];

/* Curriculum topic -> question-bank topic key, then the board's own unit via specReference. */
const BANK_KEYS: [RegExp, string, string][] = [
  // pattern, GCSE key, A Level key
  [/cyber|security/i, "cybersecurity", "cybersecurity"],
  [/big data/i, "big data", "big data"],
  [/functional/i, "functional programming", "functional programming"],
  [/theory of computation/i, "algorithms", "theory of computation"],
  [/computational thinking/i, "algorithms", "theory of computation"],
  [/data structure/i, "programming", "data structures"],
  [/database|sql/i, "databases and sql", "databases"],
  [/boolean|logic/i, "boolean logic", "boolean algebra"],
  [/network/i, "computer networks", "networking"],
  [/ethic|legal|environment/i, "ethical, legal and environmental impacts", "ethical, legal and environmental impacts"],
  [/language|ide/i, "programming languages and ides", "operating systems"],
  [/systems software|operating/i, "systems software", "operating systems"],
  [/software development|testing|robust/i, "software development and testing", "software development"],
  [/cpu|processor|architecture|computer systems/i, "cpu architecture", "computer organisation"],
  [/memory|storage/i, "memory and storage", "computer organisation"],
  [/binary|hex|character|image|sound|compression|data representation/i, "data representation", "data representation"],
  [/algorithm|search|sort/i, "algorithms", "algorithms"],
  [/program/i, "programming", "programming"],
];

export type Board = "OCR" | "AQA" | "EDEXCEL";

export function unitForTopic(topic: string, qualification: string, board: Board = "OCR"): string {
  if (unitCodeOf(topic.trim())) return topic.trim();
  const aLevel = qualification === "A_LEVEL";
  if (board !== "OCR") {
    const hit = BANK_KEYS.find(([pattern]) => pattern.test(topic));
    if (hit) {
      const unit = specReference({
        qualification: aLevel ? "A Level" : "GCSE",
        examBoard: board,
        question: { topic: aLevel ? hit[2] : hit[1] },
      });
      if (unit) return unit;
    }
  }
  const table = aLevel ? A_LEVEL_UNITS : GCSE_UNITS;
  return table.find(([pattern]) => pattern.test(topic))?.[1] ?? "Other topics";
}

export function unitCode(unit: string): string | null {
  return unitCodeOf(unit);
}

const WEAK_BELOW = 70;
const PRIORITY_BELOW = 50;

function topicStatus(pct: number): ActionTopic["status"] {
  return pct < PRIORITY_BELOW ? "priority" : pct < WEAK_BELOW ? "developing" : "secure";
}

export function buildActionStudent(row: TeacherStudentAnalyticsRow): ActionStudent {
  const analytics = row.analytics;
  const qualification = row.qualification === "A_LEVEL" ? "A_LEVEL" : "GCSE";
  const board: Board = detectBoard(`${analytics?.examBoard ?? ""} ${row.className ?? ""}`) ?? "OCR";
  const mockTopics = new Set(
    (analytics?.masteryEvidence ?? []).filter(isMockEvidence).map((item) => item.topic),
  );
  const hasMock = (analytics?.evidence ?? []).some(isMockEvidence);

  const topics: ActionTopic[] = (analytics?.topics ?? [])
    .filter((topic) => topic.evidenceCount > 0 && Number.isFinite(topic.weightedPercentage))
    .map((topic) => ({
      topic: topic.topic,
      unit: unitForTopic(topic.topic, qualification, board),
      pct: Math.round(topic.weightedPercentage),
      status: topicStatus(topic.weightedPercentage),
      evidenceCount: topic.evidenceCount,
      fromMock: mockTopics.has(topic.topic),
    }));

  const weakTopics = topics
    .filter((topic) => topic.pct < WEAK_BELOW)
    // Mock-evidenced gaps first (exam conditions), then lowest score.
    .sort((a, b) => Number(b.fromMock) - Number(a.fromMock) || a.pct - b.pct)
    .slice(0, 5);
  const strongTopics = topics
    .filter((topic) => topic.pct >= WEAK_BELOW)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3);

  const gap = row.gradeGap;
  const reasons: string[] = [];
  const confidence = row.confidence ?? "insufficient";
  const declining = row.trend === "declining";

  let priority: ActionPriority;
  if (confidence === "insufficient" || row.workingGrade === null) {
    priority = "evidence";
    reasons.push("Not enough marked work yet for a reliable working grade.");
  } else if ((gap !== null && gap <= -2) || (gap !== null && gap <= -1 && declining) || row.interventionPriority === "high") {
    priority = "urgent";
  } else if ((gap !== null && gap === -1) || row.interventionPriority === "medium" || weakTopics.some((t) => t.status === "priority")) {
    priority = "focus";
  } else if (gap !== null && gap >= 1) {
    priority = "stretch";
  } else {
    priority = weakTopics.length ? "focus" : "on-track";
  }

  if (gap !== null && row.workingGrade && row.targetGrade) {
    if (gap < 0) reasons.push(`Working at ${row.workingGrade}, ${-gap} grade${gap === -1 ? "" : "s"} below target ${row.targetGrade}.`);
    else if (gap > 0) reasons.push(`Working at ${row.workingGrade}, above target ${row.targetGrade}.`);
    else reasons.push(`Working at target grade ${row.targetGrade}.`);
  } else if (row.workingGrade && !row.targetGrade) {
    reasons.push("No target grade set yet.");
  }
  if (declining) reasons.push("Recent results are declining.");
  if (row.completionRate < 60 && priority !== "evidence") reasons.push(`Only ${row.completionRate}% of set work completed.`);
  if (hasMock && mockTopics.size === 0) {
    reasons.push("Mock is in the working grade, but its questions have no topics yet: tag them in the marking centre (6. Download results).");
  }
  const firstWeak = weakTopics[0];
  if (firstWeak) reasons.push(`Weakest: ${firstWeak.topic} (${firstWeak.pct}%${firstWeak.fromMock ? ", in the mock" : ""}).`);

  return {
    studentId: row.studentId,
    name: row.studentName || "Student",
    classId: row.classId,
    className: row.className,
    qualification,
    board,
    workingGrade: row.workingGrade,
    targetGrade: row.targetGrade,
    gradeGap: gap,
    workingPct: row.workingPercentage,
    trend: row.trend,
    confidence,
    completionRate: row.completionRate,
    hasMock,
    priority,
    reasons,
    weakTopics,
    strongTopics,
  };
}

const ORDER: Record<ActionPriority, number> = { urgent: 0, focus: 1, evidence: 2, stretch: 3, "on-track": 4 };

export function buildActionCentre(rows: TeacherStudentAnalyticsRow[]) {
  // A student in two of the teacher's classes appears once (first class wins).
  const seen = new Set<string>();
  const students = rows
    .filter((row) => (seen.has(row.studentId) ? false : (seen.add(row.studentId), true)))
    .map(buildActionStudent)
    .sort((a, b) => ORDER[a.priority] - ORDER[b.priority] || (a.gradeGap ?? 0) - (b.gradeGap ?? 0) || a.name.localeCompare(b.name));

  const topicMap = new Map<string, TopicGroup>();
  const unitMap = new Map<string, UnitGroup>();
  for (const student of students) {
    for (const topic of student.weakTopics) {
      const key = `${student.board}|${student.qualification}|${topic.topic}`;
      const group = topicMap.get(key) ?? { topic: topic.topic, board: student.board, unit: topic.unit, qualification: student.qualification, students: [], averagePct: 0 };
      group.students.push({ studentId: student.studentId, name: student.name, className: student.className, pct: topic.pct });
      topicMap.set(key, group);

      const unitKey = `${student.board}|${student.qualification}|${topic.unit}`;
      const unit = unitMap.get(unitKey) ?? { unit: topic.unit, board: student.board, qualification: student.qualification, topics: [], students: [], averagePct: 0 };
      if (!unit.topics.includes(topic.topic)) unit.topics.push(topic.topic);
      const existing = unit.students.find((s) => s.studentId === student.studentId);
      if (existing) existing.pct = Math.min(existing.pct, topic.pct);
      else unit.students.push({ studentId: student.studentId, name: student.name, className: student.className, pct: topic.pct });
      unitMap.set(unitKey, unit);
    }
  }
  const average = (list: { pct: number }[]) => (list.length ? Math.round(list.reduce((n, s) => n + s.pct, 0) / list.length) : 0);
  const topicGroups = [...topicMap.values()]
    .map((group) => ({ ...group, averagePct: average(group.students), students: group.students.sort((a, b) => a.pct - b.pct) }))
    .sort((a, b) => b.students.length - a.students.length || a.averagePct - b.averagePct);
  const unitGroups = [...unitMap.values()]
    .map((group) => ({ ...group, averagePct: average(group.students), students: group.students.sort((a, b) => a.pct - b.pct) }))
    .sort((a, b) => a.unit.localeCompare(b.unit));

  const count = (p: ActionPriority) => students.filter((s) => s.priority === p).length;
  return {
    students,
    topicGroups,
    unitGroups,
    summary: {
      total: students.length,
      urgent: count("urgent"),
      focus: count("focus"),
      evidence: count("evidence"),
      stretch: count("stretch"),
      onTrack: count("on-track"),
      withMock: students.filter((s) => s.hasMock).length,
      belowTarget: students.filter((s) => (s.gradeGap ?? 0) < 0).length,
    },
  };
}

export type ActionCentreData = ReturnType<typeof buildActionCentre>;

/* Quick-link builders (kept here so they are tested with the data). */
export function assignHref(studentIds: string[], topic: string) {
  const params = new URLSearchParams({ source: "action-centre", students: studentIds.join(","), topic });
  return `/teacher/assignment-wizard?${params}`;
}
export function quizHref(studentIds: string[], topic: string, qualification: "GCSE" | "A_LEVEL", board: Board = "OCR") {
  const params = new URLSearchParams({
    topic,
    qualification: qualification === "A_LEVEL" ? "A Level" : "GCSE",
    examBoard: board === "EDEXCEL" ? "Pearson Edexcel" : board,
    questionCount: "10",
    students: studentIds.join(","),
    source: "action-centre",
  });
  return `/teacher/quiz-generator?${params}`;
}
export function interventionHref(
  student: Pick<ActionStudent, "studentId" | "name" | "className" | "workingGrade" | "targetGrade" | "hasMock">,
  topic: string,
  evidence?: Pick<ActionTopic, "pct" | "fromMock">,
) {
  const parts: string[] = [];
  if (evidence) parts.push(`${topic}: ${evidence.pct}%${evidence.fromMock ? " in the mock exam" : " across quizzes and set work"}.`);
  if (student.workingGrade && student.targetGrade) parts.push(`Working at ${student.workingGrade} against a target of ${student.targetGrade}.`);
  const params = new URLSearchParams({
    studentId: student.studentId,
    studentName: student.name,
    className: student.className,
    topic,
    source: "action-centre",
  });
  if (parts.length) params.set("reason", parts.join(" "));
  if (evidence) params.set("baseline", String(evidence.pct));
  return `/teacher/interventions?${params}`;
}
