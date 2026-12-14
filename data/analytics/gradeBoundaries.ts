import type {
  AnalyticsQualification,
  GradeBoundarySet,
  GradeLabel,
} from "@/types/analytics";

/*
 * IMPORTANT:
 * These are CS Master indicative percentage bands. They are NOT the
 * boundaries for any future series.
 *
 * They are calibrated to recent OCR overall boundaries so a working grade
 * reads like a real grade rather than a simple 90/80/70 ladder:
 *
 *   GCSE J277 (160 marks): average of June 2024, 2025 and 2026.
 *     9 139  8 130  7 121  6 106  5 91  4 76  3 55  2 35  1 16
 *   A Level H446 exam papers 1 + 2 (280 marks), June 2026
 *   (NEA excluded because platform evidence is exam-style):
 *     A* 226  A 198  B 167  C 137  D 107  E 78
 *
 * Teacher-entered boundaries on a marked mock always take priority for that
 * mock's own grade. These bands are the fallback for everything else.
 */
export const GCSE_INDICATIVE_BOUNDARIES: GradeBoundarySet = {
  id: "cs-master-gcse-ocr-calibrated-v2",
  title: "CS Master GCSE bands (calibrated to OCR J277 2024-2026)",
  qualification: "GCSE",
  source: "indicative",
  boundaries: [
    { grade: "9", minimumPercentage: 87 },
    { grade: "8", minimumPercentage: 81 },
    { grade: "7", minimumPercentage: 76 },
    { grade: "6", minimumPercentage: 66 },
    { grade: "5", minimumPercentage: 57 },
    { grade: "4", minimumPercentage: 47 },
    { grade: "3", minimumPercentage: 35 },
    { grade: "2", minimumPercentage: 22 },
    { grade: "1", minimumPercentage: 10 },
    { grade: "U", minimumPercentage: 0 },
  ],
};

export const A_LEVEL_INDICATIVE_BOUNDARIES: GradeBoundarySet = {
  id: "cs-master-alevel-ocr-calibrated-v2",
  title: "CS Master A Level bands (calibrated to OCR H446 2026 exam papers)",
  qualification: "A_LEVEL",
  source: "indicative",
  boundaries: [
    { grade: "A*", minimumPercentage: 81 },
    { grade: "A", minimumPercentage: 71 },
    { grade: "B", minimumPercentage: 60 },
    { grade: "C", minimumPercentage: 49 },
    { grade: "D", minimumPercentage: 38 },
    { grade: "E", minimumPercentage: 28 },
    { grade: "U", minimumPercentage: 0 },
  ],
};

export function getDefaultBoundarySet(
  qualification: AnalyticsQualification,
): GradeBoundarySet {
  return qualification === "A_LEVEL"
    ? A_LEVEL_INDICATIVE_BOUNDARIES
    : GCSE_INDICATIVE_BOUNDARIES;
}

export function getGradeOrder(
  qualification: AnalyticsQualification,
): GradeLabel[] {
  return qualification === "A_LEVEL"
    ? ["U", "E", "D", "C", "B", "A", "A*"]
    : ["U", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
}
