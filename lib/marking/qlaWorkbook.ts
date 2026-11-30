// Subject QLA workbook, laid out like a teacher's own tracker: an editable Grade
// Boundaries sheet that drives live formulas, one QLA sheet per paper (topic row,
// maximum row, totals, %, grade, marks to next grade, RAG, heat map, class
// averages and a topic priority table) and a Combined Overview.
//
// buildQlaModel() is pure (no libraries) so its layout and formulas can be tested;
// writeQlaWorkbook() turns the model into an .xlsx with ExcelJS.

export type QlaQuestion = { id: string; maxMarks: number; topic?: string; heading?: string };
export type QlaPaper = { id: string; title: string; questions: QlaQuestion[] };
export type QlaCandidate = { code: string; scores: Record<string, Record<string, number> | null> };
export type QlaInput = {
  examTitle: string;
  qualification: string;
  papers: QlaPaper[];
  candidates: QlaCandidate[];
  boundaries: { grade: string; minimum: number }[];
  boundarySource: string;
};

export type Style = "title" | "note" | "header" | "qhead" | "topic" | "max" | "input" | "label" | "bold" | "warn";
export type Cell = { v?: string | number; f?: string; s?: Style; fmt?: string };
export type Rule = { formula: string; fill: string; font?: string };
export type QlaSheet = {
  name: string;
  cells: Record<string, Cell>;
  widths: Record<number, number>;
  merges: string[];
  freeze?: { row: number; col: number };
  rules: { range: string; rules: Rule[] }[];
};

const GREEN = "C6EFCE", AMBER = "FFEB9C", RED = "FFC7CE";
const GREEN_TEXT = "006100", AMBER_TEXT = "9C5700", RED_TEXT = "9C0006";

