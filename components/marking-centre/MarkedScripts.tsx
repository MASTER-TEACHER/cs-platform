"use client";

// Marked scripts: a copy of each approved script with the approved mark written in red
// beside every printed mark allocation ("[2]" becomes struck through with "1/2" beside
// it), plus a summary page of all marks. Runs in the browser with the same free text
// recognition as the batch splitter; marks only come from teacher-approved reviews.

import { useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { announceActivity } from "@/components/auth/IdleSessionGuard";
import { alignBrackets, labelPosition, parseBracket, type Bracket, type MarkedQuestion } from "@/lib/marking/markedScript";

type Paper = { id: string; title?: string };
type Script = { candidateCode: string; marks: Record<string, number>; url: string };
export type MarkedData = Data;
type Data = { examTitle: string; paperTitle: string; questions: MarkedQuestion[]; scripts: Script[] };
type Props = { endpoint: string; papers: Paper[]; getToken: () => Promise<string> };

const SCALE = 2; // render at 144 dpi: mark brackets are ~30 px tall
const STRIP = 0.3; // mark allocations sit in the right-hand 30% of the page

async function loadPdfjs() {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const holder = globalThis as unknown as { pdfjsWorker?: unknown };
  if (!holder.pdfjsWorker) holder.pdfjsWorker = await import("pdfjs-dist/legacy/build/pdf.worker.mjs");
  return pdfjs;
}

type Word = { text: string; bbox: { x0: number; y0: number; x1: number; y1: number } };
type Worker = { recognize: (image: HTMLCanvasElement, options?: unknown, output?: unknown) => Promise<{ data: { words?: Word[]; blocks?: unknown[] } }>; terminate: () => Promise<unknown>; setParameters: (p: Record<string, unknown>) => Promise<unknown> };

async function startOcr(): Promise<Worker> {
  const imported = await import("tesseract.js");
  const Tesseract = (imported as unknown as { default?: typeof imported }).default ?? imported;
  const worker = await Tesseract.createWorker("eng") as unknown as Worker;
  await worker.setParameters({ tessedit_pageseg_mode: Tesseract.PSM.SPARSE_TEXT });
  return worker;
}

/** All words with boxes, from either result shape tesseract.js returns. */
function wordsOf(data: { words?: Word[]; blocks?: unknown[] }): Word[] {
  if (Array.isArray(data.words) && data.words.length) return data.words;
  const out: Word[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    const n = node as Record<string, unknown>;
    if (typeof n.text === "string" && n.bbox && !n.lines && !n.paragraphs && !n.words) out.push(n as unknown as Word);
    for (const key of ["paragraphs", "lines", "words"]) if (Array.isArray(n[key])) (n[key] as unknown[]).forEach(walk);
  };
  (data.blocks ?? []).forEach(walk);
  return out;
}

/** Finds the printed mark allocations on every page, in reading order, in PDF points. */
async function findBrackets(pdf: PDFDocumentProxy, ocr: Worker, onPage: (n: number) => void): Promise<Bracket[]> {
  const found: Bracket[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    onPage(n);
    const page = await pdf.getPage(n);
    if ((page.rotate ?? 0) % 360 !== 0) { page.cleanup(); continue; } // rotated scans: summary page only
    const viewport = page.getViewport({ scale: SCALE });
    const full = document.createElement("canvas");
    full.width = Math.ceil(viewport.width); full.height = Math.ceil(viewport.height);
    const ctx = full.getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, full.width, full.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    // Right-hand strip, skipping the header and the footer (page numbers, copyright).
    const sx = Math.floor(full.width * (1 - STRIP)), sy = Math.floor(full.height * 0.04), sh = Math.floor(full.height * 0.9);
    const strip = document.createElement("canvas");
    strip.width = full.width - sx; strip.height = sh;
    strip.getContext("2d")!.drawImage(full, sx, sy, strip.width, sh, 0, 0, strip.width, sh);
    const { data } = await ocr.recognize(strip, {}, { blocks: true });
    const [vx0, , , vy1] = page.view; // PDF user space of the visible page
    for (const w of wordsOf(data)) {
      const value = parseBracket(w.text);
      if (value === null) continue;
      const px0 = sx + w.bbox.x0, px1 = sx + w.bbox.x1, py0 = sy + w.bbox.y0, py1 = sy + w.bbox.y1;
      found.push({ page: n, value, box: { x0: vx0 + px0 / SCALE, x1: vx0 + px1 / SCALE, y0: vy1 - py1 / SCALE, y1: vy1 - py0 / SCALE } });
    }
    page.cleanup();
    announceActivity();
  }
  // Reading order: page, then top to bottom.
  return found.sort((a, b) => a.page - b.page || b.box.y1 - a.box.y1);
}

/**
 * Builds one PDF: for each script a summary page of all marks, then the script with
 * the approved mark written beside each printed mark allocation. Shared by the
 * teacher's Marked scripts panel and the student's results page.
 */
export async function buildMarkedPdf(data: Data, options: { duplex: boolean; onStatus: (text: string) => void }): Promise<{ pdf: Uint8Array<ArrayBuffer>; missed: string[] }> {
  const setStatus = options.onStatus;
  const all = options.duplex;
  const missed: string[] = [];
  let ocr: Worker | null = null;
  try {
      const [{ PDFDocument, StandardFonts, rgb }, pdfjs] = await Promise.all([import("pdf-lib"), loadPdfjs()]);
      ocr = await startOcr();
      const out = await PDFDocument.create();
      const bold = await out.embedFont(StandardFonts.HelveticaBold);
      const regular = await out.embedFont(StandardFonts.Helvetica);
      const red = rgb(0.85, 0.05, 0.05);
      const max = data.questions.reduce((n, q) => n + q.max, 0);

      for (const [index, script] of data.scripts.entries()) {
        const label = `${script.candidateCode} (${index + 1} of ${data.scripts.length})`;
        setStatus(`Opening ${label}...`);
        const response = await fetch(script.url);
        if (!response.ok) throw new Error(`Could not download ${script.candidateCode}'s script.`);
        const bytes = new Uint8Array(await response.arrayBuffer());
        const pdf = await pdfjs.getDocument({ data: bytes.slice(0), isEvalSupported: false }).promise;
        const brackets = await findBrackets(pdf, ocr, n => setStatus(`Finding mark boxes in ${label}: page ${n} of ${pdf.numPages}`));
        await pdf.destroy();
        const placed = alignBrackets(data.questions, brackets);
        const total = data.questions.reduce((n, q) => n + (script.marks[q.id] ?? 0), 0);
        const startPage = out.getPageCount();

        // Summary page: every question's mark (the complete record).
        let page = out.addPage([595, 842]);
        let y = 790;
        page.drawText("Marked script", { x: 50, y, size: 20, font: bold }); y -= 24;
        page.drawText(`${data.examTitle} · ${data.paperTitle} · Candidate ${script.candidateCode}`, { x: 50, y, size: 11, font: regular }); y -= 30;
        page.drawText(`Total: ${total} / ${max}  (${max ? Math.round((total / max) * 100) : 0}%)`, { x: 50, y, size: 16, font: bold, color: red }); y -= 30;
        const notFound = data.questions.filter(q => !placed.has(q.id));
        // Up to three columns of 32 questions per summary page.
        const perColumn = 32, perPage = perColumn * 3, colWidth = 165;
        data.questions.forEach((q, i) => {
          if (i > 0 && i % perPage === 0) { page = out.addPage([595, 842]); y = 790; }
          const within = i % perPage;
          const rowY = y - (within % perColumn) * 18;
          const x = 50 + Math.floor(within / perColumn) * colWidth;
          page.drawText(`Q${q.id}${placed.has(q.id) ? "" : " *"}`, { x, y: rowY, size: 10, font: regular });
          page.drawText(`${script.marks[q.id] ?? 0} / ${q.max}`, { x: x + 80, y: rowY, size: 10, font: bold, color: red });
        });
        page.drawText(notFound.length
          ? "Marks are written in red beside each question's mark box. * = mark box not found on the scan: the mark is shown on this page only."
          : "Marks are written in red beside each question's mark box.", { x: 50, y: 40, size: 8, font: regular, maxWidth: 495 });
        if (notFound.length) missed.push(`${script.candidateCode} (${notFound.length})`);

        // The script itself, with marks written beside each printed mark allocation.
        const source = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const pages = await out.copyPages(source, source.getPageIndices());
        pages.forEach((p, i) => {
          out.addPage(p);
          const width = p.getWidth();
          const cx0 = p.getCropBox().x;
          for (const q of data.questions) {
            const b = placed.get(q.id);
            if (!b || b.page !== i + 1) continue;
            const text = `${script.marks[q.id] ?? 0}/${q.max}`;
            const size = 13;
            const textWidth = bold.widthOfTextAtSize(text, size);
            // Strike through the printed allocation, then write the mark beside it.
            const mid = (b.box.y0 + b.box.y1) / 2;
            p.drawLine({ start: { x: b.box.x0 - 1, y: mid }, end: { x: b.box.x1 + 1, y: mid }, thickness: 1.4, color: red });
            const at = labelPosition(b.box, textWidth, cx0 + width);
            p.drawText(text, { x: at.x, y: at.y, size, font: bold, color: red });
          }
        });
        // Double-sided printing: the next student starts on a new sheet.
        if (all && index < data.scripts.length - 1 && (out.getPageCount() - startPage) % 2 === 1) out.addPage([595, 842]);
        announceActivity();
      }

      const saved = await out.save();
      const copy = new Uint8Array(saved.byteLength); // plain ArrayBuffer-backed copy for Blob
      copy.set(saved);
      return { pdf: copy, missed };
  } finally {
    await ocr?.terminate().catch(() => undefined);
  }
}

export function downloadPdf(pdf: Uint8Array<ArrayBuffer>, filename: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

export function friendlyError(e: unknown): string {
  const message = e instanceof Error ? e.message : "Unable to create the marked script.";
  return /Failed to fetch|NetworkError|Load failed/i.test(message)
    ? "The browser could not download the script from storage. The storage CORS setting needs GET allowed."
    : message;
}

export default function MarkedScripts({ endpoint, papers, getToken }: Props) {
  const [paperId, setPaperId] = useState(papers[0]?.id ?? "");
  const [codes, setCodes] = useState<string[] | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function fetchData(candidateCode?: string): Promise<Data> {
    const query = new URLSearchParams({ paperId });
    if (candidateCode) query.set("candidateCode", candidateCode);
    const response = await fetch(`${endpoint}/marked?${query}`, { cache: "no-store", headers: { Authorization: `Bearer ${await getToken()}` } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Unable to load approved scripts.");
    return data as Data;
  }

  async function listScripts(next = paperId) {
    setError(""); setCodes(null); setCode("");
    try {
      const query = new URLSearchParams({ paperId: next });
      const response = await fetch(`${endpoint}/marked?${query}`, { cache: "no-store", headers: { Authorization: `Bearer ${await getToken()}` } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to load approved scripts.");
      setCodes((data as Data).scripts.map(s => s.candidateCode));
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to load approved scripts."); }
  }

  async function build(all: boolean) {
    if (busy) return;
    setBusy(true); setError(""); setStatus("Loading approved marks...");
    try {
      const data = await fetchData(all ? undefined : code);
      if (!data.scripts.length) throw new Error("No approved scripts for this paper yet.");
      const { pdf, missed } = await buildMarkedPdf(data, { duplex: all, onStatus: setStatus });
      downloadPdf(pdf, all ? `marked-scripts-${paperId}.pdf` : `marked-script-${paperId}-${code}.pdf`);
      setStatus(`Done: ${data.scripts.length} marked script(s).${missed.length ? ` Some mark boxes were not found on the scan (marks are on the summary page): ${missed.join(", ")}.` : ""}`);
    } catch (e) {
      setError(friendlyError(e));
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2 rounded border p-3">
      <p className="text-sm font-semibold">Marked scripts (marks written on the student&apos;s paper)</p>
      <p className="text-xs text-slate-600">Approved marks are written in red beside each question&apos;s printed mark box, with a summary page first. Uses approved scripts only. Takes about 20–40 seconds per script; keep this tab open.</p>
      <div className="flex flex-wrap items-end gap-2">
        {papers.length > 1 && (
          <label className="text-xs">Paper{" "}
            <select className="rounded border p-1" value={paperId} disabled={busy} onChange={e => { setPaperId(e.target.value); void listScripts(e.target.value); }}>
              {papers.map(p => <option key={p.id} value={p.id}>{p.title || p.id}</option>)}
            </select>
          </label>
        )}
        <button type="button" className="rounded bg-indigo-700 px-3 py-2 text-sm text-white disabled:opacity-50" disabled={busy || !paperId} onClick={() => void build(true)}>All approved scripts (double-sided)</button>
        {codes === null
          ? <button type="button" className="rounded border px-3 py-2 text-sm" disabled={busy || !paperId} onClick={() => void listScripts()}>One student…</button>
          : <>
              <select className="rounded border p-1 text-sm" value={code} disabled={busy} onChange={e => setCode(e.target.value)}>
                <option value="">Choose candidate</option>
                {codes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <button type="button" className="rounded border px-3 py-2 text-sm" disabled={busy || !code} onClick={() => void build(false)}>Download marked script</button>
            </>}
      </div>
      {status && <p role="status" className="text-xs text-slate-700">{status}</p>}
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
