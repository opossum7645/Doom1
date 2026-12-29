import { Ctx, INK, TAU, at, blob, canvas, core, ell, form, glow, line, poly, rgba, rr, seeded, seg, shade, shadow, svg } from './pen';
import type { WorldId } from '../data/types';
const S = Math.sin, C = Math.cos;

export type PropKind = 'pillar' | 'crystal' | 'lamp' | 'tank' | 'sign' | 'statue' | 'bones' | 'plant' | 'rock' | 'obelisk' | 'machine' | 'brazier';
export interface WorldLook { base: string; alt: string; line: string; glow: string; glow2: string; props: PropKind[]; prop: string; prop2: string; sky: [string, string, string] }

export const WORLD_LOOK: Record<WorldId, WorldLook> = {
  citadel:    { base: '#1f6670', alt: '#27767c', line: '#134550', glow: '#5dffb0', glow2: '#ffc63a', props: ['pillar', 'statue', 'lamp', 'machine'], prop: '#8fa9b8', prop2: '#12a566', sky: ['#0d3b52', '#1d8a7a', '#ffd27a'] },
  laboratory: { base: '#7a4636', alt: '#8c5440', line: '#552c2c', glow: '#ff9a2e', glow2: '#ffe14d', props: ['tank', 'machine', 'brazier', 'lamp'], prop: '#c8794a', prop2: '#ff7a2e', sky: ['#4a1838', '#d65a30', '#ffd27a'] },
  neon:       { base: '#2b3070', alt: '#343b84', line: '#1c1f52', glow: '#ff3fc0', glow2: '#35e8ff', props: ['sign', 'lamp', 'machine', 'obelisk'], prop: '#4a58b0', prop2: '#ff3fc0', sky: ['#1b1456', '#c12d9a', '#5fe8ff'] },
  crimson:    { base: '#6b2a3a', alt: '#7a3242', line: '#481a2e', glow: '#ff6a1e', glow2: '#ffd23f', props: ['rock', 'brazier', 'bones', 'pillar'], prop: '#8a4450', prop2: '#ff5a24', sky: ['#4a0f2c', '#e0402a', '#ffcf5a'] },
  wasteland:  { base: '#c98f3c', alt: '#d69e4a', line: '#a06a30', glow: '#4de0ff', glow2: '#fff0a0', props: ['bones', 'obelisk', 'rock', 'plant'], prop: '#d9a657', prop2: '#2fb6c9', sky: ['#3f7fc9', '#ffb84a', '#fff0b0'] },
  cathedral:  { base: '#4a3a86', alt: '#574698', line: '#322660', glow: '#c77dff', glow2: '#ffcf4a', props: ['pillar', 'statue', 'brazier', 'crystal'], prop: '#8d7cc4', prop2: '#7a35d6', sky: ['#1e1250', '#7a3ad0', '#ff9ee0'] },
  chaos:      { base: '#3f7a4a', alt: '#4b8c50', line: '#28583f', glow: '#ff5ad8', glow2: '#d6ff4a', props: ['plant', 'crystal', 'plant', 'rock'], prop: '#8a4ab8', prop2: '#ff5ad8', sky: ['#1b4a58', '#5ac05a', '#f7a0ff'] },
  quantum:    { base: '#1f3a94', alt: '#2747ac', line: '#152a70', glow: '#5fd8ff', glow2: '#b07dff', props: ['crystal', 'obelisk', 'crystal', 'lamp'], prop: '#4f7bf0', prop2: '#8ff0ff', sky: ['#0a1550', '#3a3ad0', '#7df0ff'] },
  destroyer:  { base: '#5a5a70', alt: '#666680', line: '#3e3c54', glow: '#ff4a3a', glow2: '#ffc23d', props: ['machine', 'tank', 'pillar', 'sign'], prop: '#8088a4', prop2: '#d8362e', sky: ['#2a2440', '#b03a34', '#ffb060'] },
  throne:     { base: '#8a7ab0', alt: '#9a8ac0', line: '#685890', glow: '#63ffb4', glow2: '#ffcf4a', props: ['statue', 'pillar', 'brazier', 'obelisk'], prop: '#e8dcc0', prop2: '#ffcf4a', sky: ['#281a60', '#a060c8', '#ffe0a0'] },
};

