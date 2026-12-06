// Student mock results: the record a student (and their teacher) sees once the teacher
// releases an exam. Built on the server from teacher-APPROVED marks only. Pure functions
// so the analysis (topics, target comparison, next steps) can be tested.

/** OCR specification sections used to tag questions (and to link practice questions). */
export const SPEC_TOPICS = {
  GCSE: [
    "J277 1.1 Systems architecture",
    "J277 1.2 Memory and storage",
    "J277 1.3 Networks, connections and protocols",
    "J277 1.4 Network security",
    "J277 1.5 Systems software",
    "J277 1.6 Ethical, legal, cultural and environmental impacts",
    "J277 2.1 Algorithms",
    "J277 2.2 Programming fundamentals",
    "J277 2.3 Producing robust programs",
    "J277 2.4 Boolean logic",
    "J277 2.5 Programming languages and IDEs",
  ],
  A_LEVEL: [
    "H446 1.1 Processors, input, output and storage",
    "H446 1.2 Software and software development",
    "H446 1.3 Exchanging data",
    "H446 1.4 Data types, data structures and algorithms",
    "H446 1.5 Legal, moral, cultural and ethical issues",
    "H446 2.1 Elements of computational thinking",
    "H446 2.2 Problem solving and programming",
    "H446 2.3 Algorithms",
  ],
} as const;

export function topicsFor(qualification: string): readonly string[] {
  return /a[\s-]*level|\bAS\b|H446/i.test(qualification) ? SPEC_TOPICS.A_LEVEL : SPEC_TOPICS.GCSE;
}

/** "J277 1.2 Memory and storage" -> "J277 1.2" (used to find practice questions). */
export function specCode(topic: string): string | null {
  const m = /^(J277|H446)\s+(\d\.\d)\b/.exec(topic.trim());
  return m ? `${m[1]} ${m[2]}` : null;
}

const GCSE_GRADES = ["9", "8", "7", "6", "5", "4", "3", "2", "1", "U"];
const A_LEVEL_GRADES = ["A*", "A", "B", "C", "D", "E", "U"];
function ladder(grade: string): string[] {
  return A_LEVEL_GRADES.includes(grade.toUpperCase()) && !/^\d$/.test(grade) ? A_LEVEL_GRADES : GCSE_GRADES;
}

/** Positive = grades above target, negative = below, 0 = on target, null = not comparable. */
export function gradeGap(grade: string | null, target: string | null): number | null {
  if (!grade || !target) return null;
  const g = grade.trim().toUpperCase(), t = target.trim().toUpperCase();
  const scale = ladder(t);
  const gi = scale.indexOf(g), ti = scale.indexOf(t);
  return gi < 0 || ti < 0 ? null : ti - gi;
}

export type ResultQuestion = { id: string; heading?: string; topic?: string; awarded: number; max: number; feedback?: string; guidance?: string };
export type ResultPaper = { paperId: string; title: string; questions: ResultQuestion[] };
export type Boundary = { grade: string; minimum: number };
export type SnapshotInput = {
  examId: string; examTitle: string; qualification: string; candidateCode: string;
  papers: ResultPaper[];
  /** Combined-exam boundaries (all papers); empty when grading is not set up. */
  boundaries: Boundary[];
  /** Number of papers in the exam (results are partial until all are approved). */
  paperCount: number;
  targetGrade: string | null;
};

export type TopicResult = { topic: string; got: number; max: number; pct: number; questions: string[] };
export type NextStep = { topic: string; text: string; practice: string | null; tips: string[] };

const pct = (got: number, max: number) => (max ? got / max : 0);

