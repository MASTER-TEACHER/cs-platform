"use client";

// Released mock exam results on a student's profile (also shown to their teacher):
// marks and grade against target, weak and strong topics, next steps with practice
// links, every question's mark and feedback, and the student's marked script.

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { buildMarkedPdf, downloadPdf, friendlyError, type MarkedData } from "@/components/marking-centre/MarkedScripts";
import type { StudentResult } from "@/lib/marking/studentResults";
import { unitTitleOf } from "@/lib/question-bank/specReferences";

type Released = StudentResult & { releasedAt: string | null };
const shortTopic = (t: string) => unitTitleOf(t);
const percent = (n: number) => `${Math.round(n * 100)}%`;
const barColour = (p: number) => (p >= 0.7 ? "bg-emerald-500" : p >= 0.5 ? "bg-amber-400" : "bg-red-500");

export default function MockResultsPanel({ studentId }: { studentId?: string }) {
  const { user } = useAuth();
  const [results, setResults] = useState<Released[] | null>(null);
  const [error, setError] = useState("");
  const [scriptBusy, setScriptBusy] = useState("");
  const [scriptStatus, setScriptStatus] = useState("");
  const teacherView = Boolean(studentId);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void (async () => {
      try {
        const query = studentId ? `?${new URLSearchParams({ studentId })}` : "";
        const response = await fetch(`/api/student/mock-results${query}`, { cache: "no-store", headers: { Authorization: `Bearer ${await user.getIdToken()}` } });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Unable to load mock results.");
        if (!cancelled) setResults(data.results as Released[]);
      } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message : "Unable to load mock results."); }
    })();
    return () => { cancelled = true; };
  }, [user, studentId]);

  async function markedScript(examId: string, paperId: string, title: string) {
    if (!user || scriptBusy) return;
    setScriptBusy(`${examId}:${paperId}`); setScriptStatus("Preparing your marked script...");
    try {
      const query = new URLSearchParams({ examId, paperId, ...(studentId ? { studentId } : {}) });
      const response = await fetch(`/api/student/mock-results/script?${query}`, { cache: "no-store", headers: { Authorization: `Bearer ${await user.getIdToken()}` } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to load the script.");
      const { pdf } = await buildMarkedPdf(data as MarkedData, { duplex: false, onStatus: setScriptStatus });
      downloadPdf(pdf, `marked-script-${title.replace(/[^\w-]+/g, "-")}.pdf`);
      setScriptStatus("Downloaded.");
    } catch (e) { setScriptStatus(friendlyError(e)); }
    finally { setScriptBusy(""); }
  }

  if (error) return <section className="rounded-3xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">{error}</section>;
  if (!results) return <section className="rounded-3xl border bg-white p-5 text-sm text-slate-600">Loading mock exam results...</section>;
  if (!results.length) {
    return (
      <section className="rounded-3xl border bg-white p-5">
        <h2 className="text-xl font-black">Mock exam results</h2>
        <p className="mt-2 text-sm text-slate-600">{teacherView ? "No mock results have been released for this student yet." : "Your teacher hasn't released any mock exam results yet."}</p>
      </section>
    );
  }

  return (
    <section className="space-y-5" aria-label="Mock exam results">
      <h2 className="text-2xl font-black">Mock exam results</h2>
      {results.map(r => {
        const gapTone = r.gradeGap === null ? "border-slate-200 bg-slate-50" : r.gradeGap >= 0 ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50";
        return (
          <article key={r.examId} className="space-y-5 rounded-3xl border bg-white p-5 shadow-sm">
            <header>
              <h3 className="text-xl font-black">{r.examTitle}</h3>
              <p className="text-xs text-slate-500">{r.qualification} · candidate {r.candidateCode}{r.releasedAt ? ` · released ${new Date(r.releasedAt).toLocaleDateString()}` : ""}</p>
            </header>

            <p className={`rounded-2xl border p-4 text-sm font-semibold ${gapTone}`}>{r.summary}</p>

            <div className="grid gap-3 sm:grid-cols-4">
              <Tile label="Overall" value={r.complete ? `${r.total}/${r.max}` : "Pending"} sub={r.complete ? percent(r.pct) : "all papers needed"} />
              <Tile label="Grade" value={r.grade ?? "—"} sub={r.grade ? "this mock" : "not available yet"} />
              <Tile label="Target" value={r.targetGrade ?? "Not set"} sub={r.targetGrade ? "set by your teacher" : ""} />
              <Tile label="Against target" value={r.gradeGap === null ? "—" : r.gradeGap === 0 ? "On target" : r.gradeGap > 0 ? `+${r.gradeGap}` : `${r.gradeGap}`}
                sub={r.marksToTarget !== null ? `${r.marksToTarget} mark(s) to target` : r.gradeGap !== null && r.gradeGap > 0 ? "grade(s) above" : ""} />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {r.papers.map(p => (
                <div key={p.paperId} className="flex items-center justify-between gap-3 rounded-2xl border p-3 text-sm">
                  <div><p className="font-semibold">{p.title}</p><p className="text-slate-600">{p.total}/{p.max} ({percent(p.pct)})</p></div>
                  <button type="button" className="rounded-xl border border-indigo-300 px-3 py-2 text-xs font-semibold text-indigo-800 disabled:opacity-50"
                    disabled={Boolean(scriptBusy)} onClick={() => void markedScript(r.examId, p.paperId, `${r.examTitle}-${p.title}`)}>
                    {scriptBusy === `${r.examId}:${p.paperId}` ? "Preparing..." : "Marked script (PDF)"}
                  </button>
                </div>
              ))}
            </div>
            {scriptStatus && <p role="status" className="text-xs text-slate-600">{scriptStatus}</p>}

            {r.topics.some(t => t.topic !== "Not yet tagged") && (
              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <h4 className="mb-2 font-bold">Topics, weakest first</h4>
                  <ul className="space-y-2">
                    {r.topics.filter(t => t.topic !== "Not yet tagged").map(t => (
                      <li key={t.topic} className="text-sm">
                        <div className="flex justify-between gap-2"><span>{shortTopic(t.topic)}</span><span className="font-semibold">{t.got}/{t.max} · {percent(t.pct)}</span></div>
                        <div className="mt-1 h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${barColour(t.pct)}`} style={{ width: `${Math.max(3, Math.round(t.pct * 100))}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3">
                  <h4 className="font-bold">Next steps</h4>
                  {r.nextSteps.length === 0
                    ? <p className="text-sm text-slate-600">No weak topics below 70%. Keep practising mixed questions to stay sharp.</p>
                    : r.nextSteps.map(step => (
                        <div key={step.topic} className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm">
                          <p className="font-semibold">{step.text}</p>
                          {step.tips.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">{step.tips.map(tip => <li key={tip}>{tip}</li>)}</ul>}
                          {step.practice && !teacherView && <Link href={step.practice} className="mt-2 inline-block font-semibold text-indigo-700 underline">Practise this topic →</Link>}
                        </div>
                      ))}
                  {r.strongest.length > 0 && <p className="text-sm text-emerald-800"><strong>Strengths:</strong> {r.strongest.map(t => `${shortTopic(t.topic)} (${percent(t.pct)})`).join(", ")}</p>}
                </div>
              </div>
            )}

            {r.papers.map(p => (
              <details key={p.paperId} className="rounded-2xl border p-3">
                <summary className="cursor-pointer font-semibold">{p.title}: every question and its feedback</summary>
                <div className="mt-3 space-y-2">
                  {p.questions.map(q => (
                    <div key={q.id} className={`rounded-xl border p-3 text-sm ${q.awarded >= q.max ? "border-emerald-200" : q.awarded === 0 ? "border-red-200" : "border-amber-200"}`}>
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="font-semibold">Q{q.id}{q.heading ? `: ${q.heading}` : ""}</p>
                        <p className="font-bold">{q.awarded}/{q.max}</p>
                      </div>
                      {q.topic && <p className="text-xs text-slate-500">{q.topic}</p>}
                      {q.feedback && <p className="mt-1">{q.feedback}</p>}
                      {q.guidance && q.awarded < q.max && <p className="mt-1 text-slate-700"><strong>How to improve:</strong> {q.guidance}</p>}
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </article>
        );
      })}
    </section>
  );
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-2xl font-black">{value}</p>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  );
}
