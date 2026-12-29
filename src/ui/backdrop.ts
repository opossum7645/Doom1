import { Ctx, canvas, ell, glow, mix, poly, rgba, seeded, seg, shade } from '../art/pen';
import { WORLD_LOOK } from '../art/worlds';
import type { WorldId } from '../data/types';

/** Painted skyline for menus and world cards: layered citadel silhouettes under a forged sun. */
export function paintBackdrop(c: Ctx, w: number, h: number, id: WorldId, small = false) {
  const L = WORLD_LOOK[id], R = seeded(id.length * 131 + id.charCodeAt(1)), [a, b, d] = L.sky, hz = h * (small ? 0.72 : 0.66), u = Math.min(w, h * 0.9) / 100;
  const g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const sx = w * 0.5, sy = hz * 0.62, sr = u * 25;
  c.save(); c.translate(sx, sy); for (let i = 0; i < 18; i++) { c.rotate(Math.PI / 9); c.fillStyle = rgba(d, i % 2 ? 0.1 : 0.17); c.fill(poly(0, 0, -u * 9, -h, u * 9, -h)); } c.restore();
  glow(c, sx, sy, sr * 2.2, d, 0.55); c.fillStyle = mix(d, '#ffffff', 0.45); c.fill(ell(sx, sy, sr)); c.fillStyle = rgba(b, 0.18); for (const [x, y, r] of [[-0.4, -0.3, 0.2], [0.35, 0.1, 0.28], [-0.1, 0.5, 0.16]]) c.fill(ell(sx + x * sr, sy + y * sr, r * sr));
  for (let i = 0; i < 7; i++) { const x = R() * w, y = R() * hz * 0.5, s = u * (5 + R() * 9); c.fillStyle = 'rgba(255,255,255,.13)'; for (const [ox, oy, k] of [[-1, 0, 0.7], [0, -0.3, 1], [1.1, 0, 0.75], [2, 0.15, 0.5]]) c.fill(ell(x + ox * s, y + oy * s, k * s, k * s * 0.55)); }
  // three ranks of towers, darker as they approach
  for (let k = 0; k < 3; k++) {
    const col = mix(mix(b, a, 0.35 + k * 0.3), '#0e1230', 0.12 + k * 0.22), base = hz + k * u * 2; let x = -u * 10;
    while (x < w + u * 10) {
      const tw = u * (6 + R() * 8) * (0.75 + k * 0.2), mid = Math.abs(x + tw / 2 - w / 2) / w, th = u * (14 + R() * 26) * (0.55 + mid * 1.25) * (0.8 + k * 0.12), kind = Math.floor(R() * 4), y = base - th;
      c.fillStyle = col; c.fillRect(x, y, tw, h - y);
      if (kind === 0) c.fill(poly(x - tw * 0.15, y, x + tw / 2, y - tw * 1.5, x + tw * 1.15, y)); else if (kind === 1) { for (const q of [0, 0.4, 0.8]) c.fillRect(x + tw * q, y - tw * 0.2, tw * 0.2, tw * 0.22); } else if (kind === 2) { c.fill(poly(x, y, x - tw * 0.3, y - tw * 0.9, x + tw * 0.35, y, x + tw * 0.65, y, x + tw * 1.3, y - tw * 0.9, x + tw, y)); } else c.fill(ell(x + tw / 2, y, tw / 2));
      c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x, y, tw * 0.16, th);
      if (k) for (let j = 0; j < th / (u * 4); j++) if (R() > 0.45) { c.fillStyle = rgba(R() > 0.3 ? L.glow2 : L.glow, 0.85); c.fillRect(x + tw * (R() > 0.5 ? 0.28 : 0.58), y + u * 3 + j * u * 4, tw * 0.15, u * 1.7); }
      x += tw * (0.9 + R() * 0.5);
    }
  }
  // terrace
  const f = c.createLinearGradient(0, hz, 0, h); f.addColorStop(0, shade(L.alt, 0.08)); f.addColorStop(1, shade(L.base, -0.55)); c.fillStyle = f; c.fillRect(0, hz + u * 5, w, h);
  c.fillStyle = rgba(d, 0.5); c.fillRect(0, hz + u * 5, w, u * 0.7);
  for (let i = -9; i <= 9; i++) seg(c, rgba(L.line, 0.55), u * 0.45, w / 2 + i * u * 9, hz + u * 5.7, w / 2 + i * u * 34, h + u * 4); for (let i = 1; i < 6; i++) { const y = hz + u * 5 + (h - hz) * Math.pow(i / 6, 1.7); seg(c, rgba(L.line, 0.55), u * 0.4, 0, y, w, y); }
}
export function worldThumb(id: WorldId, w = 360, h = 160) { const [cv, c] = canvas(w, h); paintBackdrop(c, w, h, id, true); return cv; }
