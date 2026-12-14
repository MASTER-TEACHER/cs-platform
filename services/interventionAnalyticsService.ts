import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { latestMockSummary, type ReleasedMock } from "@/lib/analytics/mockEvidence";
import { fetchTeacherReleasedMocks } from "@/services/analytics/mockResultsClient";
import { getStudentAnalytics } from "@/services/studentAnalyticsService";
import {
  getStudentById,
  type StudentDirectoryRecord,
} from "@/services/studentProfileService";

export type InterventionCandidate = {
  student: StudentDirectoryRecord;
  /** Released AI-marked mock evidence, when the student has one. */
  mock: {
    examTitle: string;
    pct: number | null;
    grade: string | null;
    targetGrade: string | null;
    weakTopics: { topic: string; pct: number }[];
  } | null;
  classId: string;
  className: string;
  combinedAverage: number;
  predictedGrade: string;
  improvementTrend: number;
  overdueAssignments: number;
  awaitingMarking: number;
  priorityTopic: string;
  priorityTopicScore: number;
  recommendation: string;
  priority: "high" | "medium" | "low";
};

export async function getInterventionCandidates(
  teacherId: string,
): Promise<InterventionCandidate[]> {
  if (!teacherId.trim()) return [];
  const id = teacherId.trim();
  // Owned and co-taught classes. A failed query never blanks the page.
  const classSnaps = await Promise.allSettled([
    getDocs(query(collection(db, "classes"), where("teacherId", "==", id))),
    getDocs(query(collection(db, "classes"), where("coTeacherIds", "array-contains", id))),
  ]);
  const classDocs = classSnaps.flatMap((result) =>
    result.status === "fulfilled" ? result.value.docs : [],
  );
  if (!classDocs.length) {
    const failure = classSnaps.find((result) => result.status === "rejected");
    if (failure && failure.status === "rejected") throw failure.reason;
  }
  const activeClasses = classDocs.filter((d) => d.data().status !== "archived");
  const classNames = new Map(
    activeClasses.map((d) => [
      d.id,
      typeof d.data().name === "string" ? d.data().name : "Class",
    ]),
  );
  const classIds = new Set(classNames.keys());

  /*
   * Previously this called getAllStudents() without a school, which always
   * returned an empty list - so there was nothing for search to find.
   * Students now come straight from the teacher's class rosters.
   */
  const rosterIds = new Set<string>();
  for (const d of activeClasses) {
    const ids = d.data().studentIds;
    if (Array.isArray(ids)) ids.forEach((sid) => typeof sid === "string" && sid && rosterIds.add(sid));
  }
  const loadedStudents = await Promise.all(
    [...rosterIds].map((sid) => getStudentById(sid).catch(() => null)),
  );
  const students = loadedStudents.filter(
    (student): student is NonNullable<typeof student> => Boolean(student),
  );
  // Make sure roster membership counts even when the profile's classIds lags.
  for (const student of students) {
    for (const d of activeClasses) {
      const ids = d.data().studentIds;
      if (Array.isArray(ids) && ids.includes(student.uid) && !student.classIds.includes(d.id)) {
        student.classIds.push(d.id);
      }
    }
  }
  // Released mocks for this teacher's students (one request for everyone).
  const mocksByStudent = await fetchTeacherReleasedMocks().catch(
    () => new Map<string, ReleasedMock[]>(),
  );

  const candidates = await Promise.all(
    students.map(async (student) => {
      const analytics = await getStudentAnalytics(student.uid, id).catch((error) => {
        console.warn("[Interventions] analytics unavailable for a student:", error);
        return null;
      });
      if (!analytics) return null;
      const weak = analytics.weakestTopics[0];
      const classId = student.classIds.find((id) => classIds.has(id)) || "";
      const avg = analytics.metrics.combinedAssessmentAverage;
      const overdue = analytics.metrics.overdueAssignments;
      const trend = analytics.metrics.improvementTrend;
      const mock = latestMockSummary(mocksByStudent.get(student.uid) ?? []);
      const mockWeak = mock?.weakTopics[0];
      const mockBehind = (mock?.gradeGap ?? 0) <= -2 || (mockWeak?.pct ?? 100) < 40;

      /*
       * A full mock paper is stronger evidence than short quizzes, so its
       * weakest topic leads the recommendation. Overdue work is still noted.
       */
      const recommendationParts: string[] = [];
      if (mock) {
        const gradeText = mock.grade
          ? ` (grade ${mock.grade}${mock.targetGrade ? ` vs target ${mock.targetGrade}` : ""})`
          : "";
        recommendationParts.push(
          `${mock.examTitle}: ${mock.pct ?? "-"}%${gradeText}.`,
        );
        if (mock.weakTopics.length) {
          recommendationParts.push(
            `Weakest in the mock: ${mock.weakTopics.map((t) => `${t.topic} ${t.pct}%`).join(", ")}.`,
          );
        } else if (mock.untagged) {
          recommendationParts.push("Tag the mock's question topics in the marking centre to see weak areas.");
        }
      }
      if (overdue > 0) {
        recommendationParts.push(`${overdue} assignment${overdue === 1 ? " is" : "s are"} overdue.`);
      }
      if (!recommendationParts.length) {
        recommendationParts.push(
          analytics.recommendations[0]?.description ||
            "Continue targeted revision and assessment practice.",
        );
      }

      return {
        student,
        mock: mock
          ? { examTitle: mock.examTitle, pct: mock.pct, grade: mock.grade, targetGrade: mock.targetGrade, weakTopics: mock.weakTopics }
          : null,
        classId,
        className: classNames.get(classId) || "",
        combinedAverage: avg,
        predictedGrade: mock?.grade || analytics.metrics.predictedGrade,
        improvementTrend: trend,
        overdueAssignments: overdue,
        awaitingMarking: analytics.metrics.awaitingMarkingExamAssignments,
        priorityTopic: mockWeak?.topic || weak?.topic || "General revision",
        priorityTopicScore: mockWeak?.pct ?? weak?.averageScore ?? avg,
        recommendation: recommendationParts.join(" "),
        priority:
          mockBehind || avg < 40 || overdue > 0
            ? "high"
            : avg < 60 || trend < 0 || (mockWeak?.pct ?? 100) < 60
              ? "medium"
              : "low",
      } satisfies InterventionCandidate;
    }),
  );
  const weight = { high: 0, medium: 1, low: 2 };
  return candidates
    .filter((item): item is InterventionCandidate => item !== null)
    .sort(
      (a, b) =>
        weight[a.priority] - weight[b.priority] ||
        a.combinedAverage - b.combinedAverage,
    );
}
