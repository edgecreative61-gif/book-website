import type { CoverDesign } from "@/types/catalog";
import { seededRandom } from "@/lib/utils";

/** Cover artboard size. All motif geometry is drawn in this space. */
export const COVER_W = 400;
export const COVER_H = 600;

/** Area of the board reserved for the motif, below the title block. */
const ART = { x: 40, y: 300, w: 320, h: 250 };

const f = (n: number) => n.toFixed(1);

type MotifBuilder = (d: CoverDesign, rnd: () => number, uid: string) => string;

const cx = ART.x + ART.w / 2;
const cy = ART.y + ART.h / 2;

const motifs: Record<CoverDesign["motif"], MotifBuilder> = {
  tide: (d, rnd) => {
    let s = "";
    for (let i = 0; i < 9; i++) {
      const y = ART.y + 30 + i * 24;
      const amp = 6 + rnd() * 8;
      const phase = rnd() * Math.PI * 2;
      let p = `M ${ART.x} ${f(y)}`;
      for (let x = 0; x <= ART.w; x += 8) {
        p += ` L ${f(ART.x + x)} ${f(y + Math.sin(x / 26 + phase) * amp)}`;
      }
      const color = i % 3 === 0 ? d.accent : d.ink;
      s += `<path d="${p}" fill="none" stroke="${color}" stroke-width="${i % 3 === 0 ? 2 : 1}" opacity="${f(0.35 + (i / 9) * 0.6)}"/>`;
    }
    s += `<circle cx="${f(cx + 70)}" cy="${f(ART.y + 22)}" r="16" fill="${d.accent}" opacity="0.9"/>`;
    return s;
  },
  constellation: (d, rnd) => {
    const pts = Array.from({ length: 11 }, () => [ART.x + 20 + rnd() * (ART.w - 40), ART.y + 10 + rnd() * (ART.h - 30)]);
    let s = "";
    for (let i = 0; i < pts.length - 1; i++) {
      if (i % 4 === 3) continue;
      s += `<line x1="${f(pts[i][0])}" y1="${f(pts[i][1])}" x2="${f(pts[i + 1][0])}" y2="${f(pts[i + 1][1])}" stroke="${d.ink}" stroke-width="0.8" opacity="0.55"/>`;
    }
    pts.forEach(([x, y], i) => {
      const r = i % 3 === 0 ? 4 : 2.2;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${i % 3 === 0 ? d.accent : d.ink}"/>`;
      if (i % 3 === 0) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${r * 3}" fill="none" stroke="${d.accent}" stroke-width="0.6" opacity="0.6"/>`;
    });
    for (let i = 0; i < 40; i++) {
      s += `<circle cx="${f(ART.x + rnd() * ART.w)}" cy="${f(ART.y + rnd() * ART.h)}" r="${f(0.5 + rnd())}" fill="${d.ink}" opacity="${f(0.2 + rnd() * 0.4)}"/>`;
    }
    return s;
  },
  moth: (d) => {
    const y = cy + 5;
    const wing = (sx: number) =>
      `<path d="M ${cx} ${y - 20} C ${cx + sx * 40} ${y - 110}, ${cx + sx * 150} ${y - 90}, ${cx + sx * 130} ${y - 10} C ${cx + sx * 120} ${y + 20}, ${cx + sx * 60} ${y + 10}, ${cx} ${y}" fill="${d.accent}" opacity="0.85"/>` +
      `<path d="M ${cx} ${y} C ${cx + sx * 50} ${y + 20}, ${cx + sx * 100} ${y + 80}, ${cx + sx * 50} ${y + 95} C ${cx + sx * 25} ${y + 100}, ${cx + sx * 8} ${y + 50}, ${cx} ${y + 20}" fill="${d.accent}" opacity="0.6"/>` +
      `<circle cx="${cx + sx * 85}" cy="${y - 45}" r="16" fill="none" stroke="${d.ink}" stroke-width="1.4"/>` +
      `<circle cx="${cx + sx * 85}" cy="${y - 45}" r="6" fill="${d.ink}"/>` +
      `<path d="M ${cx + sx * 20} ${y - 30} Q ${cx + sx * 80} ${y - 80} ${cx + sx * 120} ${y - 40}" fill="none" stroke="${d.ink}" stroke-width="0.8" opacity="0.6"/>`;
    return (
      wing(1) +
      wing(-1) +
      `<ellipse cx="${cx}" cy="${y + 10}" rx="7" ry="44" fill="${d.ink}"/>` +
      `<path d="M ${cx - 3} ${y - 32} Q ${cx - 20} ${y - 70} ${cx - 34} ${y - 74} M ${cx + 3} ${y - 32} Q ${cx + 20} ${y - 70} ${cx + 34} ${y - 74}" stroke="${d.ink}" stroke-width="1.4" fill="none"/>`
    );
  },
  rings: (d, rnd) => {
    let s = "";
    const ox = cx + (rnd() - 0.5) * 30;
    for (let i = 1; i <= 8; i++) {
      s += `<circle cx="${f(ox)}" cy="${cy}" r="${i * 14}" fill="none" stroke="${i % 3 === 0 ? d.accent : d.ink}" stroke-width="${i % 3 === 0 ? 2 : 0.8}" opacity="${f(1 - i * 0.08)}"/>`;
    }
    s += `<circle cx="${f(ox)}" cy="${cy}" r="6" fill="${d.accent}"/>`;
    s += `<line x1="${ART.x}" y1="${cy}" x2="${ART.x + ART.w}" y2="${cy}" stroke="${d.ink}" stroke-width="0.6" opacity="0.5"/>`;
    s += `<circle cx="${f(ox + 112)}" cy="${cy}" r="5" fill="${d.ink}"/>`;
    return s;
  },
  lattice: (d, _rnd, uid) => {
    const top = ART.y;
    const arch = `M ${cx - 90} ${top + ART.h} L ${cx - 90} ${top + 90} A 90 90 0 0 1 ${cx + 90} ${top + 90} L ${cx + 90} ${top + ART.h} Z`;
    let lines = "";
    for (let k = -12; k <= 12; k++) {
      const x = cx + k * 22;
      lines += `<line x1="${x - 260}" y1="${top + ART.h}" x2="${x + 260}" y2="${top + ART.h - 520}" stroke="${d.ink}" stroke-width="0.8" opacity="0.55"/>`;
      lines += `<line x1="${x + 260}" y1="${top + ART.h}" x2="${x - 260}" y2="${top + ART.h - 520}" stroke="${d.ink}" stroke-width="0.8" opacity="0.55"/>`;
    }
    return (
      `<defs><clipPath id="${uid}-arch"><path d="${arch}"/></clipPath></defs>` +
      `<path d="${arch}" fill="${d.accent}" opacity="0.18"/>` +
      `<g clip-path="url(#${uid}-arch)">${lines}</g>` +
      `<path d="${arch}" fill="none" stroke="${d.accent}" stroke-width="2.5"/>` +
      `<circle cx="${cx}" cy="${top + 70}" r="10" fill="${d.accent}"/>`
    );
  },
  bloom: (d) => {
    let s = "";
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 360;
      s += `<ellipse cx="${cx}" cy="${cy - 52}" rx="17" ry="52" transform="rotate(${a} ${cx} ${cy})" fill="${i % 2 ? d.accent : "none"}" stroke="${d.ink}" stroke-width="1" opacity="${i % 2 ? 0.55 : 0.9}"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="18" fill="${d.ink}"/><circle cx="${cx}" cy="${cy}" r="8" fill="${d.accent}"/>`;
    return s;
  },
  sun: (d, _rnd, uid) => {
    const horizon = ART.y + ART.h - 60;
    let s = `<defs><clipPath id="${uid}-sun"><rect x="${ART.x}" y="${ART.y}" width="${ART.w}" height="${horizon - ART.y}"/></clipPath></defs><g clip-path="url(#${uid}-sun)">`;
    for (let i = 0; i < 18; i++) {
      const a = Math.PI + (i / 17) * Math.PI;
      s += `<line x1="${f(cx + Math.cos(a) * 80)}" y1="${f(horizon + Math.sin(a) * 80)}" x2="${f(cx + Math.cos(a) * 150)}" y2="${f(horizon + Math.sin(a) * 150)}" stroke="${d.ink}" stroke-width="${i % 2 ? 0.8 : 2}" opacity="0.8"/>`;
    }
    s += `<circle cx="${cx}" cy="${horizon}" r="66" fill="${d.accent}"/></g>`;
    for (let i = 0; i < 4; i++) {
      s += `<line x1="${ART.x + i * 20}" y1="${horizon + 12 + i * 12}" x2="${ART.x + ART.w - i * 20}" y2="${horizon + 12 + i * 12}" stroke="${d.ink}" stroke-width="1" opacity="${f(0.8 - i * 0.18)}"/>`;
    }
    return s;
  },
  keyhole: (d) => {
    let s = "";
    for (let i = 4; i >= 1; i--) {
      const k = i * 0.32;
      s += `<path d="M ${cx} ${f(cy - 70 * k)} a ${f(34 * k)} ${f(34 * k)} 0 0 1 ${f(20 * k)} ${f(62 * k)} l ${f(18 * k)} ${f(100 * k)} h ${f(-76 * k)} l ${f(18 * k)} ${f(-100 * k)} a ${f(34 * k)} ${f(34 * k)} 0 0 1 ${f(20 * k)} ${f(-62 * k)} z" fill="${i === 1 ? d.ink : "none"}" stroke="${i % 2 ? d.accent : d.ink}" stroke-width="${i === 4 ? 2 : 1}" transform="translate(0 ${f(-10 * k)})"/>`;
    }
    s += `<rect x="${cx - 120}" y="${ART.y + 6}" width="240" height="${ART.h - 12}" rx="120" fill="none" stroke="${d.ink}" stroke-width="0.8" opacity="0.4"/>`;
    return s;
  },
  feather: (d) => {
    let s = `<path d="M ${cx - 70} ${ART.y + ART.h - 10} Q ${cx} ${cy} ${cx + 70} ${ART.y + 10}" fill="none" stroke="${d.ink}" stroke-width="2"/>`;
    for (let i = 2; i < 26; i++) {
      const t = i / 28;
      const x = (1 - t) * (1 - t) * (cx - 70) + 2 * (1 - t) * t * cx + t * t * (cx + 70);
      const y = (1 - t) * (1 - t) * (ART.y + ART.h - 10) + 2 * (1 - t) * t * cy + t * t * (ART.y + 10);
      const len = 70 * Math.sin(t * Math.PI);
      s += `<path d="M ${f(x)} ${f(y)} q ${f(-len * 0.6)} ${f(len * 0.1)} ${f(-len)} ${f(len * 0.55)}" fill="none" stroke="${i % 5 === 0 ? d.accent : d.ink}" stroke-width="0.9" opacity="0.85"/>`;
      s += `<path d="M ${f(x)} ${f(y)} q ${f(len * 0.3)} ${f(len * 0.5)} ${f(len * 0.5)} ${f(len)}" fill="none" stroke="${i % 5 === 0 ? d.accent : d.ink}" stroke-width="0.9" opacity="0.6"/>`;
    }
    return s;
  },
  spiral: (d) => {
    let p = `M ${cx} ${cy}`;
    for (let a = 0; a < Math.PI * 9; a += 0.12) {
      const r = 3 + a * 4.3;
      p += ` L ${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r * 0.92)}`;
    }
    return (
      `<path d="${p}" fill="none" stroke="${d.ink}" stroke-width="1.1" opacity="0.85"/>` +
      `<circle cx="${cx}" cy="${cy}" r="124" fill="none" stroke="${d.accent}" stroke-width="2"/>` +
      `<circle cx="${cx + 88}" cy="${cy - 88}" r="9" fill="${d.accent}"/>`
    );
  },
};

