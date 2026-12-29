// Takes review screenshots: node tests/screens.mjs <phone|land|desk|small>  -> tests/shots
import { open, SHOTS } from './lib.mjs';
const k = process.argv[2] ?? 'phone', V = { phone: [390, 844], land: [844, 390], desk: [1600, 900], small: [360, 640] }[k];
const { browser, page, errors } = await open({ w: V[0], h: V[1], touch: k !== 'desk', scale: k === 'phone' ? 2 : 1 }), S = (n) => page.screenshot({ path: `${SHOTS}${k}-${n}.png` });
await page.waitForTimeout(900); await S('menu');
await page.evaluate(() => { const d = DF.save.data; d.coins = 4200; d.level = 6; d.worlds = { citadel: 1, laboratory: 1 }; d.bosses = { behemoth: 2, ember: 1 }; d.powers = { nova: 2, barrier: 1, titanfist: 2, inferno: 1 }; d.weapons.repeater = 3; d.fusions = ['supernova', 'titanimpact']; d.skins.push('golden', 'crimson'); });
for (const s of k === 'phone' || k === 'desk' ? ['modes', 'worlds', 'powers', 'armory', 'collection', 'achievements', 'settings', 'sovereign'] : ['worlds', 'armory', 'settings']) { await page.evaluate((s) => DF.ui.show(s), s); await page.waitForTimeout(350); await S(s); }
const play = (w, sec, god = true) => page.evaluate(([w, sec, god]) => { DF.scenes.stop(); DF.ui.launch(DF.state.newRun('campaign', w)); return new Promise((r) => setTimeout(() => r(BOT.run(sec, { god })), 150)); }, [w, sec, god]);
await play('neon', 30); await page.waitForTimeout(500); await S('battle');
await page.evaluate(() => { const b = DF.scenes.battle; document.querySelector('.uc')?.click(); b.halted = false; document.querySelectorAll('.ov').forEach((o) => o.remove()); b.progress.pending = 1; b.step(0.016); }); await page.waitForTimeout(700); await S('cards');
await page.evaluate(() => { const b = DF.scenes.battle; document.querySelectorAll('.ov').forEach((o) => o.remove()); b.halted = false; b.progress.gain = () => {}; b.director.startBoss('dragon'); for (let i = 0; i < 60; i++) b.step(1 / 60); }); await page.waitForTimeout(150); await S('entrance');
await page.evaluate(() => { const b = DF.scenes.battle; for (let i = 0; i < 480; i++) { b.player.hp = b.player.maxHp; BOT.steer(b); b.step(1 / 60); } b.player.hp = b.player.maxHp; }); await page.waitForTimeout(250); await S('boss');
await page.evaluate(() => { const b = DF.scenes.battle, e = b.bosses.cur; e.boss.inv = 0; e.hp = 1; b.combat.hit(e, 9, {}); for (let i = 0; i < 900 && !document.querySelector('.absb'); i++) b.step(1 / 60); }); await page.waitForTimeout(700); await S('absorb');
await page.evaluate(() => { document.querySelector('.absb button').click(); const b = DF.scenes.battle; for (let i = 0; i < 300 && !b.over; i++) b.step(1 / 60); }); await page.waitForTimeout(1200); await S('result');
if (k === 'phone') for (const [i, w] of ['laboratory', 'crimson', 'wasteland', 'cathedral', 'chaos', 'quantum', 'destroyer', 'throne'].entries()) { await play(w, 14 + i); await page.evaluate(() => { document.querySelectorAll('.ov').forEach((o) => o.remove()); const b = DF.scenes.battle; b.halted = false; b.player.ult = 100; b.action('special'); for (let q = 0; q < 14; q++) b.step(1 / 60); }); await page.waitForTimeout(200); await S('w-' + w); }
console.log(k, errors); await browser.close();
