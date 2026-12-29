// Full QA. Build, run `npm run preview`, then `node tests/qa.mjs [part ...]`. Parts: bosses1 bosses2 powers fusions weapons modes enemies ui save touch offline
import { open, BASE, SHOTS } from './lib.mjs';
const all = ['bosses1', 'bosses2', 'powers', 'fusions', 'weapons', 'modes', 'enemies', 'ui', 'save', 'touch', 'offline'];
let bad = 0; const ok = (c, t, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + t + (x !== '' ? '  ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); if (!c) bad++; };
const start = (page, mode = 'survival', world = 'citadel') => page.evaluate(([m, w]) => { DF.save.data.settings.quality = 'low'; DF.scenes.setQuality('low'); DF.scenes.stop(); DF.ui.launch(DF.state.newRun(m, w)); return new Promise((r) => setTimeout(r, 120)); }, [mode, world]);
const T = {
  async bosses(page, from, to) {
    for (let i = from; i < to; i++) {
      await start(page);
      const r = await page.evaluate((i) => {
        const b = DF.scenes.battle, ids = ['behemoth', 'ember', 'thunderclaw', 'colossus', 'chronos', 'dragon', 'abyssal', 'titan', 'prime', 'overlord'], id = ids[i]; b.progress.gain = () => {}; b.progress.pending = 0; b.director.boss = true; b.enemies.list.forEach((e) => e.on && b.enemies.free(e)); b.bosses.start(id, 40000, 20); const out = { id };
        const step = (s, god = true) => { for (let t = 0; t < s; t += 1 / 60) { const o = document.querySelector('.absb'); if (o) return; if (god) b.player.hp = b.player.maxHp; BOT.steer(b); b.step(1 / 60); } };
        step(1); out.cine = b.cine && !!document.querySelector('.cinb'); step(3); out.bar = !document.querySelector('.bossb').hidden; out.arena = !!b.ring && b.worldId === b.bosses.cur.boss.def.world;
        const e = b.bosses.cur, seen = new Set(), pat = b.bosses.pattern.bind(b.bosses); b.bosses.pattern = (n, ...a) => { seen.add(n); return pat(n, ...a); };
        let hurt = 0; const hp0 = b.player.hp; const D = e.boss.def; b.weapons.update = () => {}; b.abilities.update = () => {};
        for (let t = 0; t < 45 && !D.p1.every((n) => seen.has(n)); t += 0.5) { e.hp = e.max; step(0.5); } out.p1 = D.p1.every((n) => seen.has(n));
        e.hp = e.max * 0.49; step(2); out.phase2 = e.boss.phase === 2; seen.clear(); for (let t = 0; t < 60 && !D.p2.every((n) => seen.has(n)); t += 0.5) { e.hp = e.max * 0.4; step(0.5); } out.p2 = D.p2.every((n) => seen.has(n)); out.miss = D.p2.filter((n) => !seen.has(n)).join();
        e.boss.inv = 0; e.hp = 1; b.combat.hit(e, 50, {}); step(12); const o = document.querySelector('.absb'); out.absorb = !!o; const had = b.run.active; o?.querySelector('button').click(); out.power = b.run.active === D.power && b.run.powers.some((p) => p.id === D.power) && !!DF.save.data.powers[D.power];
        b.abilities.cd.clear(); b.cine = false; out.usable = b.abilities.special() === true; out.saved = DF.save.data.bosses[id] >= 1; return out;
      }, i);
      const { id, miss, ...f } = r; ok(Object.values(f).every(Boolean), 'boss ' + id, r);
    }
  },
  bosses1: (p) => T.bosses(p, 0, 5), bosses2: (p) => T.bosses(p, 5, 10),
  async powers(page) {
    await start(page);
    const L = await page.evaluate(() => {
      const b = DF.scenes.battle, ids = ['thunder', 'titanfist', 'barrier', 'inferno', 'warp', 'plasma', 'soul', 'gravity', 'time', 'nova', 'dragon', 'core']; b.director.update = () => {}; b.progress.gain = () => {}; b.weapons.update = () => {}; b.combos.cd = 1e9;
      return ids.map((id) => {
        const p = b.player; b.enemies.list.forEach((e) => e.on && b.enemies.free(e)); b.timeWarp = 0; p.shield = 0; p.hp = p.maxHp * 0.5; for (let i = 0; i < 60; i++) b.step(1 / 60);
        for (let i = 0; i < 14; i++) b.enemies.spawn('brute', p.x + Math.cos(i) * (110 + i * 6), p.y + Math.sin(i) * (110 + i * 6)); for (let i = 0; i < 40; i++) { b.player.iframe = 1; b.step(1 / 60); }
        for (const e of b.enemies.list) if (e.on) { e.max = e.hp = 1e6; } const h0 = p.hp, x0 = p.x, y0 = p.y; b.run.powers = [{ id, lv: 3 }]; b.run.active = id; b.abilities.cd.clear(); const cast = b.abilities.special(), cd = b.abilities.cd.get(id); let sh = 0, tw = 0, mv = 0; for (let i = 0; i < 330; i++) { b.player.iframe = 1; b.step(1 / 60); sh = Math.max(sh, p.shield); tw = Math.max(tw, b.timeWarp); mv = Math.max(mv, Math.hypot(p.x - x0, p.y - y0)); }
        let dmg = 0; for (const e of b.enemies.list) if (e.on) dmg += e.max - e.hp; return { id, cast, cd: +cd.toFixed(1), dmg: Math.round(dmg), shield: Math.round(sh), warp: +tw.toFixed(1), heal: Math.round(p.hp - h0), moved: Math.round(mv) };
      });
    });
    for (const r of L) ok(r.cast && r.cd > 0 && (r.dmg > 0 || r.shield > 0 || r.warp > 0), 'potere ' + r.id, r);
  },
  async fusions(page) {
    await start(page);
    const L = await page.evaluate(() => {
      const b = DF.scenes.battle, p = b.player; b.director.update = () => {}; b.progress.gain = () => {}; b.weapons.update = () => {}; b.abilities.update = () => {};
      const el = { thunder: 'thunder', force: 'titanfist', shield: 'barrier', fire: 'inferno', shadow: 'warp', plasma: 'plasma', soul: 'soul', gravity: 'gravity', time: 'time', arcane: 'nova' }, F = [['magmastorm', 'thunder', 'fire'], ['singularity', 'gravity', 'plasma'], ['dimkill', 'shadow', 'time'], ['titanimpact', 'force', 'shield'], ['supernova', 'arcane', 'fire'], ['quantumstorm', 'thunder', 'gravity'], ['reactive', 'shield', 'plasma'], ['devour', 'fire', 'soul'], ['chrono', 'time', 'thunder'], ['spectral', 'shadow', 'fire'], ['collapse', 'force', 'gravity'], ['galvanic', 'plasma', 'thunder'], ['vital', 'soul', 'shield'], ['timeinferno', 'time', 'fire']], out = [];
      const setup = () => { b.enemies.list.forEach((e) => e.on && b.enemies.free(e)); for (let i = 0; i < 420; i++) { p.hp = p.maxHp; b.step(1 / 60); } for (let i = 0; i < 14; i++) b.enemies.spawn('brute', p.x + Math.cos(i) * (110 + i * 6), p.y + Math.sin(i) * (110 + i * 6)); for (let i = 0; i < 40; i++) b.step(1 / 60); for (const e of b.enemies.list) if (e.on) e.max = e.hp = 1e6; };
      const run = (n) => { for (let i = 0; i < n; i++) { p.hp = p.maxHp; p.iframe = 1; b.step(1 / 60); } let d = 0; for (const e of b.enemies.list) if (e.on) d += e.max - e.hp; return Math.round(d); };
      for (const [id, a, c] of F) for (const via of [a]) { setup(); const base = (() => { b.run.powers = [{ id: el[via], lv: 1 }]; b.run.active = el[via]; b.abilities.cd.clear(); b.combos.cd = 0; b.abilities.special(); return run(420); })(); setup(); b.run.fusions = []; b.run.powers = [{ id: el[a], lv: 1 }, { id: el[c], lv: 1 }]; b.run.active = el[via]; b.abilities.cd.clear(); b.combos.cd = 0; b.abilities.special(); const dmg = run(420); out.push({ id, solo: base, fused: dmg, ok: b.run.fusions.length === 1 && b.run.fusions[0] === id && dmg > base, known: DF.save.data.fusions.includes(id) }); }
      setup(); b.run.powers = ['thunder', 'inferno', 'plasma', 'warp', 'gravity', 'soul', 'time', 'titanfist'].map((id) => ({ id, lv: 1 })); b.run.fusions = []; p.ult = 100; b.abilities.ultimate(); const ap = p.apoc; out.push({ id: 'apocalypse', solo: 0, fused: run(420), apoc: ap, ok: ap > 10 && b.run.fusions.includes('apocalypse'), known: true }); return out;
    });
    for (const r of L) ok(r.ok && r.known, 'fusione ' + r.id, r); ok(L.length === 15, 'quindici fusioni', String(L.length));
  },
  async weapons(page) {
    await start(page);
    const L = await page.evaluate(() => {
      const b = DF.scenes.battle, p = b.player; b.director.update = () => {}; b.progress.gain = () => {}; b.abilities.update = () => {};
      const test = (id, lv, evo) => { b.enemies.list.forEach((e) => e.on && b.enemies.free(e)); b.run.weapons = [{ id, lv, evo }]; b.weapons.sync(); for (let i = 0; i < 100; i++) b.step(1 / 60); for (let i = 0; i < 12; i++) b.enemies.spawn('brute', p.x + Math.cos(i) * 170, p.y + Math.sin(i) * 170); for (let i = 0; i < 40; i++) { p.iframe = 1; b.step(1 / 60); } for (const e of b.enemies.list) if (e.on) e.max = e.hp = 1e6; for (let i = 0; i < 360; i++) { p.iframe = 1; b.step(1 / 60); } let d = 0; for (const e of b.enemies.list) if (e.on) d += e.max - e.hp; return Math.round(d / 6); };
      test('blaster', 1, false); return ['blaster', 'repeater', 'gauntlets', 'cannon', 'shotgun', 'rockets', 'blade', 'reactor'].map((id) => ({ id, l1: test(id, 1, false), l5: test(id, 5, false), evo: test(id, 5, true) }));
    });
    for (const r of L) ok(r.l1 > 0 && r.l5 > r.l1 && r.evo > r.l5, 'arma ' + r.id + ' (danni/s)', r);
    const e = await page.evaluate(() => { const b = DF.scenes.battle; b.run.weapons = [{ id: 'blaster', lv: 5, evo: false }]; const P = b.progress, pre = P.canEvolve('blaster'); const pair = ['crit', 'critdmg', 'damage', 'haste', 'multishot', 'area', 'knock', 'cooldown', 'elemental', 'power', 'speed', 'armor', 'vitality'].find((k) => { b.run.passives = { [k]: { n: 1, v: 0.1 } }; return P.canEvolve('blaster'); }); const c = P.roll().find((q) => q.kind === 'evolve'); if (c) P.apply(c); return { pre, pair, evo: b.run.weapons[0].evo }; }); ok(!e.pre && e.evo, 'evoluzione tramite carta', e);
  },
  async enemies(page) {
    await start(page);
    const L = await page.evaluate(() => { const b = DF.scenes.battle, p = b.player; b.director.update = () => {}; b.progress.gain = () => {}; b.abilities.update = () => {}; b.weapons.update = () => {};
      return ['imp', 'brute', 'goblin', 'wraith', 'sniper', 'beast', 'knight', 'leech', 'assassin', 'commander'].map((id) => { b.enemies.list.forEach((e) => e.on && b.enemies.free(e)); b.shots.clearFoes(); b.zones.clear(); for (let i = 0; i < 5; i++) b.enemies.spawn(id, p.x + 240 + i * 20, p.y + i * 40); let hurt = 0, extra = 0; const n0 = 5; for (let i = 0; i < 900 && !hurt; i++) { p.hp = p.maxHp; p.iframe = 0; p.ult = 50; b.step(1 / 60); hurt += Math.max(0, p.maxHp - p.hp); extra = Math.max(extra, b.enemies.alive - n0); } b.enemies.list.forEach((e) => e.on && b.enemies.free(e)); for (let i = 0; i < 5; i++) b.enemies.spawn(id, p.x + 240 + i * 20, p.y + i * 40); const k0 = b.run.kills, g0 = b.pickups.list.filter((q) => q.on).length; for (const e of b.enemies.list) if (e.on) b.combat.hit(e, 1e5, { knock: 1 }); for (let i = 0; i < 5; i++) b.step(1 / 60); return { id, hurt: Math.round(hurt), extra, killed: b.run.kills - k0, drops: b.pickups.list.filter((q) => q.on).length - g0 }; }); });
    for (const r of L) ok(r.hurt > 0 && r.killed === 5 && r.drops > 0, 'nemico ' + r.id, r);
  },
  async modes(page) {
    for (const [m, w] of [['survival', 'citadel'], ['campaign', 'throne'], ['timeattack', 'neon'], ['bossrush', 'citadel'], ['endless', 'citadel']]) {
      await start(page, m, w); const r = await page.evaluate((m) => { DF.save.data.weapons = { blaster: 8, gauntlets: 8, repeater: 8, cannon: 8 }; return BOT.run(m === 'endless' ? 330 : 900, { god: true }); }, m);
      ok(m === 'endless' ? r.bosses >= 2 && r.wave > 8 : r.over && r.win !== 'Sconfitta', 'modalità ' + m, r); if (r.over) { await page.click('#a', { force: true }); ok(await page.evaluate(() => DF.scenes.running && !document.querySelector('.res')), '  gioca ancora riparte'); }
    }
  },
  async ui(page) {
    const go = async (s) => page.evaluate((s) => DF.ui.show(s), s), txt = (s) => page.$eval(s, (e) => e.textContent);
    ok((await page.$$('.menu [data-go]')).length >= 7, 'menu con tutte le voci');
    for (const s of ['modes', 'worlds', 'powers', 'armory', 'collection', 'achievements', 'settings', 'sovereign']) { await go(s); await page.waitForTimeout(60); ok(await page.evaluate(() => { const w = document.querySelector('.sheet .wrap'); return !!w && w.children.length > 0 && w.scrollWidth <= innerWidth + 1; }), 'schermata ' + s); }
    ok((await page.$$('.sk')).length >= 10, 'skin', String((await page.$$('.sk')).length));
    await page.evaluate(() => { DF.save.data.coins = 5000; }); await go('armory'); const d0 = await txt('.stat b'); await page.click('#up'); const d1 = await page.evaluate(() => [DF.save.data.weapons.blaster, DF.save.data.coins]); ok(d1[0] === 2 && d1[1] < 5000, 'armeria: potenzia', d1); await page.click('[data-w=gauntlets]'); await page.click('[data-s="0"]'); ok(await page.evaluate(() => DF.save.data.loadWeapons.join() === 'gauntlets,blaster'), 'armeria: scambia arma principale');
    await go('powers'); await page.click('[data-p=barrier]'); await page.click('#up'); ok(await page.evaluate(() => DF.save.data.powers.barrier === 2), 'poteri: potenzia'); await page.click('#eq'); ok(await page.evaluate(() => DF.save.data.loadPowers.length === 1), 'poteri: rimuovi dal set'); await page.click('#eq'); await page.click('[data-tab=f]'); ok((await page.$$('.fus')).length === 15, 'elenco fusioni');
    await page.evaluate(() => { DF.save.data.skins.push('golden'); }); const sk = await page.evaluate(() => { DF.ui.show('sovereign'); const b = [...document.querySelectorAll('[data-k]')].find((q) => !q.disabled); b?.click(); return DF.save.data.skin; }); ok(sk !== 'emerald', 'indossa skin', sk);
    await go('achievements'); await page.evaluate(() => { const m = DF.state.daily()[0]; DF.save.data.daily.prog[m.def.key] = m.def.goal; }); await go('achievements'); const c0 = await page.evaluate(() => DF.save.data.coins); await page.click('[data-d]:not([disabled])'); ok(await page.evaluate((c) => DF.save.data.coins > c, c0), 'missione giornaliera riscossa'); await page.click('[data-tab=a]'); ok((await page.$$('.ach')).length >= 20, 'obiettivi'); await page.click('[data-tab=s]'); ok((await page.$$('.nums b')).length > 12, 'statistiche');
    await go('settings'); await page.click('[data-q=low]'); ok(await page.evaluate(() => DF.scenes.level === 0), 'grafica LOW'); await page.click('[data-q=high]'); ok(await page.evaluate(() => DF.scenes.level === 2), 'grafica HIGH'); await page.$eval('#sm', (e) => { e.value = '0.2'; e.dispatchEvent(new Event('input')); }); ok(await page.evaluate(() => DF.save.data.settings.music === 0.2 && DF.save.data.settings.sfx === 0.8), 'volumi separati'); await page.click('[data-k=lefty]'); ok(await page.evaluate(() => DF.save.data.settings.lefty), 'interruttore mancini');
    await go('modes'); await page.click('[data-m=bossrush]'); ok(!!(await page.$('.note')), 'modalità bloccata spiega come sbloccarla'); await page.click('[data-m=survival]'); await page.waitForTimeout(200); ok(await page.evaluate(() => DF.scenes.running), 'modalità sbloccata parte');
    await page.click('.pz', { force: true }); const t0 = await page.evaluate(() => DF.scenes.battle.run.time); await page.waitForTimeout(400); ok(await page.evaluate((t) => DF.scenes.battle.run.time === t, t0), 'pausa ferma il tempo'); await page.click('#r'); await page.waitForTimeout(500); ok(await page.evaluate((t) => DF.scenes.battle.run.time > t, t0), 'riprendi'); await page.keyboard.press('Escape'); await page.click('#q'); ok(!!(await page.$('#cont')), 'esci mostra CONTINUE');
  },
  async save(page, ctx) {
    await start(page); await page.evaluate(() => { DF.save.data.coins = 777; BOT.run(30, { god: true }); }); const w = await page.evaluate(() => [DF.scenes.battle.run.wave, DF.scenes.battle.run.level, DF.save.data.coins]);
    await page.waitForTimeout(400); const re = async () => { await page.goto(BASE + '?qa'); await page.waitForSelector('#play'); }; await re(); ok(await page.evaluate(() => DF.save.data.coins === 777 && !!DF.save.data.run), 'progressi dopo la ricarica'); await page.dispatchEvent('#cont', 'click'); await page.waitForTimeout(200); const w2 = await page.evaluate(() => [DF.scenes.battle.run.wave, DF.scenes.battle.run.level]); ok(w2[0] === w[0] && w2[1] > 1, 'CONTINUE riprende l’ondata', { w, w2 });
    const put = (page, main, ls) => page.evaluate(([main, ls]) => new Promise((r) => { DF.save.flush = () => {}; if (ls !== undefined) { if (ls === null) localStorage.removeItem('doomforge.save'); else localStorage.setItem('doomforge.save', ls); } const q = indexedDB.open('doomforge', 1); q.onsuccess = () => { const t = q.result.transaction('save', 'readwrite'); t.objectStore('save').put(main, 'main'); t.oncomplete = r; }; }), [main, ls]);
    await put(page, 'rotto|{', null); await page.waitForTimeout(100); await re(); ok(await page.evaluate(() => DF.save.data.coins === 777 && DF.save.recovered), 'salvataggio corrotto: ripristinato il backup');
    await page.evaluate(() => new Promise((r) => { DF.save.flush(); DF.save.flush = () => {}; DF.save.db.close(); const q = indexedDB.deleteDatabase('doomforge'); q.onsuccess = q.onerror = q.onblocked = r; })); await re(); ok(await page.evaluate(() => DF.save.data.coins === 777), 'IndexedDB perso: usa localStorage');
    const p2 = await ctx.newPage(); await p2.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { get() { throw new Error('no'); } }); }); await p2.goto(BASE + '?qa'); await p2.waitForSelector('#play'); ok(await p2.evaluate(() => DF.save.data.coins === 777), 'senza IndexedDB il gioco parte e legge i dati'); await p2.close();
  },
  async touch(page, ctx) {
    await page.dispatchEvent('#play', 'click'); const t = Date.now(); await page.waitForFunction(() => DF.scenes.running && DF.scenes.battle.run.time > 0.1, null, { timeout: 15000 }); ok(Date.now() - t < 5000, 'dal tocco su PLAY al combattimento', Date.now() - t + ' ms (GPU software)');
    const c = await ctx.newCDPSession(page), tp = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts }), x0 = await page.evaluate(() => DF.scenes.battle.player.x); await tp('touchStart', [{ x: 100, y: 650, id: 1 }]); await tp('touchMove', [{ x: 170, y: 650, id: 1 }]); await page.waitForTimeout(500); const v = await page.evaluate(() => DF.input.vector()); ok(v[0] > 0.95 && Math.abs(v[1]) < 0.1, 'joystick a destra', v);
    const box = await (await page.$('#bd')).boundingBox(), a = { x: box.x + box.width / 2, y: box.y + box.height / 2, id: 2 }; await tp('touchStart', [{ x: 170, y: 650, id: 1 }, a]); await page.waitForTimeout(60); const s = await page.evaluate(() => [DF.scenes.battle.player.dashCd, DF.input.vector()[0]]); ok(s[0] > 0 && s[1] > 0.95, 'multi-touch: schivata mentre muovi', s); await tp('touchEnd', []); await tp('touchStart', [{ x: 100, y: 650, id: 3 }]); await tp('touchMove', [{ x: 60, y: 580, id: 3 }]); await page.waitForTimeout(100); const v2 = await page.evaluate(() => DF.input.vector()); ok(Math.abs(Math.hypot(...v2) - 1) < 0.05 && v2[0] < -0.3 && v2[1] < -0.6, 'joystick a 360 gradi', v2); await tp('touchEnd', []); ok(await page.evaluate(() => Math.hypot(...DF.input.vector()) === 0), 'ritorno al centro');
    ok(await page.evaluate((x) => DF.scenes.battle.player.x > x + 20 && scrollY === 0, x0), 'il personaggio si è mosso, nessuno scroll'); const sizes = await page.$$eval('.ab', (L) => L.map((e) => Math.round(e.getBoundingClientRect().width))); ok(sizes.every((n) => n >= 60), 'pulsanti grandi', sizes);
    await page.evaluate(() => { window.__DF_QA = false; window.dispatchEvent(new Event('blur')); }); ok(!!(await page.$('.pause')), 'pausa automatica');
  },
  async offline(page, ctx) {
    await page.goto(BASE); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(500); await page.reload(); await page.waitForSelector('#play'); const c = await page.evaluate(async () => { const k = await caches.keys(); return [k[0], (await (await caches.open(k[0])).keys()).length, !!navigator.serviceWorker.controller]; }); ok(c[1] > 60 && c[2], 'service worker attivo, file in cache', c);
    await ctx.setOffline(true); await page.goto(BASE + '?qa'); await page.waitForSelector('#play'); await page.dispatchEvent('#play', 'click'); await page.waitForFunction(() => DF.scenes.running && DF.scenes.battle.run.time > 0.3); ok(true, 'offline: menu e partita'); const a = await page.evaluate(async () => { const L = await (await fetch('audio/loops.json')).json(); const f = Object.keys(L)[0]; const r = await fetch('audio/' + f + '.mp3', { headers: { range: 'bytes=0-99' } }); return [r.status, (await r.arrayBuffer()).byteLength]; }); ok(a[0] === 206 && a[1] === 100, 'offline: audio, anche a intervalli', a);
    const cdp = await ctx.newCDPSession(page), m = await cdp.send('Page.getAppManifest'); ok(m.errors.length === 0 && /Doomforge/.test(m.data), 'manifest valido'); const i = await cdp.send('Page.getInstallabilityErrors'); ok(!i.installabilityErrors.length, 'installabile', i.installabilityErrors);
  },
};
for (const k of process.argv.slice(2).length ? process.argv.slice(2) : all) { const { browser, ctx, page, errors } = await open(k === 'ui' || k === 'touch' ? {} : { w: 390, h: 700 }); try { await T[k](page, ctx); } catch (e) { ok(false, k + ' interrotto', e.message.slice(0, 400)); await page.screenshot({ path: SHOTS + k + '-fail.png' }).catch(() => {}); } ok(!errors.length, k + ': nessun errore JavaScript', errors.slice(0, 2)); await browser.close(); }
console.log(bad ? bad + ' problemi' : 'tutto ok'); process.exit(bad ? 1 : 0);
