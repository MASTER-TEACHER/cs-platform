import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getStudentAnalytics } from "@/services/studentAnalyticsService";
import {
  getStudentById,
  type StudentDirectoryRecord,
} from "@/services/studentProfileService";

export type InterventionCandidate = {
  student: StudentDirectoryRecord;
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
      return {
        student,
        classId,
        className: classNames.get(classId) || "",
        combinedAverage: avg,
        predictedGrade: analytics.metrics.predictedGrade,
        improvementTrend: trend,
        overdueAssignments: overdue,
        awaitingMarking: analytics.metrics.awaitingMarkingExamAssignments,
        priorityTopic: weak?.topic || "General revision",
        priorityTopicScore: weak?.averageScore || avg,
        recommendation:
          analytics.recommendations[0]?.description ||
          "Continue targeted revision and assessment practice.",
        priority:
          avg < 40 || overdue > 0
            ? "high"
            : avg < 60 || trend < 0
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
