import type Phaser from 'phaser';
import type { BossId, Element, FamilyId } from '../data/types';
import type { BossDef, EnemyDef } from '../data/content';
type Img = Phaser.GameObjects.Image;
export interface BossRt { def: BossDef; phase: 1 | 2; script: Generator<number, void, void> | null; wait: number; idx: number; inv: number; rest: number; id: BossId }
export interface Enemy {
  on: boolean; uid: number; fam: FamilyId; def: EnemyDef; boss: BossRt | null; img: Img; mark: Img;
  x: number; y: number; vx: number; vy: number; kx: number; ky: number; r: number; hp: number; max: number; dmg: number; spd: number; armor: number;
  face: number; anim: number; frame: string; state: number; st: number; cd: number; p: number; q: number; atk: number;
  flash: number; burn: number; burnD: number; shock: number; slow: number; stun: number; buff: number; pend: number;
  mini: boolean; alpha: number; scale: number; born: number; cloneT: number;
}
export interface Shot {
  on: boolean; img: Img; x: number; y: number; vx: number; vy: number; r: number; dmg: number; life: number; pierce: number; el: Element; foe: boolean;
  homing: number; target: Enemy | null; boom: number; knock: number; bounce: number; hits: number[]; spin: number; tint: number; trail: number; tt: number; burn: number; heal: number; size: number; accel: number;
}
export interface Zone {
  on: boolean; shape: 'circle' | 'line' | 'ring'; x: number; y: number; r: number; ang: number; len: number; w: number; warn: number; t: number; dur: number; dmg: number;
  foe: boolean; ally: boolean; tick: number; acc: number; el: Element; col: number; follow: { x: number; y: number } | null; spin: number; grow: number; fire: (() => void) | null; fired: boolean; hits: Set<number>; hitP: boolean; quiet: boolean;
}
