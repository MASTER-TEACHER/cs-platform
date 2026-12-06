import "server-only";
import { createHash } from "node:crypto";
import type { DocumentReference } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebaseAdmin";
import { buildStudentResult, type StudentResult } from "@/lib/marking/studentResults";

// Linking anonymous candidate codes to CS Master student accounts, and the released
// copy of each student's results. The marking centre itself never stores names: links
// hold only account IDs, and names are read from the teacher's own classes when shown.

export const releasedCollection = adminDb.collection("studentMockResults");
export const releasedId = (examId: string, studentId: string) => `${examId}__${studentId}`;

const clean = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Students in the teacher's classes at their school, with display names. */
export async function teacherStudents(teacherId: string, schoolId: string) {
  if (!schoolId) return [];
  const classes = await adminDb.collection("classes").where("teacherId", "==", teacherId).get();
  const byId = new Map<string, { studentId: string; name: string; classes: string[] }>();
  for (const doc of classes.docs) {
    const c = doc.data();
    if (clean(c.schoolId) !== schoolId) continue;
    const className = clean(c.name) || clean(c.className) || "Class";
    for (const id of Array.isArray(c.studentIds) ? c.studentIds : []) {
      if (typeof id !== "string" || !id.trim()) continue;
      const entry = byId.get(id) ?? { studentId: id, name: "", classes: [] };
      entry.classes.push(className);
      byId.set(id, entry);
    }
  }
  const profiles = await Promise.all([...byId.keys()].map(id => adminDb.collection("users").doc(id).get()));
  for (const p of profiles) {
    const v = p.data() ?? {};
    const entry = byId.get(p.id)!;
    if (!p.exists || clean(v.schoolId) !== schoolId) { byId.delete(p.id); continue; }
    const firstLast = [clean(v.firstName), clean(v.lastName)].filter(Boolean).join(" ");
    entry.name = clean(v.name) || clean(v.displayName) || clean(v.fullName) || firstLast || "Unnamed student";
  }
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** True when the teacher teaches this student (a class of theirs at their school lists them). */
export async function teachesStudent(teacherId: string, schoolId: string, studentId: string): Promise<boolean> {
  if (!schoolId || !studentId) return false;
  const classes = await adminDb.collection("classes").where("teacherId", "==", teacherId).get();
  return classes.docs.some(d => clean(d.data().schoolId) === schoolId && Array.isArray(d.data().studentIds) && d.data().studentIds.includes(studentId));
}

type Q = { id: string; maxMarks: number };

/**
 * Builds each linked student's results from APPROVED reviews for the current approved
 * question structures (the same rule the results page uses).
 */
export async function buildReleasedResults(examRef: DocumentReference, links: Record<string, string>) {
  const exam = (await examRef.get()).data() ?? {};
  const papers = (Array.isArray(exam.papers) ? exam.papers : []) as { id: string; title?: string }[];
  const structures = await Promise.all(papers.map(p => examRef.collection("paperStructures").doc(p.id).get()));
  const reviews = await examRef.collection("markingReviews").limit(3000).get();
  const reviewMap = new Map(reviews.docs.map(d => [d.id, d.data()]));
  const mappings = (exam.qlaTopicMappings && typeof exam.qlaTopicMappings === "object" ? exam.qlaTopicMappings : {}) as Record<string, string>;
  const approved = structures.map(s => s.data()?.status === "approved" && Array.isArray(s.data()?.questions) ? s.data()! : null);
  const maximum = approved.reduce((n, s) => n + (s ? Number(s.totalMarks ?? 0) : 0), 0);
  const allApproved = approved.every(Boolean);
  const boundaries = allApproved && Array.isArray(exam.gradingBoundaries) && exam.gradingMaximum === maximum ? exam.gradingBoundaries as { grade: string; minimum: number }[] : [];
  const hashes = approved.map(s => (s ? createHash("sha256").update(JSON.stringify(s.questions)).digest("hex") : ""));
  const qualification = String(exam.qualificationLevel ?? "");

  const out: { studentId: string; candidateCode: string; result: StudentResult }[] = [];
  for (const [code, studentId] of Object.entries(links)) {
    if (!studentId) continue;
    const resultPapers = [];
    for (let i = 0; i < papers.length; i++) {
      const s = approved[i];
      const r = reviewMap.get(`${papers[i].id}_${code}`);
      if (!s || !r || r.status !== "approved" || r.structureHash !== hashes[i] || !Array.isArray(r.marks)) continue;
      const headings = (s.questionHeadings ?? {}) as Record<string, string>;
      const marks = new Map((r.marks as { questionId: string; awardedMarks: number; feedback?: string; improvementGuidance?: string }[]).map(m => [m.questionId, m]));
      resultPapers.push({
        paperId: papers[i].id, title: papers[i].title || papers[i].id,
        questions: (s.questions as Q[]).map(q => {
          const m = marks.get(q.id);
          return { id: q.id, max: q.maxMarks, awarded: Number(m?.awardedMarks) || 0, heading: headings[q.id], topic: mappings[`${papers[i].id}::${q.id}`],
            feedback: m?.feedback ?? "", guidance: m?.improvementGuidance ?? "" };
        }),
      });
    }
    if (!resultPapers.length) continue; // nothing approved for this student yet
    const target = (await adminDb.collection("studentTargets").doc(studentId).get()).data();
    out.push({ studentId, candidateCode: code, result: buildStudentResult({
      examId: examRef.id, examTitle: String(exam.title ?? "Mock exam"), qualification, candidateCode: code,
      papers: resultPapers, boundaries, paperCount: papers.length,
      targetGrade: typeof target?.targetGrade === "string" && target.targetGrade.trim() ? target.targetGrade.trim().toUpperCase() : null,
    }) });
  }
  return out;
}
