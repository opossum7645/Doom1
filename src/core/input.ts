export type Action = 'dash' | 'special' | 'ult' | 'pause';
/** Multi-touch joystick + buttons + keyboard + gamepad. Reads pointers straight from the DOM for minimum latency. */
export class InputManager {
  x = 0; y = 0;
  enabled = false;
  onAction: (a: Action) => void = () => {};
  onStick: (sx: number, sy: number, dx: number, dy: number, on: boolean) => void = () => {};
  private pid = -1; private ox = 0; private oy = 0; private keys = new Set<string>();
  private pad: boolean[] = [];
  readonly radius = 56;

  constructor(surface: HTMLElement) {
    const opt = { passive: false } as const;
    surface.addEventListener('pointerdown', (e) => {
      if (!this.enabled || this.pid >= 0) return;
      e.preventDefault();
      this.pid = e.pointerId; this.ox = e.clientX; this.oy = e.clientY;
      try { surface.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
      this.onStick(this.ox, this.oy, 0, 0, true);
    }, opt);
    surface.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.pid) return;
      e.preventDefault();
      let dx = e.clientX - this.ox, dy = e.clientY - this.oy; const m = Math.hypot(dx, dy), R = this.radius;
      if (m > R * 1.5) { const k = (m - R * 1.5) / m; this.ox += dx * k; this.oy += dy * k; dx = e.clientX - this.ox; dy = e.clientY - this.oy; }
      const k = Math.min(1, m / R), n = m || 1, s = k < 0.16 ? 0 : k;
      this.x = (dx / n) * s; this.y = (dy / n) * s;
      this.onStick(this.ox, this.oy, (dx / n) * Math.min(m, R), (dy / n) * Math.min(m, R), true);
    }, opt);
    const up = (e: PointerEvent) => { if (e.pointerId === this.pid) this.release(); };
    surface.addEventListener('pointerup', up); surface.addEventListener('pointercancel', up); surface.addEventListener('lostpointercapture', up);
    addEventListener('keydown', (e) => {
      if (!this.enabled) return;
      if (/^Arrow|Space/.test(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      const a = ({ Space: 'dash', ShiftLeft: 'dash', KeyJ: 'dash', KeyE: 'special', KeyK: 'special', KeyQ: 'ult', KeyL: 'ult', KeyR: 'ult', Escape: 'pause', KeyP: 'pause' } as Record<string, Action>)[e.code];
      if (a) this.onAction(a);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    for (const ev of ['touchmove', 'gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(ev, (e) => { if (!(e.target as HTMLElement).closest?.('.scroll')) e.preventDefault(); }, opt);
  }
  release() { this.pid = -1; this.x = this.y = 0; this.onStick(0, 0, 0, 0, false); }
  reset() { this.keys.clear(); this.release(); }
  /** Movement vector, length <= 1. */
  vector(): [number, number] {
    const k = this.keys, h = (a: string, b: string) => (k.has(a) || k.has(b) ? 1 : 0);
    let x = this.x + h('KeyD', 'ArrowRight') - h('KeyA', 'ArrowLeft'), y = this.y + h('KeyS', 'ArrowDown') - h('KeyW', 'ArrowUp');
    const g = navigator.getGamepads?.()[0];
    if (g) {
      if (Math.hypot(g.axes[0], g.axes[1]) > 0.2) { x += g.axes[0]; y += g.axes[1]; }
      ([[0, 'dash'], [2, 'special'], [3, 'ult'], [9, 'pause']] as [number, Action][]).forEach(([b, a]) => { const p = !!g.buttons[b]?.pressed; if (p && !this.pad[b]) this.onAction(a); this.pad[b] = p; });
    }
    const m = Math.hypot(x, y); return m > 1 ? [x / m, y / m] : [x, y];
  }
}
