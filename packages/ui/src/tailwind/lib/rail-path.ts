// Generated from core/rail-path.ts by scripts/build-tailwind.ts; do not edit.
/**
 * The rail geometry that Tree Rail Nav and Lumen Rail Nav share: straight and S-curved segments of
 * a rail, their length, the SVG path they draw, and a helper to make SVG elements.
 */

export const NS = "http://www.w3.org/2000/svg";

export type Segment =
  | { t: "V"; x: number; y0: number; y1: number }
  | { t: "C"; x0: number; y0: number; x1: number; y1: number };

export const round = (n: number): number => Math.round(n * 100) / 100;
export const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

export function segLength(s: Segment, tEnd = 1): number {
  if (s.t === "V") return Math.max(0, s.y1 - s.y0);
  const k = (s.y1 - s.y0) / 2;
  const px = [s.x0, s.x0, s.x1, s.x1];
  const py = [s.y0, s.y0 + k, s.y1 - k, s.y1];
  let length = 0;
  let lx = s.x0;
  let ly = s.y0;
  for (let i = 1; i <= 24; i++) {
    const t = (i / 24) * tEnd;
    const u = 1 - t;
    const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    const x = w.reduce((a, wi, j) => a + wi * (px[j] ?? 0), 0);
    const y = w.reduce((a, wi, j) => a + wi * (py[j] ?? 0), 0);
    length += Math.hypot(x - lx, y - ly);
    lx = x;
    ly = y;
  }
  return length;
}
const curve = (x0: number, y0: number, x1: number, y1: number) => {
  const k = (y1 - y0) / 2;
  return `C${round(x0)} ${round(y0 + k)} ${round(x1)} ${round(y1 - k)} ${round(x1)} ${round(y1)}`;
};
export function toPath(segs: Segment[]): string {
  const s0 = segs[0];
  if (!s0) return "";
  let d = `M${round(s0.t === "V" ? s0.x : s0.x0)} ${round(s0.y0)}`;
  for (const s of segs) d += s.t === "V" ? `V${round(s.y1)}` : curve(s.x0, s.y0, s.x1, s.y1);
  return d;
}

export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string>,
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}
