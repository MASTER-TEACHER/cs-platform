"use client";

/*
 * LESSON PRESENTER
 *
 * Built for teaching from the board with a PowerPoint clicker. Clickers send
 * keyboard keys, so:
 *   Next  (→ ↓ Page Down Space Enter N)  1) starts the activity timer if the
 *                                          slide has one and it hasn't started,
 *                                        2) reveals the next hidden answer,
 *                                        3) moves to the next slide.
 *   Back  (← ↑ Page Up Backspace P)       hides the last revealed answer, or
 *                                          goes to the previous slide.
 *   Blank (B . W ,)                       black screen ("books shut").
 *   F5 / F                                full screen.   Esc: close panels.
 *   T                                     start / pause the timer.
 * Everything stays clickable on the board too. Students who revisit a shared
 * lesson get the same slides without the teacher tools.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { LessonBlocks, Rich, type RevealApi } from "@/components/lessons/LessonBlocks";
import { ACTIVITY_LABEL, slidePlainText, slideSteps, type Block, type LessonContent } from "@/lib/lessons/schema";

type Prefs = { size: number; font: string; tint: string; spacing: string; ruler: boolean; focus: boolean; calm: boolean; yellowAnswers: boolean };
const DEFAULT_PREFS: Prefs = { size: 1, font: "standard", tint: "none", spacing: "normal", ruler: false, focus: false, calm: false, yellowAnswers: false };
const FONTS: Record<string, string> = {
  standard: "inherit",
  verdana: "Verdana, Geneva, sans-serif",
  comic: '"Comic Sans MS", "Comic Neue", cursive',
  arial: "Arial, Helvetica, sans-serif",
  georgia: "Georgia, serif",
};
const TINTS: Record<string, string> = { none: "#ffffff", cream: "#fdf6e3", blue: "#e8f1fb", green: "#eaf7ee", pink: "#fbeef3", yellow: "#fffbd6" };
const PREFS_KEY = "csmaster.lessonPrefs";

function loadPrefs(): Prefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

function formatTime(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.32);
    });
  } catch {
    // no audio available
  }
}

function findTurnTalk(blocks: Block[]): string | null {
  for (const b of blocks) {
    if (b.type === "callout" && b.kind === "turnTalk") return b.text;
    if (b.type === "columns") for (const c of b.columns) { const t = findTurnTalk(c.blocks); if (t) return t; }
  }
  return null;
}

type Overlay = null | "slant" | "talk" | "keywords" | "prefs" | "help";

export default function LessonPresenter({
  lesson,
  mode,
  onExit,
}: {
  lesson: LessonContent;
  mode: "teacher" | "student";
  onExit: () => void;
}) {
  const student = mode === "student";
  const slides = lesson.slides;
  const [index, setIndex] = useState(0);
  // Revealed steps per slide, in the order they were revealed (for Back).
  const [revealed, setRevealed] = useState<Record<string, string[]>>({});
  const [black, setBlack] = useState(false);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [rulerY, setRulerY] = useState(300);
  const [reading, setReading] = useState(false);
  const [bigTimer, setBigTimer] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const rootRef = useRef<HTMLDivElement>(null);

  // Timer: per slide, preset from the activity minutes.
  const [timer, setTimer] = useState<{ total: number; endAt: number | null; left: number; started: boolean; done: boolean }>({ total: 0, endAt: null, left: 0, started: false, done: false });

  const slide = slides[index];
  const steps = useMemo(() => (slide ? slideSteps(slide) : []), [slide]);
  const shown = useMemo(() => revealed[slide?.id ?? ""] ?? [], [revealed, slide]);

  useEffect(() => {
    setPrefs(loadPrefs());
  }, []);
  useEffect(() => {
    try { window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* storage unavailable */ }
  }, [prefs]);

  // New slide: preset its timer.
  useEffect(() => {
    const minutes = slide?.activity?.minutes ?? 0;
    const total = minutes * 60_000;
    setTimer({ total, endAt: null, left: total, started: false, done: false });
    window.speechSynthesis?.cancel();
    setReading(false);
  }, [slide?.id, slide?.activity?.minutes]);

  // Tick
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
      setTimer((t) => {
        if (!t.endAt) return t;
        const left = t.endAt - Date.now();
        if (left <= 0) {
          if (!t.done) beep();
          return { ...t, endAt: null, left: 0, done: true };
        }
        return { ...t, left };
      });
    }, 250);
    return () => window.clearInterval(id);
  }, []);

  const startPause = useCallback(() => {
    setTimer((t) => {
      if (t.endAt) return { ...t, endAt: null, left: Math.max(0, t.endAt - Date.now()) };
      const left = t.left > 0 ? t.left : t.total || 60_000;
      return { ...t, total: t.total || 60_000, endAt: Date.now() + left, left, started: true, done: false };
    });
  }, []);
  const adjust = (deltaMs: number) =>
    setTimer((t) => {
      const left = Math.max(0, (t.endAt ? t.endAt - Date.now() : t.left) + deltaMs);
      return { ...t, total: Math.max(t.total + deltaMs, left, 0), left, endAt: t.endAt ? Date.now() + left : null, done: false };
    });
  const resetTimer = () => setTimer((t) => ({ ...t, endAt: null, left: t.total, started: false, done: false }));

  const isRevealed = useCallback((step: string) => shown.includes(step), [shown]);
  const toggle = useCallback(
    (step: string) => {
      if (!slide) return;
      setRevealed((r) => {
        const list = r[slide.id] ?? [];
        return { ...r, [slide.id]: list.includes(step) ? list.filter((s) => s !== step) : [...list, step] };
      });
    },
    [slide],
  );

  const go = useCallback(
    (to: number, fullyRevealed = false) => {
      if (to < 0 || to >= slides.length) return;
      if (fullyRevealed) {
        const target = slides[to];
        setRevealed((r) => ({ ...r, [target.id]: slideSteps(target) }));
      }
      setIndex(to);
      setOverlay(null);
    },
    [slides],
  );

  const next = useCallback(() => {
    if (black) { setBlack(false); return; }
    if (!slide) return;
    if (!student && timer.total > 0 && !timer.started) { startPause(); return; }
    const pending = steps.find((s) => !shown.includes(s));
    if (pending && !student) { toggle(pending); return; }
    go(index + 1);
  }, [black, slide, student, timer.total, timer.started, startPause, steps, shown, toggle, go, index]);

  const back = useCallback(() => {
    if (black) { setBlack(false); return; }
    if (!slide) return;
    if (!student && shown.length) {
      setRevealed((r) => ({ ...r, [slide.id]: shown.slice(0, -1) }));
      return;
    }
    go(index - 1, !student);
  }, [black, slide, student, shown, go, index]);

  const toggleFullscreen = useCallback(() => {
    try {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void (rootRef.current ?? document.documentElement).requestFullscreen();
    } catch { /* not supported */ }
  }, []);

  const readAloud = useCallback(() => {
    const synth = window.speechSynthesis;
    if (!synth || !slide) return;
    if (reading) { synth.cancel(); setReading(false); return; }
    const u = new SpeechSynthesisUtterance(slidePlainText(slide));
    u.lang = "en-GB";
    u.rate = prefs.calm ? 0.85 : 0.95;
    u.onend = () => setReading(false);
    synth.cancel();
    synth.speak(u);
    setReading(true);
  }, [reading, slide, prefs.calm]);

  // Keyboard / clicker
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName ?? "";
      const typing = tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable;
      const inSelect = tag === "SELECT";
      const key = event.key;
      // Page Up/Down always come from the clicker, even when a dropdown has focus.
      if (key === "PageDown") { event.preventDefault(); next(); return; }
      if (key === "PageUp") { event.preventDefault(); back(); return; }
      if (typing) return;
      if (inSelect && ["ArrowUp", "ArrowDown", " ", "Enter"].includes(key)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (["ArrowRight", "ArrowDown", " ", "Enter", "n", "N"].includes(key)) {
        if (key === "Enter" && tag === "BUTTON") return; // let buttons work with Enter
        event.preventDefault(); next();
      } else if (["ArrowLeft", "ArrowUp", "Backspace", "p", "P"].includes(key)) {
        event.preventDefault(); back();
      } else if (!student && ["b", "B", ".", "w", "W", ","].includes(key)) {
        event.preventDefault(); setBlack((v) => !v);
      } else if (key === "F5" || key === "f" || key === "F") {
        event.preventDefault(); toggleFullscreen();
      } else if (key === "Escape") {
        setOverlay(null); setBlack(false); setBigTimer(false);
      } else if (!student && (key === "t" || key === "T")) {
        startPause();
      } else if (key === "Home") {
        go(0);
      } else if (key === "End") {
        go(slides.length - 1);
      } else if (key === "?") {
        setOverlay((o) => (o === "help" ? null : "help"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back, student, toggleFullscreen, startPause, go, slides.length]);

  // Leaving the page stops speech.
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!slide) {
    return (
      <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-100">
        <div className="text-center">
          <p className="text-xl font-bold">This lesson has no slides.</p>
          <button type="button" onClick={onExit} className="mt-4 rounded-xl bg-slate-900 px-5 py-2 font-bold text-white">Back to lessons</button>
        </div>
      </div>
    );
  }

  const api: RevealApi = { isRevealed, toggle, highContrastAnswers: prefs.yellowAnswers, calm: prefs.calm, student };
  const fraction = timer.total > 0 ? timer.left / timer.total : 0;
  const rag = !timer.started || timer.total === 0 ? null : timer.done || fraction <= 0.2 ? "Red" : fraction <= 0.5 ? "Amber" : "Green";
  const ragColour = rag === "Red" ? "bg-red-500" : rag === "Amber" ? "bg-amber-500" : "bg-emerald-600";
  const turnTalk = findTurnTalk(slide.blocks);
  const cardStyle: CSSProperties = {
    fontSize: `calc(${prefs.size} * clamp(1rem, 1.2vw, 1.7rem))`,
    fontFamily: FONTS[prefs.font] ?? "inherit",
    letterSpacing: prefs.spacing === "wide" ? "0.04em" : prefs.spacing === "widest" ? "0.08em" : undefined,
    wordSpacing: prefs.spacing === "widest" ? "0.15em" : prefs.spacing === "wide" ? "0.08em" : undefined,
    lineHeight: prefs.spacing === "normal" ? undefined : 1.8,
    background: TINTS[prefs.tint] ?? "#fff",
  };
  const tags = [lesson.unit, lesson.topic].filter((t, i, a): t is string => Boolean(t) && a.indexOf(t) === i);
  const toolButton = "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-50";

  return (
    <div
      ref={rootRef}
      className={`lesson-root fixed inset-0 z-[60] flex flex-col bg-slate-100 text-slate-900 print:static print:bg-white ${prefs.calm ? "lesson-calm" : ""}`}
      onMouseMove={(e) => (prefs.ruler || prefs.focus) && setRulerY(e.clientY)}
    >
      <style>{`
        .lesson-pop { animation: lessonPop .28s ease-out; }
        .lesson-calm .lesson-pop { animation: none; }
        @keyframes lessonPop { from { opacity: 0; transform: translateY(6px) scale(.98); } to { opacity: 1; transform: none; } }
        @media print {
          body * { visibility: hidden !important; }
          .lesson-worksheet, .lesson-worksheet * { visibility: visible !important; }
          .lesson-worksheet { position: absolute; inset: 0 auto auto 0; width: 100%; }
          .lesson-screen { display: none !important; }
        }
      `}</style>

      {/* Header */}
      <header className="lesson-screen flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-2">
        <p className="truncate text-sm font-bold text-slate-600">{lesson.title}</p>
        <div className="hidden gap-1 md:flex">
          {tags.map((t) => <span key={t} className="rounded-md bg-indigo-900 px-2 py-0.5 text-[11px] font-bold text-white">{t}</span>)}
        </div>
        <p className="shrink-0 text-sm font-black text-slate-800">
          {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}{" "}
          {now.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" })}
        </p>
      </header>

      {/* Slide */}
      <main className="lesson-screen relative flex-1 overflow-y-auto px-4 py-6 md:px-10">
        <article key={slide.id} className="lesson-pop mx-auto max-w-[1500px] rounded-3xl p-6 shadow-sm md:p-10" style={cardStyle}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {slide.title && <h1 className="text-[1.75em] font-black leading-tight text-slate-900"><Rich text={slide.title} /></h1>}
              {slide.activity && (
                <span className="inline-flex items-center gap-2 rounded-full bg-indigo-950 px-4 py-1.5 text-[0.7em] font-black uppercase tracking-wide text-white">
                  ▶ {ACTIVITY_LABEL[slide.activity.mode]}{slide.activity.minutes ? ` · ${slide.activity.minutes} min` : ""}
                </span>
              )}
            </div>
            <button type="button" onClick={() => window.print()} className="rounded-xl border-2 border-slate-300 bg-white px-4 py-1.5 text-[0.7em] font-bold">🖨 Worksheet</button>
          </div>
          <LessonBlocks blocks={slide.blocks} api={api} />
        </article>

        {rag && (
          <div className={`fixed bottom-20 right-6 grid h-20 w-20 place-items-center rounded-full text-lg font-black text-white shadow-lg ${ragColour}`} aria-live="polite">
            {rag}
          </div>
        )}
      </main>

      {/* Toolbar */}
      <footer className="lesson-screen flex flex-wrap items-center gap-2 border-t border-slate-200 bg-white px-3 py-2">
        <div className="flex items-center gap-1">
          <button type="button" onClick={back} className={toolButton} aria-label="Back">◀</button>
          <span className="w-16 text-center text-sm font-bold">{index + 1} / {slides.length}</span>
          <button type="button" onClick={next} className={toolButton} aria-label="Next">▶</button>
          {!student && (
            <button type="button" onClick={() => setRevealed((r) => ({ ...r, [slide.id]: shown.length === steps.length ? [] : steps }))} className={toolButton}>
              {shown.length === steps.length && steps.length ? "Hide all" : "👁 Reveal all"}
            </button>
          )}
          <button type="button" onClick={() => { setRevealed({}); go(0); }} className={toolButton}>↺ Reset</button>
        </div>
        <div className="h-1.5 min-w-[60px] flex-1 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-teal-500 transition-all" style={{ width: `${((index + 1) / slides.length) * 100}%` }} />
        </div>
        {!student && (
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => adjust(-60_000)} className={toolButton}>−1</button>
            <button type="button" onClick={startPause} className={toolButton}>{timer.endAt ? "⏸ Pause" : "▶ Start"}</button>
            <span className={`min-w-[4.5rem] rounded-lg px-2 py-1 text-center font-mono text-sm font-black text-white ${rag ? ragColour : "bg-slate-500"}`}>{formatTime(timer.left)}</span>
            <button type="button" onClick={() => adjust(60_000)} className={toolButton}>+1</button>
            <button type="button" onClick={resetTimer} className={toolButton} aria-label="Reset timer">↺</button>
            <button type="button" onClick={() => setBigTimer(true)} className={toolButton}>⏱ Big</button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" onClick={onExit} className={toolButton}>Lessons</button>
          {!student && <button type="button" onClick={() => setOverlay("slant")} className={toolButton}>🧍 SLANT</button>}
          {!student && <button type="button" onClick={() => setOverlay("talk")} className={toolButton}>💬 Turn &amp; Talk</button>}
          {lesson.keywords.length > 0 && <button type="button" onClick={() => setOverlay("keywords")} className={toolButton}>Keywords</button>}
          <button type="button" onClick={readAloud} className={toolButton}>{reading ? "⏹ Stop" : "🔊 Read"}</button>
          {!student && <button type="button" onClick={() => setBlack(true)} className={toolButton}>⬛ Black</button>}
          <button type="button" onClick={() => setPrefs((p) => ({ ...p, focus: !p.focus, ruler: false }))} className={`${toolButton} ${prefs.focus ? "ring-2 ring-teal-500" : ""}`}>Focus</button>
          <button type="button" onClick={() => setPrefs((p) => ({ ...p, ruler: !p.ruler, focus: false }))} className={`${toolButton} ${prefs.ruler ? "ring-2 ring-teal-500" : ""}`}>📏 Ruler</button>
          <button type="button" onClick={() => setOverlay("prefs")} className={toolButton} aria-label="Reading options">Aa</button>
          <button type="button" onClick={toggleFullscreen} className={toolButton} aria-label="Full screen">⛶</button>
          <button type="button" onClick={() => setOverlay("help")} className={toolButton} aria-label="Keyboard and clicker help">?</button>
        </div>
      </footer>

      {/* Reading ruler / focus */}
      {prefs.ruler && <div className="lesson-screen pointer-events-none fixed inset-x-0 z-[61] h-14 -translate-y-1/2 border-y-2 border-amber-400 bg-amber-200/30" style={{ top: rulerY }} />}
      {prefs.focus && (
        <>
          <div className="lesson-screen pointer-events-none fixed inset-x-0 top-0 z-[61] bg-black/55" style={{ height: Math.max(0, rulerY - 40) }} />
          <div className="lesson-screen pointer-events-none fixed inset-x-0 bottom-0 z-[61] bg-black/55" style={{ top: rulerY + 40 }} />
        </>
      )}

      {/* Black screen */}
      {black && (
        <button type="button" onClick={() => setBlack(false)} className="lesson-screen fixed inset-0 z-[70] grid cursor-default place-items-center bg-black text-slate-700" aria-label="Return to the lesson">
          <span className="text-sm">Books shut · press any clicker button to return</span>
        </button>
      )}

      {/* Big timer */}
      {bigTimer && (
        <button type="button" onClick={() => setBigTimer(false)} className={`lesson-screen fixed inset-0 z-[70] grid place-items-center text-white ${rag ? ragColour : "bg-slate-800"}`}>
          <span className="font-mono text-[22vw] font-black leading-none">{formatTime(timer.left)}</span>
        </button>
      )}

      {/* Panels */}
      {overlay && (
        <div className="lesson-screen fixed inset-0 z-[65] grid place-items-center bg-slate-950/60 p-6" onClick={() => setOverlay(null)}>
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {overlay === "slant" && (
              <div className="text-center">
                <h2 className="text-4xl font-black">SLANT</h2>
                <div className="mt-6 grid gap-3 text-left text-2xl font-bold">
                  {[["S", "Sit up"], ["L", "Listen"], ["A", "Ask and answer questions"], ["N", "Nod your head"], ["T", "Track the speaker"]].map(([l, t]) => (
                    <p key={l}><span className="mr-3 inline-grid h-12 w-12 place-items-center rounded-xl bg-indigo-900 text-white">{l}</span>{t}</p>
                  ))}
                </div>
              </div>
            )}
            {overlay === "talk" && (
              <div className="text-center">
                <p className="text-6xl">💬</p>
                <h2 className="mt-2 text-4xl font-black">Turn and talk</h2>
                <p className="mt-6 text-2xl leading-relaxed"><Rich text={turnTalk ?? "Turn to your partner. Explain your answer, then listen to theirs."} /></p>
              </div>
            )}
            {overlay === "keywords" && (
              <div>
                <h2 className="text-3xl font-black">Key words</h2>
                <dl className="mt-5 space-y-3">
                  {lesson.keywords.map((k) => (
                    <div key={k.term} className="rounded-xl bg-slate-50 p-4">
                      <dt className="text-lg font-black">{k.term}</dt>
                      <dd className="text-slate-700">{k.definition}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            {overlay === "prefs" && <ReadingOptions prefs={prefs} setPrefs={setPrefs} />}
            {overlay === "help" && (
              <div>
                <h2 className="text-3xl font-black">Clicker and keyboard</h2>
                <ul className="mt-5 space-y-2 text-lg">
                  <li><strong>Next</strong> (clicker forward, →, Page Down, Space): {student ? "next slide" : "start the timer, then reveal the next answer, then next slide"}</li>
                  <li><strong>Back</strong> (clicker back, ←, Page Up): {student ? "previous slide" : "hide the last answer, then previous slide"}</li>
                  {!student && <li><strong>Blank screen</strong> (clicker blank button, B or .): books shut</li>}
                  <li><strong>F5 or F</strong>: full screen · <strong>Esc</strong>: close panels</li>
                  {!student && <li><strong>T</strong>: start or pause the timer</li>}
                  <li>Tap any <strong>👁 Reveal</strong> button on the board to reveal that answer directly.</li>
                </ul>
              </div>
            )}
            <button type="button" onClick={() => setOverlay(null)} className="mt-8 rounded-xl bg-slate-900 px-5 py-2 font-bold text-white">Close</button>
          </div>
        </div>
      )}

      {/* Printable worksheet (questions only, no answers) */}
      <Worksheet lesson={lesson} />
    </div>
  );
}

function ReadingOptions({ prefs, setPrefs }: { prefs: Prefs; setPrefs: (fn: (p: Prefs) => Prefs) => void }) {
  const row = (label: string, options: [string, string][], value: string, set: (v: string) => void) => (
    <div>
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(([v, l]) => (
          <button key={v} type="button" onClick={() => set(v)} className={`rounded-xl border-2 px-3 py-1.5 font-bold ${value === v ? "border-teal-600 bg-teal-50" : "border-slate-200"}`}>{l}</button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="space-y-5">
      <h2 className="text-3xl font-black">Reading options</h2>
      {row("Text size", [["0.85", "Small"], ["1", "Normal"], ["1.2", "Large"], ["1.45", "Extra large"]], String(prefs.size), (v) => setPrefs((p) => ({ ...p, size: Number(v) })))}
      {row("Font", [["standard", "Standard"], ["arial", "Arial"], ["verdana", "Verdana"], ["comic", "Comic Sans"], ["georgia", "Georgia"]], prefs.font, (v) => setPrefs((p) => ({ ...p, font: v })))}
      {row("Colour overlay", [["none", "None"], ["cream", "Cream"], ["yellow", "Yellow"], ["blue", "Blue"], ["green", "Green"], ["pink", "Pink"]], prefs.tint, (v) => setPrefs((p) => ({ ...p, tint: v })))}
      {row("Spacing", [["normal", "Normal"], ["wide", "Wider"], ["widest", "Widest"]], prefs.spacing, (v) => setPrefs((p) => ({ ...p, spacing: v })))}
      {row("Answer boxes", [["standard", "Standard"], ["yellow", "Yellow, black outline"]], prefs.yellowAnswers ? "yellow" : "standard", (v) => setPrefs((p) => ({ ...p, yellowAnswers: v === "yellow" })))}
      {row("Calm mode (no movement)", [["off", "Off"], ["on", "On"]], prefs.calm ? "on" : "off", (v) => setPrefs((p) => ({ ...p, calm: v === "on" })))}
      <button type="button" onClick={() => setPrefs(() => DEFAULT_PREFS)} className="rounded-xl border-2 border-slate-300 px-4 py-2 font-bold">Reset everything</button>
    </div>
  );
}

/** Questions and tasks without answers, laid out for printing. */
function Worksheet({ lesson }: { lesson: LessonContent }) {
  const items: { slide: string; lines: string[] }[] = [];
  const walk = (blocks: Block[], out: string[]) => {
    for (const b of blocks) {
      if (b.type === "qa") out.push(b.q);
      else if (b.type === "hinge") out.push(`${b.question}\n${b.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join("   ")}`);
      else if (b.type === "match") out.push(`Match each key word to its definition: ${b.pairs.map((p) => p.term).join(", ")}.\n${b.pairs.map((p) => `• ${p.definition}`).join("\n")}`);
      else if (b.type === "tiers") out.push([b.bronze && `Bronze: ${b.bronze}`, b.silver && `Silver: ${b.silver}`, b.gold && `Gold: ${b.gold}`].filter(Boolean).join("\n"));
      else if (b.type === "exit") out.push(`Exit ticket: ${b.question}`);
      else if (b.type === "callout" && (b.kind === "turnTalk" || b.kind === "stretch")) out.push(`${b.kind === "stretch" ? "Stretch" : "Discuss"}: ${b.text}`);
      else if (b.type === "table" && b.revealCells) out.push(`Complete the table: ${b.headers.join(" | ")}\n${b.rows.map((r) => `${r[0]} | ${r.slice(1).map(() => "__________").join(" | ")}`).join("\n")}`);
      else if (b.type === "trace") out.push(`${b.caption || "Complete the trace table."}${b.code ? `\n${b.code}` : ""}\n${b.headers.join(" | ")}\n${b.rows.map(() => b.headers.map(() => "______").join(" | ")).join("\n")}`);
      else if (b.type === "code" && b.revealLines) out.push(`${b.caption || "Read the code. What does it do?"}\n${b.code}`);
      else if (b.type === "columns") b.columns.forEach((c) => walk(c.blocks, out));
    }
  };
  for (const s of lesson.slides) {
    const lines: string[] = [];
    walk(s.blocks, lines);
    if (lines.length) items.push({ slide: s.title || "Questions", lines });
  }
  return (
    <section className="lesson-worksheet hidden p-8 text-black print:block">
      <h1 className="text-2xl font-black">{lesson.title}</h1>
      <p className="mb-6 text-sm">Name: ______________________ &nbsp; Date: ____________</p>
      {items.map((item, i) => (
        <div key={i} className="mb-6 break-inside-avoid">
          <h2 className="mb-2 text-lg font-bold">{item.slide}</h2>
          {item.lines.map((line, j) => (
            <div key={j} className="mb-4">
              <p className="whitespace-pre-wrap font-[inherit]">{j + 1}. {line.replace(/\*\*/g, "")}</p>
              <div className="mt-2 h-14 border-b border-dotted border-black" />
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
