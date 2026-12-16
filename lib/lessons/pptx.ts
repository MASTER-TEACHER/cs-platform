// POWERPOINT -> CS MASTER LESSON
//
// Reads a .pptx (a zip of XML files) with no extra packages and turns each
// slide into a CS Master slide:
//   - the title placeholder becomes the slide title;
//   - RED text becomes an answer revealed by the clicker (after the question
//     text above it, if any);
//   - shapes with entrance ANIMATIONS become reveal steps, in the animation
//     order, so the clicker behaves as it did in PowerPoint;
//   - pictures are kept (uploaded by the caller), tables become tables
//     (red cells reveal), and speaker notes become teacher notes;
//   - text boxes side by side become columns.
// Shapes drawn from lines/SmartArt/charts cannot be redrawn and are reported.

import { inflateRawSync } from "node:zlib";
import { sanitiseLesson, type Block, type LessonContent, type Slide } from "@/lib/lessons/schema";

export type ExtractedImage = { name: string; data: Buffer; contentType: string };
export type PptxResult = { lesson: LessonContent; images: ExtractedImage[]; warnings: string[] };

/* ------------------------------ unzip ------------------------------ */

const MAX_ENTRY_BYTES = 40 * 1024 * 1024;

export function unzip(buffer: Buffer): Map<string, Buffer> {
  const files = new Map<string, Buffer>();
  // End of central directory record (search the last 64 KB + 22 bytes).
  let eocd = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65558); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("PPTX_NOT_ZIP");
  const entries = buffer.readUInt16LE(eocd + 10);
  let offset = buffer.readUInt32LE(eocd + 16);
  for (let n = 0; n < entries; n++) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) throw new Error("PPTX_BAD_ZIP");
    const method = buffer.readUInt16LE(offset + 10);
    const compressed = buffer.readUInt32LE(offset + 20);
    const size = buffer.readUInt32LE(offset + 24);
    const nameLen = buffer.readUInt16LE(offset + 28);
    const extraLen = buffer.readUInt16LE(offset + 30);
    const commentLen = buffer.readUInt16LE(offset + 32);
    const local = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString("utf8", offset + 46, offset + 46 + nameLen);
    offset += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/") || size > MAX_ENTRY_BYTES) continue;
    const localNameLen = buffer.readUInt16LE(local + 26);
    const localExtraLen = buffer.readUInt16LE(local + 28);
    const start = local + 30 + localNameLen + localExtraLen;
    const raw = buffer.subarray(start, start + compressed);
    if (method === 0) files.set(name, Buffer.from(raw));
    else if (method === 8) files.set(name, inflateRawSync(raw, { maxOutputLength: MAX_ENTRY_BYTES }));
  }
  return files;
}

/* --------------------------- tiny XML helpers --------------------------- */

const decode = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, "&");

const attr = (xml: string, name: string) => {
  const m = new RegExp(`\\b${name}="([^"]*)"`).exec(xml);
  return m ? decode(m[1]) : "";
};

/** Top-level elements of a given tag inside xml (handles nesting of the same tag). */
function elements(xml: string, tag: string): string[] {
  const out: string[] = [];
  const open = new RegExp(`<${tag}[\\s>/]`, "g");
  let m: RegExpExecArray | null;
  while ((m = open.exec(xml))) {
    const start = m.index;
    // self-closing
    const gt = xml.indexOf(">", start);
    if (xml[gt - 1] === "/") { out.push(xml.slice(start, gt + 1)); open.lastIndex = gt + 1; continue; }
    let depth = 1;
    const re = new RegExp(`<${tag}[\\s>/]|</${tag}>`, "g");
    re.lastIndex = gt + 1;
    let n: RegExpExecArray | null;
    let end = -1;
    while ((n = re.exec(xml))) {
      if (n[0].startsWith("</")) { depth--; if (depth === 0) { end = n.index + n[0].length; break; } }
      else {
        const g = xml.indexOf(">", n.index);
        if (xml[g - 1] !== "/") depth++;
      }
    }
    if (end < 0) break;
    out.push(xml.slice(start, end));
    open.lastIndex = end;
  }
  return out;
}

