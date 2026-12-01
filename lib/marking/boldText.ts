// Reads a text PDF line by line and wraps BOLD text in **double asterisks**, using each text run's font.
// OCR mark schemes show "complete the code" answers as full code with the expected gap
// answers in bold; plain text extraction and page images lose that, so the AI could
// not tell which parts were the answers.

/* eslint-disable @typescript-eslint/no-explicit-any */
type PdfJs = { getDocument: (options: Record<string, unknown>) => { promise: Promise<any>; destroy: () => Promise<void> } };

const BOLD = /bold|black|heavy|demi|semibold/i;

export async function extractBoldMarkedText(pdfjs: PdfJs, bytes: Uint8Array, maxPages = 60): Promise<string> {
  const task = pdfjs.getDocument({ data: bytes, useSystemFonts: true, disableFontFace: true, isEvalSupported: false });
  const document = await task.promise;
  try {
    const pages: string[] = [];
    for (let n = 1; n <= Math.min(document.numPages, maxPages); n++) {
      const page = await document.getPage(n);
      await page.getOperatorList(); // loads the page's fonts so their names can be read
      const content = await page.getTextContent();
      const boldFont = new Map<string, boolean>();
      const isBold = (fontName: string) => {
        if (!boldFont.has(fontName)) {
          let bold = false;
          try {
            const font = page.commonObjs.get(fontName);
            bold = Boolean(font?.bold) || BOLD.test(String(font?.name ?? "")) || BOLD.test(String(font?.loadedName ?? ""));
          } catch { bold = BOLD.test(String(content.styles?.[fontName]?.fontFamily ?? "")); }
          boldFont.set(fontName, bold);
        }
        return boldFont.get(fontName)!;
      };
      // Group runs into lines by their vertical position, then left to right.
      const runs = (content.items as any[]).filter(i => typeof i.str === "string" && i.str.length)
        .map(i => ({ text: i.str as string, x: i.transform[4] as number, y: i.transform[5] as number, width: Number(i.width) || 0, bold: isBold(i.fontName) }));
      runs.sort((a, b) => b.y - a.y || a.x - b.x);
      const lines: (typeof runs)[] = [];
      for (const run of runs) {
        const line = lines[lines.length - 1];
        if (line && Math.abs(line[0].y - run.y) < 2.5) line.push(run); else lines.push([run]);
      }
      const text = lines.map(line => {
        line.sort((a, b) => a.x - b.x);
        let out = "", open = false, end = line[0].x;
        for (const run of line) {
          const gap = run.x - end > 1.5 && out && !out.endsWith(" ") && !run.text.startsWith(" ") ? " " : "";
          const content = run.text;
          if (run.bold && content.trim()) {
            out += open ? gap + content : `${gap}**${content}`;
            open = true;
          } else {
            if (open) { out += "**"; open = false; }
            out += gap + content;
          }
          end = run.x + run.width;
        }
        if (open) out += "**";
        return out.replace(/\*\*(\s*)\*\*/g, "$1");
      }).join("\n");
      pages.push(`[PAGE ${n}]\n${text}`);
      page.cleanup();
    }
    return pages.join("\n\n");
  } finally {
    await task.destroy();
  }
}
