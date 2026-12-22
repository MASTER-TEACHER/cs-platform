// CS MASTER LESSONS: one format for converted PowerPoints, AI-built lessons
// and anything added later. Pure (no Firebase), so it is shared by the
// server (validation, conversion) and the presenter (rendering).

export type ActivityMode = "do-now" | "on-your-own" | "pairs" | "groups" | "whole-class" | "teacher";

export const ACTIVITY_LABEL: Record<ActivityMode, string> = {
  "do-now": "Do now · On your own",
  "on-your-own": "On your own",
  pairs: "Pairs",
  groups: "Groups",
  "whole-class": "Whole class",
  teacher: "Teacher led",
};

export type CalloutKind = "instruction" | "turnTalk" | "stretch" | "note" | "keyPoint";

export type Block =
  | { type: "text"; text: string }
  | { type: "bullets"; items: string[]; reveal?: boolean }
  | { type: "qa"; q: string; a: string }
  | { type: "image"; src: string; alt?: string; caption?: string }
  | { type: "callout"; kind: CalloutKind; text: string; starter?: string }
  | { type: "code"; code: string; language?: string; caption?: string; revealLines?: boolean }
  | {
      type: "trace";
      /** e.g. ["Line", "i", "total", "Output"] */
      headers: string[];
      rows: string[][];
      /** Optional program shown beside the table; the current row's line is highlighted. */
      code?: string;
      /** Rows appear one per click so students predict each step first. */
      revealRows?: boolean;
      caption?: string;
    }
  | { type: "objectives"; items: string[] }
  | { type: "hinge"; question: string; options: string[]; correct: number; explanation?: string }
  | { type: "match"; pairs: { term: string; definition: string }[] }
  | { type: "table"; headers: string[]; rows: string[][]; revealCells?: boolean }
  | { type: "wheel"; label?: string; items: string[] }
  | { type: "tiers"; bronze: string; silver: string; gold: string }
  | { type: "exit"; question: string }
  | { type: "columns"; columns: { heading?: string; icon?: string; blocks: Block[] }[] };

export type Slide = {
  id: string;
  title: string;
  activity?: { mode: ActivityMode; minutes?: number };
  blocks: Block[];
  /** Teacher notes (never sent to students). */
  notes?: string;
};

export type LessonKeyword = { term: string; definition: string };

export type LessonContent = {
  version: 1;
  title: string;
  qualification: "GCSE" | "A_LEVEL";
  examBoard: "OCR" | "AQA" | "EDEXCEL";
  /** e.g. "J277 2.1 Algorithms" */
  unit?: string;
  topic?: string;
  keywords: LessonKeyword[];
  slides: Slide[];
};

/* ------------------------------------------------------------------ */
/* Reveal steps: what the clicker's "next" uncovers, in order.         */
/* ------------------------------------------------------------------ */

export type StepRef = string; // "<blockPath>:<index>" e.g. "2:0", "1.c0.3:1"

/** Every revealable item on a slide, in reading order. */
export function slideSteps(slide: Slide): StepRef[] {
  const steps: StepRef[] = [];
  const walk = (blocks: Block[], prefix: string) => {
    blocks.forEach((block, i) => {
      const path = prefix ? `${prefix}.${i}` : String(i);
      switch (block.type) {
        case "qa":
          steps.push(`${path}:0`);
          break;
        case "bullets":
          if (block.reveal) block.items.forEach((_, j) => steps.push(`${path}:${j}`));
          break;
        case "table":
          if (block.revealCells) {
            block.rows.forEach((row, r) =>
              row.forEach((_, c) => {
                if (c > 0) steps.push(`${path}:${r * 100 + c}`);
              }),
            );
          }
          break;
        case "hinge":
          steps.push(`${path}:0`);
          break;
        case "code":
          if (block.revealLines) codeLineSteps(block.code).forEach((line) => steps.push(`${path}:${line}`));
          break;
        case "trace":
          if (block.revealRows !== false) block.rows.forEach((_, r) => steps.push(`${path}:${r}`));
          break;
        case "columns":
          block.columns.forEach((column, c) => walk(column.blocks, `${path}.c${c}`));
          break;
        default:
          break;
      }
    });
  };
  walk(slide.blocks, "");
  // Columns read across: reveal row by row (q1 left, q1 right, q2 left…)
  // would surprise teachers, so column order (all of left, then right) is kept.
  return steps;
}

/** Line indexes that are revealed one at a time (blank lines come with the next line). */
export function codeLineSteps(code: string): number[] {
  return code.split("\n").map((line, i) => (line.trim() ? i : -1)).filter((i) => i >= 0);
}

