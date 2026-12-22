"use client";

// Renders lesson blocks. Hidden answers are controlled by the presenter
// through `isRevealed(step)` and `onReveal(step)`, so the clicker and a tap
// on the board stay in step.

import { Fragment, useMemo, useState, type ReactNode } from "react";
import { codeLineSteps, type Block } from "@/lib/lessons/schema";

export type RevealApi = {
  isRevealed: (step: string) => boolean;
  toggle: (step: string) => void;
  /** Yellow answer boxes with a black outline (reading option). */
  highContrastAnswers: boolean;
  calm: boolean;
  student: boolean;
};

/** **bold**, `code` and line breaks. Text is rendered as React nodes (never HTML). */
export function Rich({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br />}
          {line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) =>
            part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
              <strong key={i}>{part.slice(2, -2)}</strong>
            ) : part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
              <code key={i} className="rounded bg-slate-200 px-1 font-mono text-[0.9em]">{part.slice(1, -1)}</code>
            ) : (
              <Fragment key={i}>{part}</Fragment>
            ),
          )}
        </Fragment>
      ))}
    </>
  );
}

function answerClass(api: RevealApi) {
  return api.highContrastAnswers
    ? "border-2 border-black bg-yellow-200 text-black"
    : "border-l-4 border-teal-500 bg-teal-50 text-slate-900";
}

function HiddenAnswer({ step, text, api, label = "Reveal" }: { step: string; text: ReactNode; api: RevealApi; label?: string }) {
  const shown = api.isRevealed(step);
  return shown ? (
    <div className={`lesson-pop rounded-xl px-4 py-3 ${answerClass(api)}`}>
      {text}
      <button type="button" onClick={() => api.toggle(step)} className="ml-3 align-middle text-xs font-bold text-slate-400 hover:text-slate-600 print:hidden">
        Hide
      </button>
    </div>
  ) : (
    <button
      type="button"
      onClick={() => api.toggle(step)}
      className="rounded-lg border border-dashed border-teal-400 px-3 py-1 text-sm font-bold text-teal-700 hover:bg-teal-50"
    >
      👁 {label}
    </button>
  );
}

const CALLOUT_STYLE: Record<string, { box: string; label: string; icon: string }> = {
  instruction: { box: "border-l-4 border-amber-400 bg-amber-50", label: "", icon: "" },
  turnTalk: { box: "border-2 border-dashed border-emerald-400 bg-emerald-50", label: "Turn and talk:", icon: "💬" },
  stretch: { box: "border-2 border-violet-300 bg-violet-50", label: "Stretch:", icon: "⭐" },
  keyPoint: { box: "border-l-4 border-blue-500 bg-blue-50", label: "Key point:", icon: "🔑" },
  note: { box: "bg-slate-100", label: "", icon: "" },
};

const OBJECTIVE_COLOURS = ["bg-lime-100", "bg-teal-100", "bg-cyan-100", "bg-violet-100", "bg-amber-100", "bg-rose-100"];
const OBJECTIVE_ICONS = ["🎯", "🔍", "💻", "⚖️", "🧠", "✏️"];

export function LessonBlocks({ blocks, path = "", api }: { blocks: Block[]; path?: string; api: RevealApi }) {
  return (
    <div className="space-y-4">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} path={path ? `${path}.${i}` : String(i)} api={api} />
      ))}
    </div>
  );
}

