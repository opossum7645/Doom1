import { Ctx, INK, TAU, at, blob, core, ell, form, glow, limb, line, poly, seg, shade, shadow, svg } from './pen';

export type Crest = 'horns' | 'crown' | 'spikes' | 'fin' | 'halo' | 'antlers';
export interface HeroLook {
  armor: string; metal: string; cape: string; lining: string; trim: string; glow: string; crest: Crest;
}
export type HeroAnim = 'idle' | 'run' | 'cast' | 'dash';
const S = Math.sin, C = Math.cos;

/** Varkan, the Iron Sorcerer. Origin at the feet, ~165 units tall, facing right. t in [0,1). */
export function drawHero(c: Ctx, L: HeroLook, anim: HeroAnim, t: number, withShadow = true) {
  const w = t * TAU;
  const run = anim === 'run', cast = anim === 'cast', dash = anim === 'dash';
  const bob = run ? Math.abs(S(w)) * -5 : S(w) * 1.6;
  const lean = run ? 0.09 : dash ? 0.32 : cast ? -0.06 : 0;
  const sway = run ? -12 + S(w * 2) * 5 : dash ? -34 : S(w) * 4;
  if (withShadow) shadow(c, 34, 0);
  c.save();
  c.translate(0, bob);
  c.rotate(lean);

  // ── cape (back) ─────────────
  const flare = cast ? 20 : 0, f = (k: number) => S(w + k) * (run || dash ? 5 : 3);
  const hem = blob(
    -20, -96, 22, -96, 34, -70, 36 + flare + sway * 0.4, -34, 34 + flare + sway * 0.7 + f(0), -7,
    18 + sway + f(1), -12, 6 + sway + f(2), -3, -12 + sway + f(3), -11, -28 + sway + f(4), -2,
    -46 - flare + sway * 1.2 + f(5), -8, -50 - flare + sway, -38, -36, -76);
  form(c, hem, L.lining, { y: [-98, 0], hi: 0.1 });
  const outer = blob(
    -18, -98, -4, -96, -14, -70, -20 + sway * 0.4, -40, -22 + sway + f(4), -4, -30 + sway + f(4), -2,
    -48 - flare + sway * 1.2 + f(5), -7, -51 - flare + sway, -38, -38, -78);
  form(c, outer, L.cape, { y: [-98, 0] });
  seg(c, L.trim, 3, -24 + sway + f(4), -7, -46 - flare + sway * 1.2 + f(5), -12);
  // high collar behind the head
  form(c, svg('M-34 -92L-40 -128Q-24 -116 -8 -112L24 -112Q32 -118 44 -126L32 -90Z'), L.cape, { y: [-130, -90] });
  form(c, svg('M-26 -92L-32 -118Q-18 -108 0 -106L22 -107L36 -117L26 -90Z'), L.lining, { hi: 0, lw: 2 });

  // ── legs ─────────────
  const leg = (hx: number, ph: number, far: boolean) => {
    const sw = run ? S(w + ph) : dash ? (far ? 0.9 : -0.9) : 0, up = run ? Math.max(0, C(w + ph)) * 11 : 0;
    const fx = hx + sw * 15, fy = -7 - up - bob * 0.9, kx = (hx + fx) / 2 + 4, ky = -25 - up * 0.5;
    const m = far ? shade(L.metal, -0.25) : L.metal, a = far ? shade(L.armor, -0.25) : L.armor;
    form(c, limb(hx, -42, kx, ky, 9, 8), a, { d: 3 });
    form(c, limb(kx, ky, fx, fy, 8, 9), m, { y: [ky - 8, fy + 8], metal: true, d: 3 });
    form(c, svg(`M${fx - 11} ${fy + 7}Q${fx - 12} ${fy - 5} ${fx + 2} ${fy - 5}Q${fx + 17} ${fy - 2} ${fx + 18} ${fy + 7}Z`), a, { d: 3 });
    form(c, ell(kx + 1, ky - 1, 6), L.trim, { lw: 2.5, d: 2 });
  };
  // ── arms ─────────────
  const arm = (far: boolean) => {
    const s = far ? 1 : -1;
    let sx = far ? 26 : -26, sy = -84, ex: number, ey: number, hx: number, hy: number;
    if (cast) { ex = sx + s * 15; ey = -92; hx = sx + s * 25; hy = -122 + S(w) * 3; }
    else if (dash) { ex = sx - 14; ey = -68; hx = sx - 30; hy = -62; }
    else {
      const k = run ? S(w + (far ? 0 : Math.PI)) * 13 : S(w + 0.6) * 1.5;
      ex = sx + s * 9 + k * 0.4; ey = -64; hx = sx + s * 4 + 6 + k; hy = -46 - Math.abs(k) * 0.4;
    }
    const m = far ? shade(L.metal, -0.18) : L.metal, a = far ? shade(L.armor, -0.2) : L.armor;
    form(c, limb(sx, sy, ex, ey, 9, 8), a, { d: 3 });
    form(c, limb(ex, ey, hx, hy, 9, 12), m, { y: [Math.min(ey, hy) - 10, Math.max(ey, hy) + 10], metal: true, d: 3 });
    seg(c, L.trim, 4, ex + (hx - ex) * 0.35 - 7, ey + (hy - ey) * 0.35 + 3, ex + (hx - ex) * 0.35 + 7, ey + (hy - ey) * 0.35 - 3);
    if (cast) glow(c, hx, hy, 38, L.glow, 1);
    form(c, blob(hx - 13, hy - 9, hx + 2, hy - 14, hx + 14, hy - 8, hx + 14, hy + 8, hx + 2, hy + 14, hx - 12, hy + 9), a, { d: 4 });
    seg(c, INK, 2, hx + 3, hy + 9, hx + 11, hy + 6); seg(c, INK, 2, hx + 5, hy + 3, hx + 13, hy + 0);
    core(c, hx - 2, hy - 2, 5, L.glow, 2);
  };

  arm(true);
  leg(9, Math.PI, true);
  leg(-9, 0, false);

  // ── torso ─────────────
  form(c, svg('M-15 -48L-19 -24Q-10 -18 0 -20L4 -46Z'), L.cape, { d: 3 });
  form(c, svg('M2 -48L4 -20Q14 -18 21 -26L15 -48Z'), shade(L.cape, -0.15), { d: 3 });
  form(c, svg('M-29 -90Q0 -102 30 -90Q30 -66 17 -44L-15 -44Q-29 -66 -29 -90Z'), L.armor, { y: [-98, -42], d: 6 });
  // breast plates
  form(c, svg('M-25 -88Q-10 -96 2 -90L1 -72Q-10 -62 -21 -68Z'), L.metal, { y: [-96, -62], metal: true, d: 3, lw: 2.5 });
  form(c, svg('M8 -90Q20 -95 27 -88Q27 -74 22 -67Q12 -62 7 -72Z'), L.metal, { y: [-96, -62], metal: true, d: 3, lw: 2.5 });
  seg(c, shade(L.armor, -0.5), 2.5, -12, -58, -2, -54, 10, -58);
  seg(c, shade(L.armor, -0.5), 2.5, -11, -51, -1, -48, 9, -51);
  form(c, poly(-17, -49, 18, -49, 17, -40, -16, -40), L.trim, { d: 2, lw: 2.5 });
  form(c, poly(-5, -52, 8, -52, 11, -44, 2, -36, -7, -44), L.metal, { d: 2, lw: 2.5 });
  // arcane reactor
  form(c, poly(4, -92, 17, -84, 17, -70, 4, -62, -9, -70, -9, -84), L.trim, { d: 2 });
  core(c, 4, -77, 8 + S(w) * 0.8, L.glow, 2.5);
  line(c, poly(4, -83, 9, -74, -1, -74), 'rgba(255,255,255,.9)', 1.6);

  // ── head ─────────────
  const hy = run ? S(w * 2) * 1 : S(w - 0.7) * 0.8;
  c.save(); c.translate(3, hy);
  crest(c, L, false);
  form(c, svg('M-25 -116Q-26 -146 3 -148Q31 -146 30 -116Q30 -100 20 -92L4 -87L-14 -92Q-25 -100 -25 -116Z'), L.armor, { y: [-150, -88], d: 6 });
  // steel faceplate
  form(c, svg('M-15 -126L4 -120L28 -127Q30 -108 21 -96L6 -90L-8 -96Q-16 -108 -15 -126Z'), L.metal, { y: [-130, -88], metal: true, d: 4 });
  // one-piece "V" visor
  glow(c, 7, -114, 34, L.glow, 0.7);
  const visor = svg('M-13 -123L5 -114L27 -124L25 -113L7 -104.5L-9 -112Z');
  c.fillStyle = INK; c.fill(visor); line(c, visor, INK, 4);
  c.fillStyle = L.glow; c.fill(svg('M-11 -120.5L5 -111.5L25 -121L23.6 -114L7 -107L-7.5 -113.5Z'));
  c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(svg('M-5 -115.6L6 -110L21 -116.6L20 -114.6L7 -108.6L-4 -113.6Z'));
  // breather grille
  for (const x of [1, 6, 11]) seg(c, INK, 2, x, -99, x + (6 - x) * 0.12, -94);
  // brow crest
  form(c, svg('M-27 -124Q-24 -132 -4 -131L5 -121L16 -131Q28 -132 32 -124L26 -119L5 -113L-15 -119Z'), L.trim, { d: 2.5 });
  crest(c, L, true);
  core(c, 5, -127, 4.2, L.glow, 2);
  c.restore();

  leg; // legs drawn before torso on purpose
  // ── pauldrons ─────────────
  form(c, svg('M14 -88Q16 -104 32 -104Q48 -100 48 -82Q34 -76 22 -78Z'), shade(L.metal, -0.1), { y: [-106, -76], metal: true, d: 3 });
  form(c, poly(34, -102, 50, -114, 45, -92), L.trim, { d: 2, lw: 2.5 });
  arm(false);
  form(c, svg('M-14 -90Q-16 -108 -34 -107Q-52 -102 -51 -82Q-38 -74 -22 -77Z'), L.metal, { y: [-108, -74], metal: true, d: 4 });
  form(c, poly(-36, -105, -54, -120, -50, -94), L.trim, { d: 2, lw: 2.5 });
  seg(c, L.trim, 3.5, -46, -83, -34, -79, -22, -81);
  c.restore();
}