function rels(xml: string | undefined): Map<string, { target: string; type: string }> {
  const map = new Map<string, { target: string; type: string }>();
  if (!xml) return map;
  for (const r of xml.match(/<Relationship\b[^>]*>/g) ?? []) {
    map.set(attr(r, "Id"), { target: attr(r, "Target"), type: attr(r, "Type") });
  }
  return map;
}

const resolvePath = (base: string, target: string) => {
  if (target.startsWith("/")) return target.slice(1);
  const parts = base.split("/").slice(0, -1);
  for (const seg of target.split("/")) {
    if (seg === "..") parts.pop();
    else if (seg !== ".") parts.push(seg);
  }
  return parts.join("/");
};

/* ------------------------------ text ------------------------------ */

type Para = { text: string; red: boolean; level: number };

function isRedHex(hex: string): boolean {
  if (!/^[0-9a-f]{6}$/i.test(hex)) return false;
  const r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
  return r >= 170 && g <= 90 && b <= 90;
}

function paragraphs(txBody: string): Para[] {
  const out: Para[] = [];
  for (const p of elements(txBody, "a:p")) {
    const level = Number(attr(/<a:pPr\b[^>]*>/.exec(p)?.[0] ?? "", "lvl")) || 0;
    let text = "";
    let redChars = 0;
    let allChars = 0;
    for (const r of [...elements(p, "a:r"), ...elements(p, "a:fld")]) {
      const t = elements(r, "a:t").map((x) => decode(x.replace(/<[^>]+>/g, ""))).join("");
      if (!t) continue;
      const rPr = /<a:rPr\b[\s\S]*?(?:\/>|<\/a:rPr>)/.exec(r)?.[0] ?? "";
      const color = /<a:solidFill>\s*<a:srgbClr val="([0-9A-Fa-f]{6})"/.exec(rPr)?.[1] ?? "";
      const bold = /\bb="1"/.test(rPr);
      const chunk = bold && t.trim() ? `**${t}**` : t;
      text += chunk;
      allChars += t.trim().length;
      if (isRedHex(color)) redChars += t.trim().length;
    }
    if (/<a:br\b/.test(p) && !text) continue;
    text = text.replace(/\*\*\s*\*\*/g, "").replace(/\s+/g, " ").trim();
    if (!text) continue;
    out.push({ text, red: allChars > 0 && redChars / allChars >= 0.6, level });
  }
  return out;
}

/* ------------------------------ slides ------------------------------ */

type Shape =
  | { kind: "text"; id: string; title: boolean; paras: Para[]; x: number; y: number; w: number; h: number }
  | { kind: "pic"; id: string; rId: string; descr: string; x: number; y: number; w: number; h: number }
  | { kind: "table"; id: string; rows: { text: string; red: boolean }[][]; x: number; y: number; w: number; h: number };

function geometry(xml: string) {
  const off = /<a:off x="(-?\d+)" y="(-?\d+)"/.exec(xml);
  const ext = /<a:ext cx="(\d+)" cy="(\d+)"/.exec(xml);
  return { x: Number(off?.[1] ?? 0), y: Number(off?.[2] ?? 0), w: Number(ext?.[1] ?? 0), h: Number(ext?.[2] ?? 0) };
}

