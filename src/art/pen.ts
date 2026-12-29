/** Cartoon drawing toolkit: every sprite in the game is built from these cel-shaded forms. */
export type Ctx = CanvasRenderingContext2D;
export const INK = '#0e1230';
export const TAU = Math.PI * 2;

const cache = new Map<string, string>();
function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a: string, b: string, t: number): string {
  const k = a + b + t;
  let r = cache.get(k);
  if (!r) {
    const x = rgb(a), y = rgb(b);
    r = '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
    cache.set(k, r);
  }
  return r;
}
/** amt > 0 lightens, amt < 0 darkens (towards a cool violet so shadows stay colourful). */
export const shade = (hex: string, amt: number) => (amt >= 0 ? mix(hex, '#ffffff', amt) : mix(hex, '#150a3c', -amt));
export function rgba(hex: string, a: number) {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export const toInt = (hex: string) => parseInt(hex.slice(1), 16);

// ── paths ────────────────────────────────────────────────────────────────
export function ell(x: number, y: number, rx: number, ry = rx, rot = 0) {
  const p = new Path2D();
  p.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  return p;
}
export function poly(...n: number[]) {
  const p = new Path2D();
  for (let i = 0; i < n.length; i += 2) i ? p.lineTo(n[i], n[i + 1]) : p.moveTo(n[0], n[1]);
  p.closePath();
  return p;
}
/** Closed smooth blob through midpoints. */
export function blob(...n: number[]) {
  const p = new Path2D(), k = n.length / 2;
  const X = (i: number) => n[(i % k) * 2], Y = (i: number) => n[(i % k) * 2 + 1];
  p.moveTo((X(0) + X(k - 1)) / 2, (Y(0) + Y(k - 1)) / 2);
  for (let i = 0; i < k; i++) p.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
  p.closePath();
  return p;
}
export const svg = (d: string) => new Path2D(d);
export function rr(x: number, y: number, w: number, h: number, r: number) {
  const p = new Path2D();
  r = Math.min(r, w / 2, h / 2);
  p.moveTo(x + r, y);
  p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r);
  p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r);
  p.closePath();
  return p;
}
export function limb(x1: number, y1: number, x2: number, y2: number, w1: number, w2: number) {
  const a = Math.atan2(y2 - y1, x2 - x1), p = new Path2D();
  p.arc(x1, y1, w1, a + Math.PI / 2, a - Math.PI / 2);
  p.arc(x2, y2, w2, a - Math.PI / 2, a + Math.PI / 2);
  p.closePath();
  return p;
}
export function star(x: number, y: number, n: number, r1: number, r2: number, rot = 0) {
  const p: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n, r = i % 2 ? r2 : r1;
    p.push(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  return poly(...p);
}

// ── fills ────────────────────────────────────────────────────────────────
export interface FormOpts {
  lw?: number; hi?: number; lo?: number; d?: number;
  /** vertical gradient range */ y?: [number, number];
  metal?: boolean; ink?: string;
}
/** The signature look: gradient body, cel shadow crescent, rim highlight, ink outline. */
export function form(c: Ctx, p: Path2D, base: string, o: FormOpts = {}) {
  const { lw = 3, hi = 0.38, lo = 0.36, d = 4 } = o;
  if (o.y) {
    const g = c.createLinearGradient(0, o.y[0], 0, o.y[1]);
    if (o.metal) {
      g.addColorStop(0, shade(base, 0.6)); g.addColorStop(0.28, shade(base, 0.12));
      g.addColorStop(0.5, shade(base, -0.3)); g.addColorStop(0.56, shade(base, 0.35));
      g.addColorStop(1, shade(base, -0.38));
    } else {
      g.addColorStop(0, shade(base, 0.24)); g.addColorStop(0.5, base); g.addColorStop(1, shade(base, -0.36));
    }
    c.fillStyle = g;
  } else c.fillStyle = base;
  c.fill(p);
  if (hi || lo) {
    c.save();
    c.clip(p);
    const big = () => { const q = new Path2D(); q.rect(-900, -900, 1800, 1800); return q; };
    if (lo) {
      const q = big(); q.addPath(p, new DOMMatrix([1, 0, 0, 1, -d, -d * 1.1]));
      c.fillStyle = `rgba(18,6,70,${lo})`; c.fill(q, 'evenodd');
    }
    if (hi) {
      const q = big(); q.addPath(p, new DOMMatrix([1, 0, 0, 1, d * 0.6, d * 0.7]));
      c.fillStyle = `rgba(255,255,255,${hi})`; c.fill(q, 'evenodd');
    }
    c.restore();
  }
  if (lw) line(c, p, o.ink ?? INK, lw);
}
export function line(c: Ctx, p: Path2D, col = INK, lw = 3) {
  c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p);
}
export function seg(c: Ctx, col: string, lw: number, ...n: number[]) {
  c.beginPath();
  for (let i = 0; i < n.length; i += 2) i ? c.lineTo(n[i], n[i + 1]) : c.moveTo(n[0], n[1]);
  c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
export function glow(c: Ctx, x: number, y: number, r: number, col: string, a = 0.8) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(0.4, rgba(col, a * 0.4)); g.addColorStop(1, rgba(col, 0));
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
/** Glowing gem / reactor / eye core. */
export function core(c: Ctx, x: number, y: number, r: number, col: string, lw = 3) {
  glow(c, x, y, r * 2.4, col, 0.75);
  const g = c.createRadialGradient(x - r * 0.25, y - r * 0.3, 0, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, shade(col, 0.45)); g.addColorStop(1, col);
  c.fillStyle = g; const p = ell(x, y, r); c.fill(p); if (lw) line(c, p, INK, lw);
}
/** Slanted glowing eye. */
export function eye(c: Ctx, x: number, y: number, w: number, h: number, col: string, tilt = 0.3) {
  glow(c, x, y, w * 1.8, col, 0.6);
  c.save(); c.translate(x, y); c.rotate(tilt);
  const p = svg(`M${-w} ${-h * 0.2}Q0 ${-h * 0.55} ${w} ${-h * 0.5}Q${w * 0.7} ${h} 0 ${h}Q${-w * 0.8} ${h * 0.9} ${-w} ${-h * 0.2}Z`);
  c.fillStyle = INK; line(c, p, INK, 3.5); c.fillStyle = shade(col, 0.25); c.fill(p);
  c.fillStyle = '#fff'; c.fill(ell(w * 0.15, h * 0.15, w * 0.36, h * 0.42));
  c.restore();
}
export function shadow(c: Ctx, rx: number, y = 0, a = 0.32) {
  c.fillStyle = `rgba(8,4,34,${a})`; c.fill(ell(0, y, rx, rx * 0.34));
}
export function at(c: Ctx, x: number, y: number, rot: number, fn: () => void, sx = 1, sy = sx) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); fn(); c.restore();
}
export function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const e = document.createElement('canvas');
  e.width = Math.ceil(w); e.height = Math.ceil(h);
  return [e, e.getContext('2d')!];
}
/** Deterministic pseudo random generator. */
export function seeded(s: number) {
  return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
