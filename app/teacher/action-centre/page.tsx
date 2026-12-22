"use client";

// ACTION CENTRE: one place to see who needs what, based on quizzes, set work,
// written exams and released AI-marked mocks, with one-click links to assign
// lessons, quizzes and topic/unit practice to exactly those students.

import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import {
  PRIORITY_LABEL,
  assignHref,
  buildActionCentre,
  interventionHref,
  quizHref,
  unitCode,
  type ActionCentreData,
  type ActionPriority,
  type ActionStudent,
} from "@/lib/analytics/actionCentre";
import { getTeacherAnalyticsPortfolio } from "@/services/analytics/teacherAnalyticsService";
import TailoredInterventionsModal from "@/components/teacher/actionCentre/TailoredInterventionsModal";
import { lessonHrefForTopic } from "@/lib/curriculum/lessonLink";
import { unitTitleOf } from "@/lib/question-bank/specReferences";
import { listLessons, type LessonSummary } from "@/lib/lessons/client";
import { matchLessons } from "@/lib/lessons/match";

/** The teacher's Lesson Library, for "▶ Present lesson" links. */
const LibraryContext = createContext<LessonSummary[]>([]);

type View = "students" | "topics" | "units";

const PRIORITY_STYLE: Record<ActionPriority, string> = {
  urgent: "bg-red-100 text-red-800 border-red-200",
  focus: "bg-amber-100 text-amber-900 border-amber-200",
  evidence: "bg-slate-100 text-slate-700 border-slate-200",
  stretch: "bg-violet-100 text-violet-800 border-violet-200",
  "on-track": "bg-emerald-100 text-emerald-800 border-emerald-200",
};

