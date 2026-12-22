"use client";

// LESSON LIBRARY: upload PowerPoints (one or many), build lessons with AI,
// present them with a clicker, and share them with classes for revision.

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Card from "@/components/ui/Card";
import {
  deleteLesson,
  generateLesson,
  listLessons,
  updateLesson,
  uploadPowerPoint,
  type LessonSummary,
} from "@/lib/lessons/client";
import { topicsFor } from "@/lib/marking/studentResults";
import { DEFAULT_LESSON_MINUTES, LESSON_LENGTHS, lessonPlan } from "@/lib/lessons/timing";

type Board = "OCR" | "AQA" | "EDEXCEL";
type Qual = "GCSE" | "A_LEVEL";
type Job = { name: string; status: string; state: "waiting" | "working" | "done" | "error"; id?: string; warnings?: string[] };

const BOARD_LABEL: Record<string, string> = { OCR: "OCR", AQA: "AQA", EDEXCEL: "Edexcel" };
const qualLabel = (q: string) => (q === "A_LEVEL" ? "A Level" : "GCSE");

function unitsFor(board: Board, qual: Qual) {
  const hint = board === "AQA" ? "AQA" : board === "EDEXCEL" ? "Edexcel" : "OCR";
  return topicsFor(qual === "A_LEVEL" ? "A Level" : "GCSE", hint);
}

function UnitSelect({ board, qual, value, onChange }: { board: Board; qual: Qual; value: string; onChange: (v: string) => void }) {
  const units = unitsFor(board, qual);
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm">
      <option value="">No unit</option>
      {units.map((u) => <option key={u} value={u}>{u}</option>)}
    </select>
  );
}

function BoardQual({ board, qual, setBoard, setQual }: { board: Board; qual: Qual; setBoard: (b: Board) => void; setQual: (q: Qual) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="text-xs font-bold text-slate-600">
        Exam board
        <select value={board} onChange={(e) => setBoard(e.target.value as Board)} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm">
          <option value="OCR">OCR</option>
          <option value="AQA">AQA</option>
          <option value="EDEXCEL">Edexcel</option>
        </select>
      </label>
      <label className="text-xs font-bold text-slate-600">
        Qualification
        <select value={qual} onChange={(e) => setQual(e.target.value as Qual)} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm">
          <option value="GCSE">GCSE</option>
          <option value="A_LEVEL">A Level</option>
        </select>
      </label>
    </div>
  );
}