function BlockView({ block, path, api }: { block: Block; path: string; api: RevealApi }) {
  switch (block.type) {
    case "text":
      return <p className="leading-relaxed"><Rich text={block.text} /></p>;
    case "bullets":
      return (
        <ul className="space-y-2">
          {block.items.map((item, j) => {
            const step = `${path}:${j}`;
            if (block.reveal && !api.isRevealed(step)) {
              return (
                <li key={j}>
                  <button type="button" onClick={() => api.toggle(step)} className="w-full rounded-xl border border-dashed border-slate-300 px-4 py-2 text-left text-sm font-bold text-slate-400 hover:bg-slate-50">
                    👁 Reveal
                  </button>
                </li>
              );
            }
            return (
              <li key={j} className={`flex gap-3 rounded-xl ${block.reveal ? "lesson-pop bg-white/70 px-3 py-2 shadow-sm" : ""}`}>
                <span className="mt-[0.55em] h-2 w-2 shrink-0 rounded-full bg-slate-500" />
                <span className="leading-relaxed"><Rich text={item} /></span>
              </li>
            );
          })}
        </ul>
      );
    case "qa":
      return (
        <div className="space-y-2">
          <div className="rounded-xl border-l-4 border-slate-700 bg-white px-4 py-3 shadow-sm"><Rich text={block.q} /></div>
          <HiddenAnswer step={`${path}:0`} api={api} text={<Rich text={block.a} />} />
        </div>
      );
    case "image":
      return (
        <figure className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src} alt={block.alt || ""} className="mx-auto max-h-[45vh] rounded-xl object-contain" />
          {block.caption && <figcaption className="mt-2 text-sm text-slate-500">{block.caption}</figcaption>}
        </figure>
      );
    case "callout": {
      const style = CALLOUT_STYLE[block.kind] ?? CALLOUT_STYLE.note;
      return (
        <div className={`rounded-2xl px-5 py-4 ${style.box}`}>
          {style.icon && <span className="mr-2">{style.icon}</span>}
          {style.label && <strong className="mr-1">{style.label}</strong>}
          <Rich text={block.text} />
          {block.starter && <div className="mt-3 inline-block rounded-lg border bg-white px-3 py-1 text-slate-600">{block.starter}</div>}
        </div>
      );
    }
    case "code":
      return <CodeBlock block={block} path={path} api={api} />;
    case "trace":
      return <TraceTable block={block} path={path} api={api} />;
    case "objectives":
      return (
        <div className="space-y-3">
          {block.items.map((item, j) => (
            <div key={j} className={`flex items-center gap-5 rounded-2xl px-6 py-4 ${OBJECTIVE_COLOURS[j % OBJECTIVE_COLOURS.length]}`}>
              <span className="text-3xl">{OBJECTIVE_ICONS[j % OBJECTIVE_ICONS.length]}</span>
              <strong className="shrink-0">I can…</strong>
              <span><Rich text={item.replace(/^i can\.*\s*/i, "")} /></span>
            </div>
          ))}
        </div>
      );
    case "hinge":
      return <Hinge block={block} step={`${path}:0`} api={api} />;
    case "match":
      return <Match block={block} />;
    case "table":
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse overflow-hidden rounded-xl text-left">
            {block.headers.length > 0 && (
              <thead>
                <tr>{block.headers.map((h, j) => <th key={j} className="bg-indigo-900 px-4 py-3 font-bold text-white"><Rich text={h} /></th>)}</tr>
              </thead>
            )}
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-b border-slate-200 odd:bg-white even:bg-slate-50">
                  {row.map((cell, c) => (
                    <td key={c} className={`px-4 py-3 align-top ${c === 0 ? "font-bold" : ""}`}>
                      {block.revealCells && c > 0 ? <HiddenAnswer step={`${path}:${r * 100 + c}`} api={api} text={<Rich text={cell} />} /> : <Rich text={cell} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "wheel":
      return <Wheel block={block} calm={api.calm} />;
    case "tiers":
      return (
        <div className="grid gap-4 md:grid-cols-3">
          {([["🥉 Bronze", block.bronze, "border-amber-700/40 bg-amber-50"], ["🥈 Silver", block.silver, "border-slate-400 bg-slate-50"], ["🥇 Gold", block.gold, "border-yellow-500 bg-yellow-50"]] as const).map(([label, text, cls]) =>
            text ? (
              <div key={label} className={`rounded-2xl border-2 p-5 ${cls}`}>
                <p className="font-black">{label}</p>
                <p className="mt-2 leading-relaxed"><Rich text={text} /></p>
              </div>
            ) : null,
          )}
        </div>
      );
    case "exit":
      return <Exit block={block} />;
    case "columns":
      return (
        <div className={`grid gap-5 ${block.columns.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {block.columns.map((column, c) => (
            <div key={c} className="rounded-2xl border border-slate-200 bg-white/60 p-5">
              {column.icon && <div className="text-3xl">{column.icon}</div>}
              {column.heading && <h3 className="mb-3 text-[1.1em] font-black text-slate-800"><Rich text={column.heading} /></h3>}
              <LessonBlocks blocks={column.blocks} path={`${path}.c${c}`} api={api} />
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
}

function Hinge({ block, step, api }: { block: Extract<Block, { type: "hinge" }>; step: string; api: RevealApi }) {
  const [picked, setPicked] = useState<number | null>(null);
  const shown = api.isRevealed(step);
  return (
    <div className="space-y-3">
      <p className="text-[1.1em] font-bold"><Rich text={block.question} /></p>
      <div className="grid gap-3 md:grid-cols-2">
        {block.options.map((option, j) => {
          const correct = shown && j === block.correct;
          const wrongPick = shown && picked === j && j !== block.correct;
          return (
            <button
              key={j}
              type="button"
              onClick={() => setPicked(j)}
              className={`flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-left transition ${
                correct ? "border-emerald-500 bg-emerald-50" : wrongPick ? "border-red-400 bg-red-50" : picked === j ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-white hover:border-slate-400"
              }`}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-800 font-black text-white">{String.fromCharCode(65 + j)}</span>
              <span className="pt-1"><Rich text={option} /></span>
            </button>
          );
        })}
      </div>
      {shown ? (
        <div className={`lesson-pop rounded-xl px-4 py-3 ${answerClass(api)}`}>
          <strong>Answer: {String.fromCharCode(65 + block.correct)}.</strong> {block.explanation && <Rich text={block.explanation} />}
        </div>
      ) : (
        <button type="button" onClick={() => api.toggle(step)} className="rounded-lg border border-dashed border-teal-400 px-3 py-1 text-sm font-bold text-teal-700 hover:bg-teal-50">👁 Show answer</button>
      )}
    </div>
  );
}

function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function Match({ block }: { block: Extract<Block, { type: "match" }> }) {
  const terms = useMemo(() => [...block.pairs.map((p) => p.term)].sort((a, b) => a.localeCompare(b)), [block.pairs]);
  const order = useMemo(() => shuffle(block.pairs.map((_, i) => i), block.pairs.length * 7 + block.pairs[0].term.length), [block.pairs]);
  const [chosen, setChosen] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  return (
    <div className="space-y-3">
      {order.map((index) => {
        const pair = block.pairs[index];
        const value = chosen[index] ?? "";
        const ok = checked && value === pair.term;
        const bad = checked && value && value !== pair.term;
        return (
          <div key={index} className="grid items-center gap-3 md:grid-cols-[1fr_260px]">
            <div className={`rounded-xl px-4 py-3 ${ok ? "bg-emerald-50 ring-2 ring-emerald-400" : bad ? "bg-red-50 ring-2 ring-red-300" : "bg-white shadow-sm"}`}>
              <Rich text={pair.definition} />
            </div>
            <select
              value={value}
              onChange={(e) => { setChosen((c) => ({ ...c, [index]: e.target.value })); setChecked(false); }}
              className="rounded-xl border-2 border-slate-300 bg-white px-3 py-3 text-[0.95em]"
              aria-label={`Key word for: ${pair.definition}`}
            >
              <option value="">Choose…</option>
              {terms.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-2 print:hidden">
        <button type="button" onClick={() => setChecked(true)} className="rounded-xl border-2 border-slate-300 bg-white px-4 py-2 font-bold">Check my answers</button>
        <button type="button" onClick={() => { setChosen(Object.fromEntries(block.pairs.map((p, i) => [i, p.term]))); setChecked(true); }} className="rounded-xl border-2 border-slate-300 bg-white px-4 py-2 font-bold">Show answers</button>
        <button type="button" onClick={() => { setChosen({}); setChecked(false); }} className="rounded-xl border-2 border-slate-300 bg-white px-4 py-2 font-bold">↺ Reset</button>
        {checked && (
          <span className="self-center font-bold text-slate-600">
            {block.pairs.filter((p, i) => chosen[i] === p.term).length} / {block.pairs.length} correct
          </span>
        )}
      </div>
    </div>
  );
}

const WHEEL_COLOURS = ["#2563eb", "#f97316", "#8b5cf6", "#10b981", "#ef4444", "#eab308", "#06b6d4", "#ec4899"];

function Wheel({ block, calm }: { block: Extract<Block, { type: "wheel" }>; calm: boolean }) {
  const [angle, setAngle] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const n = block.items.length;
  const slice = 360 / n;
  const spin = () => {
    if (spinning) return;
    const pick = Math.floor(Math.random() * n);
    // Pointer at the top: rotate so the middle of `pick` lands under it.
    const delta = (((-(pick * slice + slice / 2) - angle) % 360) + 360) % 360;
    const target = angle + (calm ? 360 : 360 * 5) + delta;
    setResult(null);
    setSpinning(true);
    setAngle(target);
    window.setTimeout(() => { setResult(pick); setSpinning(false); }, calm ? 300 : 3200);
  };
  const gradient = block.items.map((_, i) => `${WHEEL_COLOURS[i % WHEEL_COLOURS.length]} ${i * slice}deg ${(i + 1) * slice}deg`).join(", ");
  return (
    <div className="grid items-center gap-8 md:grid-cols-[minmax(0,320px)_1fr]">
      <div className="relative mx-auto aspect-square w-full max-w-[320px]">
        <div className="absolute left-1/2 top-[-6px] z-10 h-0 w-0 -translate-x-1/2 border-x-[14px] border-t-[24px] border-x-transparent border-t-slate-900" />
        <div
          className="h-full w-full rounded-full border-8 border-white shadow-xl"
          style={{ background: `conic-gradient(${gradient})`, transform: `rotate(${angle}deg)`, transition: calm ? "transform 0.3s" : "transform 3.2s cubic-bezier(0.15, 0.9, 0.2, 1)" }}
        />
        <button type="button" onClick={spin} className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-lg font-black shadow-lg" aria-label="Spin the wheel">
          SPIN
        </button>
      </div>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-slate-500">{block.label || "Spin the wheel!"}</p>
        <div className="mt-3 min-h-[5em] rounded-2xl bg-white p-6 text-[1.3em] font-bold shadow-sm">
          {result === null ? (spinning ? "Spinning…" : "Press SPIN") : <span className="lesson-pop inline-block"><Rich text={block.items[result]} /></span>}
        </div>
      </div>
    </div>
  );
}

function Exit({ block }: { block: Extract<Block, { type: "exit" }> }) {
  const [rating, setRating] = useState<string | null>(null);
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-slate-800 bg-white p-6 text-[1.15em] font-bold"><Rich text={block.question} /></div>
      <div className="flex flex-wrap gap-3 print:hidden">
        {[["🟢", "Got it"], ["🟡", "Nearly"], ["🔴", "Not yet"]].map(([icon, label]) => (
          <button key={label} type="button" onClick={() => setRating(label)} className={`rounded-2xl border-2 px-5 py-3 font-bold ${rating === label ? "border-slate-900 bg-slate-100" : "border-slate-200 bg-white"}`}>
            {icon} {label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Computer Science blocks ---------------- */

/** Code with line numbers. With revealLines, each click shows the next line. */
function CodeLines({ code, visible, highlight }: { code: string; visible: number; highlight?: number | null }) {
  const lines = code.split("\n");
  return (
    <pre className="overflow-x-auto rounded-2xl bg-slate-900 py-4 font-mono text-[0.85em] leading-relaxed text-slate-100">
      {lines.map((line, i) => {
        const hidden = i >= visible;
        const current = highlight === i + 1;
        return (
          <div
            key={i}
            className={`flex px-4 ${current ? "bg-amber-400/25 ring-1 ring-amber-300/60" : ""} ${hidden ? "opacity-0" : "lesson-pop"}`}
            aria-hidden={hidden}
          >
            <span className="mr-4 w-8 shrink-0 select-none text-right text-slate-500">{i + 1}</span>
            <span className="whitespace-pre">{line || " "}</span>
          </div>
        );
      })}
    </pre>
  );
}

function CodeBlock({ block, path, api }: { block: Extract<Block, { type: "code" }>; path: string; api: RevealApi }) {
  const all = block.code.split("\n").length;
  let visible = all;
  let remaining = 0;
  if (block.revealLines) {
    const steps = codeLineSteps(block.code);
    // Lines are shown up to the first one not yet revealed (blank lines come with the next line).
    const nextStep = steps.find((line) => !api.isRevealed(`${path}:${line}`));
    visible = nextStep === undefined ? all : nextStep;
    remaining = steps.filter((line) => !api.isRevealed(`${path}:${line}`)).length;
    return (
      <figure>
        <CodeLines code={block.code} visible={visible} />
        <div className="mt-2 flex flex-wrap items-center gap-3 print:hidden">
          {nextStep !== undefined && (
            <button type="button" onClick={() => api.toggle(`${path}:${nextStep}`)} className="rounded-lg border border-dashed border-teal-400 px-3 py-1 text-sm font-bold text-teal-700 hover:bg-teal-50">
              ▶ Next line ({remaining} left)
            </button>
          )}
          {block.caption && <figcaption className="text-sm text-slate-500">{block.caption}</figcaption>}
        </div>
      </figure>
    );
  }
  return (
    <figure>
      <CodeLines code={block.code} visible={visible} />
      {block.caption && <figcaption className="mt-2 text-sm text-slate-500">{block.caption}</figcaption>}
    </figure>
  );
}

function TraceTable({ block, path, api }: { block: Extract<Block, { type: "trace" }>; path: string; api: RevealApi }) {
  const reveal = block.revealRows !== false;
  const shownRows = block.rows.map((_, r) => !reveal || api.isRevealed(`${path}:${r}`));
  const lastShown = shownRows.lastIndexOf(true);
  const lineColumn = /^line/i.test(block.headers[0] ?? "") ? 0 : -1;
  const currentLine = lineColumn === 0 && lastShown >= 0 ? Number.parseInt(block.rows[lastShown][0], 10) : null;
  const nextRow = shownRows.indexOf(false);
  const table = (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-center font-mono text-[0.9em]">
        <thead>
          <tr>
            {block.headers.map((h, j) => (
              <th key={j} className="border-2 border-slate-700 bg-slate-800 px-3 py-2 font-sans font-bold text-white">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, r) => (
            <tr key={r} className={r === lastShown && reveal ? "bg-amber-50" : "bg-white"}>
              {row.map((cell, c) => (
                <td key={c} className="h-10 border-2 border-slate-300 px-3 py-1">
                  {shownRows[r] ? <span className={reveal ? "lesson-pop inline-block" : ""}>{cell}</span> : ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 flex flex-wrap items-center gap-3 print:hidden">
        {reveal && nextRow >= 0 && (
          <button type="button" onClick={() => api.toggle(`${path}:${nextRow}`)} className="rounded-lg border border-dashed border-teal-400 px-3 py-1 text-sm font-bold text-teal-700 hover:bg-teal-50">
            👁 Reveal next row ({shownRows.filter((v) => !v).length} left)
          </button>
        )}
        {block.caption && <span className="text-sm text-slate-500">{block.caption}</span>}
      </div>
    </div>
  );
  if (!block.code) return table;
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <CodeLines code={block.code} visible={block.code.split("\n").length} highlight={Number.isFinite(currentLine) ? currentLine : null} />
      {table}
    </div>
  );
}
