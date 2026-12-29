// Balance probe: node tests/balance.mjs <mode> <world> <profile> [n]. Profiles: new | mid | late.
import { open } from './lib.mjs';
const [mode, world = 'citadel', prof = 'new', n = '3'] = process.argv.slice(2);
const { browser, page, errors } = await open({ w: 390, h: 700 });
for (let i = 0; i < +n; i++) {
  const r = await page.evaluate(([mode, world, prof]) => {
    const d = DF.save.data; d.settings.quality = 'low'; DF.scenes.setQuality('low');
    const k = { new: [1, 1, 1], mid: [5, 5, 2], late: [12, 10, 4] }[prof]; d.level = k[0]; for (const w of ['blaster', 'gauntlets', 'repeater', 'shotgun', 'blade', 'cannon', 'rockets', 'reactor'].slice(0, prof === 'new' ? 2 : prof === 'mid' ? 5 : 8)) d.weapons[w] = k[1];
    if (prof !== 'new') { d.loadPowers = ['nova', 'inferno', 'thunder']; for (const p of ['nova', 'barrier', 'titanfist', 'inferno', 'thunder']) d.powers[p] = k[2]; }
    DF.scenes.stop(); DF.ui.launch(DF.state.newRun(mode, world)); return new Promise((res) => setTimeout(() => res(BOT.run(mode === 'endless' ? 700 : 900)), 60));
  }, [mode, world, prof]);
  console.log(mode, world, prof, JSON.stringify(r));
}
if (errors.length) console.log(errors.slice(0, 3)); await browser.close();