function readShapes(spTree: string, warnings: Set<string>): Shape[] {
  const shapes: Shape[] = [];
  for (const sp of elements(spTree, "p:sp")) {
    const id = attr(/<p:cNvPr\b[^>]*>/.exec(sp)?.[0] ?? "", "id");
    const ph = /<p:ph\b[^>]*>/.exec(sp)?.[0] ?? "";
    const phType = attr(ph, "type");
    const title = phType === "title" || phType === "ctrTitle";
    if (["sldNum", "dt", "ftr"].includes(phType)) continue;
    const txBody = elements(sp, "p:txBody")[0];
    if (!txBody) continue;
    const paras = paragraphs(txBody);
    if (!paras.length) continue;
    shapes.push({ kind: "text", id, title, paras, ...geometry(sp) });
  }
  for (const pic of elements(spTree, "p:pic")) {
    const nv = /<p:cNvPr\b[^>]*>/.exec(pic)?.[0] ?? "";
    const rId = attr(/<a:blip\b[^>]*>/.exec(pic)?.[0] ?? "", "r:embed");
    if (rId) shapes.push({ kind: "pic", id: attr(nv, "id"), rId, descr: attr(nv, "descr") || attr(nv, "name"), ...geometry(pic) });
  }
  for (const frame of elements(spTree, "p:graphicFrame")) {
    const id = attr(/<p:cNvPr\b[^>]*>/.exec(frame)?.[0] ?? "", "id");
    const tbl = elements(frame, "a:tbl")[0];
    if (tbl) {
      const rows = elements(tbl, "a:tr").map((tr) =>
        elements(tr, "a:tc").map((tc) => {
          const ps = paragraphs(tc);
          return { text: ps.map((p) => p.text).join(" "), red: ps.length > 0 && ps.every((p) => p.red) };
        }),
      );
      if (rows.length) shapes.push({ kind: "table", id, rows, ...geometry(frame) });
    } else if (/dgm|chart/.test(frame)) {
      warnings.add("Some SmartArt or charts could not be converted. Save them as pictures in PowerPoint and upload again to keep them.");
    }
  }
  // Groups: read their children too (positions are close enough for ordering).
  for (const grp of elements(spTree, "p:grpSp")) {
    const inner = grp.replace(/^<p:grpSp[^>]*>/, "").replace(/<\/p:grpSp>$/, "");
    shapes.push(...readShapes(inner.replace(/<p:nvGrpSpPr>[\s\S]*?<\/p:nvGrpSpPr>/, ""), warnings));
  }
  return shapes;
}

/** Shape ids in entrance-animation order, and those built paragraph by paragraph. */
function animationOrder(slideXml: string): { order: string[]; byParagraph: Set<string> } {
  const timing = elements(slideXml, "p:timing")[0] ?? "";
  const order: string[] = [];
  for (const m of timing.matchAll(/<p:spTgt spid="(\d+)"/g)) if (!order.includes(m[1])) order.push(m[1]);
  const byParagraph = new Set<string>();
  for (const m of timing.matchAll(/<p:bldP\b[^>]*>/g)) {
    if (/build="p"/.test(m[0])) byParagraph.add(attr(m[0], "spid"));
  }
  return { order, byParagraph };
}

/** Text shape -> blocks. Red text = answers; animated shapes = reveal steps. */
function textBlocks(paras: Para[], animated: boolean, byParagraph: boolean): Block[] {
  if (animated && !paras.some((p) => p.red)) {
    return [{ type: "bullets", items: byParagraph ? paras.map((p) => p.text) : [paras.map((p) => p.text).join("\n")], reveal: true }];
  }
  const blocks: Block[] = [];
  let plain: string[] = [];
  const flushPlain = () => {
    if (!plain.length) return;
    blocks.push(plain.length === 1 && plain[0].length > 90 ? { type: "text", text: plain[0] } : { type: "bullets", items: plain });
    plain = [];
  };
  for (let i = 0; i < paras.length; i++) {
    const p = paras[i];
    if (!p.red) {
      const next = paras[i + 1];
      if (next?.red) {
        flushPlain();
        // Question followed by one or more red answer lines.
        const answer: string[] = [];
        let j = i + 1;
        while (j < paras.length && paras[j].red) answer.push(paras[j++].text);
        blocks.push({ type: "qa", q: p.text, a: answer.join("\n") });
        i = j - 1;
      } else plain.push(p.text);
    } else {
      flushPlain();
      const answer: string[] = [];
      let j = i;
      while (j < paras.length && paras[j].red) answer.push(paras[j++].text);
      blocks.push({ type: "bullets", items: answer, reveal: true });
      i = j - 1;
    }
  }
  flushPlain();
  return blocks;
}