export function buildStudentResult(input: SnapshotInput) {
  const papers = input.papers.map(p => {
    const total = p.questions.reduce((n, q) => n + q.awarded, 0);
    const max = p.questions.reduce((n, q) => n + q.max, 0);
    return { ...p, total, max, pct: pct(total, max) };
  });
  const complete = papers.length === input.paperCount && papers.length > 0;
  const total = papers.reduce((n, p) => n + p.total, 0);
  const max = papers.reduce((n, p) => n + p.max, 0);
  const sorted = [...input.boundaries].sort((a, b) => b.minimum - a.minimum);
  const grade = complete && sorted.length ? (sorted.find(b => total >= b.minimum)?.grade ?? "U") : null;
  const gap = gradeGap(grade, input.targetGrade);
  const targetBoundary = input.targetGrade ? sorted.find(b => b.grade.toUpperCase() === input.targetGrade!.toUpperCase()) : undefined;
  const marksToTarget = complete && targetBoundary && total < targetBoundary.minimum ? targetBoundary.minimum - total : null;

  // Topics across all released papers.
  const byTopic = new Map<string, TopicResult>();
  for (const p of papers) for (const q of p.questions) {
    const topic = q.topic?.trim() || "Not yet tagged";
    const t = byTopic.get(topic) ?? { topic, got: 0, max: 0, pct: 0, questions: [] };
    t.got += q.awarded; t.max += q.max; t.questions.push(`${papers.length > 1 ? `${p.title} ` : ""}Q${q.id}`);
    byTopic.set(topic, t);
  }
  const topics = [...byTopic.values()].map(t => ({ ...t, pct: pct(t.got, t.max) })).sort((a, b) => a.pct - b.pct || b.max - a.max);
  const tagged = topics.filter(t => t.topic !== "Not yet tagged");
  const weakest = tagged.filter(t => t.pct < 0.7).slice(0, 3);
  const strongest = [...tagged].reverse().filter(t => t.pct >= 0.6).slice(0, 2);

  // Next steps: one per weak topic, using the teacher-approved guidance from the
  // questions where the most marks were dropped in that topic.
  const nextSteps: NextStep[] = weakest.map(t => {
    const dropped = papers.flatMap(p => p.questions.filter(q => (q.topic?.trim() || "") === t.topic).map(q => ({ q, lost: q.max - q.awarded, paper: p.title })))
      .filter(x => x.lost > 0).sort((a, b) => b.lost - a.lost).slice(0, 3);
    const where = dropped.map(x => `${papers.length > 1 ? `${x.paper} ` : ""}Q${x.q.id}`).join(", ");
    const tips = [...new Set(dropped.map(x => (x.q.guidance || "").trim()).filter(Boolean).map(s => s.length > 220 ? `${s.slice(0, 217)}…` : s))].slice(0, 3);
    const code = specCode(t.topic);
    return {
      topic: t.topic,
      text: `Revise ${t.topic.replace(/^(J277|H446)\s+\d\.\d\s+/, "")}: you gained ${t.got} of ${t.max} marks (${Math.round(t.pct * 100)}%).${where ? ` Most marks were dropped on ${where}.` : ""}`,
      practice: code ? `/student-question-bank?spec=${encodeURIComponent(code)}` : null,
      tips,
    };
  });

  let summary: string;
  if (!complete) summary = "Some papers are not released yet, so your overall grade will appear when all papers are marked.";
  else if (gap === null) summary = grade ? `Your grade is ${grade}.` : "Your overall mark is shown below.";
  else if (gap > 0) summary = `Your grade ${grade} is above your target of ${input.targetGrade}. Keep going: aim to secure your weaker topics.`;
  else if (gap === 0) summary = `Your grade ${grade} meets your target of ${input.targetGrade}. Focus on your weaker topics to move up.`;
  else summary = `Your grade ${grade} is ${-gap} grade${gap === -1 ? "" : "s"} below your target of ${input.targetGrade}.${marksToTarget !== null ? ` You need about ${marksToTarget} more mark${marksToTarget === 1 ? "" : "s"} to reach it.` : ""} The next steps below show where those marks are.`;

  return {
    examId: input.examId, examTitle: input.examTitle, qualification: input.qualification, candidateCode: input.candidateCode,
    papers: papers.map(p => ({ paperId: p.paperId, title: p.title, total: p.total, max: p.max, pct: p.pct, questions: p.questions })),
    complete, total, max, pct: pct(total, max), grade, targetGrade: input.targetGrade, gradeGap: gap, marksToTarget,
    topics, weakest, strongest, nextSteps, summary,
  };
}
export type StudentResult = ReturnType<typeof buildStudentResult>;
