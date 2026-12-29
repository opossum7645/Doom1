import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = createRequire('/opt/node-tools/')('playwright'); }
export const BASE = process.env.URL ?? 'http://localhost:4173/'; export const SHOTS = new URL('./shots/', import.meta.url).pathname; mkdirSync(SHOTS, { recursive: true });
export async function open({ w = 390, h = 844, scale = 1, touch = true } = {}) {
  const browser = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, hasTouch: touch, isMobile: touch }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.stack ?? e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text())); page.on('requestfailed', (r) => errors.push('request ' + r.url()));
  await page.goto(BASE + '?qa'); await page.waitForSelector('#play', { timeout: 30000 }); await page.evaluate(readFileSync(new URL('./bot.js', import.meta.url), 'utf8')); return { browser, ctx, page, errors };
}
