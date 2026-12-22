"use client";

// CS MASTER LESSON EDITOR: change any slide of a Library lesson, add
// CS slides (trace tables, line-by-line code), reorder, then save.
// Works on the stored lesson (pictures as storage: paths); preview URLs
// come from a separate map so they are never saved back.

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { LessonBlocks, type RevealApi } from "@/components/lessons/LessonBlocks";
import { getLessonForEdit, updateLesson, uploadLessonImage } from "@/lib/lessons/client";
import {
  ACTIVITY_LABEL,
  sanitiseLesson,
  type ActivityMode,
  type Block,
  type CalloutKind,
  type LessonContent,
  type Slide,
} from "@/lib/lessons/schema";

type BlockType = Block["type"];

const BLOCK_LABEL: Record<BlockType, string> = {
  text: "Text",
  bullets: "Bullet points",
  qa: "Question + hidden answer",
  image: "Picture",
  callout: "Callout box",
  code: "Code",
  trace: "Trace table",
  objectives: "Learning objectives",
  hinge: "Hinge question (multiple choice)",
  match: "Match terms to definitions",
  table: "Table",
  wheel: "Spinner wheel",
  tiers: "Bronze / silver / gold task",
  exit: "Exit ticket",
  columns: "Side-by-side columns",
};

const CALLOUTS: Record<CalloutKind, string> = {
  instruction: "Instruction",
  turnTalk: "Turn and talk",
  stretch: "Stretch",
  note: "Note",
  keyPoint: "Key point",
};

const SAMPLE_CODE = `total = 0
for i in range(1, 4):
    total = total + i
print(total)`;

function newBlock(type: BlockType): Block {
  switch (type) {
    case "text": return { type, text: "" };
    case "bullets": return { type, items: [""], reveal: true };
    case "qa": return { type, q: "", a: "" };
    case "image": return { type, src: "", alt: "" };
    case "callout": return { type, kind: "turnTalk", text: "" };
    case "code": return { type, code: SAMPLE_CODE, language: "python", revealLines: true };
    case "trace":
      return {
        type,
        code: SAMPLE_CODE,
        headers: ["Line", "i", "total", "Output"],
        rows: [["1", "", "0", ""], ["2", "1", "", ""], ["3", "", "1", ""], ["2", "2", "", ""], ["3", "", "3", ""], ["2", "3", "", ""], ["3", "", "6", ""], ["4", "", "", "6"]],
        revealRows: true,
        caption: "Predict each row before it appears.",
      };
    case "objectives": return { type, items: [""] };
    case "hinge": return { type, question: "", options: ["", "", "", ""], correct: 0 };
    case "match": return { type, pairs: [{ term: "", definition: "" }] };
    case "table": return { type, headers: ["", ""], rows: [["", ""]], revealCells: false };
    case "wheel": return { type, label: "Who's answering?", items: ["", ""] };
    case "tiers": return { type, bronze: "", silver: "", gold: "" };
    case "exit": return { type, question: "" };
    case "columns": return { type, columns: [{ heading: "", blocks: [{ type: "text", text: "" }] }, { heading: "", blocks: [{ type: "text", text: "" }] }] };
  }
}

const newId = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const TEMPLATES: { label: string; make: () => Slide }[] = [
  { label: "Blank slide", make: () => ({ id: newId(), title: "New slide", blocks: [] }) },
  { label: "Explain + bullets", make: () => ({ id: newId(), title: "New slide", blocks: [newBlock("text"), newBlock("bullets")] }) },
  { label: "Check for understanding", make: () => ({ id: newId(), title: "Check your understanding", activity: { mode: "on-your-own", minutes: 3 }, blocks: [newBlock("qa"), newBlock("qa")] }) },
  { label: "💻 Code, line by line", make: () => ({ id: newId(), title: "Building the algorithm", blocks: [newBlock("code"), { type: "callout", kind: "turnTalk", text: "What will the next line need to do?" }] }) },
  { label: "💻 Trace table", make: () => ({ id: newId(), title: "Trace the algorithm", activity: { mode: "pairs", minutes: 5 }, blocks: [newBlock("trace")] }) },
  { label: "Hinge question", make: () => ({ id: newId(), title: "Hinge question", activity: { mode: "whole-class" }, blocks: [newBlock("hinge")] }) },
  { label: "Exit ticket", make: () => ({ id: newId(), title: "Exit ticket", activity: { mode: "on-your-own", minutes: 4 }, blocks: [newBlock("exit")] }) },
];

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