export const TILE = 768;
/** Seamless ground tile, unique composition for every world. */
export function drawGround(id: WorldId): HTMLCanvasElement {
  const L = WORLD_LOOK[id], N = TILE, [cv, c] = canvas(N, N), R = seeded(id.length * 977 + id.charCodeAt(0) * 31 + id.charCodeAt(1));
  c.fillStyle = L.base; c.fillRect(0, 0, N, N);
  const wrap = (x: number, y: number, m: number, fn: () => void) => {
    for (const ox of [0, -N, N]) for (const oy of [0, -N, N]) if (x + ox > -m && x + ox < N + m && y + oy > -m && y + oy < N + m) { c.save(); c.translate(x + ox, y + oy); fn(); c.restore(); }
  };
  const stains = (n: number, col: string, a: number, r: number) => { for (let i = 0; i < n; i++) { const x = R() * N, y = R() * N, q = r * (0.5 + R()), k = [R(), R(), R(), R()]; wrap(x, y, q * 1.6, () => { c.fillStyle = rgba(col, a); c.fill(blob(-q, 0, -q * 0.6, -q * (0.4 + k[0] * 0.4), q * 0.3, -q * (0.4 + k[1] * 0.4), q, 0, q * 0.4, q * (0.3 + k[2] * 0.4), -q * 0.5, q * (0.3 + k[3] * 0.3))); }); } };
  const slab = (x: number, y: number, w: number, h: number, col: string, cut = 10) => {
    const p = poly(x + cut, y, x + w - cut, y, x + w, y + cut, x + w, y + h - cut, x + w - cut, y + h, x + cut, y + h, x, y + h - cut, x, y + cut);
    c.fillStyle = col; c.fill(p); seg(c, 'rgba(255,255,255,.10)', 3, x + 2, y + h - cut, x + 2, y + cut, x + cut, y + 2, x + w - cut, y + 2); seg(c, 'rgba(10,4,50,.18)', 3, x + w - 2, y + cut, x + w - 2, y + h - cut, x + w - cut, y + h - 2, x + cut, y + h - 2);
  };
  const plates = (s: number, gap: number, cut: number, vary = 0.06) => { c.fillStyle = L.line; c.fillRect(0, 0, N, N); for (let y = 0; y < N; y += s) for (let x = 0; x < N; x += s) slab(x + gap / 2, y + gap / 2, s - gap, s - gap, shade((x / s + y / s) % 2 ? L.base : L.alt, (R() - 0.5) * vary * 2), cut); };
  const conduit = (col: string, w: number, ...p: number[]) => { seg(c, L.line, w + 8, ...p); seg(c, rgba(col, 0.28), w + 5, ...p); seg(c, rgba(col, 0.75), w * 0.5, ...p); };
  const cracks = (n: number, col: string | null, len: number) => { for (let i = 0; i < n; i++) { const pts = [0, 0]; let a = R() * TAU, x = 0, y = 0; for (let k = 0; k < len; k++) { a += (R() - 0.5) * 1.3; x += C(a) * 34; y += S(a) * 34; pts.push(x, y); } wrap(R() * N, R() * N, len * 40, () => { seg(c, shade(L.line, -0.25), 13, ...pts); if (col) { seg(c, rgba(col, 0.9), 7, ...pts); seg(c, rgba(L.glow2, 0.95), 2.5, ...pts); } }); } };
  const stars = (n: number) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + R() * 0.5})`; c.fill(ell(R() * N, R() * N, 0.8 + R() * 1.6)); } };

  switch (id) {
    case 'citadel':
      plates(128, 6, 16);
      conduit(L.glow, 7, 0, 192, 160, 192, 224, 256, 544, 256, 608, 192, N, 192); conduit(L.glow, 7, 448, 0, 448, 448, 384, 512, 384, 640, 448, 704, 448, N);
      for (const [x, y] of [[448, 256], [128, 576]]) { line(c, ell(x, y, 46), L.line, 14); line(c, ell(x, y, 46), rgba(L.glow2, 0.7), 5); c.fillStyle = shade(L.base, -0.2); c.fill(ell(x, y, 36)); line(c, poly(x, y - 26, x + 23, y + 14, x - 23, y + 14), rgba(L.glow, 0.7), 4); }
      break;
    case 'laboratory': {
      c.fillStyle = L.line; c.fillRect(0, 0, N, N);
      for (let r = 0; r < 12; r++) for (let q = 0; q < 6; q++) { const x = q * 128 + (r % 2 ? 64 : 0), y = r * 64, w = 122, h = 58; for (const ox of [0, -N]) slab(x + 3 + ox, y + 3, w, h, shade(R() > 0.5 ? L.base : L.alt, (R() - 0.5) * 0.14), 6); }
      for (const [x, y, r] of [[200, 210, 92], [560, 560, 120]]) { c.fillStyle = shade(L.line, -0.2); c.fill(ell(x, y, r)); line(c, ell(x, y, r), rgba(L.glow2, 0.55), 6); line(c, ell(x, y, r * 0.8), rgba(L.glow, 0.6), 4); for (let i = 0; i < 3; i++) at(c, x, y, i * TAU / 3, () => line(c, poly(0, -r * 0.8, r * 0.69, r * 0.4, -r * 0.69, r * 0.4), rgba(L.glow, 0.28), 3)); }
      conduit(L.glow, 9, 0, 416, 300, 416, 420, 300, 420, 0); conduit(L.glow, 9, 420, N, 420, 640, 640, 416, N, 416);
      break; }
    case 'neon':
      c.fillStyle = L.base; c.fillRect(0, 0, N, N); stains(26, '#141748', 0.28, 60); stains(10, '#8fb8ff', 0.1, 50);
      for (let i = 0; i < N; i += 96) { seg(c, rgba(L.glow2, 0.13), 2, i, 0, i, N); seg(c, rgba(L.glow2, 0.13), 2, 0, i, N, i); }
      c.fillStyle = '#20245e'; c.fillRect(300, 0, 170, N); for (let y = 0; y < N; y += 96) { c.fillStyle = rgba('#ffe14d', 0.75); c.fillRect(380, y + 20, 10, 52); } seg(c, rgba(L.glow, 0.8), 4, 300, 0, 300, N); seg(c, rgba(L.glow2, 0.8), 4, 470, 0, 470, N);
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(312 + i * 26, 600, 15, 90); }
      cracks(3, null, 4);
      break;
    case 'crimson': stains(40, '#8a3a48', 0.35, 70); stains(26, '#451629', 0.4, 60); cracks(7, L.glow, 6); for (let i = 0; i < 4; i++) { const x = R() * N, y = R() * N; wrap(x, y, 90, () => { c.fillStyle = shade(L.line, -0.3); c.fill(blob(-62, 0, -40, -34, 20, -40, 60, -8, 40, 30, -30, 34)); c.fillStyle = L.glow; c.fill(blob(-50, 0, -32, -26, 16, -32, 50, -6, 32, 22, -24, 26)); c.fillStyle = L.glow2; c.fill(blob(-26, -2, -14, -16, 14, -18, 28, -4, 14, 10, -14, 12)); }); } break;
    case 'wasteland':
      stains(20, '#e8b862', 0.4, 90); stains(16, '#a8713a', 0.25, 70);
      for (let i = 0; i < 16; i++) { const x = R() * N, y = R() * N, w = 70 + R() * 90; wrap(x, y, 200, () => { c.strokeStyle = 'rgba(140,86,34,.4)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w * 0.4, -26, 0, 0); c.quadraticCurveTo(w * 0.5, 24, w, -4); c.stroke(); c.strokeStyle = 'rgba(255,240,190,.35)'; c.translate(0, -6); c.stroke(); }); }
      for (const [x, y] of [[160, 200], [560, 520]]) { slab(x - 90, y - 60, 180, 120, '#8a6238', 14); slab(x - 78, y - 48, 74, 96, '#1f6f94', 4); slab(x + 4, y - 48, 74, 96, '#1f6f94', 4); for (const k of [-16, 16]) seg(c, rgba(L.glow, 0.5), 2, x - 78, y + k, x + 78, y + k); }
      break;
    case 'cathedral':
      c.fillStyle = L.line; c.fillRect(0, 0, N, N);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) slab(x * 96 + 2, y * 96 + 2, 92, 92, shade((x + y) % 2 ? '#40327a' : '#6250a8', (R() - 0.5) * 0.08), 3);
      for (const [x, y] of [[192, 192], [576, 576]]) { c.fillStyle = '#33266a'; c.fill(ell(x, y, 118)); const cols = ['#ff5ab0', '#ffcf4a', '#5fd8ff', '#8dff8a', '#c77dff', '#ff8a4a']; for (let i = 0; i < 12; i++) at(c, x, y, i * TAU / 12, () => { const p = blob(0, -26, 22, -70, 0, -112, -22, -70); c.fillStyle = rgba(cols[i % 6], 0.45); c.fill(p); line(c, p, L.line, 4); }); line(c, ell(x, y, 118), rgba(L.glow2, 0.8), 6); c.fillStyle = rgba(L.glow2, 0.7); c.fill(ell(x, y, 20)); }
      break;
    case 'chaos':
      stains(44, '#5aa055', 0.4, 66); stains(20, '#7a3f9a', 0.35, 50);
      for (let i = 0; i < 16; i++) { const x = R() * N, y = R() * N, r = 12 + R() * 24; wrap(x, y, 60, () => { c.fillStyle = '#5a2a78'; c.fill(ell(0, 0, r * 1.25, r)); c.fillStyle = rgba(L.glow, 0.8); c.fill(ell(0, -1, r * 0.9, r * 0.66)); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(ell(-r * 0.3, -r * 0.25, r * 0.24, r * 0.15)); }); }
      for (let i = 0; i < 60; i++) { const x = R() * N, y = R() * N, k = R() * 0.6 - 0.3; wrap(x, y, 20, () => { for (const q of [-0.5, 0, 0.5]) seg(c, rgba(L.glow2, 0.55), 3, 0, 0, S(q + k) * 14, -C(q + k) * 14); }); }
      break;
    case 'quantum':
      c.fillStyle = '#0f1b5c'; c.fillRect(0, 0, N, N); stains(14, '#6a3ad8', 0.25, 120); stains(12, '#2a8ae8', 0.25, 110); stars(180);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if ((x * 7 + y * 3) % 5) { slab(x * 128 + 6, y * 128 + 6, 116, 116, rgba(shade(L.base, (R() - 0.3) * 0.2), 0.86), 22); line(c, poly(x * 128 + 28, y * 128 + 10, x * 128 + 100, y * 128 + 10, x * 128 + 118, y * 128 + 28, x * 128 + 118, y * 128 + 100, x * 128 + 100, y * 128 + 118, x * 128 + 28, y * 128 + 118, x * 128 + 10, y * 128 + 100, x * 128 + 10, y * 128 + 28), rgba(L.glow, 0.35), 2.5); }
      break;
    case 'destroyer':
      plates(192, 8, 20, 0.05);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) for (const [a, b] of [[24, 24], [168, 24], [24, 168], [168, 168]]) { c.fillStyle = L.line; c.fill(ell(x * 192 + a, y * 192 + b, 7)); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(ell(x * 192 + a - 1, y * 192 + b - 2, 3)); }
      for (const [x, y] of [[196, 4], [580, 388]]) { c.save(); c.beginPath(); c.rect(x + 20, y + 80, 144, 26); c.clip(); c.fillStyle = '#e0a52a'; c.fillRect(x + 20, y + 80, 144, 26); for (let i = -2; i < 9; i++) { c.fillStyle = '#2b2740'; c.fill(poly(x + i * 28, y + 106, x + 14 + i * 28, y + 106, x + 34 + i * 28, y + 80, x + 20 + i * 28, y + 80)); } c.restore(); }
      for (const [x, y] of [[4, 388], [388, 196]]) { c.fillStyle = '#2b2740'; c.fill(rr(x + 34, y + 34, 116, 116, 8)); glow(c, x + 92, y + 92, 90, L.glow, 0.5); for (let i = 0; i < 6; i++) seg(c, '#7a7a94', 7, x + 40, y + 48 + i * 18, x + 144, y + 48 + i * 18); }
      cracks(3, null, 3);
      break;
    case 'throne':
      c.fillStyle = L.line; c.fillRect(0, 0, N, N);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { slab(x * 128 + 2, y * 128 + 2, 124, 124, shade((x + y) % 2 ? '#7d6ca8' : '#a497c6', (R() - 0.5) * 0.06), 4); if (R() > 0.4) { const q = x * 128, z = y * 128; seg(c, 'rgba(255,240,255,.16)', 3, q + 10, z + 30 + R() * 60, q + 50, z + 40 + R() * 40, q + 116, z + 20 + R() * 80); } }
      c.fillStyle = '#0f7a55'; c.fillRect(300, 0, 168, N); for (const x of [312, 456]) seg(c, L.glow2, 6, x, 0, x, N); for (let y = 64; y < N; y += 128) { line(c, poly(384, y - 34, 414, y, 384, y + 34, 354, y), rgba(L.glow2, 0.85), 5); c.fillStyle = rgba(L.glow, 0.6); c.fill(ell(384, y, 9)); }
  }
  // soft painterly light variation keeps the tile from feeling flat
  for (let i = 0; i < 5; i++) wrap(R() * N, R() * N, 220, () => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 210); const col = i % 2 ? '255,255,255' : '10,0,60'; g.addColorStop(0, `rgba(${col},.08)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-210, -210, 420, 420); });
  return cv;
}