export function convertPptx(buffer: Buffer, fallbackTitle: string): PptxResult {
  const files = unzip(buffer);
  const text = (name: string) => files.get(name)?.toString("utf8");
  const presentation = text("ppt/presentation.xml");
  if (!presentation) throw new Error("PPTX_NOT_PRESENTATION");
  const presRels = rels(text("ppt/_rels/presentation.xml.rels"));
  const slidePaths = (presentation.match(/<p:sldId\b[^>]*>/g) ?? [])
    .map((s) => presRels.get(attr(s, "r:id"))?.target)
    .filter((t): t is string => Boolean(t))
    .map((t) => resolvePath("ppt/presentation.xml", t));

  const slideHeight = Number(/<p:sldSz\b[^>]*\bcy="(\d+)"/.exec(presentation)?.[1] ?? 6858000);
  const warnings = new Set<string>();
  const images: ExtractedImage[] = [];
  const imageNames = new Map<string, string>(); // media path -> stored name
  const slides: Slide[] = [];
  let lessonTitle = "";

  slidePaths.slice(0, 80).forEach((path, index) => {
    const xml = text(path);
    if (!xml) return;
    if (/\bshow="0"/.test(/<p:sld\b[^>]*>/.exec(xml)?.[0] ?? "")) return; // hidden slide
    const slideRels = rels(text(path.replace("slides/", "slides/_rels/") + ".rels"));
    const spTree = elements(xml, "p:spTree")[0] ?? "";
    const shapes = readShapes(spTree, warnings);
    const { order, byParagraph } = animationOrder(xml);

    // Title placeholder, or else a short single-line text box near the top.
    const titleShape = (shapes.find((s) => s.kind === "text" && s.title) ??
      shapes
        .filter((s): s is Extract<Shape, { kind: "text" }> => s.kind === "text" && s.paras.length === 1 && !s.paras[0].red && s.paras[0].text.replace(/\*\*/g, "").length <= 90 && s.y < slideHeight * 0.22)
        .sort((a, b) => a.y - b.y)[0]) as Extract<Shape, { kind: "text" }> | undefined;
    const title = titleShape ? titleShape.paras.map((p) => p.text.replace(/\*\*/g, "")).join(" ") : "";
    if (index === 0 && title) lessonTitle = title;

    const body = shapes.filter((s) => s !== titleShape);
    // Reading order: top to bottom, then left to right. Animated shapes keep
    // their animation order relative to each other.
    body.sort((a, b) => (Math.abs(a.y - b.y) < 300000 ? a.x - b.x : a.y - b.y));
    const animatedRank = (s: Shape) => order.indexOf(s.id);
    const animated = body.filter((s) => animatedRank(s) >= 0).sort((a, b) => animatedRank(a) - animatedRank(b));
    let k = 0;
    const ordered = body.map((s) => (animatedRank(s) >= 0 ? animated[k++] : s));

    const toBlocks = (shape: Shape): Block[] => {
      if (shape.kind === "text") return textBlocks(shape.paras, animatedRank(shape) >= 0, byParagraph.has(shape.id));
      if (shape.kind === "table") {
        const [head, ...rest] = shape.rows;
        const anyRed = rest.some((r) => r.some((c) => c.red));
        return [{ type: "table", headers: head.map((c) => c.text), rows: rest.map((r) => r.map((c) => c.text)), revealCells: anyRed || animatedRank(shape) >= 0 }];
      }
      const rel = slideRels.get(shape.rId);
      if (!rel || /hdphoto|\.emf$|\.wmf$/i.test(rel.target)) {
        if (rel) warnings.add("Some pictures use old Windows formats (EMF/WMF) and were skipped. Re-insert them as PNG or JPG.");
        return [];
      }
      const media = resolvePath(path, rel.target);
      const data = files.get(media);
      if (!data || data.length > 8 * 1024 * 1024) return [];
      let name = imageNames.get(media);
      if (!name) {
        const ext = (media.split(".").pop() || "png").toLowerCase();
        const contentType = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "gif" ? "image/gif" : ext === "svg" ? "image/svg+xml" : ext === "webp" ? "image/webp" : "image/png";
        if (contentType === "image/svg+xml") return []; // never serve uploaded SVG (script risk)
        name = `img-${images.length + 1}.${ext === "jpeg" ? "jpg" : ext}`;
        images.push({ name, data, contentType });
        imageNames.set(media, name);
      }
      // Tiny pictures are usually logos/icons repeated on every slide.
      if (shape.w > 0 && shape.w < 600000 && shape.h < 600000) return [];
      return [{ type: "image", src: `storage:lessons/__IMG__/${name}`, alt: shape.descr.slice(0, 200) }];
    };

    // Side-by-side text boxes (similar top, both narrow) become columns.
    const blocks: Block[] = [];
    for (let i = 0; i < ordered.length; i++) {
      const a = ordered[i];
      const b = ordered[i + 1];
      if (b && a.kind !== "pic" && b.kind !== "pic" && Math.abs(a.y - b.y) < 400000 && a.w > 0 && b.w > 0 && a.x + a.w <= b.x + 200000) {
        const cols: Shape[] = [a, b];
        let j = i + 2;
        while (ordered[j] && ordered[j].kind !== "pic" && Math.abs(ordered[j].y - a.y) < 400000 && cols.length < 3) cols.push(ordered[j++]);
        blocks.push({
          type: "columns",
          columns: cols.map((c) => {
            // A short first line of a box ("Phase 1: Divide") becomes the column heading.
            if (c.kind === "text" && c.paras.length > 1 && !c.paras[0].red && c.paras[0].text.replace(/\*\*/g, "").length <= 50 && animatedRank(c) < 0) {
              return { heading: c.paras[0].text.replace(/\*\*/g, ""), blocks: textBlocks(c.paras.slice(1), false, false) };
            }
            return { blocks: toBlocks(c) };
          }),
        });
        i = j - 1;
      } else blocks.push(...toBlocks(a));
    }

    // Speaker notes
    let notes = "";
    for (const [, rel] of slideRels) {
      if (rel.type.endsWith("/notesSlide")) {
        const notesXml = text(resolvePath(path, rel.target));
        if (notesXml) {
          notes = elements(notesXml, "p:sp")
            .filter((sp) => /type="body"/.test(sp))
            .flatMap((sp) => paragraphs(sp).map((p) => p.text.replace(/\*\*/g, "")))
            .join("\n");
        }
      }
    }

    if (!title && !blocks.length) {
      warnings.add("Some slides had no text or pictures that could be converted and were left out.");
      return;
    }
    slides.push({ id: `p${index + 1}`, title, blocks, notes: notes || undefined });
  });

  if (slidePaths.length > 80) warnings.add("Only the first 80 slides were converted.");
  const lesson = sanitiseLesson({ title: lessonTitle || fallbackTitle, slides, keywords: [] }, fallbackTitle);
  return { lesson, images, warnings: [...warnings] };
}

/** Swap the placeholder image folder for the lesson's real storage folder (lessons/...). */
export function bindImagePaths(lesson: LessonContent, folder: string): LessonContent {
  const fix = (blocks: Block[]): Block[] =>
    blocks.map((b) =>
      b.type === "image"
        ? { ...b, src: b.src.replace("storage:lessons/__IMG__/", `storage:${folder}/`) }
        : b.type === "columns"
          ? { ...b, columns: b.columns.map((c) => ({ ...c, blocks: fix(c.blocks) })) }
          : b,
    );
  return { ...lesson, slides: lesson.slides.map((s) => ({ ...s, blocks: fix(s.blocks) })) };
}