export default function LessonLibraryPage() {
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [classes, setClasses] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [boardFilter, setBoardFilter] = useState("all");

  // Upload
  const [board, setBoard] = useState<Board>("OCR");
  const [qual, setQual] = useState<Qual>("GCSE");
  const [unit, setUnit] = useState("");
  const [aiExtras, setAiExtras] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  // AI builder
  const [topic, setTopic] = useState("");
  const [aiBoard, setAiBoard] = useState<Board>("OCR");
  const [aiQual, setAiQual] = useState<Qual>("GCSE");
  const [aiUnit, setAiUnit] = useState("");
  const [minutes, setMinutesState] = useState<number>(DEFAULT_LESSON_MINUTES);
  // Remember the teacher's usual lesson length.
  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem("csm.lessonMinutes"));
      if ((LESSON_LENGTHS as readonly number[]).includes(saved)) setMinutesState(saved);
    } catch { /* storage unavailable */ }
  }, []);
  const setMinutes = (m: number) => {
    setMinutesState(m);
    try { window.localStorage.setItem("csm.lessonMinutes", String(m)); } catch { /* ignore */ }
  };
  const plan = useMemo(() => lessonPlan(minutes), [minutes]);
  const [notes, setNotes] = useState("");
  const [building, setBuilding] = useState(false);
  const [buildMessage, setBuildMessage] = useState("");

  // Modals
  const builderRef = useRef<HTMLDivElement>(null);
  // From the Action Centre: /teacher/lessons?build=<topic>&qual=GCSE&board=OCR&unit=<unit>
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const wanted = (q.get("build") ?? "").slice(0, 160);
    if (!wanted) return;
    setTopic(wanted);
    const b = q.get("board");
    const board: Board = b === "AQA" || b === "EDEXCEL" ? b : "OCR";
    const ql = q.get("qual");
    const qual: Qual = ql === "A_LEVEL" ? "A_LEVEL" : "GCSE";
    setAiBoard(board);
    setAiQual(qual);
    const u = q.get("unit") ?? "";
    if (u && (unitsFor(board, qual) as readonly string[]).includes(u)) setAiUnit(u);
    window.setTimeout(() => builderRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
  }, []);
  const [sharing, setSharing] = useState<LessonSummary | null>(null);
  const [editing, setEditing] = useState<LessonSummary | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await listLessons();
      setLessons(data.lessons);
      setClasses(data.classes ?? []);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lessons could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const runUploads = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, 30);
    const start = jobs.length;
    setJobs((j) => [...j, ...list.map((f) => ({ name: f.name, status: "Waiting…", state: "waiting" as const }))]);
    for (let i = 0; i < list.length; i++) {
      const at = start + i;
      const set = (patch: Partial<Job>) => setJobs((j) => j.map((job, k) => (k === at ? { ...job, ...patch } : job)));
      set({ state: "working" });
      try {
        const result = await uploadPowerPoint(list[i], { qualification: qual, examBoard: board, unit: unit || undefined, aiExtras }, (status) => set({ status }));
        set({ state: "done", id: result.id, warnings: result.warnings, status: `${result.slideCount} slides${result.added ? ` (${result.added} added by AI)` : ""}` });
      } catch (e) {
        set({ state: "error", status: e instanceof Error ? e.message : "Failed" });
      }
    }
    if (fileInput.current) fileInput.current.value = "";
    void refresh();
  };

  const build = async () => {
    if (topic.trim().length < 3) return;
    setBuilding(true);
    setBuildMessage("Building your lesson. This takes about a minute…");
    try {
      const result = await generateLesson({ topic: topic.trim(), qualification: aiQual, examBoard: aiBoard, unit: aiUnit || undefined, minutes, notes: notes.trim() || undefined });
      setBuildMessage(`"${result.title}" is ready (${result.slideCount} slides).`);
      setTopic("");
      setNotes("");
      void refresh();
    } catch (e) {
      setBuildMessage(e instanceof Error ? e.message : "The lesson could not be built.");
    } finally {
      setBuilding(false);
    }
  };

  const filtered = useMemo(() => {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    return lessons.filter((l) => {
      if (boardFilter !== "all" && `${l.examBoard}|${l.qualification}` !== boardFilter) return false;
      const hay = `${l.title} ${l.unit} ${l.topic}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [lessons, search, boardFilter]);

  const className = (id: string) => classes.find((c) => c.id === id)?.name ?? "Class";

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-indigo-800 p-7 text-white">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-indigo-200">Lesson Library</p>
        <h1 className="mt-2 text-3xl font-black">Teach from CS Master</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-indigo-50">
          Upload your PowerPoints or build a lesson with AI, then press <strong>Present</strong> and teach with your clicker: each click starts the
          activity timer, reveals the next answer, then moves to the next slide. Share a lesson with a class so students can revisit it.
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-3xl">
          <h2 className="text-xl font-black">Upload PowerPoints</h2>
          <p className="mt-1 text-sm text-slate-600">
            Red text becomes answers to reveal. Animated text reveals in its animation order. Pictures, tables and speaker notes are kept.
          </p>
          <div className="mt-4 space-y-3">
            <BoardQual board={board} qual={qual} setBoard={(b) => { setBoard(b); setUnit(""); }} setQual={(q) => { setQual(q); setUnit(""); }} />
            <label className="block text-xs font-bold text-slate-600">
              Unit (optional, applies to every file in this upload)
              <UnitSelect board={board} qual={qual} value={unit} onChange={setUnit} />
            </label>
            <label className="flex items-start gap-3 rounded-xl bg-indigo-50 p-3 text-sm">
              <input type="checkbox" checked={aiExtras} onChange={(e) => setAiExtras(e.target.checked)} className="mt-1 h-4 w-4" />
              <span>
                <strong>Add interactive activities with AI</strong>
                <span className="block text-slate-600">Today&apos;s learning, two hinge questions, key term match, a bronze/silver/gold task, a question wheel and an exit ticket. Your slides are not changed. Uses your AI budget.</span>
              </span>
            </label>
            <input ref={fileInput} type="file" accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation" multiple onChange={(e) => void runUploads(e.target.files)} className="hidden" />
            <button type="button" onClick={() => fileInput.current?.click()} className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-black text-white hover:bg-indigo-700">
              Choose .pptx files (up to 30 at once)
            </button>
          </div>
          {jobs.length > 0 && (
            <ul className="mt-4 space-y-2">
              {jobs.map((job, i) => (
                <li key={i} className={`rounded-xl border p-3 text-sm ${job.state === "error" ? "border-red-200 bg-red-50" : job.state === "done" ? "border-emerald-200 bg-emerald-50" : "border-slate-200"}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate font-bold">{job.name}</span>
                    {job.id && <Link href={`/teacher/lessons/${job.id}/edit`} className="shrink-0 font-bold text-slate-600">Edit</Link>}
                    {job.id && <Link href={`/teacher/lessons/${job.id}`} className="shrink-0 font-black text-indigo-700">Present →</Link>}
                  </div>
                  <p className="text-slate-600">{job.status}</p>
                  {job.warnings?.map((w) => <p key={w} className="mt-1 text-xs text-amber-800">⚠ {w}</p>)}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div ref={builderRef}>
        <Card className="rounded-3xl">
          <h2 className="text-xl font-black">Create a lesson with AI</h2>
          <p className="mt-1 text-sm text-slate-600">Do Now, today&apos;s learning, teaching slides with answers to reveal, hinge questions, key term match, a tiered task, a wheel and an exit ticket.</p>
          <div className="mt-4 space-y-3">
            <label className="block text-xs font-bold text-slate-600">
              Topic
              <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Merge sort and divide and conquer" className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" maxLength={160} />
            </label>
            <BoardQual board={aiBoard} qual={aiQual} setBoard={(b) => { setAiBoard(b); setAiUnit(""); }} setQual={(q) => { setAiQual(q); setAiUnit(""); }} />
            <div className="grid grid-cols-[1fr_120px] gap-3">
              <label className="text-xs font-bold text-slate-600">
                Unit (optional)
                <UnitSelect board={aiBoard} qual={aiQual} value={aiUnit} onChange={setAiUnit} />
              </label>
              <label className="text-xs font-bold text-slate-600">
                Lesson length
                <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm">
                  {LESSON_LENGTHS.map((m) => <option key={m} value={m}>{m} minutes</option>)}
                </select>
              </label>
            </div>
            <div className="rounded-xl bg-teal-50 px-3 py-2 text-xs text-teal-900">
              <p className="font-black">≈ {plan.slides} slides for {plan.minutes} minutes</p>
              <p className="mt-1 leading-5">{plan.sections.map((sec) => `${sec.label} ${sec.minutes} min`).join(" · ")}</p>
            </div>
            <label className="block text-xs font-bold text-slate-600">
              Notes for the AI (optional)
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="e.g. Year 10 set 3; recap bubble sort first; include a trace table" className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" maxLength={2000} />
            </label>
            <button type="button" disabled={building || topic.trim().length < 3} onClick={() => void build()} className="w-full rounded-xl bg-teal-600 px-5 py-3 font-black text-white hover:bg-teal-700 disabled:opacity-50">
              {building ? "Building…" : "Build lesson"}
            </button>
            {buildMessage && <p className="text-sm font-semibold text-slate-700">{buildMessage}</p>}
            <p className="text-xs text-slate-500">Check AI-made lessons before teaching them.</p>
          </div>
        </Card>
        </div>
      </div>

      <Card className="rounded-3xl">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 className="text-xl font-black">Your lessons ({lessons.length})</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, unit or topic" className="rounded-xl border px-3 py-2 text-sm" />
            <select value={boardFilter} onChange={(e) => setBoardFilter(e.target.value)} className="rounded-xl border px-3 py-2 text-sm">
              <option value="all">All boards</option>
              {(["OCR", "AQA", "EDEXCEL"] as const).flatMap((b) => (["GCSE", "A_LEVEL"] as const).map((q) => <option key={`${b}|${q}`} value={`${b}|${q}`}>{BOARD_LABEL[b]} {qualLabel(q)}</option>))}
            </select>
          </div>
        </div>
        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading lessons…</p>
        ) : !filtered.length ? (
          <p className="mt-6 text-sm text-slate-500">{lessons.length ? "No lessons match this search." : "No lessons yet. Upload a PowerPoint or build one with AI."}</p>
        ) : (
          <div className="mt-5 space-y-8">
            {(["GCSE", "A_LEVEL"] as const).map((q) => {
              const group = filtered.filter((l) => l.qualification === q);
              if (!group.length) return null;
              return (
                <section key={q} aria-labelledby={`lessons-${q}`}>
                  <div className="mb-4 flex items-center gap-3">
                    <h3 id={`lessons-${q}`} className={`rounded-full px-4 py-1 text-sm font-black ${q === "GCSE" ? "bg-indigo-100 text-indigo-800" : "bg-violet-100 text-violet-800"}`}>
                      {q === "GCSE" ? "GCSE" : "A Level"} · {group.length} lesson{group.length === 1 ? "" : "s"}
                    </h3>
                    <div className="h-px flex-1 bg-slate-200" />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {group.map((l) => (
              <article key={l.id} className="flex flex-col rounded-2xl border border-slate-200 p-5">
                <p className="text-xs font-bold text-slate-500">
                  {BOARD_LABEL[l.examBoard] ?? l.examBoard} {qualLabel(l.qualification)} · {l.slideCount} slides{l.source.includes("ai") ? " · AI" : ""}
                </p>
                <h3 className="mt-1 text-lg font-black leading-snug">{l.title}</h3>
                {l.unit && <p className="mt-1 text-sm text-slate-600">{l.unit}</p>}
                <p className="mt-2 text-xs text-slate-500">
                  {l.sharedClassIds.length ? `Shared with ${l.sharedClassIds.map(className).join(", ")}` : "Not shared with students"}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 pt-1">
                  <Link href={`/teacher/lessons/${l.id}`} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-black text-white hover:bg-indigo-700">▶ Present</Link>
                  <Link href={`/teacher/lessons/${l.id}/edit`} className="rounded-xl border px-3 py-2 text-sm font-bold hover:bg-slate-50">✏️ Edit slides</Link>
                  <button type="button" onClick={() => setSharing(l)} className="rounded-xl border px-3 py-2 text-sm font-bold hover:bg-slate-50">Share</button>
                  <button type="button" onClick={() => setEditing(l)} className="rounded-xl border px-3 py-2 text-sm font-bold hover:bg-slate-50">Details</button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete "${l.title}"? This cannot be undone.`)) return;
                      try { await deleteLesson(l.id); void refresh(); } catch (e) { setError(e instanceof Error ? e.message : "Delete failed."); }
                    }}
                    className="rounded-xl border border-red-200 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </Card>

      {sharing && <ShareModal lesson={sharing} classes={classes} onClose={() => setSharing(null)} onSaved={() => { setSharing(null); void refresh(); }} />}
      {editing && <DetailsModal lesson={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void refresh(); }} />}
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <h2 className="text-xl font-black">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

function ShareModal({ lesson, classes, onClose, onSaved }: { lesson: LessonSummary; classes: { id: string; name: string }[]; onClose: () => void; onSaved: () => void }) {
  const [selected, setSelected] = useState<Set<string>>(new Set(lesson.sharedClassIds));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  return (
    <Modal title={`Share "${lesson.title}"`} onClose={onClose}>
      <p className="text-sm text-slate-600">Students in these classes can open the lesson from <strong>My Lessons</strong> and click through it to revise. Teacher notes are never shown to them.</p>
      {classes.length ? (
        <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
          {classes.map((c) => (
            <label key={c.id} className="flex items-center gap-3 rounded-xl border p-3 text-sm font-bold">
              <input type="checkbox" checked={selected.has(c.id)} onChange={() => setSelected((s) => { const n = new Set(s); if (n.has(c.id)) n.delete(c.id); else n.add(c.id); return n; })} className="h-4 w-4" />
              {c.name}
            </label>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500">You have no classes yet.</p>
      )}
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="rounded-xl border px-4 py-2 font-bold">Cancel</button>
        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            try { await updateLesson(lesson.id, { sharedClassIds: [...selected] }); onSaved(); } catch (e) { setError(e instanceof Error ? e.message : "Could not save."); setSaving(false); }
          }}
          className="rounded-xl bg-indigo-600 px-4 py-2 font-black text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : selected.size ? `Share with ${selected.size} class${selected.size === 1 ? "" : "es"}` : "Stop sharing"}
        </button>
      </div>
    </Modal>
  );
}

function DetailsModal({ lesson, onClose, onSaved }: { lesson: LessonSummary; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(lesson.title);
  const [board, setBoard] = useState<Board>((["OCR", "AQA", "EDEXCEL"].includes(lesson.examBoard) ? lesson.examBoard : "OCR") as Board);
  const [qual, setQual] = useState<Qual>(lesson.qualification);
  const [unit, setUnit] = useState(lesson.unit);
  const [topic, setTopic] = useState(lesson.topic);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  return (
    <Modal title="Lesson details" onClose={onClose}>
      <div className="space-y-3">
        <label className="block text-xs font-bold text-slate-600">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" maxLength={160} />
        </label>
        <BoardQual board={board} qual={qual} setBoard={(b) => { setBoard(b); setUnit(""); }} setQual={(q) => { setQual(q); setUnit(""); }} />
        <label className="block text-xs font-bold text-slate-600">
          Unit
          <UnitSelect board={board} qual={qual} value={unit} onChange={setUnit} />
        </label>
        <label className="block text-xs font-bold text-slate-600">
          Topic
          <input value={topic} onChange={(e) => setTopic(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" maxLength={160} />
        </label>
      </div>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="rounded-xl border px-4 py-2 font-bold">Cancel</button>
        <button
          type="button"
          disabled={saving || !title.trim()}
          onClick={async () => {
            setSaving(true);
            try { await updateLesson(lesson.id, { title, qualification: qual, examBoard: board, unit, topic }); onSaved(); } catch (e) { setError(e instanceof Error ? e.message : "Could not save."); setSaving(false); }
          }}
          className="rounded-xl bg-indigo-600 px-4 py-2 font-black text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </Modal>
  );
}
