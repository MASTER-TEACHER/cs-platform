"use client";

// Preview and create a different intervention plan for every selected
// student, built from their mock results, feedback and platform performance.
// Nothing is created until the teacher presses Create.

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ActionStudent } from "@/lib/analytics/actionCentre";
import { planForStudents, type StudentPlan } from "@/lib/analytics/interventionPlanner";
import type { MatchableLesson } from "@/lib/lessons/match";
import type { ReleasedMock } from "@/lib/analytics/mockEvidence";
import { fetchTeacherReleasedMocks } from "@/services/analytics/mockResultsClient";
import { createTailoredIntervention, getTeacherInterventionKeys } from "@/services/interventionService";
import { captureInterventionBaseline } from "@/services/analytics/interventionImpactService";

const STEP_ICON: Record<string, string> = { lesson: "📘", quiz: "⚡", exam: "📝", review: "✅" };
const PRIORITY_STYLE: Record<string, string> = {
  high: "bg-red-100 text-red-800",
  medium: "bg-amber-100 text-amber-900",
  low: "bg-emerald-100 text-emerald-800",
};

type Result = { created: number; duplicates: number; failed: string[] };

export default function TailoredInterventionsModal({
  students,
  teacherId,
  teacherName,
  onClose,
  onDone,
  library = [],
}: {
  students: ActionStudent[];
  teacherId: string;
  teacherName: string;
  onClose: () => void;
  onDone: () => void;
  library?: MatchableLesson[];
}) {
  const [mocks, setMocks] = useState<Map<string, ReleasedMock[]> | null>(null);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [dueShift, setDueShift] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchTeacherReleasedMocks()
      .catch(() => new Map<string, ReleasedMock[]>())
      .then((map) => !cancelled && setMocks(map));
    return () => { cancelled = true; };
  }, []);

  const plans: StudentPlan[] = useMemo(() => (mocks ? planForStudents(students, mocks, library) : []), [students, mocks, library]);
  const chosenItems = plans.flatMap((p) => p.items.filter((i) => !excluded.has(i.key)).map((item) => ({ plan: p, item })));
  const planned = plans.filter((p) => p.items.length);
  const skipped = plans.filter((p) => !p.items.length);

  const create = async () => {
    setRunning(true);
    setProgress(0);
    const outcome: Result = { created: 0, duplicates: 0, failed: [] };
    let existing: { studentId: string; topic: string; status: string }[] = [];
    try {
      existing = await getTeacherInterventionKeys(teacherId);
    } catch {
      existing = [];
    }
    for (let i = 0; i < chosenItems.length; i++) {
      const { plan, item } = chosenItems[i];
      try {
        const due = new Date();
        due.setDate(due.getDate() + item.dueInDays + dueShift);
        const id = await createTailoredIntervention({
          teacherId,
          teacherName,
          studentId: plan.studentId,
          studentName: plan.name,
          classId: plan.classId,
          className: plan.className,
          title: item.title,
          topic: item.topic,
          reason: item.reason,
          priority: item.priority,
          baselineScore: item.pct,
          dueDate: due,
          steps: item.steps,
          existing,
        });
        if (id) {
          outcome.created++;
          // Record where the student is now, so the Interventions page can measure improvement.
          try {
            await captureInterventionBaseline({ interventionId: id, teacherId, studentId: plan.studentId, topic: item.topic });
          } catch (baselineError) {
            console.error("Intervention created but its baseline was not recorded:", baselineError);
          }
          existing.push({ studentId: plan.studentId, topic: item.topic, status: "active" });
        } else outcome.duplicates++;
      } catch {
        outcome.failed.push(`${plan.name}: ${item.topic}`);
      }
      setProgress(i + 1);
    }
    setResult(outcome);
    setRunning(false);
    onDone();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4" onClick={() => !running && onClose()}>
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col rounded-3xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Tailored interventions">
        <div className="border-b p-6">
          <h2 className="text-2xl font-black">Tailored interventions</h2>
          <p className="mt-1 text-sm text-slate-600">
            Each student gets their own plan, built from their mock results and feedback, quizzes and set work. Weaker topics get a lesson to re-learn, a
            retrieval quiz and exam questions; topics that are nearly secure get practice only. Students above target get a stretch task. Check the
            plans, untick anything you don&apos;t want, then create.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!mocks ? (
            <p className="text-sm text-slate-500">Building plans from mock results and performance…</p>
          ) : result ? (
            <div className="space-y-3">
              <p className="text-lg font-black text-emerald-800">✓ {result.created} intervention{result.created === 1 ? "" : "s"} created.</p>
              {result.duplicates > 0 && <p className="text-sm text-slate-600">{result.duplicates} skipped because the student already has an active intervention on that topic.</p>}
              {result.failed.length > 0 && <p className="text-sm text-red-700">Could not create: {result.failed.join("; ")}. Try again.</p>}
              <p className="text-sm text-slate-600">Students see their steps on their revision plan. Track progress on the Interventions page.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {planned.map((plan) => {
                const isOpen = open === plan.studentId;
                const included = plan.items.filter((i) => !excluded.has(i.key)).length;
                return (
                  <div key={plan.studentId} className="rounded-2xl border border-slate-200">
                    <button type="button" onClick={() => setOpen(isOpen ? null : plan.studentId)} className="flex w-full items-start justify-between gap-3 p-4 text-left">
                      <span>
                        <span className="block font-black">{plan.name} <span className="font-semibold text-slate-500">· {plan.className}</span></span>
                        <span className="block text-sm text-slate-600">{plan.summary}</span>
                      </span>
                      <span className="shrink-0 text-sm font-bold text-teal-700">{included}/{plan.items.length} {isOpen ? "▲" : "▼"}</span>
                    </button>
                    {isOpen && (
                      <div className="space-y-3 border-t p-4">
                        {plan.items.map((item) => (
                          <div key={item.key} className={`rounded-xl border p-4 ${excluded.has(item.key) ? "opacity-50" : ""}`}>
                            <label className="flex items-start gap-3">
                              <input
                                type="checkbox"
                                className="mt-1 h-4 w-4"
                                checked={!excluded.has(item.key)}
                                onChange={() => setExcluded((x) => { const n = new Set(x); if (n.has(item.key)) n.delete(item.key); else n.add(item.key); return n; })}
                              />
                              <span className="flex-1">
                                <span className="flex flex-wrap items-center gap-2">
                                  <strong>{item.title}</strong>
                                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${PRIORITY_STYLE[item.priority]}`}>{item.priority}</span>
                                  {item.fromMock && <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700">from mock</span>}
                                  <span className="text-xs text-slate-500">due in {item.dueInDays + dueShift} days</span>
                                </span>
                                <span className="mt-1 block text-sm text-slate-600">{item.reason}</span>
                              </span>
                            </label>
                            <ol className="mt-3 space-y-2 pl-7">
                              {item.steps.map((step, i) => (
                                <li key={i} className="text-sm">
                                  <span className="mr-1">{STEP_ICON[step.type]}</span>
                                  <strong>{step.title}</strong>
                                  <span className="block pl-6 text-slate-600">{step.description}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              {skipped.length > 0 && (
                <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                  <strong>No plan for {skipped.length} student{skipped.length === 1 ? "" : "s"}:</strong>
                  <ul className="mt-1 list-disc pl-5">
                    {skipped.map((p) => <li key={p.studentId}>{p.name}: {p.skipped}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t p-5">
          {result ? (
            <>
              <Link href="/teacher/interventions" className="rounded-xl border px-4 py-2 font-bold">Open Interventions</Link>
              <button type="button" onClick={onClose} className="rounded-xl bg-slate-900 px-5 py-2 font-black text-white">Done</button>
            </>
          ) : (
            <>
              <label className="text-sm font-bold text-slate-600">
                Due dates{" "}
                <select value={dueShift} onChange={(e) => setDueShift(Number(e.target.value))} className="ml-1 rounded-lg border px-2 py-1" disabled={running}>
                  <option value={0}>As suggested (7–14 days)</option>
                  <option value={7}>One week later</option>
                  <option value={-3}>Three days sooner</option>
                </select>
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={onClose} disabled={running} className="rounded-xl border px-4 py-2 font-bold">Cancel</button>
                <button
                  type="button"
                  disabled={running || !chosenItems.length || !mocks}
                  onClick={() => void create()}
                  className="rounded-xl bg-teal-600 px-5 py-2 font-black text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  {running
                    ? `Creating ${progress}/${chosenItems.length}…`
                    : `Create ${chosenItems.length} intervention${chosenItems.length === 1 ? "" : "s"} for ${new Set(chosenItems.map((c) => c.plan.studentId)).size} student${new Set(chosenItems.map((c) => c.plan.studentId)).size === 1 ? "" : "s"}`}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