const lines = (value: string) => value.split("\n");
const input = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none";
const mono = `${input} font-mono`;

/* ------------------------------------------------------------------ */

export default function SlideEditor({ lessonId }: { lessonId: string }) {
  const [lesson, setLesson] = useState<LessonContent | null>(null);
  const [images, setImages] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getLessonForEdit(lessonId)
      .then((r) => { setLesson(r.lesson); setImages(r.images); })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Couldn't open this lesson."));
  }, [lessonId]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = useCallback((fn: (l: LessonContent) => LessonContent) => {
    setLesson((l) => (l ? fn(l) : l));
    setDirty(true);
    setMessage(null);
  }, []);

  const setSlides = (fn: (s: Slide[]) => Slide[]) => change((l) => ({ ...l, slides: fn(l.slides) }));
  const updateSlide = (fn: (s: Slide) => Slide) => setSlides((s) => s.map((x, i) => (i === current ? fn(x) : x)));

  const save = useCallback(async () => {
    if (!lesson) return;
    setSaving(true);
    setMessage(null);
    try {
      const clean = sanitiseLesson(lesson, lesson.title);
      if (!clean.slides.length) throw new Error("A lesson needs at least one slide.");
      await updateLesson(lessonId, { title: clean.title, content: clean });
      setDirty(false);
      setMessage({ ok: true, text: "Saved. Empty boxes were tidied away." });
      setLesson(clean);
      setCurrent((c) => Math.min(c, clean.slides.length - 1));
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : "Couldn't save. Try again." });
    } finally {
      setSaving(false);
    }
  }, [lesson, lessonId]);

  // Ctrl/Cmd + S saves.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); void save(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [save]);

  if (error) return <div className="mx-auto max-w-xl p-8"><p className="rounded-2xl bg-rose-50 p-5 font-bold text-rose-700">{error}</p><Link href="/teacher/lessons" className="mt-4 inline-block font-bold text-indigo-700">← Lesson Library</Link></div>;
  if (!lesson) return <p className="p-8 text-slate-500">Opening the editor…</p>;

  const slide = lesson.slides[current];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b bg-white px-4 py-3">
        <Link href="/teacher/lessons" className="text-sm font-bold text-slate-500 hover:text-slate-800" onClick={(e) => { if (dirty && !confirm("Leave without saving your changes?")) e.preventDefault(); }}>← Library</Link>
        <input value={lesson.title} onChange={(e) => change((l) => ({ ...l, title: e.target.value }))} className="min-w-[200px] flex-1 rounded-lg border border-transparent px-2 py-1 text-lg font-black hover:border-slate-200 focus:border-indigo-400 focus:outline-none" aria-label="Lesson title" />
        {message && <span className={`text-sm font-bold ${message.ok ? "text-emerald-700" : "text-rose-700"}`}>{message.text}</span>}
        {dirty && !message && <span className="text-sm text-amber-700">Unsaved changes</span>}
        <Link href={`/teacher/lessons/${lessonId}`} className="rounded-xl border px-4 py-2 text-sm font-bold hover:bg-slate-50" onClick={(e) => { if (dirty && !confirm("Present without saving your changes?")) e.preventDefault(); }}>▶ Present</Link>
        <button type="button" onClick={() => void save()} disabled={saving || !dirty} className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-black text-white hover:bg-indigo-700 disabled:opacity-50">{saving ? "Saving…" : "Save"}</button>
      </header>

      <div className="grid flex-1 gap-4 p-4 lg:grid-cols-[230px_minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Slide list */}
        <aside className="space-y-2">
          <ol className="space-y-1">
            {lesson.slides.map((s, i) => (
              <li key={s.id}>
                <button type="button" onClick={() => setCurrent(i)} className={`flex w-full items-start gap-2 rounded-xl border px-3 py-2 text-left text-sm ${i === current ? "border-indigo-500 bg-indigo-50 font-bold" : "bg-white hover:bg-slate-50"}`}>
                  <span className="text-slate-400">{i + 1}</span>
                  <span className="line-clamp-2">{s.title || "Untitled slide"}</span>
                </button>
              </li>
            ))}
          </ol>
          <AddSlide onAdd={(made) => { setSlides((s) => [...s.slice(0, current + 1), made, ...s.slice(current + 1)]); setCurrent(current + 1); }} />
        </aside>

        {/* Form */}
        {slide ? (
          <section className="space-y-4">
            <div className="flex flex-wrap gap-2 text-sm">
              <SmallButton onClick={() => { setSlides((s) => move(s, current, current - 1)); setCurrent(Math.max(0, current - 1)); }} disabled={current === 0}>↑ Move up</SmallButton>
              <SmallButton onClick={() => { setSlides((s) => move(s, current, current + 1)); setCurrent(Math.min(lesson.slides.length - 1, current + 1)); }} disabled={current === lesson.slides.length - 1}>↓ Move down</SmallButton>
              <SmallButton onClick={() => { setSlides((s) => [...s.slice(0, current + 1), { ...structuredClone(slide), id: newId() }, ...s.slice(current + 1)]); setCurrent(current + 1); }}>Duplicate</SmallButton>
              <SmallButton danger disabled={lesson.slides.length < 2} onClick={() => { if (!confirm("Delete this slide?")) return; setSlides((s) => s.filter((_, i) => i !== current)); setCurrent(Math.max(0, current - 1)); }}>Delete slide</SmallButton>
            </div>

            <Card>
              <Field label="Slide title"><input className={input} value={slide.title} onChange={(e) => updateSlide((s) => ({ ...s, title: e.target.value }))} /></Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Activity">
                  <select className={input} value={slide.activity?.mode ?? ""} onChange={(e) => updateSlide((s) => ({ ...s, activity: e.target.value ? { mode: e.target.value as ActivityMode, minutes: s.activity?.minutes } : undefined }))}>
                    <option value="">None</option>
                    {(Object.keys(ACTIVITY_LABEL) as ActivityMode[]).map((m) => <option key={m} value={m}>{ACTIVITY_LABEL[m]}</option>)}
                  </select>
                </Field>
                <Field label="Timer (minutes)">
                  <input type="number" min={0} max={60} className={input} disabled={!slide.activity} value={slide.activity?.minutes ?? ""} onChange={(e) => updateSlide((s) => (s.activity ? { ...s, activity: { ...s.activity, minutes: e.target.value ? Math.max(0, Math.min(60, Number(e.target.value))) : undefined } } : s))} />
                </Field>
              </div>
            </Card>

            <BlockList blocks={slide.blocks} depth={0} images={images} lessonId={lessonId} onImage={(path, url) => setImages((m) => ({ ...m, [path]: url }))} onChange={(blocks) => updateSlide((s) => ({ ...s, blocks }))} />

            <Card>
              <Field label="Teacher notes (students never see these)">
                <textarea rows={3} className={input} value={slide.notes ?? ""} onChange={(e) => updateSlide((s) => ({ ...s, notes: e.target.value }))} />
              </Field>
            </Card>
          </section>
        ) : <p className="text-slate-500">Add a slide to begin.</p>}

        {/* Preview */}
        <section className="lg:sticky lg:top-20 lg:self-start">
          <p className="mb-2 text-xs font-black uppercase tracking-wide text-slate-400">Preview · every step shown</p>
          {slide && <Preview slide={slide} images={images} />}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Preview({ slide, images }: { slide: Slide; images: Record<string, string> }) {
  const api: RevealApi = useMemo(() => ({ isRevealed: () => true, toggle: () => {}, highContrastAnswers: false, calm: false, student: false }), []);
  const swap = (blocks: Block[]): Block[] =>
    blocks.map((b) => {
      if (b.type === "image" && b.src.startsWith("storage:")) return { ...b, src: images[b.src.slice(8)] ?? "" };
      if (b.type === "columns") return { ...b, columns: b.columns.map((c) => ({ ...c, blocks: swap(c.blocks) })) };
      return b;
    });
  return (
    <div className="pointer-events-none max-h-[78vh] overflow-auto rounded-3xl border bg-white p-6 text-[15px] shadow-sm">
      {slide.activity && <p className="mb-2 inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800">{ACTIVITY_LABEL[slide.activity.mode]}{slide.activity.minutes ? ` · ${slide.activity.minutes} min` : ""}</p>}
      <h2 className="mb-4 text-2xl font-black text-slate-900">{slide.title}</h2>
      <div className="space-y-4"><LessonBlocks blocks={swap(slide.blocks)} api={api} /></div>
    </div>
  );
}

