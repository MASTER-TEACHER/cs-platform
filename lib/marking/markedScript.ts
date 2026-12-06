// Marked scripts: find each printed mark allocation ("[2]") on a scanned script and
// pair it with the question it belongs to, so the approved mark can be written beside
// it in red. Pure functions (no browser APIs) so the matching can be tested.

export type Box = { x0: number; y0: number; x1: number; y1: number };
/** A mark allocation found on a page, in PDF points (origin bottom-left). */
export type Bracket = { page: number; value: number; box: Box };
export type MarkedQuestion = { id: string; max: number };

/**
 * Reads a recognised word as a mark allocation: "[2]", "[12]", or a bracket misread as
 * "(2]", "|2]", "[2|", "2]". At least one bracket-like character is required so that
 * ordinary numbers in the margin are ignored.
 */
export function parseBracket(word: string): number | null {
  const w = word.replace(/\s+/g, "");
  const m = /^([[({|lI]?)(\d{1,2})([\])}|lIJ]?)$/.exec(w);
  if (!m) return null;
  const opened = /[[({|]/.test(m[1]);
  const closed = /[\])}|J]/.test(m[3]);
  if (!opened && !closed) return null;
  const value = Number(m[2]);
  return value >= 1 && value <= 30 ? value : null;
}

/**
 * Pairs questions (in paper order) with brackets (in page order) by sequence alignment:
 * a pair is allowed only when the bracket's number equals the question's maximum mark.
 * Brackets with no question (misreads) and questions with no bracket (missed on the
 * scan) are skipped. Returns question id -> bracket, or an empty map when too few
 * questions could be placed for the order to be trusted.
 */
export function alignBrackets(questions: MarkedQuestion[], brackets: Bracket[]): Map<string, Bracket> {
  const n = questions.length, m = brackets.length;
  const MATCH = 3, SKIP_QUESTION = -1, SKIP_BRACKET = -0.6;
  const score: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const move: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)); // 1 match, 2 skip q, 3 skip b
  for (let i = 1; i <= n; i++) { score[i][0] = i * SKIP_QUESTION; move[i][0] = 2; }
  for (let j = 1; j <= m; j++) { score[0][j] = j * SKIP_BRACKET; move[0][j] = 3; }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      let best = score[i - 1][j] + SKIP_QUESTION, how = 2;
      const skipB = score[i][j - 1] + SKIP_BRACKET;
      if (skipB > best) { best = skipB; how = 3; }
      if (questions[i - 1].max === brackets[j - 1].value) {
        const matched = score[i - 1][j - 1] + MATCH;
        if (matched >= best) { best = matched; how = 1; }
      }
      score[i][j] = best; move[i][j] = how;
    }
  }
  const pairs = new Map<string, Bracket>();
  for (let i = n, j = m; i > 0 || j > 0;) {
    const how = move[i][j];
    if (how === 1) { pairs.set(questions[i - 1].id, brackets[j - 1]); i--; j--; }
    else if (how === 2) i--;
    else j--;
  }
  // Too few placed: the order cannot be trusted, so marks go on the summary page only.
  return pairs.size >= Math.max(1, Math.ceil(n * 0.5)) ? pairs : new Map();
}

/** Where to write "1/2": to the right of the bracket if there is room, otherwise above it. */
export function labelPosition(box: Box, textWidth: number, pageRight: number): { x: number; y: number } {
  const room = pageRight - box.x1;
  if (room >= textWidth + 8) return { x: box.x1 + 4, y: box.y0 };
  return { x: Math.max(box.x0 - 2, box.x1 - textWidth), y: box.y1 + 3 };
}