const barColour = (pct: number) => (pct >= 70 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-400" : "bg-red-500");

function lessonHref(topic: string): string | null {
  return lessonHrefForTopic(topic);
}

const linkClass =
  "inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-black text-slate-700 hover:border-teal-300 hover:bg-teal-50";
const primaryLinkClass =
  "inline-flex min-h-9 items-center rounded-lg bg-teal-600 px-3 text-xs font-black text-white hover:bg-teal-700";

function QuickLinks({ ids, topic, qualification, board = "OCR", student }: { ids: string[]; topic: string; qualification: "GCSE" | "A_LEVEL"; board?: "OCR" | "AQA" | "EDEXCEL"; student?: ActionStudent }) {
  const lesson = lessonHref(topic);
  const code = unitCode(topic);
  const library = useContext(LibraryContext);
  const unit = student?.weakTopics.find((t) => t.topic === topic)?.unit ?? student?.strongTopics.find((t) => t.topic === topic)?.unit;
  const [libraryLesson] = matchLessons(library, { topic, unit, qualification, board });
  const buildHref = `/teacher/lessons?${new URLSearchParams({ build: code ? unitTitleOf(topic) : topic, qual: qualification, board, ...(unit || code ? { unit: unit ?? topic } : {}) }).toString()}`;
  return (
    <div className="flex flex-wrap gap-2">
      {libraryLesson ? (
        <Link href={`/teacher/lessons/${libraryLesson.id}?back=/teacher/action-centre`} className="rounded-xl bg-indigo-600 px-3 py-1.5 text-sm font-black text-white hover:bg-indigo-700" title={`Present “${libraryLesson.title}” from your Lesson Library`}>
          ▶ Present lesson
        </Link>
      ) : (
        <Link href={buildHref} className={linkClass} title="No lesson in your library matches yet">
          ✨ Build a lesson
        </Link>
      )}
      <Link href={assignHref(ids, topic)} className={primaryLinkClass}>
        Assign lesson / quiz{ids.length > 1 ? ` (${ids.length})` : ""}
      </Link>
      <Link href={quizHref(ids, code ? unitTitleOf(topic) : topic, qualification, board)} className={linkClass}>
        Generate topic quiz
      </Link>
      {lesson && (
        <Link href={lesson} className={linkClass}>
          Preview lesson
        </Link>
      )}
      {student && (
        <Link href={interventionHref(student, topic, student.weakTopics.find((t) => t.topic === topic))} className={linkClass}>
          Start intervention
        </Link>
      )}
    </div>
  );
}

export default function ActionCentrePage() {
  const { user, profile, loading: authLoading } = useAuth();
  const [data, setData] = useState<ActionCentreData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>("students");
  const [classFilter, setClassFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | ActionPriority>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [planning, setPlanning] = useState(false);

  const [library, setLibrary] = useState<LessonSummary[]>([]);
  useEffect(() => {
    if (authLoading || !user?.uid) return;
    // The library is optional here: if it fails, links simply offer "Build a lesson".
    listLessons().then((r) => setLibrary(r.lessons)).catch(() => setLibrary([]));
  }, [authLoading, user?.uid]);

  useEffect(() => {
    if (authLoading || !user?.uid) return;
    let cancelled = false;
    void (async () => {
      try {
        setLoading(true);
        setError("");
        const portfolio = await getTeacherAnalyticsPortfolio(user.uid);
        const rows = portfolio.classes.flatMap((classItem) => classItem.students);
        if (!cancelled) setData(buildActionCentre(rows));
      } catch (caught) {
        console.error("[Action Centre]", caught);
        if (!cancelled) setError(caught instanceof Error ? caught.message : "The Action Centre could not be loaded.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.uid]);

  const classes = useMemo(() => {
    const map = new Map<string, string>();
    data?.students.forEach((s) => map.set(s.classId, s.className));
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [data]);

  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  const inClass = (s: { className: string }) => classFilter === "all" || classes.find(([id]) => id === classFilter)?.[1] === s.className;

  const students = useMemo(
    () =>
      (data?.students ?? []).filter((s) => {
        if (classFilter !== "all" && s.classId !== classFilter) return false;
        if (priorityFilter !== "all" && s.priority !== priorityFilter) return false;
        if (!terms.length) return true;
        const hay = [s.name, s.className, s.workingGrade, s.targetGrade, ...s.weakTopics.map((t) => `${t.topic} ${t.unit}`)].join(" ").toLowerCase();
        return terms.every((term) => hay.includes(term));
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, classFilter, priorityFilter, search],
  );

  const selectedIds = [...selected].filter((id) => students.some((s) => s.studentId === id));
  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-28 rounded-3xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="rounded-3xl border border-red-200 bg-red-50 p-7">
        <h1 className="text-2xl font-black text-red-950">Action Centre unavailable</h1>
        <p className="mt-3 text-red-700">{error || "No data yet."}</p>
      </Card>
    );
  }

  const tiles: { key: "all" | ActionPriority; label: string; value: number; style: string }[] = [
    { key: "urgent", label: PRIORITY_LABEL.urgent, value: data.summary.urgent, style: "border-red-200 bg-red-50 text-red-900" },
    { key: "focus", label: PRIORITY_LABEL.focus, value: data.summary.focus, style: "border-amber-200 bg-amber-50 text-amber-900" },
    { key: "evidence", label: PRIORITY_LABEL.evidence, value: data.summary.evidence, style: "border-slate-200 bg-slate-50 text-slate-800" },
    { key: "stretch", label: PRIORITY_LABEL.stretch, value: data.summary.stretch, style: "border-violet-200 bg-violet-50 text-violet-900" },
    { key: "on-track", label: PRIORITY_LABEL["on-track"], value: data.summary.onTrack, style: "border-emerald-200 bg-emerald-50 text-emerald-900" },
  ];

  const topicGroups = data.topicGroups
    .map((g) => ({ ...g, students: g.students.filter(inClass) }))
    .filter((g) => g.students.length && (!terms.length || terms.every((t) => `${g.topic} ${g.unit}`.toLowerCase().includes(t))));
  const unitGroups = data.unitGroups
    .map((g) => ({ ...g, students: g.students.filter(inClass) }))
    .filter((g) => g.students.length && (!terms.length || terms.every((t) => `${g.unit} ${g.topics.join(" ")}`.toLowerCase().includes(t))));

  return (
    <LibraryContext.Provider value={library}>
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-slate-950 via-teal-950 to-teal-800 p-7 text-white">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-teal-200">Action Centre</p>
        <h1 className="mt-2 text-3xl font-black">Who needs what, and one click to set it</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-teal-50">
          Built from quizzes, set work, written exams and released AI-marked mocks. {data.summary.belowTarget} of {data.summary.total} students
          are working below target; {data.summary.withMock} have a released mock in their working grade. Nothing is sent to students until
          you finish an assignment.
        </p>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {tiles.map((tile) => (
          <button
            key={tile.key}
            type="button"
            onClick={() => {
              setView("students");
              setPriorityFilter((current) => (current === tile.key ? "all" : tile.key));
            }}
            className={`rounded-3xl border p-5 text-left transition hover:shadow ${tile.style} ${priorityFilter === tile.key ? "ring-2 ring-teal-500" : ""}`}
          >
            <p className="text-sm font-bold">{tile.label}</p>
            <p className="mt-1 text-3xl font-black">{tile.value}</p>
          </button>
        ))}
      </div>

      <Card className="rounded-3xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex rounded-xl border border-slate-200 p-1" role="tablist">
            {(
              [
                ["students", "By student"],
                ["topics", "By topic"],
                ["units", "By unit"],
              ] as [View, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={view === key}
                onClick={() => setView(key)}
                className={`rounded-lg px-4 py-2 text-sm font-black ${view === key ? "bg-teal-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs font-bold text-slate-600">
              Class
              <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm">
                <option value="all">All classes</option>
                {classes.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">
              Priority
              <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as "all" | ActionPriority)} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm">
                <option value="all">All</option>
                {(Object.keys(PRIORITY_LABEL) as ActionPriority[]).map((key) => (
                  <option key={key} value={key}>
                    {PRIORITY_LABEL[key]}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">
              Search
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, topic or unit" className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
            </label>
          </div>
        </div>
      </Card>

      {view === "students" && (
        <>
          <div className="sticky top-2 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4 shadow-sm">
            <label className="flex items-center gap-2 text-sm font-black text-teal-900">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={students.length > 0 && selectedIds.length === students.length}
                ref={(el) => {
                  if (el) el.indeterminate = selectedIds.length > 0 && selectedIds.length < students.length;
                }}
                onChange={(e) => setSelected(e.target.checked ? new Set(students.map((st) => st.studentId)) : new Set())}
                aria-label="Select all students shown"
              />
              Select all ({students.length})
            </label>
            <span className="text-sm text-teal-900">{selectedIds.length} selected</span>
            <button
              type="button"
              disabled={!selectedIds.length}
              onClick={() => setPlanning(true)}
              className={`${primaryLinkClass} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              ✨ Create tailored interventions{selectedIds.length ? ` (${selectedIds.length})` : ""}
            </button>
            {selectedIds.length > 0 && (
              <>
                <Link href={assignHref(selectedIds, "")} className={linkClass}>
                  Assign the same work to all
                </Link>
                <button type="button" onClick={() => setSelected(new Set())} className={linkClass}>
                  Clear
                </button>
              </>
            )}
          </div>

          {!students.length && <Card className="rounded-3xl p-6 text-sm text-slate-500">No students match these filters.</Card>}

          <div className="grid gap-4 xl:grid-cols-2">
            {students.map((s) => (
              <article key={s.studentId} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <label className="flex items-start gap-3">
                    <input type="checkbox" checked={selected.has(s.studentId)} onChange={() => toggle(s.studentId)} className="mt-1 h-4 w-4" aria-label={`Select ${s.name}`} />
                    <span>
                      <span className="block text-lg font-black text-slate-950">{s.name}</span>
                      <span className="text-xs font-bold text-slate-500">
                        {s.className} · {s.qualification === "A_LEVEL" ? "A Level" : "GCSE"}
                        {s.hasMock ? " · mock included" : ""}
                      </span>
                    </span>
                  </label>
                  <span className={`shrink-0 rounded-full border px-3 py-1 text-xs font-black ${PRIORITY_STYLE[s.priority]}`}>{PRIORITY_LABEL[s.priority]}</span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-slate-50 p-2">
                    <p className="text-[11px] font-bold uppercase text-slate-500">Working</p>
                    <p className="text-xl font-black">{s.workingGrade ?? "—"}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2">
                    <p className="text-[11px] font-bold uppercase text-slate-500">Target</p>
                    <p className="text-xl font-black">{s.targetGrade ?? "—"}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2">
                    <p className="text-[11px] font-bold uppercase text-slate-500">Gap</p>
                    <p className={`text-xl font-black ${(s.gradeGap ?? 0) < 0 ? "text-red-700" : (s.gradeGap ?? 0) > 0 ? "text-emerald-700" : ""}`}>
                      {s.gradeGap === null ? "—" : s.gradeGap > 0 ? `+${s.gradeGap}` : s.gradeGap}
                    </p>
                  </div>
                </div>

                <ul className="mt-3 space-y-1 text-sm text-slate-600">
                  {s.reasons.map((reason) => (
                    <li key={reason}>• {reason}</li>
                  ))}
                </ul>

                {s.weakTopics.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {s.weakTopics.slice(0, 3).map((topic) => (
                      <div key={topic.topic} className="rounded-2xl border border-slate-100 p-3">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-black">
                            {topic.topic}
                            {topic.fromMock && <span className="ml-2 rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-black uppercase text-red-700">Mock</span>}
                          </span>
                          <span className="font-bold">{topic.pct}%</span>
                        </div>
                        <p className="text-xs text-slate-500">{topic.unit}</p>
                        <div className="mt-2 h-2 rounded-full bg-slate-100">
                          <div className={`h-2 rounded-full ${barColour(topic.pct)}`} style={{ width: `${Math.max(4, topic.pct)}%` }} />
                        </div>
                        <div className="mt-3">
                          <QuickLinks ids={[s.studentId]} topic={topic.topic} qualification={s.qualification} board={s.board} student={s} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
                    {s.priority === "evidence" ? "Set a short quiz to build evidence." : "No weak topics. Consider stretch work."}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  <Link href={`/teacher/students/${encodeURIComponent(s.studentId)}`} className={linkClass}>
                    Student profile
                  </Link>
                  <Link href={`/teacher/analytics/${encodeURIComponent(s.studentId)}`} className={linkClass}>
                    Full analytics
                  </Link>
                  {s.weakTopics.length === 0 && (
                    <Link href={assignHref([s.studentId], "")} className={linkClass}>
                      Assign work
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {view === "topics" && (
        <div className="space-y-4">
          {!topicGroups.length && <Card className="rounded-3xl p-6 text-sm text-slate-500">No weak topics for these filters.</Card>}
          {topicGroups.map((group) => (
            <Card key={`${group.qualification}-${group.topic}`} className="rounded-3xl">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h2 className="text-xl font-black">{group.topic}</h2>
                  <p className="text-sm text-slate-500">
                    {group.unit} · {group.students.length} student{group.students.length === 1 ? "" : "s"} · average {group.averagePct}%
                  </p>
                </div>
                <QuickLinks ids={group.students.map((s) => s.studentId)} topic={group.topic} qualification={group.qualification} board={group.board} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.students.map((s) => (
                  <span key={s.studentId} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-bold">
                    {s.name} <span className={s.pct < 50 ? "text-red-700" : "text-amber-700"}>{s.pct}%</span>
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {view === "units" && (
        <div className="space-y-4">
          {!unitGroups.length && <Card className="rounded-3xl p-6 text-sm text-slate-500">No weak units for these filters.</Card>}
          {unitGroups.map((group) => {
            const code = unitCode(group.unit);
            return (
              <Card key={`${group.qualification}-${group.unit}`} className="rounded-3xl">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <h2 className="text-xl font-black">{group.unit}</h2>
                    <p className="text-sm text-slate-500">
                      Topics: {group.topics.join(", ")} · {group.students.length} student{group.students.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <QuickLinks ids={group.students.map((s) => s.studentId)} topic={group.unit} qualification={group.qualification} board={group.board} />
                    {code && (
                      <Link href="/teacher/question-bank/enhanced" className={linkClass}>
                        Unit questions ({code})
                      </Link>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.students.map((s) => (
                    <span key={s.studentId} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-bold">
                      {s.name} <span className={s.pct < 50 ? "text-red-700" : "text-amber-700"}>{s.pct}%</span>
                    </span>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
      {planning && user && (
        <TailoredInterventionsModal
          students={(data?.students ?? []).filter((st) => selectedIds.includes(st.studentId))}
          teacherId={user.uid}
          teacherName={profile?.name || user.displayName || "Teacher"}
          onClose={() => setPlanning(false)}
          onDone={() => setSelected(new Set())}
          library={library}
        />
      )}
    </div>
    </LibraryContext.Provider>
  );
}