function AddSlide({ onAdd }: { onAdd: (s: Slide) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} className="w-full rounded-xl border-2 border-dashed border-indigo-300 px-3 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50">+ Add slide</button>
      {open && (
        <div className="absolute z-10 mt-1 w-60 rounded-xl border bg-white p-1 shadow-lg">
          {TEMPLATES.map((t) => (
            <button key={t.label} type="button" onClick={() => { onAdd(t.make()); setOpen(false); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100">{t.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

type ListProps = {
  blocks: Block[];
  depth: number;
  images: Record<string, string>;
  lessonId: string;
  onImage: (path: string, url: string) => void;
  onChange: (blocks: Block[]) => void;
};

function BlockList({ blocks, depth, images, lessonId, onImage, onChange }: ListProps) {
  const types = (Object.keys(BLOCK_LABEL) as BlockType[]).filter((t) => depth === 0 || t !== "columns");
  return (
    <div className="space-y-3">
      {blocks.map((b, i) => (
        <Card key={i}>
          <div className="mb-2 flex items-center gap-2">
            <span className="flex-1 text-xs font-black uppercase tracking-wide text-indigo-700">{BLOCK_LABEL[b.type]}</span>
            <SmallButton onClick={() => onChange(move(blocks, i, i - 1))} disabled={i === 0} label="Move up">↑</SmallButton>
            <SmallButton onClick={() => onChange(move(blocks, i, i + 1))} disabled={i === blocks.length - 1} label="Move down">↓</SmallButton>
            <SmallButton danger onClick={() => onChange(blocks.filter((_, j) => j !== i))} label="Remove">✕</SmallButton>
          </div>
          <BlockForm block={b} depth={depth} images={images} lessonId={lessonId} onImage={onImage} onChange={(nb) => onChange(blocks.map((x, j) => (j === i ? nb : x)))} />
        </Card>
      ))}
      <select value="" onChange={(e) => e.target.value && onChange([...blocks, newBlock(e.target.value as BlockType)])} className="w-full rounded-xl border-2 border-dashed border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-600">
        <option value="">+ Add to this {depth ? "column" : "slide"}…</option>
        {types.map((t) => <option key={t} value={t}>{BLOCK_LABEL[t]}</option>)}
      </select>
    </div>
  );
}

function BlockForm({ block: b, depth, images, lessonId, onImage, onChange }: { block: Block; depth: number; images: Record<string, string>; lessonId: string; onImage: (p: string, u: string) => void; onChange: (b: Block) => void }) {
  switch (b.type) {
    case "text":
      return <textarea rows={3} className={input} value={b.text} placeholder="Use **bold** and `code`." onChange={(e) => onChange({ ...b, text: e.target.value })} />;
    case "bullets":
      return (
        <>
          <Field label="One point per line"><textarea rows={4} className={input} value={b.items.join("\n")} onChange={(e) => onChange({ ...b, items: lines(e.target.value) })} /></Field>
          <Check label="Reveal one point per click" checked={!!b.reveal} onChange={(v) => onChange({ ...b, reveal: v })} />
        </>
      );
    case "objectives":
      return <Field label="One objective per line (“I can…” is added)"><textarea rows={3} className={input} value={b.items.join("\n")} onChange={(e) => onChange({ ...b, items: lines(e.target.value) })} /></Field>;
    case "wheel":
      return (
        <>
          <Field label="Label"><input className={input} value={b.label ?? ""} onChange={(e) => onChange({ ...b, label: e.target.value })} /></Field>
          <Field label="One option per line"><textarea rows={4} className={input} value={b.items.join("\n")} onChange={(e) => onChange({ ...b, items: lines(e.target.value) })} /></Field>
        </>
      );
    case "qa":
      return (
        <>
          <Field label="Question"><textarea rows={2} className={input} value={b.q} onChange={(e) => onChange({ ...b, q: e.target.value })} /></Field>
          <Field label="Answer (hidden until clicked)"><textarea rows={2} className={input} value={b.a} onChange={(e) => onChange({ ...b, a: e.target.value })} /></Field>
        </>
      );
    case "callout":
      return (
        <>
          <Field label="Kind">
            <select className={input} value={b.kind} onChange={(e) => onChange({ ...b, kind: e.target.value as CalloutKind })}>
              {(Object.keys(CALLOUTS) as CalloutKind[]).map((k) => <option key={k} value={k}>{CALLOUTS[k]}</option>)}
            </select>
          </Field>
          <Field label="Text"><textarea rows={2} className={input} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} /></Field>
          <Field label="Sentence starter (optional)"><input className={input} value={b.starter ?? ""} onChange={(e) => onChange({ ...b, starter: e.target.value })} /></Field>
        </>
      );
    case "code":
      return (
        <>
          <Field label="Code"><textarea rows={Math.min(16, Math.max(4, b.code.split("\n").length + 1))} spellCheck={false} className={mono} value={b.code} onKeyDown={tabKey} onChange={(e) => onChange({ ...b, code: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Language">
              <select className={input} value={b.language ?? ""} onChange={(e) => onChange({ ...b, language: e.target.value || undefined })}>
                <option value="">Not set</option><option value="python">Python</option><option value="pseudocode">Pseudocode / OCR ERL</option><option value="sql">SQL</option><option value="html">HTML</option><option value="assembly">Assembly (LMC)</option>
              </select>
            </Field>
            <Field label="Caption"><input className={input} value={b.caption ?? ""} onChange={(e) => onChange({ ...b, caption: e.target.value })} /></Field>
          </div>
          <Check label="Reveal one line per click (blank lines come with the next line)" checked={!!b.revealLines} onChange={(v) => onChange({ ...b, revealLines: v })} />
        </>
      );
    case "trace":
      return (
        <>
          <Field label="Program shown beside the table (optional)"><textarea rows={Math.min(14, Math.max(3, (b.code ?? "").split("\n").length + 1))} spellCheck={false} className={mono} value={b.code ?? ""} onKeyDown={tabKey} onChange={(e) => onChange({ ...b, code: e.target.value })} /></Field>
          <p className="mb-2 text-xs text-slate-500">Name the first column <strong>Line</strong> and use line numbers: the presenter highlights that line of the program as each row appears.</p>
          <Grid headers={b.headers} rows={b.rows} onChange={(headers, rows) => onChange({ ...b, headers, rows })} />
          <Field label="Caption"><input className={input} value={b.caption ?? ""} onChange={(e) => onChange({ ...b, caption: e.target.value })} /></Field>
          <Check label="Reveal one row per click" checked={b.revealRows !== false} onChange={(v) => onChange({ ...b, revealRows: v })} />
        </>
      );
    case "table":
      return (
        <>
          <Grid headers={b.headers} rows={b.rows} onChange={(headers, rows) => onChange({ ...b, headers, rows })} />
          <Check label="Hide cells until clicked" checked={!!b.revealCells} onChange={(v) => onChange({ ...b, revealCells: v })} />
        </>
      );
    case "hinge":
      return (
        <>
          <Field label="Question"><textarea rows={2} className={input} value={b.question} onChange={(e) => onChange({ ...b, question: e.target.value })} /></Field>
          <p className="mb-1 text-xs font-bold text-slate-600">Options (tick the correct one)</p>
          {b.options.map((o, j) => (
            <div key={j} className="mb-1 flex items-center gap-2">
              <input type="radio" checked={b.correct === j} onChange={() => onChange({ ...b, correct: j })} aria-label={`Option ${j + 1} is correct`} />
              <input className={input} value={o} onChange={(e) => onChange({ ...b, options: b.options.map((x, k) => (k === j ? e.target.value : x)) })} />
              <SmallButton danger disabled={b.options.length < 3} onClick={() => onChange({ ...b, options: b.options.filter((_, k) => k !== j), correct: b.correct >= j && b.correct > 0 ? b.correct - 1 : b.correct })} label="Remove option">✕</SmallButton>
            </div>
          ))}
          {b.options.length < 6 && <SmallButton onClick={() => onChange({ ...b, options: [...b.options, ""] })}>+ Option</SmallButton>}
          <Field label="Explanation (shown with the answer)"><input className={input} value={b.explanation ?? ""} onChange={(e) => onChange({ ...b, explanation: e.target.value })} /></Field>
        </>
      );
    case "match":
      return (
        <>
          {b.pairs.map((p, j) => (
            <div key={j} className="mb-1 flex gap-2">
              <input className={input} placeholder="Term" value={p.term} onChange={(e) => onChange({ ...b, pairs: b.pairs.map((x, k) => (k === j ? { ...x, term: e.target.value } : x)) })} />
              <input className={input} placeholder="Definition" value={p.definition} onChange={(e) => onChange({ ...b, pairs: b.pairs.map((x, k) => (k === j ? { ...x, definition: e.target.value } : x)) })} />
              <SmallButton danger onClick={() => onChange({ ...b, pairs: b.pairs.filter((_, k) => k !== j) })} label="Remove pair">✕</SmallButton>
            </div>
          ))}
          <SmallButton onClick={() => onChange({ ...b, pairs: [...b.pairs, { term: "", definition: "" }] })}>+ Pair</SmallButton>
        </>
      );
    case "tiers":
      return (
        <>
          <Field label="🥉 Bronze"><input className={input} value={b.bronze} onChange={(e) => onChange({ ...b, bronze: e.target.value })} /></Field>
          <Field label="🥈 Silver"><input className={input} value={b.silver} onChange={(e) => onChange({ ...b, silver: e.target.value })} /></Field>
          <Field label="🥇 Gold"><input className={input} value={b.gold} onChange={(e) => onChange({ ...b, gold: e.target.value })} /></Field>
        </>
      );
    case "exit":
      return <Field label="Exit question"><textarea rows={2} className={input} value={b.question} onChange={(e) => onChange({ ...b, question: e.target.value })} /></Field>;
    case "image":
      return <ImageForm block={b} images={images} lessonId={lessonId} onImage={onImage} onChange={onChange} />;
    case "columns":
      return (
        <div className={`grid gap-3 ${b.columns.length > 1 ? "md:grid-cols-2" : ""}`}>
          {b.columns.map((c, j) => (
            <div key={j} className="rounded-xl bg-slate-50 p-2">
              <div className="mb-2 flex gap-2">
                <input className={input} placeholder={`Column ${j + 1} heading`} value={c.heading ?? ""} onChange={(e) => onChange({ ...b, columns: b.columns.map((x, k) => (k === j ? { ...x, heading: e.target.value } : x)) })} />
                <SmallButton danger disabled={b.columns.length < 2} onClick={() => onChange({ ...b, columns: b.columns.filter((_, k) => k !== j) })} label="Remove column">✕</SmallButton>
              </div>
              <BlockList blocks={c.blocks} depth={depth + 1} images={images} lessonId={lessonId} onImage={onImage} onChange={(blocks) => onChange({ ...b, columns: b.columns.map((x, k) => (k === j ? { ...x, blocks } : x)) })} />
            </div>
          ))}
          {b.columns.length < 4 && <SmallButton onClick={() => onChange({ ...b, columns: [...b.columns, { heading: "", blocks: [] }] })}>+ Column</SmallButton>}
        </div>
      );
  }
}

function ImageForm({ block: b, images, lessonId, onImage, onChange }: { block: Extract<Block, { type: "image" }>; images: Record<string, string>; lessonId: string; onImage: (p: string, u: string) => void; onChange: (b: Block) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const stored = b.src.startsWith("storage:");
  const preview = stored ? images[b.src.slice(8)] : b.src;
  return (
    <>
      {preview && <img src={preview} alt={b.alt ?? ""} className="mb-2 max-h-40 rounded-lg border object-contain" />}
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <SmallButton onClick={() => fileRef.current?.click()} disabled={busy}>{busy ? "Uploading…" : preview ? "Replace picture" : "Upload picture"}</SmallButton>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" className="hidden" onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true); setErr("");
          try {
            const { path, previewUrl } = await uploadLessonImage(lessonId, file);
            onImage(path, previewUrl);
            onChange({ ...b, src: `storage:${path}`, alt: b.alt || file.name.replace(/\.[^.]+$/, "") });
          } catch (x) { setErr(x instanceof Error ? x.message : "Upload failed."); } finally { setBusy(false); }
        }} />
        {err && <span className="text-xs font-bold text-rose-700">{err}</span>}
      </div>
      {!stored && <Field label="…or a web address (https://)"><input className={input} value={b.src} onChange={(e) => onChange({ ...b, src: e.target.value })} /></Field>}
      <Field label="Description for screen readers"><input className={input} value={b.alt ?? ""} onChange={(e) => onChange({ ...b, alt: e.target.value })} /></Field>
      <Field label="Caption"><input className={input} value={b.caption ?? ""} onChange={(e) => onChange({ ...b, caption: e.target.value })} /></Field>
    </>
  );
}

/** Editable grid for tables and trace tables. */
function Grid({ headers, rows, onChange }: { headers: string[]; rows: string[][]; onChange: (h: string[], r: string[][]) => void }) {
  const cols = headers.length;
  return (
    <div className="mb-2 overflow-x-auto">
      <table className="border-collapse text-sm">
        <thead>
          <tr>
            {headers.map((h, c) => (
              <th key={c} className="p-0.5">
                <div className="flex gap-0.5">
                  <input className="w-24 rounded border border-slate-400 bg-slate-100 px-2 py-1 font-bold" value={h} onChange={(e) => onChange(headers.map((x, k) => (k === c ? e.target.value : x)), rows)} aria-label={`Column ${c + 1} heading`} />
                  {cols > 1 && <button type="button" className="px-1 text-xs text-slate-400 hover:text-rose-600" onClick={() => onChange(headers.filter((_, k) => k !== c), rows.map((r) => r.filter((_, k) => k !== c)))} aria-label="Remove column">✕</button>}
                </div>
              </th>
            ))}
            {cols < 8 && <th><button type="button" className="rounded border px-2 py-1 text-xs font-bold" onClick={() => onChange([...headers, ""], rows.map((r) => [...r, ""]))}>+ Col</button></th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri}>
              {headers.map((_, c) => (
                <td key={c} className="p-0.5"><input className="w-24 rounded border border-slate-300 px-2 py-1 font-mono" value={r[c] ?? ""} onChange={(e) => onChange(headers, rows.map((row, k) => (k === ri ? headers.map((__, cc) => (cc === c ? e.target.value : row[cc] ?? "")) : row)))} aria-label={`Row ${ri + 1}, ${headers[c] || `column ${c + 1}`}`} /></td>
              ))}
              <td className="whitespace-nowrap">
                <button type="button" className="px-1 text-xs text-slate-400 hover:text-slate-700" disabled={ri === 0} onClick={() => onChange(headers, move(rows, ri, ri - 1))} aria-label="Move row up">↑</button>
                <button type="button" className="px-1 text-xs text-slate-400 hover:text-rose-600" onClick={() => onChange(headers, rows.filter((_, k) => k !== ri))} aria-label="Remove row">✕</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length < 30 && <button type="button" className="mt-1 rounded border px-2 py-1 text-xs font-bold" onClick={() => onChange(headers, [...rows, headers.map(() => "")])}>+ Row</button>}
    </div>
  );
}

/* ------------------------------------------------------------------ */

/** Tab inserts four spaces in code boxes instead of leaving the box. */
function tabKey(e: ReactKeyboardEvent<HTMLTextAreaElement>) {
  if (e.key !== "Tab" || e.shiftKey) return;
  e.preventDefault();
  const el = e.currentTarget;
  const { selectionStart: s, selectionEnd: end, value } = el;
  const next = `${value.slice(0, s)}    ${value.slice(end)}`;
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
  setter?.call(el, next);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.selectionStart = el.selectionEnd = s + 4;
}

function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border bg-white p-4 shadow-sm">{children}</div>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="mb-3 block"><span className="mb-1 block text-xs font-bold text-slate-600">{label}</span>{children}</label>;
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
}

function SmallButton({ children, onClick, disabled, danger, label }: { children: ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean; label?: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} className={`rounded-lg border px-2.5 py-1 text-sm font-bold disabled:opacity-40 ${danger ? "text-rose-700 hover:bg-rose-50" : "hover:bg-slate-50"}`}>
      {children}
    </button>
  );
}
