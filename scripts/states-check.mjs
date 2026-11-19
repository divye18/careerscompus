#!/usr/bin/env node
/**
 * Interactive-state screenshots (real Chrome): search focus, button hover/focus, selected domain (cyan),
 * keyboard focus ring, mobile menu. Usage: node scripts/states-check.mjs [outDir] [url]
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const OUT = process.argv[2] || 'docs/qa-screenshots/nocturne/states';
const URL = process.argv[3] || 'http://localhost:3100';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: false });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
await p.goto(URL, { waitUntil: 'networkidle' });
await p.waitForSelector('[data-world-ready="true"]');
await p.waitForTimeout(1200);
const shot = (n, clip) => p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 82, clip });
const clipHero = { x: 40, y: 530, width: 640, height: 300 };

await p.hover('button:has-text("Explore Courses")');
await p.waitForTimeout(300);
await shot('btn-primary-hover', clipHero);
await p.mouse.move(5, 300);
await p.focus('input[role="combobox"]');
await p.keyboard.type('law');
await p.waitForTimeout(400);
await shot('search-focus-suggestions', { x: 40, y: 530, width: 640, height: 360 });
await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
await p.waitForTimeout(300);
await shot('keyboard-focus-ring', clipHero);

// Discover: hover a direction, then select another. Positions come from the page itself, never from a fraction of the journey:
// scroll through the pinned journey until all seven direction marks are on screen and interactive. Selecting a mark also
// scrolls to that direction's Explore room, so the selected state is captured there.
const MARKS = ['Technology', 'Medicine', 'Business', 'Design', 'Law', 'Architecture', 'Science'];
const marksReady = () => p.evaluate((names) => names.every((n) => {
  const el = document.querySelector(`button[aria-label^="${n}"]`);
  if (!el) return false;
  const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && Number(cs.opacity) > 0.95 && cs.pointerEvents !== 'none' && (hit === el || el.contains(hit));
}), MARKS);
const stillFor = async (sel, ms) => { // a mark is steady when its box and the scroll position stop changing
  let last = '', since = Date.now();
  for (let i = 0; i < 100; i++) {
    const now = await p.evaluate((s) => { const e = document.querySelector(s); if (!e) return 'absent:' + scrollY.toFixed(1); const r = e.getBoundingClientRect(); return [r.x, r.y, scrollY].map((v) => v.toFixed(1)).join(); }, sel);
    if (now !== last) { last = now; since = Date.now(); } else if (Date.now() - since >= ms) return true;
    await p.waitForTimeout(60);
  }
  return false;
};
const geo = await p.evaluate(() => { const e = document.querySelector('[data-journey="pinned"]'); return { top: e.getBoundingClientRect().top + scrollY, len: e.offsetHeight - innerHeight, step: Math.round(innerHeight / 20) }; });
let found = false;
for (let y = geo.top; y <= geo.top + geo.len && !found; y += geo.step) {
  await p.evaluate((t) => scrollTo({ top: t, behavior: 'instant' }), y);
  await p.waitForTimeout(80);
  found = await marksReady();
}
if (!found) throw new Error('states-check: the seven direction marks were never all visible while scrolling the pinned journey');
await p.waitForTimeout(600);
if (!(await stillFor('button[aria-label^="Design"]', 500))) throw new Error('states-check: the Design mark never became steady');
await p.hover('button[aria-label^="Design"]');
await p.waitForTimeout(700);
await shot('discover-hover', undefined);
if (!(await stillFor('button[aria-label^="Medicine"]', 500))) throw new Error('states-check: the Medicine mark never became steady');
await p.click('button[aria-label^="Medicine"]');
await stillFor('[data-active="true"]', 800);
await p.waitForTimeout(500);
await shot('discover-selected-lands-in-room', undefined);
await p.keyboard.press('Tab');
await b.close();
console.log('states captured in', OUT);
