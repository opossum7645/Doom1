// Injected in the page by tests/qa.mjs. Plays the real game through its public controls, faster than real time.
window.BOT = {
  steer(b) {
    const p = b.player, I = b.input2; let x = 0, y = 0;
    for (const e of b.enemies.list) { if (!e.on) continue; const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, R = 130 + e.r * 1.5; if (d < R) { const k = (1 - d / R) * (e.boss ? 3 : 1.4); x += (dx / d) * k; y += (dy / d) * k; } }
    for (const s of b.shots.list) { if (!s.on || !s.foe) continue; const dx = p.x - s.x, dy = p.y - 34 - s.y, d = Math.hypot(dx, dy) || 1; if (d < 110) { const l = Math.hypot(s.vx, s.vy) || 1, c = (dx * -s.vy + dy * s.vx) / l > 0 ? 1 : -1; x += (-s.vy / l) * c * 1.5; y += (s.vx / l) * c * 1.5; } }
    let danger = false;
    for (const z of b.zones.list) { if (!z.on || !z.foe) continue; if (z.shape === 'circle') { const dx = p.x - z.x, dy = p.y - z.y, d = Math.hypot(dx, dy) || 1; if (d < z.r + 40) { x += (dx / d) * 2.5; y += (dy / d) * 2.5; if (z.warn - z.t < 0.3 && d < z.r) danger = true; } } else if (z.shape === 'line') { const c = Math.cos(z.ang), s = Math.sin(z.ang), q = -(p.x - z.x) * s + (p.y - z.y) * c, l = (p.x - z.x) * c + (p.y - z.y) * s; if (l > -30 && l < z.len && Math.abs(q) < z.w / 2 + 50) { const k = q >= 0 ? 1 : -1; x += -s * k * 2.5; y += c * k * 2.5; } } else if (Math.abs(Math.hypot(p.x - z.x, p.y - z.y) - z.r) < 60 && z.grow > 0) danger = true; }
    let g = null, gd = 1e9; for (const q of b.pickups.list) { if (!q.on) continue; const d = Math.hypot(q.x - p.x, q.y - p.y) * (q.kind === 'heart' || q.kind === 'chest' ? 0.3 : 1); if (d < gd) { gd = d; g = q; } }
    if (g && gd < 420) { const d = Math.hypot(g.x - p.x, g.y - p.y) || 1; x += ((g.x - p.x) / d) * 0.7; y += ((g.y - p.y) / d) * 0.7; } else { x += Math.cos(b.time2 * 0.5) * 0.4; y += Math.sin(b.time2 * 0.5) * 0.4; }
    if (b.ring) { const dx = b.ring.x - p.x, dy = b.ring.y - p.y, d = Math.hypot(dx, dy); if (d > b.ring.r * 0.65) { x += (dx / d) * 1.5; y += (dy / d) * 1.5; } }
    const m = Math.hypot(x, y) || 1; I.x = x / m; I.y = y / m;
    if (danger || (p.hp < p.maxHp * 0.5 && m > 2)) b.action('dash');
    if (b.enemies.nearest(p.x, p.y, 260) && (b.abilities.cd.get(b.run.active) ?? 0) <= 0) b.action('special'); if (p.ult >= 100) b.action('ult');
  },
  /** Runs up to `sec` simulated seconds; returns when the run ends. */
  run(sec, opt = {}) {
    const dt = 1 / 60, b = DF.scenes.battle; let t = 0; b.paused = false; b.scene.scene; const log = (this.log ??= []);
    while (t < sec) {
      const o = document.querySelector('.ov'); if (o) { if (o.classList.contains('res')) return { over: true, ...this.info() }; const c = [...o.querySelectorAll('.uc')]; if (c.length) { b.halted && this.force(c, b); } else (o.querySelector('.absb button') ?? o.querySelector('#r'))?.click(); }
      if (opt.god) { b.player.hp = b.player.maxHp; } this.steer(b); b.step(dt); t += dt; if (opt.until && opt.until(b)) break;
    }
    return { over: !!document.querySelector('.ov.res'), ...this.info() };
  },
  force(c, b) { const now = performance.now; const base = now.call(performance); performance.now = () => base + 1000; const pri = c.findIndex((q) => /mythic/.test(q.className)); c[pri >= 0 ? pri : Math.floor(Math.random() * c.length)].click(); performance.now = now.bind(performance); },
  info() { const b = DF.scenes.battle, s = b.run; return { mode: s.mode, world: s.world, wave: s.wave, lv: s.level, hp: Math.round(b.player.hp), max: b.player.maxHp, t: Math.round(s.time), kills: s.kills, bosses: s.bossesDown, score: s.score, alive: b.enemies.alive, fus: s.fusions.join(','), w: s.weapons.map((w) => w.id + w.lv + (w.evo ? 'E' : '')).join(','), win: document.querySelector('.res h2')?.textContent }; },
};