export function col(n: number): string {
  let s = "";
  for (let x = n; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
}
const quote = (name: string) => `'${name.replace(/'/g, "''")}'`;

/** Working boundaries when none are saved: clearly labelled, editable, not official. */
function defaultBoundaries(qualification: string, total: number) {
  const aLevel = /\bA[\s-]?level|\bAS\b/i.test(qualification);
  const table: [string, number][] = aLevel
    ? [["A*", 0.8], ["A", 0.7], ["B", 0.6], ["C", 0.5], ["D", 0.4], ["E", 0.3]]
    : [["9", 0.85], ["8", 0.75], ["7", 0.65], ["6", 0.55], ["5", 0.45], ["4", 0.35], ["3", 0.25], ["2", 0.15], ["1", 0.05]];
  return table.map(([grade, pct]) => ({ grade, minimum: Math.ceil(pct * total) }));
}

function sheetName(title: string, used: Set<string>): string {
  const base = `${title.replace(/[\[\]:*?/\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 26) || "Paper"} QLA`;
  let name = base, n = 2;
  while (used.has(name.toLowerCase())) name = `${base.slice(0, 27)} ${n++}`;
  used.add(name.toLowerCase());
  return name;
}

export function buildQlaModel(input: QlaInput): { sheets: QlaSheet[]; working: boolean } {
  const papers = input.papers.filter(p => p.questions.length);
  const total = papers.reduce((n, p) => n + p.questions.reduce((m, q) => m + q.maxMarks, 0), 0);
  const working = input.boundaries.length === 0;
  const grades = (working ? defaultBoundaries(input.qualification, total) : input.boundaries)
    .filter(b => b.grade.trim() && Number.isFinite(b.minimum) && b.minimum > 0)
    .sort((a, b) => b.minimum - a.minimum);
  const N = Math.max(1, input.candidates.length);
  const sheets: QlaSheet[] = [];

  // ---------- Grade Boundaries ----------
  const GB = "Grade Boundaries";
  const gb: QlaSheet = { name: GB, cells: {}, widths: { 1: 12, 2: 22, 3: 13 }, merges: ["A1:F1", "A2:F2"], rules: [] };
  gb.cells.A1 = { v: `${input.examTitle} – Grade Boundaries`, s: "title" };
  gb.cells.A2 = { v: working
    ? "WORKING boundaries (not official): edit the yellow minimum marks and every grade in this workbook updates."
    : `Source: ${input.boundarySource || "saved in CS Master"}. You can edit the yellow minimum marks; every grade updates.`, s: working ? "warn" : "note" };
  gb.cells.A4 = { v: "Grade", s: "header" };
  gb.cells.B4 = { v: `Minimum mark (whole exam /${total})`, s: "header" };
  gb.cells.C4 = { v: "Percentage", s: "header" };
  papers.forEach((p, i) => {
    const max = p.questions.reduce((m, q) => m + q.maxMarks, 0);
    gb.cells[`${col(4 + i)}4`] = { v: `Minimum ${p.title} /${max}`, s: "header" };
    gb.widths[4 + i] = 22;
  });
  const first = 5, last = first + grades.length; // last row = U
  [...grades, { grade: "U", minimum: 0 }].forEach((b, i) => {
    const r = first + i;
    const isU = r === last;
    gb.cells[`A${r}`] = { v: /^\d+$/.test(b.grade) ? Number(b.grade) : b.grade, s: "bold" };
    gb.cells[`B${r}`] = isU ? { v: 0 } : { v: b.minimum, s: "input" };
    gb.cells[`C${r}`] = { f: `IF(B${r}="","",B${r}/${total || 1})`, fmt: "0%" };
    papers.forEach((p, k) => {
      const max = p.questions.reduce((m, q) => m + q.maxMarks, 0);
      // Each paper's threshold is the same percentage of that paper.
      gb.cells[`${col(4 + k)}${r}`] = isU ? { v: 0 } : { f: `IF(C${r}="","",ROUNDUP(C${r}*${max},0))` };
    });
  });
  gb.cells[`A${last + 2}`] = { v: "Keep the grades in order, highest first. Per-paper minimums are the whole-exam percentage applied to each paper, for per-paper grades. A mark gets the highest grade whose minimum it reaches.", s: "note" };
  gb.merges.push(`A${last + 2}:F${last + 2}`);
  sheets.push(gb);

  const gradeCol = `${quote(GB)}!$A$${first}:$A$${last}`;
  const minCol = (c: string) => `${quote(GB)}!$${c}$${first}:$${c}$${last}`;
  // Boundaries are listed highest first, so the number of minimums above the mark
  // gives the grade's position (works in every Excel version and Google Sheets).
  const above = (x: string, m: string) => `COUNTIF(${m},">"&${x})`;
  const gradeF = (x: string, m: string) => `IF(${x}="","",INDEX(${gradeCol},${above(x, m)}+1))`;
  const nextF = (x: string, m: string) => `IF(${x}="","",IF(${above(x, m)}=0,"—",INDEX(${gradeCol},${above(x, m)})))`;
  const toNextF = (x: string, m: string) => `IF(${x}="","",IF(${above(x, m)}=0,0,INDEX(${m},${above(x, m)})-${x}))`;
  const ragF = (pct: string) => `IF(${pct}="","",IF(${pct}>=0.7,"Green",IF(${pct}>=0.5,"Amber","Red")))`;
  const ragRules = (range: string, anchor: string): { range: string; rules: Rule[] } => ({ range, rules: [
    { formula: `${anchor}="Green"`, fill: GREEN, font: GREEN_TEXT },
    { formula: `${anchor}="Amber"`, fill: AMBER, font: AMBER_TEXT },
    { formula: `${anchor}="Red"`, fill: RED, font: RED_TEXT },
  ] });

  // ---------- One QLA sheet per paper ----------
  const used = new Set([GB.toLowerCase(), "combined overview", "about this workbook"]);
  const paperRefs: { name: string; max: number; title: string }[] = [];
  const rowStart = 6, rowEnd = 5 + N;
  papers.forEach((paper, k) => {
    const name = sheetName(paper.title, used);
    const max = paper.questions.reduce((m, q) => m + q.maxMarks, 0);
    paperRefs.push({ name, max, title: paper.title });
    const s: QlaSheet = { name, cells: {}, widths: { 1: 26, 2: 12, 3: 10, 4: 12, 5: 12, 6: 10, 7: 9, 8: 18 }, merges: [], freeze: { row: 5, col: 1 }, rules: [] };
    const qStart = 9, qEnd = 8 + paper.questions.length;
    const qL = col(qStart), qR = col(qEnd);
    s.cells.A1 = { v: `${paper.title} – Question Level Analysis`, s: "title" };
    s.cells.A2 = { v: "Approved marks only, by anonymous candidate code. Totals, grades and summaries are live formulas: edit marks or the Grade Boundaries sheet and they update.", s: "note" };
    s.merges.push(`A1:${col(Math.max(12, qEnd))}1`, `A2:${col(Math.max(12, qEnd))}2`);
    ["Candidate code", `Total /${max}`, "%", "Grade", "Marks to next grade", "Next grade", "RAG", "Class / notes"].forEach((h, i) => { s.cells[`${col(i + 1)}4`] = { v: h, s: "header" }; });
    s.cells.A5 = { v: "Maximum", s: "max" };
    s.cells.B5 = { v: max, s: "max" };
    s.cells.C5 = { v: 1, s: "max", fmt: "0%" };
    for (let c = 4; c <= 8; c++) s.cells[`${col(c)}5`] = { s: "max" };
    paper.questions.forEach((q, i) => {
      const c = col(qStart + i);
      s.cells[`${c}3`] = { v: q.topic || "Unmapped", s: "topic" };
      // Question number plus a short heading, rotated to fit narrow columns.
      s.cells[`${c}4`] = { v: q.heading ? `${q.id}: ${q.heading}` : q.id, s: "qhead" };
      s.cells[`${c}5`] = { v: q.maxMarks, s: "max" };
      s.widths[qStart + i] = 8;
    });
    s.cells.H3 = { v: "Topic →", s: "topic" };
    const m = minCol(col(4 + k));
    input.candidates.forEach((cand, i) => {
      const r = rowStart + i;
      const scores = cand.scores[paper.id];
      s.cells[`A${r}`] = { v: cand.code, s: "bold" };
      paper.questions.forEach((q, j) => {
        const v = scores?.[q.id];
        if (typeof v === "number") s.cells[`${col(qStart + j)}${r}`] = { v };
      });
      s.cells[`B${r}`] = { f: `IF(COUNT(${qL}${r}:${qR}${r})=0,"",SUM(${qL}${r}:${qR}${r}))` };
      s.cells[`C${r}`] = { f: `IF(B${r}="","",B${r}/$B$5)`, fmt: "0%" };
      s.cells[`D${r}`] = { f: gradeF(`B${r}`, m) };
      s.cells[`E${r}`] = { f: toNextF(`B${r}`, m) };
      s.cells[`F${r}`] = { f: nextF(`B${r}`, m) };
      s.cells[`G${r}`] = { f: ragF(`C${r}`) };
      s.cells[`H${r}`] = { s: "input" };
      if (!scores) s.cells[`H${r}`] = { v: "Pending: not yet approved", s: "input" };
    });
    // Heat map: each mark as a fraction of the question's maximum.
    s.rules.push({ range: `${qL}${rowStart}:${qR}${rowEnd}`, rules: [
      { formula: `AND(ISNUMBER(${qL}${rowStart}),${qL}${rowStart}/${qL}$5>=0.7)`, fill: GREEN, font: GREEN_TEXT },
      { formula: `AND(ISNUMBER(${qL}${rowStart}),${qL}${rowStart}/${qL}$5>=0.4)`, fill: AMBER, font: AMBER_TEXT },
      { formula: `ISNUMBER(${qL}${rowStart})`, fill: RED, font: RED_TEXT },
    ] });
    s.rules.push(ragRules(`G${rowStart}:G${rowEnd}`, `$G${rowStart}`));

    // Class rows.
    const avgRow = rowEnd + 2, pctRow = rowEnd + 3;
    s.cells[`A${avgRow}`] = { v: "Class average", s: "label" };
    s.cells[`A${pctRow}`] = { v: "Success rate", s: "label" };
    s.cells[`B${avgRow}`] = { f: `IFERROR(ROUND(AVERAGE(B${rowStart}:B${rowEnd}),1),"")`, s: "label" };
    s.cells[`C${avgRow}`] = { f: `IFERROR(AVERAGE(C${rowStart}:C${rowEnd}),"")`, s: "label", fmt: "0%" };
    s.cells[`D${avgRow}`] = { f: gradeF(`B${avgRow}`, m), s: "label" };
    paper.questions.forEach((_, j) => {
      const c = col(qStart + j);
      s.cells[`${c}${avgRow}`] = { f: `IFERROR(ROUND(AVERAGE(${c}${rowStart}:${c}${rowEnd}),2),"")`, s: "label" };
      s.cells[`${c}${pctRow}`] = { f: `IFERROR(AVERAGE(${c}${rowStart}:${c}${rowEnd})/${c}$5,"")`, s: "label", fmt: "0%" };
    });
    s.rules.push({ range: `${qL}${pctRow}:${qR}${pctRow}`, rules: [
      { formula: `AND(ISNUMBER(${qL}${pctRow}),${qL}${pctRow}>=0.7)`, fill: GREEN, font: GREEN_TEXT },
      { formula: `AND(ISNUMBER(${qL}${pctRow}),${qL}${pctRow}>=0.5)`, fill: AMBER, font: AMBER_TEXT },
      { formula: `ISNUMBER(${qL}${pctRow})`, fill: RED, font: RED_TEXT },
    ] });

    // Topic analysis.
    const topics = new Map<string, number[]>();
    paper.questions.forEach((q, j) => {
      const t = q.topic || "Unmapped";
      topics.set(t, [...(topics.get(t) ?? []), j]);
    });
    const tHead = pctRow + 3;
    s.cells[`A${tHead - 1}`] = { v: "Topic analysis", s: "title" };
    ["Topic", "Questions", "Available marks", "Class average %", "Priority"].forEach((h, i) => { s.cells[`${col(i + 1)}${tHead}`] = { v: h, s: "header" }; });
    s.merges.push(`A${tHead - 1}:E${tHead - 1}`);
    [...topics.entries()].forEach(([topic, idx], i) => {
      const r = tHead + 1 + i;
      const available = idx.reduce((n, j) => n + paper.questions[j].maxMarks, 0);
      const sums = idx.map(j => `SUM(${col(qStart + j)}${rowStart}:${col(qStart + j)}${rowEnd})`).join("+");
      s.cells[`A${r}`] = { v: topic, s: "bold" };
      s.cells[`B${r}`] = { v: idx.map(j => paper.questions[j].id).join(", ") };
      s.cells[`C${r}`] = { v: available };
      s.cells[`D${r}`] = { f: `IF(COUNT($B$${rowStart}:$B$${rowEnd})=0,"",(${sums})/(COUNT($B$${rowStart}:$B$${rowEnd})*C${r}))`, fmt: "0%" };
      s.cells[`E${r}`] = { f: `IF(D${r}="","",IF(D${r}<0.5,"High",IF(D${r}<0.7,"Medium","Secure")))` };
    });
    const tEnd = tHead + topics.size;
    s.rules.push({ range: `E${tHead + 1}:E${tEnd}`, rules: [
      { formula: `$E${tHead + 1}="Secure"`, fill: GREEN, font: GREEN_TEXT },
      { formula: `$E${tHead + 1}="Medium"`, fill: AMBER, font: AMBER_TEXT },
      { formula: `$E${tHead + 1}="High"`, fill: RED, font: RED_TEXT },
    ] });
    s.cells[`A${tEnd + 2}`] = { v: "Priority: High below 50%, Medium 50–69%, Secure 70%+. Set topics for each question in CS Master (Results → advanced topic mapping) so this table groups them.", s: "note" };
    s.merges.push(`A${tEnd + 2}:${col(Math.max(12, qEnd))}${tEnd + 2}`);
    sheets.push(s);
  });

  // ---------- Combined Overview ----------
  const co: QlaSheet = { name: "Combined Overview", cells: {}, widths: { 1: 16 }, merges: [], freeze: { row: 3, col: 1 }, rules: [] };
  co.cells.A1 = { v: `${input.examTitle} – Combined Overview`, s: "title" };
  const headers = ["Candidate code"];
  paperRefs.forEach(p => headers.push(`${p.title} /${p.max}`, `${p.title} grade`, `${p.title} to next`));
  const base = 2 + paperRefs.length * 3;
  headers.push(`Combined /${total}`, "Combined %", "Grade", "Next grade", "Marks to next grade", "RAG");
  headers.forEach((h, i) => { co.cells[`${col(i + 1)}3`] = { v: h, s: "header" }; co.widths[i + 1] = i === 0 ? 16 : 13; });
  co.merges.push(`A1:${col(headers.length)}1`);
  const cStart = 4, cEnd = 3 + N;
  const cTot = col(base), cPct = col(base + 1), cGrade = col(base + 2), cRag = col(base + 5);
  input.candidates.forEach((cand, i) => {
    const r = cStart + i, src = rowStart + i;
    co.cells[`A${r}`] = { v: cand.code, s: "bold" };
    const totals: string[] = [];
    paperRefs.forEach((p, k) => {
      const c = 2 + k * 3;
      co.cells[`${col(c)}${r}`] = { f: `${quote(p.name)}!B${src}` };
      co.cells[`${col(c + 1)}${r}`] = { f: `${quote(p.name)}!D${src}` };
      co.cells[`${col(c + 2)}${r}`] = { f: `${quote(p.name)}!E${src}` };
      totals.push(`${col(c)}${r}`);
    });
    // Combined only when every paper has an approved mark.
    co.cells[`${cTot}${r}`] = { f: `IF(COUNT(${totals.join(",")})=${paperRefs.length},SUM(${totals.join(",")}),"")` };
    co.cells[`${cPct}${r}`] = { f: `IF(${cTot}${r}="","",${cTot}${r}/${total || 1})`, fmt: "0%" };
    co.cells[`${cGrade}${r}`] = { f: gradeF(`${cTot}${r}`, minCol("B")) };
    co.cells[`${col(base + 3)}${r}`] = { f: nextF(`${cTot}${r}`, minCol("B")) };
    co.cells[`${col(base + 4)}${r}`] = { f: toNextF(`${cTot}${r}`, minCol("B")) };
    co.cells[`${cRag}${r}`] = { f: ragF(`${cPct}${r}`) };
  });
  co.rules.push(ragRules(`${cRag}${cStart}:${cRag}${cEnd}`, `$${cRag}${cStart}`));

  // Class summary and grade distribution.
  const sRow = cEnd + 2;
  co.cells[`A${sRow}`] = { v: "Class average", s: "label" };
  co.cells[`${cTot}${sRow}`] = { f: `IFERROR(ROUND(AVERAGE(${cTot}${cStart}:${cTot}${cEnd}),1),"")`, s: "label" };
  co.cells[`${cPct}${sRow}`] = { f: `IFERROR(AVERAGE(${cPct}${cStart}:${cPct}${cEnd}),"")`, s: "label", fmt: "0%" };
  co.cells[`A${sRow + 1}`] = { v: "Complete (all papers)", s: "label" };
  co.cells[`${cTot}${sRow + 1}`] = { f: `COUNT(${cTot}${cStart}:${cTot}${cEnd})&" of ${input.candidates.length}"`, s: "label" };
  const dRow = sRow + 3;
  co.cells[`A${dRow}`] = { v: "Grade distribution", s: "title" };
  co.cells[`A${dRow + 1}`] = { v: "Grade", s: "header" };
  co.cells[`B${dRow + 1}`] = { v: "Candidates", s: "header" };
  co.cells[`C${dRow + 1}`] = { v: "Share", s: "header" };
  [...grades.map(g => g.grade), "U"].forEach((g, i) => {
    const r = dRow + 2 + i;
    co.cells[`A${r}`] = { f: `${quote(GB)}!A${first + i}`, s: "bold" };
    co.cells[`B${r}`] = { f: `COUNTIF($${cGrade}$${cStart}:$${cGrade}$${cEnd},A${r})` };
    co.cells[`C${r}`] = { f: `IF(COUNT($${cTot}$${cStart}:$${cTot}$${cEnd})=0,"",B${r}/COUNT($${cTot}$${cStart}:$${cTot}$${cEnd}))`, fmt: "0%" };
  });
  sheets.push(co);

  // ---------- Insights & intervention (snapshot at export) ----------
  sheets.push(insightsSheet(input, papers, grades));

  // ---------- About ----------
  const about: QlaSheet = { name: "About this workbook", cells: {}, widths: { 1: 24, 2: 100 }, merges: [], rules: [] };
  [
    ["Exam", `${input.examTitle} (${input.qualification})`],
    ["Marks", "Teacher-approved marks only. Scripts not yet approved show as Pending and are left out of averages."],
    ["Grades", working ? "WORKING boundaries, not official: edit them on the Grade Boundaries sheet." : `Boundaries: ${input.boundarySource || "saved in CS Master"}.`],
    ["RAG", "Green 70%+, Amber 50–69%, Red below 50%. Question cells are shaded by the share of that question's marks gained."],
    ["Topics", "Question topics come from CS Master's topic mapping; unmapped questions are grouped as 'Unmapped'. Question headings are short AI summaries of each question."],
    ["Insights", "The Insights & intervention sheet is a snapshot when the workbook was downloaded: it does not recalculate if you edit marks. Download again for updated insights."],
    ["Privacy", "Anonymous candidate codes only. You may add names in the notes column on your own computer; do not upload them back to CS Master."],
  ].forEach(([k, v], i) => { about.cells[`A${i + 1}`] = { v: k, s: "bold" }; about.cells[`B${i + 1}`] = { v }; });
  sheets.push(about);

  return { sheets, working };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Writes the model with ExcelJS (passed in, so this module has no dependency). */
export async function writeQlaWorkbook(model: { sheets: QlaSheet[] }, ExcelJS: any): Promise<Uint8Array<ArrayBuffer>> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "CS Master";
  // Formulas are written without cached results: ask Excel to calculate on open.
  wb.calcProperties = { fullCalcOnLoad: true };
  const fill = (argb: string) => ({ type: "pattern", pattern: "solid", fgColor: { argb: `FF${argb}` } });
  const styles: Record<Style, (cell: any) => void> = {
    title: c => { c.font = { bold: true, size: 14, color: { argb: "FF1F2937" } }; },
    note: c => { c.font = { italic: true, size: 9, color: { argb: "FF475569" } }; c.alignment = { wrapText: true, vertical: "top" }; },
    warn: c => { c.font = { bold: true, size: 10, color: { argb: "FF9C0006" } }; c.fill = fill("FFF2CC"); c.alignment = { wrapText: true }; },
    qhead: c => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = fill("3730A3"); c.alignment = { wrapText: true, textRotation: 90, vertical: "bottom", horizontal: "center" }; },
    header: c => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = fill("3730A3"); c.alignment = { wrapText: true, vertical: "middle", horizontal: "center" }; },
    topic: c => { c.font = { italic: true, size: 9, color: { argb: "FF3730A3" } }; c.fill = fill("E0E7FF"); c.alignment = { wrapText: true, textRotation: 90, vertical: "bottom", horizontal: "center" }; },
    max: c => { c.font = { bold: true }; c.fill = fill("E5E7EB"); },
    input: c => { c.fill = fill("FFF2CC"); },
    label: c => { c.font = { bold: true }; c.fill = fill("F1F5F9"); },
    bold: c => { c.font = { bold: true }; },
  };
  for (const s of model.sheets) {
    const ws = wb.addWorksheet(s.name);
    for (const [ref, cell] of Object.entries(s.cells)) {
      const c = ws.getCell(ref);
      if (cell.f !== undefined) c.value = { formula: cell.f };
      else if (cell.v !== undefined) c.value = cell.v;
      if (cell.s) styles[cell.s](c);
      if (cell.fmt) c.numFmt = cell.fmt;
    }
    for (const [i, w] of Object.entries(s.widths)) ws.getColumn(Number(i)).width = w;
    for (const m of s.merges) ws.mergeCells(m);
    if (s.freeze) ws.views = [{ state: "frozen", ySplit: s.freeze.row, xSplit: s.freeze.col }];
    for (const group of s.rules) {
      ws.addConditionalFormatting({
        ref: group.range,
        rules: group.rules.map((r, i) => ({
          type: "expression", priority: i + 1, formulae: [r.formula],
          style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: `FF${r.fill}` } }, ...(r.font ? { font: { color: { argb: `FF${r.font}` } } } : {}) },
        })),
      });
    }
    // Tall topic row on QLA sheets.
    if (s.cells.H3?.s === "topic") { ws.getRow(3).height = 90; ws.getRow(4).height = 120; }
  }
  const bytes = await wb.xlsx.writeBuffer();
  // Copy into a plain ArrayBuffer-backed array: Response() only accepts that type.
  const out = new Uint8Array(bytes.byteLength);
  out.set(new Uint8Array(bytes));
  return out;
}

