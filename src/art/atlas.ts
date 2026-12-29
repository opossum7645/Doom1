import Phaser from 'phaser';
import { Ctx, TAU, canvas } from './pen';
import { ENEMY_ART, ENEMY_BOX } from './enemies';
import { BOSS_ART, BOSS_BOX } from './bosses';
import { FX_ART, WEAPON_ART, drawBoom } from './fx';
import { drawHero, type HeroAnim, type HeroLook } from './hero';
import { WORLD_LOOK, drawGround, drawProp } from './worlds';
import type { BossId, FamilyId, WeaponId, WorldId } from '../data/types';

/** Texture pixels per world unit, decided by the graphics profile. */
export let RES = 1.5;
export const setRes = (r: number) => { RES = r; };
export const LOOP = 6, HERO_LOOP = 10;
export const HERO_FRAMES: Record<HeroAnim, number> = { idle: HERO_LOOP, run: HERO_LOOP, cast: 3, dash: 1 };

interface Entry { name: string; w: number; h: number; ax: number; ay: number; draw: (c: Ctx) => void }
/** Shelf packer: draws every entry on one canvas and registers frames with their own pivot. */
function pack(scene: Phaser.Scene, key: string, list: Entry[], res: number, width = 2048) {
  const pad = 3, items = list.map((e) => ({ e, w: Math.ceil(e.w * res) + pad * 2, h: Math.ceil(e.h * res) + pad * 2, x: 0, y: 0 })).sort((a, b) => b.h - a.h);
  let x = 0, y = 0, row = 0;
  for (const i of items) { if (x + i.w > width) { x = 0; y += row; row = 0; } i.x = x; i.y = y; x += i.w; row = Math.max(row, i.h); }
  const [cv, c] = canvas(width, y + row);
  for (const i of items) {
    c.save(); c.beginPath(); c.rect(i.x, i.y, i.w, i.h); c.clip();
    c.translate(i.x + pad + i.e.ax * res, i.y + pad + i.e.ay * res); c.scale(res, res); i.e.draw(c); c.restore();
  }
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const t = scene.textures.addCanvas(key, cv)!;
  for (const i of items) { const f = t.add(i.e.name, 0, i.x, i.y, i.w, i.h)!; f.customPivot = true; f.pivotX = (pad + i.e.ax * res) / i.w; f.pivotY = (pad + i.e.ay * res) / i.h; }
  return t;
}

export function buildCore(scene: Phaser.Scene) {
  const mobs: Entry[] = [];
  for (const id in ENEMY_ART) {
    const [hw, up, dn] = ENEMY_BOX[id as FamilyId], d = ENEMY_ART[id as FamilyId];
    for (let i = 0; i <= LOOP; i++) mobs.push({ name: id + i, w: hw * 2, h: up + dn, ax: hw, ay: up, draw: (c) => (i < LOOP ? d(c, (i / LOOP) * TAU, 0) : d(c, 0.6, 1)) });
  }
  pack(scene, 'mobs', mobs, RES);
  const fx: Entry[] = Object.entries(FX_ART).map(([name, [w, h, draw]]) => ({ name, w, h, ax: w / 2, ay: h / 2, draw }));
  for (let i = 0; i < 6; i++) fx.push({ name: 'boom' + i, w: 150, h: 150, ax: 75, ay: 75, draw: (c) => drawBoom(c, i) });
  for (const id in WEAPON_ART) for (const e of [false, true]) fx.push({ name: `w_${id}${e ? '_e' : ''}`, w: 116, h: 80, ax: 54, ay: 40, draw: (c) => WEAPON_ART[id as WeaponId](c, e) });
  pack(scene, 'fx', fx, RES);
  digits(scene);
}
export function buildHero(scene: Phaser.Scene, look: HeroLook, key = 'hero') {
  const L: Entry[] = [];
  (Object.keys(HERO_FRAMES) as HeroAnim[]).forEach((a) => { for (let i = 0; i < HERO_FRAMES[a]; i++) L.push({ name: a + i, w: 210, h: 215, ax: 105, ay: 195, draw: (c) => drawHero(c, look, a, i / HERO_FRAMES[a]) }); });
  pack(scene, key, L, Math.max(1, RES * 0.85), 2048);
}
export function buildBoss(scene: Phaser.Scene, id: BossId) {
  const [hw, up, dn] = BOSS_BOX, d = BOSS_ART[id], L: Entry[] = [];
  for (const r of [0, 1]) { for (let i = 0; i < LOOP; i++) L.push({ name: `${r}_${i}`, w: hw * 2, h: up + dn, ax: hw, ay: up, draw: (c) => d(c, (i / LOOP) * TAU, 0, !!r) }); for (const i of [0.5, 1]) L.push({ name: `${r}_a${i === 1 ? 1 : 0}`, w: hw * 2, h: up + dn, ax: hw, ay: up, draw: (c) => d(c, 1, i, !!r) }); }
  pack(scene, 'boss', L, Math.min(1.25, RES), 2048);
}
const live: WorldId[] = [];
export function buildWorld(scene: Phaser.Scene, id: WorldId) {
  if (!scene.textures.exists('ground_' + id)) {
    scene.textures.addCanvas('ground_' + id, drawGround(id));
    const L = WORLD_LOOK[id];
    pack(scene, 'props_' + id, L.props.map((k, i) => ({ name: 'p' + i, w: 150, h: 180, ax: 75, ay: 162, draw: (c: Ctx) => drawProp(c, k, L, i) })), RES, 1024);
  }
  const i = live.indexOf(id); if (i >= 0) live.splice(i, 1); live.push(id);
}
/** Frees ground textures no longer on screen; keeps the latest two. */
export function trimWorlds(scene: Phaser.Scene) { while (live.length > 2) { const id = live.shift()!; scene.textures.remove('ground_' + id); scene.textures.remove('props_' + id); } }

export const DIGITS = '0123456789!+-KM ';
function digits(scene: Phaser.Scene) {
  if (scene.textures.exists('digits')) return;
  const W = 30, H = 44, [cv, c] = canvas(W * DIGITS.length, H);
  c.font = '38px "Germania One", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  [...DIGITS].forEach((ch, i) => { const x = W * i + W / 2, y = H / 2 + 2; c.lineWidth = 9; c.strokeStyle = '#0e1230'; c.strokeText(ch, x, y); c.fillStyle = '#fff'; c.fillText(ch, x, y); });
  scene.textures.addCanvas('digits', cv);
  scene.cache.bitmapFont.add('digits', Phaser.GameObjects.RetroFont.Parse(scene, { image: 'digits', width: W, height: H, chars: DIGITS, charsPerRow: DIGITS.length, 'offset.x': 0, 'offset.y': 0, 'spacing.x': 0, 'spacing.y': 0, lineSpacing: 0 } as Phaser.Types.GameObjects.BitmapText.RetroFontConfig));
}
