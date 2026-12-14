import {
  A_LEVEL_INDICATIVE_BOUNDARIES,
  GCSE_INDICATIVE_BOUNDARIES,
} from "@/data/analytics/gradeBoundaries";
import type { Qualification } from "@/types/user";

/*
 * These bands are an internal learning-progress heuristic only.
 *
 * They are deliberately NOT described as official examination grade
 * boundaries. Real grade boundaries vary by board, paper and series.
 */
export function indicativeGradeFromPercentage(
  percentage: number,
  qualification: Qualification | "" | undefined,
): string {
  const value = Math.max(
    0,
    Math.min(100, Math.round(percentage)),
  );

  // One set of bands across the platform (calibrated to recent OCR series).
  const set =
    qualification === "A_LEVEL"
      ? A_LEVEL_INDICATIVE_BOUNDARIES
      : GCSE_INDICATIVE_BOUNDARIES;
  const grade = [...set.boundaries]
    .sort((a, b) => b.minimumPercentage - a.minimumPercentage)
    .find((band) => value >= band.minimumPercentage)?.grade;

  if (qualification === "A_LEVEL") return grade || "U";
  // GCSE progress views have always shown 1 as the lowest band.
  return !grade || grade === "U" ? "1" : grade;
}

export function isIndicativeGradeForQualification(
  grade: string,
  qualification: Qualification | "" | undefined,
): boolean {
  if (qualification === "A_LEVEL") {
    return ["A*", "A", "B", "C", "D", "E", "U"].includes(
      grade,
    );
  }

  return ["9", "8", "7", "6", "5", "4", "3", "2", "1"].includes(
    grade,
  );
}