/** Props are drawn at feet origin, up to 150 tall. */
export function drawProp(c: Ctx, k: PropKind, L: WorldLook, v = 0) {
  const A = L.prop, B = L.prop2, G = L.glow;
  shadow(c, 38, 0, 0.3);
  switch (k) {
    case 'pillar':
      form(c, rr(-32, -18, 64, 20, 4), shade(A, -0.15), { d: 4 }); form(c, rr(-22, -118, 44, 104, 3), A, { y: [-118, -14], d: 8 });
      for (const x of [-9, 5]) seg(c, shade(A, -0.35), 4, x, -108, x, -24);
      form(c, rr(-32, -132, 64, 20, 4), shade(A, 0.12), { d: 4 }); form(c, rr(-26, -74, 52, 12, 3), B, { d: 3 }); form(c, poly(-20, -132, -14, -150, 0, -140, 10, -154, 20, -132), shade(A, -0.1), { d: 3 }); break;
    case 'crystal':
      for (const [x, r, h, w] of [[-20, -0.45, 70, 12], [22, 0.5, 62, 11], [0, 0.02, 112, 17], [-6, -0.9, 40, 9]]) { glow(c, x, -h * 0.5, h * 0.6, G, 0.25); at(c, x, 0, r, () => { form(c, poly(-w, 2, -w * 0.9, -h * 0.7, 0, -h, w * 0.9, -h * 0.62, w, 2), h > 100 ? B : A, { y: [-h, 0], d: 5 }); seg(c, 'rgba(255,255,255,.65)', 3, -w * 0.2, -h * 0.85, -w * 0.35, -8); }); } break;
    case 'lamp':
      form(c, rr(-16, -10, 32, 12, 4), shade(A, -0.2), { d: 3 }); form(c, rr(-5, -104, 10, 96, 3), A, { y: [-104, -8], metal: true, d: 3 }); form(c, svg('M-26 -108Q0 -96 26 -108L18 -98L-18 -98Z'), B, { d: 2 });
      glow(c, 0, -122, 70, G, 0.6); form(c, poly(-15, -108, -19, -128, 0, -148, 19, -128, 15, -108), G, { y: [-148, -108], d: 4 }); core(c, 0, -122, 7, G, 0); break;
    case 'tank':
      form(c, rr(-32, -20, 64, 22, 5), shade(A, -0.2), { d: 4 }); glow(c, 0, -64, 60, G, 0.4); form(c, rr(-25, -104, 50, 88, 12), rgbaHex(G), { hi: 0.5, d: 6 }); for (const [x, y, r] of [[-8, -40, 6], [8, -58, 4], [-3, -80, 5], [10, -30, 3]]) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(ell(x, y, r)); }
      form(c, blob(-8, -70, 6, -74, 10, -56, 2, -44, -10, -52), B, { d: 3 }); form(c, rr(-31, -116, 62, 18, 6), A, { y: [-116, -98], metal: true, d: 4 }); form(c, rr(-7, -132, 14, 18, 3), shade(A, -0.2), { d: 2 }); break;
    case 'sign':
      form(c, rr(-34, -62, 9, 64, 2), shade(A, -0.2), { d: 2 }); form(c, rr(25, -62, 9, 64, 2), shade(A, -0.2), { d: 2 }); form(c, rr(-48, -130, 96, 74, 8), '#191b4a', { d: 6 }); glow(c, 0, -94, 80, G, 0.4);
      line(c, rr(-41, -123, 82, 60, 5), G, 4); line(c, poly(-22, -78, -22, -106, -10, -94, 0, -112, 10, -94, 22, -106, 22, -78), L.glow2, 5); break;
    case 'statue':
      form(c, rr(-34, -26, 68, 28, 4), shade(A, -0.2), { d: 5 }); form(c, svg('M-28 -26Q-34 -80 -18 -98L18 -98Q34 -80 28 -26Z'), A, { y: [-98, -26], d: 7 }); form(c, svg('M-24 -92Q0 -104 24 -92L16 -62L-16 -62Z'), shade(A, 0.12), { d: 4 });
      form(c, svg('M-17 -110Q-18 -138 0 -138Q18 -138 17 -110L0 -96Z'), shade(A, 0.05), { d: 4 }); form(c, svg('M-13 -128Q-36 -134 -34 -156Q-20 -148 -4 -136Z'), A, { d: 3 }); form(c, svg('M13 -128Q36 -134 34 -156Q20 -148 4 -136Z'), A, { d: 3 });
      glow(c, 0, -118, 26, G, 0.7); seg(c, G, 4, -10, -122, 0, -115, 10, -122); form(c, rr(-5, -84, 10, 60, 2), B, { d: 2 }); break;
    case 'bones':
      for (const [x, h] of [[-30, 58], [-8, 78], [16, 66]]) form(c, svg(`M${x} 2Q${x - 20} ${-h * 0.7} ${x + 14} ${-h}Q${x - 2} ${-h * 0.6} ${x + 11} 2Z`), '#f2e6cc', { d: 4 });
      form(c, blob(20, -36, 40, -46, 60, -30, 58, -8, 40, 0, 24, -6), '#f7eedb', { d: 5 }); c.fillStyle = INK; c.fill(ell(40, -24, 6, 7)); c.fill(ell(54, -22, 4, 6)); break;
    case 'plant':
      if (L === WORLD_LOOK.wasteland) { form(c, rr(-12, -112, 26, 114, 13), '#3fa06a', { y: [-112, 0], d: 6 }); form(c, svg('M12 -44Q38 -40 38 -78Q52 -84 52 -66Q52 -22 12 -26Z'), '#3fa06a', { d: 4 }); form(c, svg('M-10 -60Q-34 -56 -34 -88Q-48 -92 -48 -76Q-48 -38 -10 -42Z'), '#3fa06a', { d: 4 }); form(c, ell(2, -114, 9, 7), '#ff6ab0', { d: 2 }); }
      else { for (const [x, h, r] of [[-22, 60, 20], [20, 74, 22], [0, 104, 28]]) { form(c, svg(`M${x - 6} 2Q${x - 12} ${-h * 0.5} ${x - 3} ${-h}L${x + 5} ${-h}Q${x + 2} ${-h * 0.5} ${x + 9} 2Z`), '#c9f2b0', { d: 3 }); glow(c, x, -h, r * 2, G, 0.3); form(c, svg(`M${x - r} ${-h + 6}Q${x - r} ${-h - r * 1.1} ${x} ${-h - r * 1.1}Q${x + r} ${-h - r * 1.1} ${x + r} ${-h + 6}Q${x} ${-h - 4} ${x - r} ${-h + 6}Z`), v % 2 ? B : A, { d: 5 }); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(ell(x - r * 0.35, -h - r * 0.5, r * 0.2, r * 0.15)); c.fill(ell(x + r * 0.3, -h - r * 0.35, r * 0.15, r * 0.12)); } } break;
    case 'rock':
      form(c, poly(-50, 2, -44, -32, -20, -58, 10, -50, 20, -30, 48, -22, 54, 2), A, { y: [-58, 2], d: 8 }); form(c, poly(4, 3, 10, -34, 26, -44, 42, -28, 46, 3), shade(A, 0.1), { d: 6 }); seg(c, G, 3.5, -30, -4, -22, -20, -28, -34, -14, -46); break;
    case 'obelisk':
      form(c, rr(-28, -14, 56, 16, 3), shade(A, -0.2), { d: 4 }); form(c, poly(-20, -12, -13, -120, 0, -146, 13, -120, 20, -12), A, { y: [-146, -12], d: 7 }); glow(c, 0, -80, 50, G, 0.45); line(c, poly(0, -112, 8, -98, 0, -84, -8, -98), G, 4); seg(c, G, 4, 0, -80, 0, -56, 8, -48, 0, -40, 0, -26); break;
    case 'machine':
      form(c, rr(-40, -78, 80, 80, 8), A, { y: [-78, 2], metal: true, d: 7 }); form(c, rr(-30, -66, 38, 28, 5), INK, { hi: 0 }); seg(c, G, 3.5, -25, -50, -18, -50, -13, -60, -7, -44, -2, -50, 3, -50); for (const [x, y] of [[20, -60], [20, -44]]) core(c, x, y, 5, y < -50 ? G : L.glow2, 2.5);
      form(c, rr(-30, -28, 60, 18, 4), B, { d: 3 }); for (const x of [-20, -6, 8]) seg(c, INK, 3.5, x, -24, x, -14); form(c, rr(-28, -104, 18, 28, 3), shade(A, -0.2), { d: 3 }); form(c, rr(8, -94, 22, 18, 3), shade(A, -0.2), { d: 3 }); break;
    case 'brazier':
      form(c, svg('M-8 -46L-26 2L-14 2L0 -26L14 2L26 2L8 -46Z'), shade(A, -0.2), { d: 3 }); glow(c, 0, -84, 70, G, 0.55);
      form(c, svg('M-20 -58Q-30 -84 -10 -104Q-8 -92 0 -92Q-4 -116 12 -134Q12 -112 22 -98Q32 -78 18 -56Z'), G, { y: [-130, -56], d: 4 }); form(c, svg('M-10 -58Q-14 -76 2 -94Q4 -82 12 -76Q14 -64 8 -56Z'), L.glow2, { lw: 0 }); form(c, svg('M-32 -62L32 -62Q28 -40 0 -38Q-28 -40 -32 -62Z'), A, { y: [-62, -38], metal: true, d: 4 }); form(c, rr(-35, -67, 70, 9, 3), B, { d: 2 });
  }
}
const rgbaHex = (h: string) => shade(h, 0.1);