/** Shapes only (no text), so the same markup can be rasterised for WebGL textures. */
export function coverMotifMarkup(design: CoverDesign, seed: string, uid = seed) {
  return motifs[design.motif](design, seededRandom(seed), uid);
}

/** Fine cloth weave and inset frame shared by every cover. */
export function coverFrameMarkup(design: CoverDesign, uid: string) {
  return (
    `<defs><pattern id="${uid}-weave" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0 L4 4 M4 0 L0 4" stroke="${design.ink}" stroke-width="0.25" opacity="0.07"/></pattern>` +
    `<radialGradient id="${uid}-sheen" cx="35%" cy="25%" r="85%"><stop offset="0" stop-color="#ffffff" stop-opacity="0.10"/><stop offset="1" stop-color="#000000" stop-opacity="0.28"/></radialGradient></defs>` +
    `<rect width="${COVER_W}" height="${COVER_H}" fill="${design.background}"/>` +
    `<rect width="${COVER_W}" height="${COVER_H}" fill="url(#${uid}-weave)"/>` +
    `<rect x="18" y="18" width="${COVER_W - 36}" height="${COVER_H - 36}" fill="none" stroke="${design.accent}" stroke-width="1" opacity="0.7"/>` +
    `<rect x="24" y="24" width="${COVER_W - 48}" height="${COVER_H - 48}" fill="none" stroke="${design.accent}" stroke-width="0.5" opacity="0.45"/>`
  );
}

export function coverSheenMarkup(uid: string) {
  return `<rect width="${COVER_W}" height="${COVER_H}" fill="url(#${uid}-sheen)"/>`;
}

/** Title typesetting shared by the SVG and canvas renderers. */
export function titleLayout(lines: string[]) {
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.max(30, Math.min(56, 300 / (longest * 0.5)));
  const lineHeight = size * 1.02;
  const top = 92 + size * 0.75;
  return { size, lineHeight, top, authorY: top + (lines.length - 1) * lineHeight + 44 };
}

/** Standalone SVG document of the motif and frame, for canvas rasterisation. */
export function coverArtSvgDocument(design: CoverDesign, seed: string, sheen = true) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${COVER_W}" height="${COVER_H}" viewBox="0 0 ${COVER_W} ${COVER_H}">${coverFrameMarkup(design, "c")}${coverMotifMarkup(design, seed, "c")}${sheen ? coverSheenMarkup("c") : ""}</svg>`;
}