function crest(c: Ctx, L: HeroLook, front: boolean) {
  const T = L.trim;
  switch (L.crest) {
    case 'horns':
      if (!front) form(c, svg('M22 -138Q42 -142 40 -172Q54 -146 32 -124Z'), shade(T, -0.18), { d: 3 });
      else { form(c, svg('M-16 -136Q-40 -142 -40 -174Q-58 -144 -25 -120Z'), T, { d: 3 }); form(c, svg('M1 -131L5 -160L10 -131Z'), T, { d: 2 }); }
      break;
    case 'crown':
      if (front) { form(c, poly(-26, -130, -32, -158, -16, -146, -10, -166, 2, -148, 6, -174, 12, -148, 24, -164, 26, -146, 40, -156, 31, -130, 5, -124), T, { y: [-172, -124], d: 3 }); core(c, 5, -146, 3.5, L.glow, 2); }
      break;
    case 'spikes':
      if (!front) { for (const [x, y, r] of [[-18, -140, -0.5], [-4, -147, -0.18], [12, -147, 0.16], [25, -139, 0.5]]) at(c, x, y, r, () => form(c, poly(-7, 6, 0, -30, 7, 6), T, { d: 2 })); }
      break;
    case 'fin':
      if (front) { form(c, svg('M-28 -122Q-30 -172 10 -172Q4 -158 8 -146L6 -130L0 -130Q-4 -148 -18 -142Q-24 -136 -28 -122Z'), T, { y: [-172, -122], d: 3 }); seg(c, L.glow, 2.5, -22, -140, -14, -156, 2, -164); }
      break;
    case 'halo':
      if (!front) {
        glow(c, 3, -134, 58, L.glow, 0.5); line(c, ell(3, -136, 38), INK, 9); line(c, ell(3, -136, 38), T, 5);
        for (let i = 0; i < 9; i++) { const a = -Math.PI + (i * Math.PI) / 8; at(c, 3 + C(a) * 40, -136 + S(a) * 40, a + Math.PI / 2, () => form(c, poly(-4, 3, 0, i % 2 ? -10 : -19, 4, 3), T, { d: 1.5, lw: 2 })); }
      } else form(c, poly(-3, -131, 5, -158, 13, -131), T, { d: 2 });
      break;
    case 'antlers':
      if (!front) form(c, svg('M22 -138L34 -150L32 -170L40 -158L50 -176L48 -154L60 -156L42 -136L30 -124Z'), shade(T, -0.18), { d: 2 });
      else { form(c, svg('M-16 -138L-30 -150L-28 -172L-37 -160L-48 -178L-45 -154L-60 -156L-40 -134L-24 -122Z'), T, { d: 2 }); form(c, svg('M1 -131L5 -156L10 -131Z'), T, { d: 2 }); }
  }
}
