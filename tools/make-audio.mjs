// Original score and sound effects, synthesised from scratch. Run: npm run audio (needs ffmpeg for mp3 music).
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const OUT = new URL('../public/audio/', import.meta.url).pathname; mkdirSync(OUT, { recursive: true });
const TAU = Math.PI * 2;
function wav(path, chans, sr) {
  const n = chans[0].length, k = chans.length, b = Buffer.alloc(44 + n * k * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * k * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(k, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * k * 2, 28); b.writeUInt16LE(k * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * k * 2, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) b.writeInt16LE(Math.max(-1, Math.min(1, chans[c][i])) * 32767 | 0, 44 + (i * k + c) * 2);
  writeFileSync(path, b);
}
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const osc = { sin: (p) => Math.sin(p * TAU), saw: (p) => 2 * (p % 1) - 1, sq: (p) => (p % 1 < 0.5 ? 1 : -1), pul: (p) => (p % 1 < 0.25 ? 1 : -1), tri: (p) => 4 * Math.abs((p % 1) - 0.5) - 1 };

// ── Sound effects ───────────────────────────────────────────────────────
const SR = 22050;
/** layers: [type, f0, f1, dur, vol, delay=0, attack=.003, curve=4, extra] ; type 'n' = filtered noise (f = cutoff) */
function sfx(name, layers, { drive = 1, gain = 0.8 } = {}) {
  const len = Math.max(...layers.map((l) => (l[5] ?? 0) + l[3])) + 0.02, out = new Float32Array(Math.ceil(len * SR));
  for (const [type, f0, f1, dur, vol, delay = 0, att = 0.003, curve = 4, x = {}] of layers) {
    let ph = 0, lp = 0, bp = 0; const s0 = Math.floor(delay * SR), n = Math.floor(dur * SR);
    for (let i = 0; i < n; i++) {
      const t = i / n, sec = i / SR; let f = f0 * Math.pow(f1 / f0, Math.pow(t, x.bend ?? 0.6));
      if (x.vib) f *= 1 + Math.sin(sec * TAU * x.vib[0]) * x.vib[1];
      const e = Math.min(1, sec / att) * Math.exp(-curve * t) * Math.min(1, (1 - t) * 12);
      let v;
      if (type === 'n') { const k = Math.min(0.99, (TAU * f) / SR); lp += k * (rnd() * 2 - 1 - lp); bp += (x.hp ?? 0.02) * (lp - bp); v = (lp - bp) * 2.2; }
      else { ph += f / SR; v = osc[type](ph); if (x.fm) v = Math.sin(ph * TAU + Math.sin(ph * TAU * x.fm[0]) * x.fm[1] * (1 - t)); }
      if (x.trem) v *= 0.6 + 0.4 * Math.sin(sec * TAU * x.trem);
      out[s0 + i] += v * e * vol;
    }
  }
  let pk = 0; for (let i = 0; i < out.length; i++) { out[i] = Math.tanh(out[i] * drive); pk = Math.max(pk, Math.abs(out[i])); }
  for (let i = 0; i < out.length; i++) out[i] *= gain / pk;
  wav(OUT + name + '.wav', [out], SR);
}
const arp = (type, notes, step, dur, vol, extra) => notes.map((f, i) => [type, f, f, dur, vol, i * step, 0.004, 4, extra]);
const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
sfx('ui', [['sq', 620, 880, 0.07, 0.4], ['sin', 1240, 1760, 0.08, 0.5]], { gain: 0.45 });
sfx('open', [['tri', 330, 660, 0.14, 0.7], ['n', 3000, 7000, 0.12, 0.2]], { gain: 0.5 });
sfx('back', [['tri', 560, 300, 0.12, 0.7]], { gain: 0.45 });
sfx('buy', [...arp('sin', [N(76), N(81), N(88)], 0.06, 0.25, 0.6, { fm: [2, 1.2] }), ['n', 8000, 5000, 0.08, 0.2]]);
sfx('error', [['sq', 170, 150, 0.1, 0.5], ['sq', 150, 120, 0.16, 0.5, 0.11]], { gain: 0.45 });
sfx('blaster', [['saw', 1500, 320, 0.13, 0.5], ['sin', 2200, 500, 0.12, 0.6]], { gain: 0.42 });
sfx('repeater', [['pul', 1050, 480, 0.06, 0.6], ['n', 6000, 2500, 0.05, 0.3]], { gain: 0.26 });
sfx('gauntlets', [['n', 7000, 1200, 0.22, 0.9, 0, 0.002, 4, { trem: 55, hp: 0.2 }], ['saw', 900, 110, 0.18, 0.4]], { drive: 2, gain: 0.5 });
sfx('cannon', [['saw', 190, 60, 0.42, 0.7], ['sin', 1300, 210, 0.36, 0.6, 0, 0.002, 3, { fm: [1.5, 3] }], ['n', 3500, 500, 0.35, 0.5]], { drive: 1.8, gain: 0.62 });
sfx('shotgun', [['n', 5200, 500, 0.2, 1.1], ['sin', 190, 55, 0.17, 1]], { drive: 2.4, gain: 0.6 });
sfx('rockets', [['n', 900, 3800, 0.32, 0.8, 0, 0.03, 2.5], ['saw', 130, 300, 0.26, 0.3]], { gain: 0.48 });
sfx('blade', [['n', 1600, 6500, 0.17, 1, 0, 0.04, 2.5, { hp: 0.3 }], ['sin', 950, 1900, 0.15, 0.25]], { gain: 0.46 });
sfx('reactor', [['sin', 95, 240, 0.28, 1, 0, 0.02, 2.4], ['saw', 190, 420, 0.24, 0.25, 0, 0.02]], { gain: 0.5 });
sfx('hit', [['n', 3200, 900, 0.06, 0.9], ['sq', 320, 140, 0.05, 0.4]], { gain: 0.3 });
sfx('crit', [['n', 6500, 1200, 0.1, 0.9], ['sq', 760, 190, 0.1, 0.5], ['sin', 1900, 1400, 0.12, 0.4]], { drive: 1.6, gain: 0.45 });
sfx('die', [['sq', 420, 90, 0.13, 0.5], ['n', 2600, 500, 0.14, 0.8]], { gain: 0.36 });
sfx('bigdie', [['sin', 160, 36, 0.5, 1.1], ['n', 2400, 200, 0.5, 0.9], ['sq', 220, 50, 0.3, 0.3]], { drive: 2, gain: 0.7 });
sfx('boom', [['sin', 130, 34, 0.42, 1.2], ['n', 3600, 180, 0.45, 1.1]], { drive: 2.4, gain: 0.66 });
sfx('hurt', [['saw', 330, 90, 0.2, 0.7], ['n', 1700, 500, 0.14, 0.7]], { drive: 1.7, gain: 0.66 });
sfx('dash', [['n', 900, 7000, 0.2, 1, 0, 0.03, 2.6, { hp: 0.2 }], ['tri', 260, 900, 0.16, 0.4]], { gain: 0.5 });
sfx('xp', [['sin', 1320, 1980, 0.07, 0.7], ['tri', 2640, 3300, 0.05, 0.2]], { gain: 0.24 });
sfx('coin', [['sq', N(83), N(83), 0.05, 0.4], ['sq', N(88), N(88), 0.18, 0.4, 0.05]], { gain: 0.32 });
sfx('heal', arp('sin', [N(72), N(76), N(79), N(84)], 0.05, 0.3, 0.6), { gain: 0.5 });
sfx('levelup', [...arp('saw', [N(60), N(64), N(67), N(72), N(76)], 0.055, 0.34, 0.35), ...arp('sin', [N(72), N(76), N(79), N(84), N(88)], 0.055, 0.5, 0.5, { fm: [2, 1.5] })], { gain: 0.66 });
sfx('card', [['n', 2600, 6500, 0.1, 0.4], ...arp('sin', [N(79), N(86)], 0.06, 0.3, 0.6, { fm: [3, 1] })], { gain: 0.55 });
sfx('chest', [...arp('sq', [N(67), N(71), N(74), N(79), N(83), N(86)], 0.06, 0.22, 0.3), ['n', 7000, 9000, 0.5, 0.15]], { gain: 0.55 });
sfx('evolve', [['saw', 110, 880, 0.7, 0.45, 0, 0.05, 1.2], ...arp('sin', [N(72), N(79), N(84), N(91)], 0.09, 0.8, 0.5, { fm: [2, 2] }), ['sin', 90, 40, 0.6, 1, 0.65]], { drive: 1.4, gain: 0.75 });
sfx('warn', [['sq', 440, 440, 0.16, 0.5, 0, 0.005, 1], ['sq', 440, 440, 0.16, 0.5, 0.26, 0.005, 1], ['sq', 440, 440, 0.16, 0.5, 0.52, 0.005, 1], ['sin', 60, 50, 0.8, 0.8]], { gain: 0.5 });
sfx('roar', [['saw', 120, 48, 1.1, 0.9, 0, 0.08, 2, { vib: [27, 0.14] }], ['saw', 176, 66, 1.0, 0.5, 0, 0.08, 2, { vib: [33, 0.1] }], ['n', 1500, 300, 1.1, 0.8, 0, 0.05, 2.2, { trem: 30 }]], { drive: 2.6, gain: 0.85 });
sfx('bossdown', [['sin', 150, 26, 1.4, 1.4], ['n', 4200, 110, 1.5, 1.2], ['saw', 330, 34, 1.0, 0.4], ['n', 5000, 300, 0.5, 0.8, 0.35], ['sin', 110, 30, 0.7, 1, 0.4]], { drive: 2.4, gain: 0.9 });
sfx('absorb', [['saw', 70, 560, 1.2, 0.4, 0, 0.3, 0.6, { vib: [9, 0.03] }], ['sin', 220, 1760, 1.2, 0.5, 0, 0.3, 0.6, { fm: [1.5, 2] }], ...arp('sin', [N(69), N(76), N(81), N(88)], 0.0, 1.0, 0.45, { fm: [2, 1.5] }).map((l) => { l[5] = 1.15; return l; }), ['sin', 80, 34, 0.9, 1.2, 1.15], ['n', 6000, 400, 0.7, 0.5, 1.15]], { drive: 1.4, gain: 0.85 });
sfx('fusion', [['saw', 220, 880, 0.35, 0.4, 0, 0.05, 1.5], ...arp('sin', [N(74), N(81), N(86)], 0.05, 0.7, 0.5, { fm: [1.5, 3] }), ['sin', 120, 40, 0.6, 1, 0.3], ['n', 5000, 600, 0.5, 0.6, 0.3]], { drive: 1.6, gain: 0.8 });
sfx('ult', [['saw', 55, 220, 0.5, 0.6, 0, 0.1, 0.8], ['sin', 160, 28, 1.2, 1.4, 0.45], ['n', 6500, 150, 1.2, 1.1, 0.45], ['saw', 880, 110, 0.8, 0.3, 0.45]], { drive: 2.2, gain: 0.92 });
sfx('apoc', [['saw', 55, 110, 1.6, 0.6, 0, 0.2, 1, { vib: [6, 0.02] }], ...arp('saw', [N(45), N(52), N(57), N(60), N(64), N(69)], 0.12, 1.2, 0.3), ['sin', 110, 30, 1.2, 1.2, 0.7], ['n', 5000, 200, 1.1, 0.8, 0.7]], { drive: 2, gain: 0.92 });
sfx('combo', arp('sq', [N(79), N(84)], 0.05, 0.14, 0.4), { gain: 0.32 });
sfx('victory', [...[[0, [60, 64, 67]], [0.18, [60, 64, 67]], [0.36, [60, 64, 67]], [0.54, [65, 69, 72]], [0.9, [67, 71, 74]], [1.26, [72, 76, 79, 84]]].flatMap(([t, ns]) => ns.flatMap((m) => [['saw', N(m), N(m), t > 1.2 ? 1.6 : 0.34, 0.2, t, 0.01, 2.2, { vib: [5, 0.004] }], ['sq', N(m - 12), N(m - 12), t > 1.2 ? 1.4 : 0.3, 0.12, t, 0.01, 2.5]])), ['sin', 120, 45, 0.5, 0.8, 1.26]], { gain: 0.8 });
sfx('defeat', [[0, [57, 60, 64]], [0.4, [55, 59, 62]], [0.8, [53, 56, 60]], [1.3, [45, 52, 57, 60]]].flatMap(([t, ns]) => ns.map((m) => ['saw', N(m), N(m) * 0.985, t > 1.2 ? 1.6 : 0.5, 0.22, t, 0.02, 2, { vib: [5, 0.006] }])), { gain: 0.7 });
sfx('p_nova', [['sin', 1100, 110, 0.6, 0.8, 0, 0.004, 2.5, { fm: [2, 3] }], ['n', 5500, 400, 0.5, 0.8], ['sin', 130, 40, 0.5, 1]], { drive: 1.6, gain: 0.78 });
sfx('p_barrier', [['sin', 330, 660, 0.6, 0.7, 0, 0.05, 2, { fm: [1.5, 1.5] }], ['tri', 495, 990, 0.6, 0.5, 0.05, 0.05, 2], ['n', 7000, 9000, 0.4, 0.12]], { gain: 0.65 });
sfx('p_titanfist', [['n', 700, 2600, 0.28, 0.5, 0, 0.1, 0.6], ['sin', 150, 28, 0.8, 1.6, 0.28], ['n', 3000, 130, 0.7, 1.2, 0.28], ['sq', 92, 38, 0.3, 0.6, 0.28]], { drive: 2.6, gain: 0.92 });
sfx('p_inferno', [['n', 500, 3600, 0.9, 1.2, 0, 0.06, 2.2, { trem: 17 }], ['saw', 90, 45, 0.8, 0.5], ['sin', 120, 38, 0.5, 1]], { drive: 2, gain: 0.8 });
sfx('p_thunder', [['n', 9000, 350, 0.9, 1.5, 0, 0.001, 4, { trem: 42 }], ['saw', 1500, 60, 0.3, 0.6], ['sin', 95, 32, 0.8, 1, 0.05]], { drive: 3, gain: 0.85 });
sfx('p_gravity', [['sin', 220, 34, 1.1, 1.2, 0, 0.1, 1.4, { vib: [7, 0.12] }], ['saw', 110, 30, 1.0, 0.4, 0, 0.1, 1.6], ['n', 900, 180, 1.0, 0.6, 0, 0.15, 1.6]], { drive: 1.5, gain: 0.82 });
sfx('p_time', [['sin', 1760, 220, 0.9, 0.5, 0, 0.01, 1.6, { fm: [3.01, 2] }], ...[0, 0.2, 0.36, 0.5].map((t) => ['n', 7000, 5000, 0.03, 0.9, t]), ['tri', 440, 55, 1.0, 0.6]], { gain: 0.72 });
sfx('p_dragon', [['saw', 82, 300, 0.45, 0.7, 0, 0.08, 0.8, { vib: [23, 0.1] }], ['saw', 300, 58, 0.9, 0.8, 0.4, 0.02, 2, { vib: [29, 0.13] }], ['n', 2600, 420, 1.0, 1, 0.35, 0.05, 2]], { drive: 2.4, gain: 0.88 });
sfx('p_warp', [['sin', 1500, 90, 0.3, 0.8, 0, 0.01, 2, { fm: [0.5, 4] }], ['sin', 90, 1300, 0.26, 0.7, 0.2, 0.02, 2, { fm: [0.5, 4] }], ['n', 700, 6000, 0.4, 0.5, 0, 0.1, 2]], { gain: 0.7 });
sfx('p_soul', [...[0, 0.12, 0.24].map((t, i) => ['sin', 440 * (1 + i * 0.25), 660 * (1 + i * 0.25), 0.7, 0.5, t, 0.12, 2, { vib: [6, 0.03] }]), ['n', 1300, 3300, 0.8, 0.5, 0, 0.2, 2]], { gain: 0.68 });
sfx('p_plasma', [0, 0.1, 0.19, 0.27, 0.36, 0.46].flatMap((t, i) => [['pul', 1700 + i * 130, 220, 0.17, 0.4, t], ['n', 5000, 700, 0.15, 0.6, t + 0.07]]), { drive: 1.6, gain: 0.7 });
sfx('p_core', [['saw', 40, 330, 0.8, 0.6, 0, 0.3, 0.4], ['n', 400, 8000, 0.8, 0.5, 0, 0.4, 0.3], ['sin', 180, 22, 1.6, 1.8, 0.8], ['n', 7500, 90, 1.7, 1.5, 0.8], ['saw', 660, 40, 1.0, 0.4, 0.8]], { drive: 2.6, gain: 0.95 });
sfx('laser', [['saw', 330, 300, 0.6, 0.6, 0, 0.02, 1.6, { vib: [38, 0.04] }], ['n', 4200, 2600, 0.6, 0.4, 0, 0.02, 1.8]], { drive: 1.6, gain: 0.5 });
sfx('slam', [['sin', 125, 30, 0.5, 1.5], ['n', 1900, 130, 0.4, 1]], { drive: 2.2, gain: 0.72 });
sfx('teleport', [['sin', 260, 1500, 0.18, 0.7, 0, 0.02, 2, { fm: [0.5, 3] }], ['n', 2600, 6200, 0.16, 0.4]], { gain: 0.42 });

// ── Music ───────────────────────────────────────────────────────────────
const M = 44100, PAD = 0.5; const loops = {};
function song(name, { bpm, root, prog, scale, bars = 16, drums, lead, energy = 1, sd = 1 }) {
  seed = sd * 9973; const beat = 60 / bpm, bar = beat * 4, len = bars * bar, n = Math.round(len * M), L = new Float32Array(n), R = new Float32Array(n);
  const wet = new Float32Array(n);
  const add = (t, dur, vol, pan, fn, send = 0) => { const s0 = Math.round(t * M), k = Math.round(dur * M), l = vol * Math.cos((pan + 1) * Math.PI / 4) * 1.3, r = vol * Math.sin((pan + 1) * Math.PI / 4) * 1.3; for (let i = 0; i < k; i++) { const v = fn(i / M, i / k), j = (s0 + i) % n; L[j] += v * l; R[j] += v * r; wet[j] += v * vol * send; } };
  // instruments: every note wraps around the loop point so the seam is inaudible
  const synth = (t, m, dur, vol, pan, { type = 'saw', cut = 3000, env = 3, det = 0.006, att = 0.005, rel = 0.08, send = 0.2, sub = 0, vib = 0 }) => { const f = N(m), d = dur + rel; let a = rnd(), b = rnd(), c = rnd(), z = 0, y = 0; add(t, d, vol, pan, (s) => { const vv = vib ? 1 + Math.sin(s * TAU * 5.2) * vib * Math.min(1, s * 3) : 1; a += (f * vv) / M; b += (f * vv * (1 + det)) / M; c += (f * vv * (1 - det)) / M; let v = (osc[type](a) + osc[type](b) + osc[type](c)) / 3 + (sub ? Math.sin(a * Math.PI) * sub : 0); const k = Math.min(0.9, (TAU * (cut * (0.35 + 0.65 * Math.exp(-s * env)))) / M); z += k * (v - z); y += k * (z - y); return y * Math.min(1, s / att) * (s > dur ? Math.max(0, 1 - (s - dur) / rel) : 1); }, send); };
  const kick = (t, v = 1) => { let p = 0; add(t, 0.28, 0.95 * v, 0, (s, q) => { p += (46 + 150 * Math.exp(-s * 34)) / M; return Math.sin(p * TAU) * Math.exp(-s * 13) * (1 - q) + (s < 0.004 ? (rnd() - 0.5) * 0.8 : 0); }); };
  const snare = (t, v = 1) => { let h = 0; add(t, 0.22, 0.5 * v, 0.05, (s, q) => { const w = rnd() * 2 - 1; h += 0.35 * (w - h); return ((w - h) * Math.exp(-s * 17) + Math.sin(s * TAU * 195) * Math.exp(-s * 28) * 0.8) * (1 - q); }, 0.25); };
  const hat = (t, v = 1, open = false) => { let h = 0; add(t, open ? 0.2 : 0.05, 0.16 * v, 0.35, (s, q) => { const w = rnd() * 2 - 1; h += 0.75 * (w - h); return (w - h) * 1.7 * Math.exp(-s * (open ? 14 : 60)) * (1 - q); }); };
  const tom = (t, f, v) => { let p = 0; add(t, 0.35, 0.6 * v, f > 110 ? -0.3 : 0.3, (s, q) => { p += (f * (1 + Math.exp(-s * 20))) / M; return Math.sin(p * TAU) * Math.exp(-s * 9) * (1 - q); }, 0.2); };
  const deg = (d) => { const o = Math.floor(d / scale.length); return root + 12 * o + scale[((d % scale.length) + scale.length) % scale.length]; };
  // two-bar call and response motif, varied over the form (A A' B A'')
  const mk = () => { const out = []; let p = 0, d = [0, 2, 4][Math.floor(rnd() * 3)] + 7; while (p < 32) { const l = [2, 2, 3, 4, 6][Math.floor(rnd() * 5)]; if (rnd() > 0.16) out.push([p, l, d]); d += [-2, -1, -1, 1, 1, 2, 3][Math.floor(rnd() * 7)]; d = Math.max(4, Math.min(14, d)); p += l; } return out; };
  const Am = mk(), Bm = mk();
  for (let b = 0; b < bars; b++) {
    const t0 = b * bar, ch = prog[b % prog.length], sect = Math.floor(b / 4) % 4, s16 = beat / 4, B = sect === 2, fill = b % 4 === 3;
    const tri = [ch, ch + 2, ch + 4];
    for (const k of tri) synth(t0, deg(k), bar * 0.96, 0.075, (k - ch - 2) * 0.35, { cut: B ? 2600 : 1500, env: 0.4, att: 0.09, rel: 0.25, det: 0.011, send: 0.6 });
    const bass = drums === 'menu' ? [0, 6, 8, 14] : drums === 'boss' ? [0, 2, 3, 4, 6, 8, 10, 11, 12, 14] : [0, 2, 4, 6, 8, 10, 12, 14];
    bass.forEach((q, i) => synth(t0 + q * s16, deg(ch) - 24 + (i % 4 === 3 && drums !== 'menu' ? 12 : 0), s16 * (drums === 'menu' ? 3 : 1.4), 0.3, 0, { type: 'saw', cut: 900 * energy, env: 9, sub: 0.7, det: 0.004, send: 0, rel: 0.03 }));
    for (let q = 0; q < 16; q += drums === 'menu' ? 2 : 1) { if (drums !== 'menu' && !B && q % 4 === 1 && sect === 0) continue; const a = [0, 2, 4, 7, 4, 2, 9, 7][(q + b) % 8]; synth(t0 + q * s16, deg(ch + a) + 12, s16 * 0.6, 0.06, q % 2 ? 0.55 : -0.55, { type: 'pul', cut: 4200, env: 14, det: 0.002, send: 0.45, rel: 0.05 }); }
    if (lead && (b % 2 === 0) && !(sect === 0 && name === 'menu')) for (const [p, l, d] of B ? Bm : Am) { const t = t0 + p * s16; if (sect === 1 && p > 24) continue; synth(t, deg(d + (ch > 3 ? ch - 7 : ch) * 0) + (sect === 3 ? 12 : 0), l * s16 * 0.85, sect === 3 ? 0.085 : 0.125, 0.1, { type: lead, cut: 5200, env: 1.6, det: 0.007, send: 0.5, vib: 0.006, rel: 0.12 }); if (energy > 1.05) synth(t, deg(d - 2), l * s16 * 0.8, 0.06, -0.3, { type: 'saw', cut: 3200, env: 2, send: 0.3 }); }
    if (drums === 'menu') { if (b >= 4) { kick(t0, 0.8); kick(t0 + beat * 2.5, 0.6); snare(t0 + beat * 2, 0.55); for (let q = 0; q < 8; q++) hat(t0 + q * beat / 2, q % 2 ? 0.9 : 0.5); } else { tom(t0, 82, 1); tom(t0 + beat * 1.5, 98, 0.7); tom(t0 + beat * 3, 82, 0.8); } }
    else if (drums === 'four') { for (let q = 0; q < 4; q++) { kick(t0 + q * beat); hat(t0 + (q + 0.5) * beat, 1.2, true); hat(t0 + (q + 0.25) * beat, 0.6); hat(t0 + (q + 0.75) * beat, 0.6); } snare(t0 + beat); snare(t0 + beat * 3); }
    else if (drums === 'break') { for (const q of [0, 6, 10]) kick(t0 + q * s16); if (B) kick(t0 + 14 * s16, 0.8); for (const q of [4, 12]) snare(t0 + q * s16); snare(t0 + 7 * s16, 0.3); snare(t0 + 9 * s16, 0.3); for (let q = 0; q < 16; q += 2) hat(t0 + q * s16, q % 4 ? 1.1 : 0.7, q === 14); }
    else { for (const q of B ? [0, 4, 8, 12] : [0, 2, 3, 8, 10, 11]) kick(t0 + q * s16); for (const q of [4, 12]) snare(t0 + q * s16, 1.15); for (let q = 0; q < 16; q++) hat(t0 + q * s16, q % 4 === 0 ? 1.2 : 0.6); if (b % 2) { tom(t0 + 13 * s16, 140, 0.9); tom(t0 + 14 * s16, 110, 0.9); tom(t0 + 15 * s16, 85, 1); } }
    if (fill && drums !== 'menu') for (let q = 12; q < 16; q++) snare(t0 + q * s16, 0.35 + (q - 12) * 0.14);
    if (b % 8 === 0) add(t0, 1.4, 0.3, -0.2, (s, q) => (rnd() * 2 - 1) * Math.exp(-s * 3.2) * (1 - q), 0.4);
  }
  // circular feedback delay as a stereo space
  const dl = Math.round(beat * 0.75 * M), fb = new Float32Array(n); for (let pass = 0; pass < 2; pass++) { let z = 0; for (let i = 0; i < n; i++) { z += 0.35 * (wet[i] + fb[(i - dl + n) % n] * 0.42 - z); fb[i] = z; } }
  let pk = 0; for (let i = 0; i < n; i++) { const j = (i - Math.round(dl * 0.5) + n) % n; L[i] = Math.tanh((L[i] + fb[(i - dl + n) % n] * 0.3) * 1.15); R[i] = Math.tanh((R[i] + fb[(j - dl + n) % n] * 0.3) * 1.15); pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
  // pre/post roll so mp3 padding never lands on the loop points
  const pad = Math.round(PAD * M), ex = (x) => { const o = new Float32Array(n + pad * 2); for (let i = 0; i < o.length; i++) o[i] = (x[(((i - pad) % n) + n) % n] / pk) * 0.86; return o; };
  const tmp = OUT + name + '.tmp.wav'; wav(tmp, [ex(L), ex(R)], M);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-b:a', '112k', OUT + name + '.mp3']); rmSync(tmp);
  loops[name] = { start: +(PAD).toFixed(5), end: +(PAD + n / M).toFixed(5) };
}
const minor = [0, 2, 3, 5, 7, 8, 10], harm = [0, 2, 3, 5, 7, 8, 11], phry = [0, 1, 3, 5, 7, 8, 10], dor = [0, 2, 3, 5, 7, 9, 10];
song('menu', { bpm: 92, root: 50, prog: [0, 5, 2, 6], scale: minor, drums: 'menu', lead: 'sq', sd: 3 });
song('battle1', { bpm: 138, root: 52, prog: [0, 0, 5, 6], scale: minor, drums: 'four', lead: 'sq', sd: 11 });
song('battle2', { bpm: 146, root: 50, prog: [0, 3, 5, 4], scale: dor, drums: 'break', lead: 'saw', sd: 21 });
song('battle3', { bpm: 152, root: 47, prog: [0, 5, 3, 4], scale: harm, drums: 'four', lead: 'pul', energy: 1.1, sd: 36 });
song('boss1', { bpm: 160, root: 48, prog: [0, 1, 0, 6], scale: phry, drums: 'boss', lead: 'saw', energy: 1.3, sd: 44 });
song('boss2', { bpm: 168, root: 45, prog: [0, 5, 1, 4], scale: harm, drums: 'boss', lead: 'sq', energy: 1.4, sd: 58 });
writeFileSync(OUT + 'loops.json', JSON.stringify(loops));
