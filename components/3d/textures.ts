"use client";

import * as THREE from "three";
import { coverArtSvgDocument, COVER_H, COVER_W, titleLayout } from "@/lib/covers/art";
import type { CoverDesign } from "@/types/catalog";

export interface Book3DData {
  slug: string;
  title: string;
  authorName: string;
  cover: CoverDesign;
  pages: number;
  format: "hardcover" | "paperback";
  firstPublished: number;
  summary: string;
  openingLines: string[];
}

export interface BookTextures {
  front: THREE.Texture;
  /** Green = roughness, blue = metalness: gold foil where the art is, cloth elsewhere. */
  frontOrm: THREE.Texture;
  /** Woven cloth relief, tiled. */
  weave: THREE.Texture;
  back: THREE.Texture;
  spine: THREE.Texture;
  endpaper: THREE.Texture;
  edgeV: THREE.Texture;
  edgeH: THREE.Texture;
  /** Two leaves, each with a recto (front) and verso (back). */
  leaves: { recto: THREE.Texture; verso: THREE.Texture }[];
  finalPage: THREE.Texture;
}

/** Book proportions in world units. */
export function bookDimensions(pages: number) {
  const H = 3;
  const W = 2;
  const D = 0.26 + Math.min(pages, 700) / 1800;
  return { H, W, D, cover: 0.045 };
}

const PAPER = "#F1EADB";
const PAPER_INK = "#2B2620";
const SCALE = 2; // supersample covers for crisp type

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

async function ensureFonts() {
  const display = cssVar("--font-bodoni", "Georgia, serif");
  const sans = cssVar("--font-hanken", "system-ui, sans-serif");
  try {
    await Promise.all([
      document.fonts.load(`500 40px ${display}`),
      document.fonts.load(`italic 400 20px ${display}`),
      document.fonts.load(`400 20px ${sans}`),
    ]);
  } catch {
    /* fall back to whatever is available */
  }
  return { display, sans };
}

function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return { c, ctx };
}

function toTexture(c: HTMLCanvasElement, flipU = false) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (flipU) {
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.x = -1;
    t.offset.x = 1;
  }
  t.needsUpdate = true;
  return t;
}

