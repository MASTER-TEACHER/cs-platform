// Browser helper: released AI-marked mock results via the server API
// (the underlying collection is server-only by design).

import { auth } from "@/lib/firebase";
import type { ReleasedMock } from "@/lib/analytics/mockEvidence";

async function authedGet(path: string): Promise<ReleasedMock[]> {
  const user = auth.currentUser;
  if (!user) return [];
  const response = await fetch(path, {
    cache: "no-store",
    headers: { Authorization: `Bearer ${await user.getIdToken()}` },
  });
  if (!response.ok) return [];
  const data = (await response.json().catch(() => ({}))) as { results?: ReleasedMock[] };
  return Array.isArray(data.results) ? data.results : [];
}

/** The signed-in student's own released mocks, or one student for a teacher. */
export async function fetchReleasedMocks(studentId?: string): Promise<ReleasedMock[]> {
  const query = studentId && studentId !== auth.currentUser?.uid ? `?${new URLSearchParams({ studentId })}` : "";
  return authedGet(`/api/student/mock-results${query}`).catch(() => []);
}

let teacherCache: { uid: string; at: number; value: Promise<Map<string, ReleasedMock[]>> } | null = null;

/** Every mock this teacher has released, grouped by student (cached 60s). */
export function fetchTeacherReleasedMocks(): Promise<Map<string, ReleasedMock[]>> {
  const uid = auth.currentUser?.uid || "";
  if (teacherCache && teacherCache.uid === uid && Date.now() - teacherCache.at < 60_000) {
    return teacherCache.value;
  }
  const value = authedGet("/api/student/mock-results?scope=teacher")
    .catch(() => [] as ReleasedMock[])
    .then((results) => {
      const byStudent = new Map<string, ReleasedMock[]>();
      for (const result of results) {
        if (!result.studentId) continue;
        const list = byStudent.get(result.studentId) ?? [];
        list.push(result);
        byStudent.set(result.studentId, list);
      }
      return byStudent;
    });
  teacherCache = { uid, at: Date.now(), value };
  return value;
}
