import { COLOR, LABEL } from "./registry";
import type { Feed } from "./schema";

// Heavy export libs (html2canvas, jspdf, jszip) are dynamically imported on
// first use so they stay out of the initial bundle.

export function slug(data: Feed | null): string {
  return (data && data.topic ? data.topic : "cards").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function dl(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}

async function snap(el: HTMLElement) {
  const { default: html2canvas } = await import("html2canvas");
  return await html2canvas(el, {
    backgroundColor: "#0b0b10", scale: 2, useCORS: true,
    ignoreElements: (n) => !!(n.classList && n.classList.contains("no-export")),
  });
}

export async function exportCardPng(el: HTMLElement, i: number, data: Feed) {
  const c = await snap(el);
  dl(c.toDataURL("image/png"), `${slug(data)}-${i < 0 ? "00" : String(i + 1).padStart(2, "0")}.png`);
}

export async function downloadAllPng(stage: HTMLElement, data: Feed) {
  const cards = [...stage.querySelectorAll<HTMLElement>(".card")];
  document.body.classList.add("exporting");
  try {
    for (let k = 0; k < cards.length; k++) {
      try {
        const c = await snap(cards[k]);
        dl(c.toDataURL("image/png"), `${slug(data)}-${String(k).padStart(2, "0")}.png`);
        await new Promise((r) => setTimeout(r, 300));
      } catch { /* skip a card that fails to render, keep going */ }
    }
  } finally {
    document.body.classList.remove("exporting");
  }
  return cards.length;
}

// -- dark, Notion-style document PDF (real selectable text, flowing layout) --
function hx(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function blend(h: string, b: string, t: number): [number, number, number] {
  const A = hx(h), B = hx(b);
  return [Math.round(A[0] + (B[0] - A[0]) * t), Math.round(A[1] + (B[1] - A[1]) * t), Math.round(A[2] + (B[2] - A[2]) * t)];
}
// jsPDF standard fonts can't draw some unicode glyphs — fold them to safe ASCII for the PDF only.
function pdfSafe(s: unknown): string {
  return String(s == null ? "" : s)
    .replace(/→/g, "->").replace(/⇒/g, "=>").replace(/←/g, "<-").replace(/↔/g, "<->")
    .replace(/×/g, "x").replace(/÷/g, "/").replace(/…/g, "...")
    .replace(/[—–]/g, "-").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[·•]/g, "-")
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, "");
}

