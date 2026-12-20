/**
 * Screenshots of the Privacy and Terms pages and the Home guidance and FAQ sections, at desktop and phone width, plus a check for
 * sideways scrolling. Usage: node scripts/legal-shots.mjs <outDir> [baseUrl]  (needs `npx next start -p 3100`; opens a visible Chrome)
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const out = process.argv[2];
const base = process.argv[3] ?? 'http://127.0.0.1:3100';
if (!out) throw new Error('Usage: node scripts/legal-shots.mjs <outDir> [baseUrl]');
fs.mkdirSync(out, { recursive: true });

const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--disable-features=OverlayScrollbar', '--disable-overlay-scrollbar'] });
let bad = 0;
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const p = await (await b.newContext({ viewport: vp })).newPage();
  for (const path of ['/privacy', '/terms']) {
    await p.goto(base + path, { waitUntil: 'networkidle' });
    await p.waitForTimeout(900);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(`${over > 0 ? 'FAIL' : 'PASS'}  ${name} ${path}: horizontal overflow ${over}px`);
    if (over > 0) bad++;
    await p.screenshot({ path: `${out}/${name}${path.replace('/', '-')}.png`, fullPage: false });
  }
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  const g = p.locator('#act-guidance');
  await g.scrollIntoViewIfNeeded();
  await p.waitForTimeout(1200);
  await g.screenshot({ path: `${out}/${name}-home-guidance.png` });
  const t = p.locator('#act-trust');
  await t.scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  await t.screenshot({ path: `${out}/${name}-home-faq.png` });
}
await b.close();
console.log(bad ? `${bad} problem(s)` : 'saved to ' + out);
process.exit(bad ? 1 : 0);