/* ------------------------------------------------------------------ */
/* Validation: anything from AI, an upload or storage goes through here */
/* ------------------------------------------------------------------ */

const MODES: ActivityMode[] = ["do-now", "on-your-own", "pairs", "groups", "whole-class", "teacher"];
const CALLOUTS: CalloutKind[] = ["instruction", "turnTalk", "stretch", "note", "keyPoint"];

const str = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/\u0000/g, "").trim().slice(0, max) : "";
const strList = (value: unknown, maxItems: number, maxLen: number) =>
  Array.isArray(value) ? value.map((v) => str(v, maxLen)).filter(Boolean).slice(0, maxItems) : [];

/** Image sources allowed: our storage paths, or https URLs. */
function cleanSrc(value: unknown): string {
  const s = str(value, 600);
  if (s.startsWith("storage:lessons/") && !s.includes("..")) return s;
  if (/^https:\/\/[^\s"'<>]+$/.test(s)) return s;
  return "";
}

export function sanitiseBlock(raw: unknown, depth = 0): Block | null {
  if (!raw || typeof raw !== "object") return null;
  const b = raw as Record<string, unknown>;
  switch (b.type) {
    case "text": {
      const text = str(b.text, 2000);
      return text ? { type: "text", text } : null;
    }
    case "bullets": {
      const items = strList(b.items, 12, 600);
      return items.length ? { type: "bullets", items, reveal: Boolean(b.reveal) } : null;
    }
    case "qa": {
      const q = str(b.q, 600);
      const a = str(b.a, 1200);
      return q && a ? { type: "qa", q, a } : q ? { type: "text", text: q } : null;
    }
    case "image": {
      const src = cleanSrc(b.src);
      return src ? { type: "image", src, alt: str(b.alt, 200), caption: str(b.caption, 300) } : null;
    }
    case "callout": {
      const text = str(b.text, 800);
      const kind = CALLOUTS.includes(b.kind as CalloutKind) ? (b.kind as CalloutKind) : "note";
      return text ? { type: "callout", kind, text, starter: str(b.starter, 200) || undefined } : null;
    }
    case "code": {
      const code = typeof b.code === "string" ? b.code.slice(0, 4000) : "";
      return code.trim()
        ? { type: "code", code, language: str(b.language, 30) || undefined, caption: str(b.caption, 200) || undefined, revealLines: Boolean(b.revealLines) || undefined }
        : null;
    }
    case "trace": {
      const headers = strList(b.headers, 8, 60);
      const rows = Array.isArray(b.rows)
        ? b.rows.map((row) => (Array.isArray(row) ? row.slice(0, 8).map((c) => str(c, 120)) : [])).filter((r) => r.length).slice(0, 30)
        : [];
      if (!headers.length || !rows.length) return null;
      const code = typeof b.code === "string" && b.code.trim() ? b.code.slice(0, 3000) : undefined;
      return { type: "trace", headers, rows: rows.map((r) => headers.map((_, i) => r[i] ?? "")), code, revealRows: b.revealRows === false ? false : true, caption: str(b.caption, 200) || undefined };
    }
    case "objectives": {
      const items = strList(b.items, 6, 300);
      return items.length ? { type: "objectives", items } : null;
    }
    case "hinge": {
      const options = strList(b.options, 5, 300);
      const correct = Number(b.correct);
      const question = str(b.question, 600);
      if (!question || options.length < 2 || !Number.isInteger(correct) || correct < 0 || correct >= options.length) return null;
      return { type: "hinge", question, options, correct, explanation: str(b.explanation, 600) || undefined };
    }
    case "match": {
      const pairs = Array.isArray(b.pairs)
        ? b.pairs
            .map((p) => ({ term: str((p as Record<string, unknown>)?.term, 120), definition: str((p as Record<string, unknown>)?.definition, 400) }))
            .filter((p) => p.term && p.definition)
            .slice(0, 10)
        : [];
      return pairs.length >= 2 ? { type: "match", pairs } : null;
    }
    case "table": {
      const headers = strList(b.headers, 6, 120);
      const rows = Array.isArray(b.rows)
        ? b.rows.map((row) => (Array.isArray(row) ? row.slice(0, 6).map((c) => str(c, 400)) : [])).filter((r) => r.length).slice(0, 12)
        : [];
      return rows.length ? { type: "table", headers, rows, revealCells: Boolean(b.revealCells) } : null;
    }
    case "wheel": {
      const items = strList(b.items, 16, 200);
      return items.length >= 2 ? { type: "wheel", label: str(b.label, 120) || undefined, items } : null;
    }
    case "tiers": {
      const bronze = str(b.bronze, 800), silver = str(b.silver, 800), gold = str(b.gold, 800);
      return bronze || silver || gold ? { type: "tiers", bronze, silver, gold } : null;
    }
    case "exit": {
      const question = str(b.question, 600);
      return question ? { type: "exit", question } : null;
    }
    case "columns": {
      if (depth > 0) return null;
      const columns = Array.isArray(b.columns)
        ? b.columns
            .slice(0, 3)
            .map((c) => {
              const col = (c ?? {}) as Record<string, unknown>;
              return {
                heading: str(col.heading, 120) || undefined,
                icon: str(col.icon, 8) || undefined,
                blocks: (Array.isArray(col.blocks) ? col.blocks : []).map((x) => sanitiseBlock(x, depth + 1)).filter((x): x is Block => x !== null).slice(0, 12),
              };
            })
            .filter((c) => c.blocks.length || c.heading)
        : [];
      return columns.length ? { type: "columns", columns } : null;
    }
    default:
      return null;
  }
}

let idCounter = 0;
const newId = () => `s${Date.now().toString(36)}${(idCounter++).toString(36)}`;

export function sanitiseSlide(raw: unknown): Slide | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Record<string, unknown>;
  const blocks = (Array.isArray(s.blocks) ? s.blocks : []).map((b) => sanitiseBlock(b)).filter((b): b is Block => b !== null).slice(0, 20);
  const title = str(s.title, 160);
  if (!blocks.length && !title) return null;
  const activityRaw = (s.activity ?? null) as Record<string, unknown> | null;
  const mode = activityRaw && MODES.includes(activityRaw.mode as ActivityMode) ? (activityRaw.mode as ActivityMode) : null;
  const minutes = Number(activityRaw?.minutes);
  return {
    id: /^[\w-]{1,40}$/.test(String(s.id ?? "")) ? String(s.id) : newId(),
    title,
    activity: mode ? { mode, minutes: Number.isFinite(minutes) && minutes > 0 ? Math.min(60, Math.round(minutes)) : undefined } : undefined,
    blocks,
    notes: str(s.notes, 3000) || undefined,
  };
}

export function sanitiseLesson(raw: unknown, fallbackTitle = "Untitled lesson"): LessonContent {
  const l = (raw ?? {}) as Record<string, unknown>;
  const slides = (Array.isArray(l.slides) ? l.slides : []).map(sanitiseSlide).filter((s): s is Slide => s !== null).slice(0, 80);
  const keywords = Array.isArray(l.keywords)
    ? l.keywords
        .map((k) => ({ term: str((k as Record<string, unknown>)?.term, 80), definition: str((k as Record<string, unknown>)?.definition, 300) }))
        .filter((k) => k.term)
        .slice(0, 20)
    : [];
  const board = String(l.examBoard ?? "").toUpperCase();
  return {
    version: 1,
    title: str(l.title, 160) || fallbackTitle,
    qualification: l.qualification === "A_LEVEL" ? "A_LEVEL" : "GCSE",
    examBoard: board === "AQA" ? "AQA" : board === "EDEXCEL" ? "EDEXCEL" : "OCR",
    unit: str(l.unit, 160) || undefined,
    topic: str(l.topic, 160) || undefined,
    keywords,
    slides,
  };
}

/** Plain text of a slide (read aloud, search, AI context). */
export function slidePlainText(slide: Slide): string {
  const parts: string[] = [slide.title];
  const walk = (blocks: Block[]) => {
    for (const b of blocks) {
      switch (b.type) {
        case "text": parts.push(b.text); break;
        case "bullets": case "objectives": parts.push(...b.items); break;
        case "qa": parts.push(b.q); break;
        case "callout": parts.push(b.text); break;
        case "hinge": parts.push(b.question, ...b.options); break;
        case "match": parts.push(...b.pairs.map((p) => `${p.term}: ${p.definition}`)); break;
        case "table": parts.push(b.headers.join(", "), ...b.rows.map((r) => r[0] ?? "")); break;
        case "tiers": parts.push(b.bronze, b.silver, b.gold); break;
        case "exit": parts.push(b.question); break;
        case "code": parts.push(b.caption ?? ""); break;
        case "trace": parts.push(b.caption ?? "Trace table", b.headers.join(", ")); break;
        case "columns": b.columns.forEach((c) => { if (c.heading) parts.push(c.heading); walk(c.blocks); }); break;
        default: break;
      }
    }
  };
  walk(slide.blocks);
  return parts.filter(Boolean).join(". ").replace(/\*\*/g, "");
}

/** Remove teacher-only content before sending a lesson to a student. */
export function studentCopy(lesson: LessonContent): LessonContent {
  return { ...lesson, slides: lesson.slides.map(({ notes: _notes, ...slide }) => slide) };
}