// ---------------------------------------------------------------------------
// Insights & intervention: ranked question performance, strongest/weakest
// questions and topics, intervention groups and per-student flags.

const priority = (pct: number) => (pct < 0.5 ? "High" : pct < 0.7 ? "Medium" : "Secure");
const pctText = (n: number) => `${Math.round(n * 100)}%`;

function insightsSheet(input: QlaInput, papers: QlaPaper[], grades: { grade: string; minimum: number }[]): QlaSheet {
  const s: QlaSheet = { name: "Insights & intervention", cells: {}, widths: { 1: 14, 2: 12, 3: 34, 4: 24, 5: 8, 6: 10, 7: 10, 8: 10, 9: 10, 10: 11, 11: 60 }, merges: [], rules: [] };
  const multi = papers.length > 1;
  type Stat = { paper: string; id: string; heading: string; topic: string; max: number; avg: number; pct: number; full: number; zero: number; below: string[]; n: number };
  const stats: Stat[] = [];
  for (const p of papers) for (const q of p.questions) {
    const marks = input.candidates.map(c => ({ code: c.code, v: c.scores[p.id]?.[q.id] })).filter((m): m is { code: string; v: number } => typeof m.v === "number");
    if (!marks.length) continue;
    const avg = marks.reduce((n, m) => n + m.v, 0) / marks.length;
    stats.push({
      paper: p.title, id: q.id, heading: q.heading ?? "", topic: q.topic || "Unmapped", max: q.maxMarks, avg, pct: q.maxMarks ? avg / q.maxMarks : 0,
      full: marks.filter(m => m.v >= q.maxMarks).length, zero: marks.filter(m => m.v === 0).length,
      below: marks.filter(m => m.v / q.maxMarks < 0.5).map(m => m.code), n: marks.length,
    });
  }
  let r = 1;
  const put = (ref: string, cell: Cell) => { s.cells[ref] = cell; };
  put(`A${r}`, { v: `${input.examTitle} – Insights & intervention`, s: "title" }); s.merges.push(`A${r}:K${r}`); r++;
  put(`A${r}`, { v: "Snapshot when downloaded (approved marks only). Use it to plan re-teaching, revision and intervention groups. Download again after approving more scripts.", s: "note" }); s.merges.push(`A${r}:K${r}`); r += 2;
  if (!stats.length) { put(`A${r}`, { v: "No approved marks yet." }); return s; }
  const label = (st: Stat) => `${multi ? `${st.paper} ` : ""}Q${st.id}${st.heading ? ` – ${st.heading}` : ""}`;
  const ranked = [...stats].sort((a, b) => a.pct - b.pct || b.max - a.max);
  const k = Math.min(5, Math.ceil(ranked.length / 3));

  // Headline: weakest and strongest questions.
  const callout = (title: string, list: Stat[], fillColour: string, fontColour: string) => {
    put(`A${r}`, { v: title, s: "header" }); s.merges.push(`A${r}:K${r}`); r++;
    const start = r;
    list.forEach(st => {
      put(`A${r}`, { v: st.pct, fmt: "0%", s: "bold" });
      put(`B${r}`, { v: `${label(st)}  (class average ${Math.round(st.avg * 10) / 10}/${st.max}; ${st.zero} scored 0)` }); s.merges.push(`B${r}:K${r}`); r++;
    });
    s.rules.push({ range: `A${start}:A${r - 1}`, rules: [{ formula: "TRUE", fill: fillColour, font: fontColour }] });
    r++;
  };
  callout("Lowest-scoring questions (re-teach first)", ranked.slice(0, k), RED, RED_TEXT);
  callout("Highest-scoring questions (secure)", [...ranked].reverse().slice(0, k), GREEN, GREEN_TEXT);

  // All questions ranked.
  put(`A${r}`, { v: "All questions, lowest success first", s: "title" }); r++;
  ["Paper", "Question", "Heading", "Topic", "Max", "Class avg", "Success", "Full marks", "Scored 0", "Priority", "Below 50% (candidates)"].forEach((h, i) => put(`${col(i + 1)}${r}`, { v: h, s: "header" }));
  r++;
  const tableStart = r;
  for (const st of ranked) {
    put(`A${r}`, { v: st.paper }); put(`B${r}`, { v: st.id, s: "bold" }); put(`C${r}`, { v: st.heading }); put(`D${r}`, { v: st.topic });
    put(`E${r}`, { v: st.max }); put(`F${r}`, { v: Math.round(st.avg * 100) / 100 }); put(`G${r}`, { v: st.pct, fmt: "0%" });
    put(`H${r}`, { v: `${st.full}/${st.n}` }); put(`I${r}`, { v: `${st.zero}/${st.n}` }); put(`J${r}`, { v: priority(st.pct) });
    put(`K${r}`, { v: st.below.join(", ") || "—" });
    r++;
  }
  const tableEnd = r - 1;
  s.rules.push({ range: `G${tableStart}:G${tableEnd}`, rules: [
    { formula: `G${tableStart}>=0.7`, fill: GREEN, font: GREEN_TEXT },
    { formula: `G${tableStart}>=0.5`, fill: AMBER, font: AMBER_TEXT },
    { formula: "TRUE", fill: RED, font: RED_TEXT },
  ] });
  s.rules.push({ range: `J${tableStart}:J${tableEnd}`, rules: [
    { formula: `$J${tableStart}="Secure"`, fill: GREEN, font: GREEN_TEXT },
    { formula: `$J${tableStart}="Medium"`, fill: AMBER, font: AMBER_TEXT },
    { formula: `$J${tableStart}="High"`, fill: RED, font: RED_TEXT },
  ] });
  r++;

  // Topics across all papers.
  const topics = new Map<string, { avail: number; got: number; n: number; qs: string[] }>();
  for (const st of stats) {
    const t = topics.get(st.topic) ?? { avail: 0, got: 0, n: 0, qs: [] };
    t.avail += st.max * st.n; t.got += st.avg * st.n; t.qs.push(`${multi ? `${st.paper} ` : ""}${st.id}`);
    topics.set(st.topic, t);
  }
  put(`A${r}`, { v: "Topics, weakest first", s: "title" }); r++;
  ["Topic", "Success", "Priority", "Questions"].forEach((h, i) => put(`${col(i + 1)}${r}`, { v: h, s: "header" }));
  r++;
  const topicStart = r;
  [...topics.entries()].map(([t, v]) => ({ t, pct: v.avail ? v.got / v.avail : 0, qs: v.qs }))
    .sort((a, b) => a.pct - b.pct)
    .forEach(t => { put(`A${r}`, { v: t.t, s: "bold" }); put(`B${r}`, { v: t.pct, fmt: "0%" }); put(`C${r}`, { v: priority(t.pct) }); put(`D${r}`, { v: t.qs.join(", ") }); s.merges.push(`D${r}:K${r}`); r++; });
  s.rules.push({ range: `C${topicStart}:C${r - 1}`, rules: [
    { formula: `$C${topicStart}="Secure"`, fill: GREEN, font: GREEN_TEXT },
    { formula: `$C${topicStart}="Medium"`, fill: AMBER, font: AMBER_TEXT },
    { formula: `$C${topicStart}="High"`, fill: RED, font: RED_TEXT },
  ] });
  r++;

  // Intervention groups for the weakest questions.
  put(`A${r}`, { v: "Intervention groups (below 50% on the lowest-scoring questions)", s: "title" }); r++;
  for (const st of ranked.slice(0, k)) {
    put(`A${r}`, { v: label(st), s: "bold" }); s.merges.push(`A${r}:D${r}`);
    put(`E${r}`, { v: `${st.below.length} candidate(s): ${st.below.join(", ") || "none"}` }); s.merges.push(`E${r}:K${r}`); r++;
  }
  r++;

  // Students: combined %, weakest/strongest topic, near next grade.
  const totalMax = papers.reduce((n, p) => n + p.questions.reduce((m, q) => m + q.maxMarks, 0), 0);
  const ladder = [...grades].sort((a, b) => b.minimum - a.minimum);
  put(`A${r}`, { v: "Students", s: "title" }); r++;
  ["Candidate", "Combined", "%", "Grade", "To next grade", "Flag", "Weakest topic", "Strongest topic", "Questions on 0"].forEach((h, i) => put(`${col(i + 1)}${r}`, { v: h, s: "header" }));
  r++;
  const studentStart = r;
  const rows = input.candidates.map(c => {
    const complete = papers.every(p => c.scores[p.id]);
    const total = complete ? papers.reduce((n, p) => n + Object.values(c.scores[p.id] ?? {}).reduce((m, v) => m + v, 0), 0) : null;
    const topicPct = new Map<string, { got: number; max: number }>();
    let zeros = 0;
    for (const p of papers) for (const q of p.questions) {
      const v = c.scores[p.id]?.[q.id];
      if (typeof v !== "number") continue;
      if (v === 0) zeros++;
      const t = topicPct.get(q.topic || "Unmapped") ?? { got: 0, max: 0 };
      t.got += v; t.max += q.maxMarks; topicPct.set(q.topic || "Unmapped", t);
    }
    const tp = [...topicPct.entries()].map(([t, v]) => ({ t, pct: v.max ? v.got / v.max : 0 })).sort((a, b) => a.pct - b.pct);
    const above = total === null ? [] : ladder.filter(g => g.minimum > total);
    const grade = total === null ? "" : (ladder.find(g => total >= g.minimum)?.grade ?? "U");
    const toNext = total === null || !above.length ? null : above[above.length - 1].minimum - total;
    const pct = total === null ? null : total / (totalMax || 1);
    const flag = total === null ? "Pending" : pct! < 0.5 ? "At risk" : toNext !== null && toNext <= 3 ? `Close to ${above[above.length - 1].grade}` : "";
    return { code: c.code, total, pct, grade, toNext, flag, weakest: tp[0] ? `${tp[0].t} (${pctText(tp[0].pct)})` : "", strongest: tp.length ? `${tp[tp.length - 1].t} (${pctText(tp[tp.length - 1].pct)})` : "", zeros };
  }).sort((a, b) => (a.pct ?? 2) - (b.pct ?? 2));
  for (const row of rows) {
    put(`A${r}`, { v: row.code, s: "bold" });
    if (row.total !== null) { put(`B${r}`, { v: row.total }); put(`C${r}`, { v: row.pct!, fmt: "0%" }); put(`D${r}`, { v: /^\d+$/.test(row.grade) ? Number(row.grade) : row.grade }); }
    put(`E${r}`, { v: row.toNext ?? (row.total === null ? "" : "—") });
    put(`F${r}`, { v: row.flag });
    put(`G${r}`, { v: row.weakest }); put(`H${r}`, { v: row.strongest }); put(`I${r}`, { v: row.zeros });
    r++;
  }
  s.rules.push({ range: `F${studentStart}:F${r - 1}`, rules: [
    { formula: `$F${studentStart}="At risk"`, fill: RED, font: RED_TEXT },
    { formula: `LEFT($F${studentStart},5)="Close"`, fill: AMBER, font: AMBER_TEXT },
  ] });
  r++;
  put(`A${r}`, { v: `Flags: "At risk" = below 50% overall; "Close to …" = within 3 marks of the next grade (uses the boundaries on the Grade Boundaries sheet at download). Priority: High below 50%, Medium 50–69%, Secure 70%+.`, s: "note" });
  s.merges.push(`A${r}:K${r}`);
  return s;
}
