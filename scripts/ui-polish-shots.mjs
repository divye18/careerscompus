/**
 * Screenshots of the page-end "Next step" rows and the prefilled Contact page, at desktop and phone width.
 * Usage: node scripts/ui-polish-shots.mjs <outDir> [baseUrl]   (needs `npx next start -p 3100`; opens a visible Chrome)
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const out = process.argv[2];
const base = process.argv[3] ?? 'http://127.0.0.1:3100';
if (!out) throw new Error('Usage: node scripts/ui-polish-shots.mjs <outDir> [baseUrl]');
fs.mkdirSync(out, { recursive: true });

const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--disable-features=OverlayScrollbar', '--disable-overlay-scrollbar'] });
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const ctx = await b.newContext({ viewport: vp });
  const p = await ctx.newPage();
  for (const path of ['/courses', '/universities']) {
    await p.goto(base + path, { waitUntil: 'networkidle' });
    await p.waitForTimeout(1200);
    const nav = p.locator('nav[aria-label="Next step"]');
    await nav.scrollIntoViewIfNeeded();
    await p.waitForTimeout(600);
    await nav.screenshot({ path: `${out}/${name}${path.replace('/', '-')}-next.png` });
  }
  await p.goto(`${base}/contact?topic=A%20university&about=IIT%20Delhi`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1000);
  await p.screenshot({ path: `${out}/${name}-contact-prefilled.png` });
  await ctx.close();
}
await b.close();
console.log('saved to', out);