function loadSvg(svg: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function paper(ctx: CanvasRenderingContext2D, w: number, h: number, gutterLeft: boolean) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  // Gutter shadow towards the spine
  const g = ctx.createLinearGradient(gutterLeft ? 0 : w, 0, gutterLeft ? w * 0.18 : w * 0.82, 0);
  g.addColorStop(0, "rgba(60,45,25,0.28)");
  g.addColorStop(1, "rgba(60,45,25,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Soft vignette, like slightly aged stock
  const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, h * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(120,90,40,0.10)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}

function ornament(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 90, y);
  ctx.lineTo(x - 14, y);
  ctx.moveTo(x + 14, y);
  ctx.lineTo(x + 90, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - 8);
  ctx.lineTo(x + 8, y);
  ctx.lineTo(x, y + 8);
  ctx.lineTo(x - 8, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

const cache = new Map<string, Promise<BookTextures>>();

/** Builds (once per book) every texture the 3D book needs. Suspends via React `use`. */
export function loadBookTextures(book: Book3DData) {
  const key = `${book.slug}:${book.cover.background}:${book.cover.motif}`;
  let p = cache.get(key);
  if (!p) {
    p = buildTextures(book);
    cache.set(key, p);
  }
  return p;
}

async function buildTextures(book: Book3DData): Promise<BookTextures> {
  const { display, sans } = await ensureFonts();
  const { cover } = book;
  const dims = bookDimensions(book.pages);
  const PW = 1024;
  const PH = 1536;

  /* Front cover --------------------------------------------------------- */
  const art = await loadSvg(coverArtSvgDocument(cover, book.slug, false));
  const front = canvas(COVER_W * SCALE, COVER_H * SCALE);
  front.ctx.drawImage(art, 0, 0, COVER_W * SCALE, COVER_H * SCALE);
  front.ctx.scale(SCALE, SCALE);
  const layout = titleLayout(cover.titleLines);
  front.ctx.fillStyle = cover.ink;
  front.ctx.textAlign = "center";
  front.ctx.textBaseline = "alphabetic";
  front.ctx.font = `500 ${layout.size}px ${display}`;
  cover.titleLines.forEach((line, i) => front.ctx.fillText(line, COVER_W / 2, layout.top + i * layout.lineHeight));
  front.ctx.font = `italic 400 17px ${display}`;
  front.ctx.fillStyle = cover.accent;
  front.ctx.fillText(book.authorName, COVER_W / 2, layout.authorY);

  /* Foil map: anything that differs from the cloth colour becomes polished gold-like metal. */
  const fw = front.c.width;
  const fh = front.c.height;
  const src = front.ctx.getImageData(0, 0, fw, fh);
  const orm = canvas(fw, fh);
  const dst = orm.ctx.createImageData(fw, fh);
  const [br, bgc, bb] = hexRgb(cover.background);
  for (let i = 0; i < src.data.length; i += 4) {
    const d = Math.abs(src.data[i] - br) + Math.abs(src.data[i + 1] - bgc) + Math.abs(src.data[i + 2] - bb);
    const m = Math.min(1, Math.max(0, (d - 60) / 90));
    dst.data[i] = 0;
    dst.data[i + 1] = Math.round(215 - 150 * m);
    dst.data[i + 2] = Math.round(255 * (0.04 + 0.78 * m));
    dst.data[i + 3] = 255;
  }
  orm.ctx.putImageData(dst, 0, 0);
  const frontOrm = new THREE.CanvasTexture(orm.c);
  frontOrm.anisotropy = 8;

  /* Woven cloth relief ---------------------------------------------------- */
  const wv = canvas(128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const over = ((x + y) / 4) % 2 === 0;
      const g = (over ? 170 : 95) + Math.random() * 45;
      wv.ctx.fillStyle = `rgb(${g},${g},${g})`;
      wv.ctx.fillRect(x, y, 4, 4);
    }
  }
  const weave = new THREE.CanvasTexture(wv.c);
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
  weave.repeat.set(16, 24);
  weave.anisotropy = 8;

  /* Spine ---------------------------------------------------------------- */
  const spineW = Math.round(1200 * (dims.D / dims.H));
  const spine = canvas(spineW, 1200);
  spine.ctx.fillStyle = cover.background;
  spine.ctx.fillRect(0, 0, spineW, 1200);
  const sg = spine.ctx.createLinearGradient(0, 0, spineW, 0);
  sg.addColorStop(0, "rgba(0,0,0,0.35)");
  sg.addColorStop(0.5, "rgba(255,255,255,0.06)");
  sg.addColorStop(1, "rgba(0,0,0,0.35)");
  spine.ctx.fillStyle = sg;
  spine.ctx.fillRect(0, 0, spineW, 1200);
  spine.ctx.fillStyle = cover.accent;
  for (const y of [60, 70, 1130, 1140]) spine.ctx.fillRect(spineW * 0.15, y, spineW * 0.7, 3);
  spine.ctx.save();
  spine.ctx.translate(spineW / 2, 600);
  spine.ctx.rotate(Math.PI / 2);
  spine.ctx.textAlign = "center";
  spine.ctx.textBaseline = "middle";
  spine.ctx.fillStyle = cover.ink;
  const spineSize = Math.min(spineW * 0.42, 64);
  spine.ctx.font = `500 ${spineSize}px ${display}`;
  spine.ctx.fillText(book.title, -60, 0, 820);
  spine.ctx.font = `italic 400 ${spineSize * 0.55}px ${display}`;
  spine.ctx.fillStyle = cover.accent;
  spine.ctx.fillText(book.authorName.split(" ").at(-1) ?? "", 420, 0);
  spine.ctx.restore();

  /* Back cover ----------------------------------------------------------- */
  const back = canvas(COVER_W * SCALE, COVER_H * SCALE);
  back.ctx.fillStyle = cover.background;
  back.ctx.fillRect(0, 0, back.c.width, back.c.height);
  back.ctx.scale(SCALE, SCALE);
  back.ctx.strokeStyle = cover.accent;
  back.ctx.globalAlpha = 0.6;
  back.ctx.strokeRect(18, 18, COVER_W - 36, COVER_H - 36);
  back.ctx.globalAlpha = 1;
  back.ctx.fillStyle = cover.ink;
  back.ctx.font = `italic 400 19px ${display}`;
  back.ctx.textAlign = "center";
  wrap(back.ctx, book.summary, 270).forEach((l, i) => back.ctx.fillText(l, COVER_W / 2, 150 + i * 28));
  ornament(back.ctx, COVER_W / 2, 330, cover.accent);
  back.ctx.font = `400 13px ${sans}`;
  back.ctx.fillStyle = cover.accent;
  back.ctx.fillText("Storyloom", COVER_W / 2, 540);

  /* Endpaper: inside of the covers ---------------------------------------- */
  const end = canvas(512, 768);
  end.ctx.fillStyle = cover.accent;
  end.ctx.fillRect(0, 0, 512, 768);
  end.ctx.globalAlpha = 0.25;
  end.ctx.fillStyle = cover.background;
  for (let y = 0; y < 768; y += 32) {
    for (let x = (y / 32) % 2 ? 16 : 0; x < 512; x += 32) {
      end.ctx.beginPath();
      end.ctx.arc(x, y, 5, 0, Math.PI * 2);
      end.ctx.fill();
    }
  }
  end.ctx.globalAlpha = 1;

  /* Page edges --------------------------------------------------------------- */
  const stripes = (vertical: boolean) => {
    const s = canvas(256, 256);
    s.ctx.fillStyle = "#E9E0CB";
    s.ctx.fillRect(0, 0, 256, 256);
    s.ctx.fillStyle = "rgba(120,100,70,0.25)";
    for (let i = 0; i < 256; i += 3) {
      if (vertical) s.ctx.fillRect(i, 0, 1, 256);
      else s.ctx.fillRect(0, i, 256, 1);
    }
    return toTexture(s.c);
  };

  /* Pages ---------------------------------------------------------------------- */
  const margin = 120;

  // Leaf 1 recto: title page
  const title = canvas(PW, PH);
  paper(title.ctx, PW, PH, true);
  title.ctx.textAlign = "center";
  title.ctx.fillStyle = PAPER_INK;
  title.ctx.font = `italic 400 40px ${display}`;
  title.ctx.fillText(book.authorName, PW / 2, 420);
  title.ctx.font = `500 92px ${display}`;
  const tLines = wrap(title.ctx, book.title, PW - margin * 2.2);
  tLines.forEach((l, i) => title.ctx.fillText(l, PW / 2, 560 + i * 100));
  ornament(title.ctx, PW / 2, 620 + tLines.length * 100, "#8C7444");
  title.ctx.font = `400 30px ${sans}`;
  title.ctx.fillStyle = "#6B6255";
  title.ctx.fillText("A Storyloom edition", PW / 2, PH - 220);

  // Leaf 1 verso: colophon
  const colophon = canvas(PW, PH);
  paper(colophon.ctx, PW, PH, false);
  colophon.ctx.fillStyle = "#6B6255";
  colophon.ctx.font = `400 28px ${sans}`;
  const yearLabel = book.firstPublished < 1000 ? `around ${book.firstPublished} AD` : String(book.firstPublished);
  [
    `${book.title} was first published ${yearLabel}.`,
    "",
    `This Storyloom ${book.format} runs to ${book.pages} pages.`,
    "The text is in the public domain.",
  ].forEach((l, i) => colophon.ctx.fillText(l, margin, PH - 420 + i * 44));

  // Leaf 2 recto: the opening
  const opening = canvas(PW, PH);
  paper(opening.ctx, PW, PH, true);
  opening.ctx.fillStyle = PAPER_INK;
  ornament(opening.ctx, PW / 2, 230, "#8C7444");
  const bodySize = 42;
  opening.ctx.font = `400 ${bodySize}px ${display}`;
  opening.ctx.textAlign = "left";
  let y = 360;
  const maxY = PH - 160;
  const overflow: string[] = [];
  book.openingLines.forEach((para, pi) => {
    const lines = wrap(opening.ctx, para, PW - margin * 2);
    lines.forEach((l, li) => {
      if (y > maxY) {
        overflow.push(l);
        return;
      }
      const indent = li === 0 && pi > 0 ? 48 : 0;
      opening.ctx.fillText(l, margin + indent, y);
      y += bodySize * 1.5;
    });
    y += bodySize * 0.6;
  });

  // Leaf 2 verso: continuation, then the end of the preview
  const cont = canvas(PW, PH);
  paper(cont.ctx, PW, PH, false);
  cont.ctx.fillStyle = PAPER_INK;
  cont.ctx.font = `400 ${bodySize}px ${display}`;
  let cy = 260;
  overflow.forEach((l) => {
    cont.ctx.fillText(l, margin, cy);
    cy += bodySize * 1.5;
  });
  cont.ctx.textAlign = "center";
  ornament(cont.ctx, PW / 2, Math.max(cy + 120, PH / 2 - 40), "#8C7444");
  cont.ctx.font = `italic 400 38px ${display}`;
  cont.ctx.fillStyle = "#5E5548";
  cont.ctx.fillText("The rest is waiting in the full edition.", PW / 2, Math.max(cy + 210, PH / 2 + 50));

  // Top of the page block, revealed after the last leaf turns
  const last = canvas(PW, PH);
  paper(last.ctx, PW, PH, true);
  ornament(last.ctx, PW / 2, PH / 2, "#B8A98A");

  return {
    front: toTexture(front.c),
    frontOrm,
    weave,
    back: toTexture(back.c),
    spine: toTexture(spine.c),
    endpaper: toTexture(end.c),
    edgeV: stripes(true),
    edgeH: stripes(false),
    leaves: [
      { recto: toTexture(title.c), verso: toTexture(colophon.c, true) },
      { recto: toTexture(opening.c), verso: toTexture(cont.c, true) },
    ],
    finalPage: toTexture(last.c),
  };
}