async function buildPdf(DATA: Feed) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const PW = doc.internal.pageSize.getWidth(), PH = doc.internal.pageSize.getHeight();
  const M = 54, CW = PW - M * 2, TOP = 58, BOT = PH - 58;
  const BG = "#0B0B10",
    T_MAIN: [number, number, number] = [236, 231, 244],
    T_BODY: [number, number, number] = [201, 195, 214],
    T_MUTE: [number, number, number] = [159, 152, 178],
    T_FAINT: [number, number, number] = [103, 96, 123],
    LINE: [number, number, number] = [38, 36, 48],
    CODE_BG: [number, number, number] = [6, 6, 10],
    CODE_TX: [number, number, number] = [211, 204, 233];
  let y = TOP;
  const paintBg = () => { doc.setFillColor(BG); doc.rect(0, 0, PW, PH, "F"); };
  const newPage = () => { doc.addPage(); paintBg(); y = TOP; };
  const need = (h: number) => { if (y + h > BOT) newPage(); };
  const flow = (text: string, size: number, col: [number, number, number], style?: string, lh = 15, x?: number, w?: number) => {
    doc.setFont("helvetica", style || "normal"); doc.setFontSize(size); doc.setTextColor(col[0], col[1], col[2]);
    doc.splitTextToSize(pdfSafe(text), w || CW).forEach((l: string) => { need(lh); doc.text(l, x || M, y); y += lh; });
  };
  paintBg();

  // ---- title block ----
  doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(124, 108, 240);
  doc.text("LEARNING FEED", M, y); y += 21;
  flow(DATA.topic || "Untitled", 25, T_MAIN, "bold", 29);
  if (DATA.subtitle) { y += 3; flow(DATA.subtitle, 12, T_MUTE, "normal", 17); }
  y += 13; doc.setDrawColor(LINE[0], LINE[1], LINE[2]); doc.setLineWidth(1); doc.line(M, y, M + CW, y); y += 12;
  doc.setFont("courier", "normal"); doc.setFontSize(8.5); doc.setTextColor(T_FAINT[0], T_FAINT[1], T_FAINT[2]);
  doc.text(DATA.cards.length + " CARDS", M, y); y += 26;

  const tag = (label: string, color: string) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(8);
    const txt = (label || "").toUpperCase(), tw = doc.getTextWidth(txt), padX = 8, h = 15, w = tw + padX * 2;
    const f = blend(color, BG, 0.78);
    doc.setFillColor(f[0], f[1], f[2]); doc.roundedRect(M, y - 11, w, h, 4, 4, "F");
    const c = hx(color); doc.setTextColor(c[0], c[1], c[2]); doc.text(txt, M + padX, y - 0.5);
  };

  DATA.cards.forEach((card, i) => {
    const type = (card.type || "concept").toLowerCase();
    const color = COLOR[type] || COLOR.cover, c = hx(color);
    need(48);
    tag(LABEL[type] || type, color);
    doc.setFont("courier", "normal"); doc.setFontSize(8); doc.setTextColor(T_FAINT[0], T_FAINT[1], T_FAINT[2]);
    const idx = String(i + 1).padStart(2, "0") + " / " + String(DATA.cards.length).padStart(2, "0");
    doc.text(idx, M + CW - doc.getTextWidth(idx), y - 1); y += 19;

    flow(card.title || "", 14.5, T_MAIN, "bold", 19);
    if (card.body) { y += 2; flow(card.body, 10.5, T_BODY, "normal", 15); }

    if (card.code) {
      y += 9; doc.setFont("courier", "normal"); doc.setFontSize(9);
      const lines: string[] = [];
      card.code.split("\n").forEach((raw) => doc.splitTextToSize(pdfSafe(raw.length ? raw : " "), CW - 24).forEach((s: string) => lines.push(s)));
      const lh = 12.5, padY = 10, boxH = lines.length * lh + padY * 2;
      if (boxH <= BOT - TOP) {
        need(boxH);
        doc.setFillColor(CODE_BG[0], CODE_BG[1], CODE_BG[2]); doc.setDrawColor(LINE[0], LINE[1], LINE[2]); doc.setLineWidth(1);
        doc.roundedRect(M, y, CW, boxH, 7, 7, "FD");
        let ty = y + padY + 8.5; doc.setTextColor(CODE_TX[0], CODE_TX[1], CODE_TX[2]);
        lines.forEach((s) => { doc.text(s, M + 12, ty); ty += lh; });
        y += boxH + 2;
      } else {
        doc.setTextColor(CODE_TX[0], CODE_TX[1], CODE_TX[2]);
        lines.forEach((s) => { need(lh); doc.text(s, M + 12, y); y += lh; }); y += 2;
      }
    }

    if (type === "quiz" && card.answer) {
      y += 9; doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(c[0], c[1], c[2]);
      need(13); doc.text("ANSWER", M, y); y += 13;
      flow(card.answer, 10.5, T_BODY, "normal", 15);
    }

    if ((type === "links" || type === "diagram") && Array.isArray(card.items)) {
      y += 4;
      card.items.forEach((it) => {
        need(20);
        doc.setFillColor(c[0], c[1], c[2]); doc.circle(M + 3, y - 3.5, 1.8, "F");
        flow(it.label || "", 10.5, T_MAIN, "bold", 14, M + 14, CW - 14);
        if (it.note) flow(it.note, 9.5, T_MUTE, "normal", 13, M + 14, CW - 14);
        if (it.url) {
          doc.setFont("courier", "normal"); doc.setFontSize(8.5); doc.setTextColor(c[0], c[1], c[2]);
          need(12); doc.textWithLink(pdfSafe(it.url), M + 14, y, { url: it.url }); y += 12;
        }
        y += 6;
      });
    }

    y += 12;
    if (i < DATA.cards.length - 1) { need(1); doc.setDrawColor(LINE[0], LINE[1], LINE[2]); doc.setLineWidth(1); doc.line(M, y, M + CW, y); y += 20; }
  });

  // ---- footers ----
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p); doc.setFont("courier", "normal"); doc.setFontSize(8); doc.setTextColor(T_FAINT[0], T_FAINT[1], T_FAINT[2]);
    const ft = pdfSafe((DATA.topic || "").toUpperCase()); doc.text(ft.length > 46 ? ft.slice(0, 46) + "..." : ft, M, PH - 30);
    const pn = p + " / " + pages; doc.text(pn, PW - M - doc.getTextWidth(pn), PH - 30);
  }
  return doc;
}

export function buildMarkdown(DATA: Feed): string {
  const L = ["# " + (DATA.topic || "Untitled")];
  if (DATA.subtitle) L.push("", "*" + DATA.subtitle + "*");
  L.push("", "> " + DATA.cards.length + " cards · generated from the Learning Cards app", "");
  DATA.cards.forEach((card, i) => {
    const type = (card.type || "concept").toLowerCase(), label = LABEL[type] || type, n = String(i + 1).padStart(2, "0");
    L.push("---", "", "## " + n + " · " + label + " — " + (card.title || ""));
    if (type === "quiz") {
      if (card.body) L.push("", "**Q:** " + card.body);
      if (card.answer) L.push("", "**A:** " + card.answer);
    } else if (card.body) { L.push("", card.body); }
    if (card.code) { L.push("", "```" + (card.lang || ""), card.code, "```"); }
    if ((type === "links" || type === "diagram") && Array.isArray(card.items)) {
      L.push("");
      card.items.forEach((it) => {
        const lab = it.url ? "[" + it.label + "](" + it.url + ")" : "**" + it.label + "**";
        L.push("- " + lab + (it.note ? " — " + it.note : ""));
      });
    }
    L.push("");
  });
  return L.join("\n");
}

export async function downloadPdf(data: Feed) {
  (await buildPdf(data)).save(slug(data) + ".pdf");
}

export async function downloadZip(data: Feed) {
  const { default: JSZip } = await import("jszip");
  const pdfBlob = (await buildPdf(data)).output("blob");
  const zip = new JSZip();
  zip.file(slug(data) + ".pdf", pdfBlob);
  zip.file(slug(data) + ".json", JSON.stringify(data, null, 2));
  zip.file(slug(data) + ".md", buildMarkdown(data));
  const blob = await zip.generateAsync({ type: "blob" });
  dl(URL.createObjectURL(blob), slug(data) + ".zip");
}
