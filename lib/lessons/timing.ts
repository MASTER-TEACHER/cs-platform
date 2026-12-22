// How a lesson of N minutes is split into slides. Shared by the AI builder
// form (shows "≈ 12 slides") and the server prompt, so what the teacher
// sees is what the AI is asked for. Pure.

export const LESSON_LENGTHS = [30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100, 110, 120] as const;
export const DEFAULT_LESSON_MINUTES = 50;

export type PlanSection = { key: string; label: string; minutes: number; slides: number };
export type LessonPlan = { minutes: number; slides: number; sections: PlanSection[] };

export function clampMinutes(value: unknown): number {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n > 0 ? Math.min(120, Math.max(30, n)) : DEFAULT_LESSON_MINUTES;
}

export function lessonPlan(rawMinutes: number): LessonPlan {
  const minutes = clampMinutes(rawMinutes);
  const hingeCount = minutes >= 45 ? 2 : 1;
  const fixed: PlanSection[] = [
    { key: "doNow", label: "Do Now", minutes: 5, slides: 1 },
    { key: "objectives", label: "Today's learning", minutes: 1, slides: 1 },
    { key: "hinge", label: "Hinge questions", minutes: 2 * hingeCount, slides: hingeCount },
    ...(minutes >= 45 ? [{ key: "match", label: "Key term match", minutes: 4, slides: 1 }] : []),
    ...(minutes >= 40 ? [{ key: "wheel", label: "Spin the wheel", minutes: 3, slides: 1 }] : []),
    { key: "exit", label: "Exit ticket", minutes: 3, slides: 1 },
  ];
  const left = minutes - fixed.reduce((t, s) => t + s.minutes, 0);
  const teachMinutes = Math.round(left * 0.55);
  const taskMinutes = left - teachMinutes;
  const teach: PlanSection = { key: "teach", label: "Teaching and checks", minutes: teachMinutes, slides: Math.min(14, Math.max(3, Math.round(teachMinutes / 4))) };
  const task: PlanSection = { key: "task", label: "Practice task", minutes: taskMinutes, slides: taskMinutes > 15 ? 2 : 1 };
  const byKey = new Map([...fixed, teach, task].map((s) => [s.key, s]));
  const order = ["doNow", "objectives", "teach", "hinge", "match", "task", "wheel", "exit"];
  const sections = order.map((k) => byKey.get(k)).filter((s): s is PlanSection => Boolean(s));
  return { minutes, slides: sections.reduce((t, s) => t + s.slides, 0), sections };
}

/** The plan as instructions for the AI. */
export function planForPrompt(plan: LessonPlan): string {
  const lines = plan.sections.map((s) => `- ${s.label}: ${s.slides} slide${s.slides === 1 ? "" : "s"}, about ${s.minutes} min in total`);
  return `The lesson lasts exactly ${plan.minutes} minutes. Make exactly ${plan.slides} slides, split like this:\n${lines.join("\n")}\nActivity minutes across all slides must add up to no more than ${plan.minutes}.`;
}

/** Scale activity timers down if the AI's timings add up to more than the lesson. */
export function fitTimersToLength<T extends { activity?: { mode: string; minutes?: number } }>(slides: T[], minutes: number): T[] {
  const total = slides.reduce((t, s) => t + (s.activity?.minutes ?? 0), 0);
  if (total <= minutes || total === 0) return slides;
  const factor = minutes / total;
  return slides.map((s) =>
    s.activity?.minutes ? { ...s, activity: { ...s.activity, minutes: Math.max(1, Math.floor(s.activity.minutes * factor)) } } : s,
  );
}
