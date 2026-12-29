export type Track = 'menu' | 'battle1' | 'battle2' | 'battle3' | 'boss1' | 'boss2';
export const SFX = ['ui', 'open', 'back', 'buy', 'error', 'blaster', 'gauntlets', 'repeater', 'cannon', 'shotgun', 'rockets', 'blade', 'reactor', 'hit', 'crit', 'die', 'bigdie', 'boom', 'hurt', 'dash', 'xp', 'coin', 'heal', 'levelup', 'card', 'chest', 'evolve', 'warn', 'roar', 'bossdown', 'absorb', 'fusion', 'ult', 'apoc', 'combo', 'victory', 'defeat', 'p_nova', 'p_barrier', 'p_titanfist', 'p_inferno', 'p_thunder', 'p_gravity', 'p_time', 'p_dragon', 'p_warp', 'p_soul', 'p_plasma', 'p_core', 'laser', 'slam', 'teleport'] as const;
export type Sfx = (typeof SFX)[number];
/** Encoder padding inside each mp3: loops are trimmed to the exact musical length, listed in audio/loops.json. */
interface LoopInfo { start: number; end: number }

export class AudioManager {
  ctx: AudioContext | null = null;
  private mg!: GainNode; private sg!: GainNode; private duck!: BiquadFilterNode;
  private buf = new Map<string, AudioBuffer>(); private loading = new Map<string, Promise<AudioBuffer | null>>();
  private loops: Record<string, LoopInfo> = {};
  private cur: { track: Track; src: AudioBufferSourceNode; g: GainNode } | null = null;
  private want: Track | null = null; private last = new Map<string, number>(); private voices = 0;
  music = 0.6; sfx = 0.8;

  /** Must run inside a user gesture on iOS. */
  unlock() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !document.hidden) void this.ctx.resume(); return; }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const c = (this.ctx = new AC({ latencyHint: 'interactive' }));
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(c.destination);
    this.mg = c.createGain(); this.sg = c.createGain(); this.duck = c.createBiquadFilter(); this.duck.type = 'lowpass'; this.duck.frequency.value = 20000;
    this.mg.connect(this.duck); this.duck.connect(comp); this.sg.connect(comp);
    this.volumes(this.music, this.sfx);
    void this.boot();
    document.addEventListener('visibilitychange', () => { if (!this.ctx) return; void (document.hidden ? this.ctx.suspend() : this.ctx.resume()); });
  }
  private async boot() {
    try { this.loops = await (await fetch('audio/loops.json')).json(); } catch { this.loops = {}; }
    const w = this.want; if (w) { this.want = null; this.play(w); }
    for (const s of SFX) await this.fetch(s, `audio/${s}.wav`);
  }
  private fetch(key: string, url: string) {
    let p = this.loading.get(key);
    if (!p) {
      p = (async () => { try { const r = await fetch(url); if (!r.ok) return null; const b = await this.ctx!.decodeAudioData(await r.arrayBuffer()); this.buf.set(key, b); return b; } catch { this.loading.delete(key); return null; } })();
      this.loading.set(key, p);
    }
    return p;
  }
  volumes(m: number, s: number) { this.music = m; this.sfx = s; if (this.ctx) { this.mg.gain.setTargetAtTime(m * 0.55, this.ctx.currentTime, 0.05); this.sg.gain.setTargetAtTime(s * 0.8, this.ctx.currentTime, 0.02); } }
  /** Muffles the score while cards or the pause menu are open. */
  muffle(on: boolean) { if (this.ctx) this.duck.frequency.setTargetAtTime(on ? 700 : 20000, this.ctx.currentTime, 0.12); }
  play(t: Track) {
    if (this.want === t && this.cur?.track === t) return;
    this.want = t; if (!this.ctx) return;
    void this.fetch(t, `audio/${t}.mp3`).then((b) => {
      if (!b || this.want !== t || this.cur?.track === t) return;
      const c = this.ctx!, now = c.currentTime;
      if (this.cur) { const o = this.cur; o.g.gain.setTargetAtTime(0, now, 0.25); o.src.stop(now + 1.5); }
      const src = c.createBufferSource(), g = c.createGain(), L = this.loops[t];
      src.buffer = b; src.loop = true; if (L) { src.loopStart = L.start; src.loopEnd = Math.min(b.duration, L.end); }
      g.gain.value = 0; g.gain.setTargetAtTime(1, now, 0.3); src.connect(g); g.connect(this.mg); src.start(now, L?.start ?? 0);
      this.cur = { track: t, src, g };
    });
  }
  /** Tempo rises slightly with intensity (0..1): the dynamic part of the score. */
  intensity(k: number) { if (this.ctx && this.cur) this.cur.src.playbackRate.setTargetAtTime(1 + k * 0.06, this.ctx.currentTime, 1); }
  fx(s: Sfx, vol = 1, rate = 1, gap = 0.04) {
    const c = this.ctx, b = this.buf.get(s); if (!c || !b || this.sfx <= 0 || c.state !== 'running') return;
    const n = c.currentTime; if (n - (this.last.get(s) ?? -1) < gap || this.voices > 26) return;
    this.last.set(s, n); this.voices++;
    const src = c.createBufferSource(), g = c.createGain(); src.buffer = b; src.playbackRate.value = rate * (0.95 + Math.random() * 0.1); g.gain.value = vol;
    src.connect(g); g.connect(this.sg); src.start(); src.onended = () => { this.voices--; };
  }
}
let vib = true;
export const setVibration = (v: boolean) => { vib = v; };
export const buzz = (p: number | number[]) => { if (vib) try { navigator.vibrate?.(p); } catch { /* unsupported */ } };
