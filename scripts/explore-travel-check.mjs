#!/usr/bin/env node
/**
 * Choosing a career direction on the pinned stage (src/journey/explore/ExploreTravel.tsx) and the Direction Rail during that move, real
 * headed Chrome, every animation frame sampled. Writes nothing except its own output.
 *
 * Parts (run one at a time, or `all`):
 *   directions  seven directions via the marks (REPS times), the rail and the keyboard, starting from Discover
 *   rooms       room to room, with each of the seven directions as a destination
 *   careers     Scene 7 "See careers", seven directions: pinned desktop, then tablet, mobile and reduced motion
 *   cancel      wheel, touch and keyboard cancellation for every direction, keys that must not cancel, repeated and changed presses
 *
 * On every move: no room other than the chosen one is visible, the chosen room arrives and stays, the page lands on its anchor, data-travel
 * clears, and the rail shows the destination on every frame of the move and follows normal scrolling afterwards.
 *
 * Usage: node scripts/explore-travel-check.mjs [url] [reps] [part]
 * CONTROL=1 switches the travel off (the browser's own scroll, the old behaviour): the move checks must then FAIL. NAMES=Medicine,Law limits directions.
 */
import { chromium } from 'playwright-core';
const URL = process.argv[2] || 'http://localhost:3100';
const REPS = Number(process.argv[3] || 2);
const PART = process.argv[4] || 'all';
const want = (name) => PART === 'all' || PART === name;
const ALL = [['Technology', 'technology-b-tech-b-e'], ['Medicine', 'medicine-mbbs'], ['Business', 'business-mba'], ['Design', 'design-b-des'], ['Law', 'law-ll-m'], ['Architecture', 'architecture-b-arch'], ['Science', 'science-m-sc']];
const chosen = process.env.NAMES ? process.env.NAMES.split(',') : null;
const DIRECTIONS = chosen ? ALL.filter(([n]) => chosen.includes(n)) : ALL;
const RAIL = '#act-hero nav[aria-label="Journey scenes and career domains"]';
const link = (id) => `${RAIL} a[href="#explore-${id}"]`;
const LAYOUTS = {
  tablet: { viewport: { width: 768, height: 1024 }, hasTouch: true },
  mobile: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  reduced: { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' },
};

let pass = 0, fail = 0;
const ok = (name, cond, info = '') => { if (cond) pass++; else fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${info ? ' — ' + info : ''}`); };
process.on('uncaughtException', (e) => { console.error('FATAL', e.stack); process.exit(1); });
process.on('unhandledRejection', (e) => { console.error('FATAL', e?.stack || e); process.exit(1); });

const b = await chromium.launch({ channel: 'chrome', headless: false });

async function open(cfg = { viewport: { width: 1440, height: 900 } }) {
  const ctx = await b.newContext(cfg);
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle' });
  await p.waitForSelector('[data-world-ready="true"]', { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(1500);
  if (process.env.CONTROL) await p.evaluate(() => { delete document.getElementById('act-hero').dataset.travelReady; });
  return { ctx, p, errors };
}
/** scroll through the pinned journey until the mark is on screen and interactive, then wait for it to hold still */
async function reachDiscover(p, name) {
  const geo = await p.evaluate(() => { const e = document.querySelector('[data-journey="pinned"]'); return { top: e.getBoundingClientRect().top + scrollY, len: e.offsetHeight - innerHeight, step: Math.round(innerHeight / 20) }; });
  const sel = `button[aria-label^="${name}"]`;
  const ready = () => p.evaluate((s) => { const el = document.querySelector(s); if (!el) return false; const r = el.getBoundingClientRect(), cs = getComputedStyle(el.parentElement); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return Number(cs.opacity) > 0.99 && cs.pointerEvents !== 'none' && r.top >= 0 && r.bottom <= innerHeight && (hit === el || el.contains(hit)); }, sel);
  let found = false;
  for (let y = geo.top; y <= geo.top + geo.len && !found; y += geo.step) { await p.evaluate((t) => scrollTo({ top: t, behavior: 'instant' }), y); await p.waitForTimeout(80); found = await ready(); }
  let last = '', since = Date.now();
  for (let i = 0; i < 120; i++) { const n = await p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, scrollY].map((v) => v.toFixed(1)).join(); }, sel); if (n !== last) { last = n; since = Date.now(); } else if (Date.now() - since > 700) break; await p.waitForTimeout(60); }
  return { found, sel };
}
const anchorOf = (p, id) => p.evaluate((i) => Math.round(document.getElementById('explore-' + i).getBoundingClientRect().top + scrollY), id);

const T = 0, OTHER = 1, OTHER_ID = 2, OWN = 3, OWN_BG = 4, TRAVEL = 5, DT = 7, LEFT = 8, RAIL_NOW = 9, RAIL_COUNT = 10, SEEN = 11;
/** Samples every frame. Rooms other than the chosen one and `leaving` (the room being left, if any) go into `other`; `leaving` is tracked alone. */
const startSampler = (p, id, ms, leaving = '') => p.evaluate(({ id, ms, leaving, RAIL }) => {
  window.__s = []; const t0 = performance.now(); let prev = t0;
  const root = document.getElementById('act-hero');
  const tick = (now) => {
    let other = 0, otherId = '', own = 0, ownBg = 0, left = 0;
    for (const el of document.querySelectorAll('[data-room],[data-room-bg]')) {
      const rid = el.getAttribute('data-room') || el.getAttribute('data-room-bg');
      const o = Number(getComputedStyle(el).opacity);
      if (rid === id) { if (el.hasAttribute('data-room')) own = o; else ownBg = o; } else if (leaving && rid === leaving) { if (o > left) left = o; } else if (o > other) { other = o; otherId = rid; }
    }
    const cur = [...document.querySelectorAll(`${RAIL} a[aria-current]`)];
    const hr = root.getBoundingClientRect();
    window.__s.push([now - t0, other, otherId, own, ownBg, root.dataset.travel || '', Math.round(scrollY), now - prev, left, cur[0] ? cur[0].getAttribute('href').replace('#explore-', '').replace('#', '') : '', cur.length, hr.bottom > 0 && hr.top < innerHeight]);
    prev = now;
    if (now - t0 < ms) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, { id, ms, leaving, RAIL });

const settled = (p, id = '') => p.evaluate(({ id, RAIL }) => {
  const r = document.querySelector('[data-room][data-active="true"]');
  const cur = [...document.querySelectorAll(`${RAIL} a[aria-current]`)];
  const room = id ? document.querySelector(`[data-room="${id}"]`) : r;
  return { travel: document.getElementById('act-hero').dataset.travel || '', active: r?.getAttribute('data-room') || null, own: room ? +Number(getComputedStyle(room).opacity).toFixed(2) : 0, rail: cur[0] ? cur[0].getAttribute('href').replace('#explore-', '').replace('#', '') : '', railCount: cur.length, y: Math.round(scrollY) };
}, { id, RAIL });

/** From the first frame of travel to the end of sampling, the rail must show the destination, and only one item. */
function railHeld(tag, s, id) {
  const from = s.findIndex((r) => r[TRAVEL] === 'out');
  const flight = from >= 0 ? s.slice(from) : [];
  const wrong = flight.filter((r) => r[RAIL_NOW] !== id);
  ok(`${tag}: rail locked on the destination for the whole move`, flight.length > 0 && wrong.length === 0, `${wrong.length} of ${flight.length} frames wrong`);
  ok(`${tag}: exactly one rail item is current`, flight.length > 0 && flight.every((r) => r[RAIL_COUNT] === 1));
}
/** After arriving, an ordinary wheel scroll into the next room must move the rail: it is not left locked. */
async function followsScrollAgain(tag, p, id) {
  await p.mouse.move(720, 450);
  await p.mouse.wheel(0, id === 'science' ? -460 : 460);
  await p.waitForTimeout(2800);
  const s = await settled(p);
  ok(`${tag}: after arriving, the rail follows normal scrolling`, !!s.active && s.active !== id && s.rail === s.active && s.travel === '', JSON.stringify(s));
}
const noErrors = (tag, errors) => ok(`${tag}: no page errors`, errors.length === 0, errors[0] || '');

async function runDirection(via, name, rep) {
  const { ctx, p, errors } = await open();
  const id = name.toLowerCase();
  const { found, sel } = await reachDiscover(p, name);
  const tag = `${via} ${name} #${rep}`;
  if (!found) { ok(`${tag}: mark reachable`, false); await ctx.close(); return; }
  const anchorY = await anchorOf(p, id);
  if (via === 'key') await p.locator(link(id)).focus();
  await startSampler(p, id, 5200);
  if (via === 'mark') await p.click(sel);
  else if (via === 'rail') await p.click(link(id));
  else await p.keyboard.press('Enter');
  await p.waitForTimeout(5600);
  const s = await p.evaluate(() => window.__s);
  const maxOther = Math.max(...s.map((r) => r[OTHER]));
  const worst = s.find((r) => r[OTHER] === maxOther);
  const arrive = s.find((r) => r[OWN] > 0.95 && r[OWN_BG] > 0.95);
  const fin = await settled(p, id);
  const deltas = s.map((r) => r[DT]).slice(1).sort((a, c) => a - c);
  const p95 = deltas[Math.floor(deltas.length * 0.95)] || 0;
  ok(`${tag}: no other room visible during the move`, maxOther <= 0.05, `max other opacity ${maxOther.toFixed(3)}${worst ? ' (' + worst[OTHER_ID] + ' at ' + Math.round(worst[T]) + 'ms)' : ''}`);
  ok(`${tag}: the chosen room arrives`, !!arrive, arrive ? `fully visible at ${Math.round(arrive[T])}ms` : 'never reached 0.95');
  ok(`${tag}: arrives within 4s`, !!arrive && arrive[T] < 4000);
  ok(`${tag}: lands on the room's anchor`, Math.abs(fin.y - anchorY) <= 3, `y ${fin.y}, anchor ${anchorY}`);
  ok(`${tag}: the chosen room is the active one and travel is cleared`, fin.active === id && fin.travel === '', `active=${fin.active} travel="${fin.travel}"`);
  ok(`${tag}: the chosen room stays visible after arriving`, !arrive || s.filter((r) => r[T] >= arrive[T]).every((r) => r[OWN] > 0.9));
  ok(`${tag}: frames stay smooth`, p95 <= 50, `p95 frame ${p95.toFixed(1)}ms`);
  railHeld(tag, s, id);
  if (via !== 'mark') ok(`${tag}: the URL shows the direction`, (await p.evaluate(() => location.hash)) === `#explore-${id}`);
  if (via === 'key') ok(`${tag}: keyboard focus stays on the rail link`, await p.evaluate((h) => document.activeElement?.getAttribute('href') === h, `#explore-${id}`));
  await followsScrollAgain(tag, p, id);
  noErrors(tag, errors);
  await ctx.close();
}

async function runRoomToRoom(from, to) {
  const { ctx, p, errors } = await open();
  await p.click(link(from));
  await p.waitForTimeout(4500);
  const anchorY = await anchorOf(p, to);
  await startSampler(p, to, 5200, from);
  await p.click(link(to));
  await p.waitForTimeout(5600);
  const s = await p.evaluate(() => window.__s);
  const tag = `room to room ${from} > ${to}`;
  const started = s.findIndex((r) => r[TRAVEL] === 'out');
  const worstOther = s.reduce((m, r) => Math.max(m, r[OTHER]), 0);
  const leftGone = s.slice(Math.max(started, 0)).find((r) => r[T] - s[Math.max(started, 0)][T] >= 400 && r[LEFT] > 0.05);
  const arrive = s.slice(Math.max(started, 0)).find((r) => r[TRAVEL] !== 'out' && r[OWN] > 0.95 && r[OWN_BG] > 0.95);
  const fin = await settled(p, to);
  ok(`${tag}: no room in between is shown`, worstOther <= 0.05, `max opacity of any other room ${worstOther.toFixed(3)}`);
  ok(`${tag}: the room being left is gone within 400ms`, !leftGone, leftGone ? `still ${leftGone[LEFT].toFixed(2)} at ${Math.round(leftGone[T])}ms` : '');
  ok(`${tag}: arrives, lands on the anchor, travel cleared`, !!arrive && Math.abs(fin.y - anchorY) <= 3 && fin.active === to && fin.travel === '', `arrive ${arrive ? Math.round(arrive[T] - s[started][T]) + 'ms after travel began' : 'never'}, y ${fin.y}/${anchorY}, active ${fin.active}`);
  railHeld(tag, s, to);
  ok(`${tag}: the URL shows the direction`, (await p.evaluate(() => location.hash)) === `#explore-${to}`);
  await followsScrollAgain(tag, p, to);
  noErrors(tag, errors);
  await ctx.close();
}

/** Keep one course, then open Scene 7 at its first stage; returns the "See careers" button. */
async function sheetWith(p, name, course) {
  const ws = p.locator('#studio-workspace');
  await p.evaluate(() => document.getElementById('studio-workspace').scrollIntoView({ behavior: 'instant' }));
  await p.waitForTimeout(400);
  await ws.locator('ul[aria-labelledby="studio-mode"]').getByRole('button', { name: /^Courses/ }).click({ timeout: 8000 });
  await p.waitForTimeout(150);
  await ws.getByRole('button', { name: /Add course/ }).first().click({ timeout: 8000 });
  await ws.locator(`button[data-option="${course}"]`).click({ timeout: 8000 });
  await p.waitForTimeout(250);
  await p.evaluate(() => document.getElementById('next-kept').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await p.waitForTimeout(900);
  return p.locator('#act-next-steps').getByRole('button', { name: new RegExp(`^See ${name}.* careers$`) });
}

async function runCareersPinned(name, course) {
  const id = name.toLowerCase();
  const tag = `See careers desktop ${name}`;
  const { ctx, p, errors } = await open();
  const btn = await sheetWith(p, name, course);
  ok(`${tag}: the button is there`, (await btn.count()) === 1);
  const anchorY = await anchorOf(p, id);
  await startSampler(p, id, 6500);
  await btn.click({ timeout: 8000 });
  await p.waitForTimeout(7000);
  const s = await p.evaluate(() => window.__s);
  // Before the click the hero is off screen with Science at full weight, so only frames from the start of travel, with the stage on screen, count.
  const started = s.findIndex((r) => r[TRAVEL] === 'out');
  ok(`${tag}: travel started`, started >= 0);
  const fromStart = s.slice(Math.max(started, 0));
  const worst = fromStart.filter((r) => r[SEEN]).reduce((m, r) => (r[OTHER] > m[OTHER] ? r : m), [0, 0, 'none']);
  const arrive = fromStart.find((r) => r[TRAVEL] !== 'out' && r[OWN] > 0.95 && r[OWN_BG] > 0.95);
  const fin = await settled(p, id);
  ok(`${tag}: no other room visible once the stage is on screen`, worst[OTHER] <= 0.05, `max ${worst[OTHER].toFixed(3)} ${worst[OTHER_ID]}`);
  ok(`${tag}: the chosen room arrives and stays`, !!arrive && fromStart.filter((r) => r[T] >= arrive[T]).every((r) => r[OWN] > 0.9), arrive ? `${Math.round(arrive[T] - fromStart[0][T])}ms after travel began` : 'never');
  ok(`${tag}: lands on the anchor, active, travel cleared`, Math.abs(fin.y - anchorY) <= 3 && fin.active === id && fin.travel === '', JSON.stringify({ ...fin, anchorY }));
  railHeld(tag, s, id);
  ok(`${tag}: keyboard focus moved to the room`, await p.evaluate((i) => document.activeElement?.id === 'explore-' + i, id));
  await followsScrollAgain(tag, p, id);
  noErrors(tag, errors);
  await ctx.close();
}

async function runCareersFlow(layout, name, course) {
  const id = name.toLowerCase();
  const tag = `See careers ${layout} ${name}`;
  const { ctx, p, errors } = await open(LAYOUTS[layout]);
  const btn = await sheetWith(p, name, course);
  ok(`${tag}: the button is there`, (await btn.count()) === 1);
  await btn.click({ timeout: 8000 });
  await p.waitForTimeout(5000);
  const f = await p.evaluate((i) => { const el = document.getElementById('explore-' + i), r = el.getBoundingClientRect(), t = el.parentElement.getBoundingClientRect(); return { vis: +(Math.max(0, Math.min(r.right, t.right, innerWidth) - Math.max(r.left, t.left, 0)) / r.width).toFixed(2), top: Math.round(r.top), vh: innerHeight, focus: document.activeElement?.id, travelCode: !!document.querySelector('[data-travel-ready],[data-travel]') }; }, id);
  ok(`${tag}: the chosen panel is on screen`, f.vis >= 0.9 && f.top < f.vh && f.top > -f.vh, JSON.stringify(f));
  ok(`${tag}: keyboard focus moved to the panel`, f.focus === 'explore-' + id, `focus=${f.focus}`);
  ok(`${tag}: the desktop transition is not used in this layout`, !f.travelCode);
  noErrors(tag, errors);
  await ctx.close();
}

const INPUTS = {
  wheel: async (p) => p.mouse.wheel(0, 120),
  touch: async (p, ctx) => { const cdp = await ctx.newCDPSession(p); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 720, y: 450 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); },
  PageDown: async (p) => p.keyboard.press('PageDown'),
};
/** Resolves once the page is really moving, so the input lands mid-move. */
const midMove = (p, fromY) => p.waitForFunction((y) => document.getElementById('act-hero').dataset.travel === 'out' && Math.abs(scrollY - y) > 20, fromY, { timeout: 4000, polling: 'raf' });
function judgeCancelled(tag, s1, s2, anchor) {
  ok(`${tag}: travel is cleared`, s2.travel === '', `travel="${s2.travel}"`);
  ok(`${tag}: the move really stopped short of the room`, Math.abs(s2.y - anchor) > 3, `y ${s2.y}, anchor ${anchor}`);
  ok(`${tag}: no scripted movement after the visitor takes over`, s1.y === s2.y, `y ${s1.y} then ${s2.y}`);
  ok(`${tag}: rail follows what is really on screen, not the destination`, s2.railCount === 1 && (s2.active ? s2.rail === s2.active : /^act-/.test(s2.rail)), JSON.stringify(s2));
  ok(`${tag}: nothing left faded out`, !s2.active || s2.own > 0.5, `opacity ${s2.own}`);
}

async function runCancel(inputName, name) {
  const id = name.toLowerCase();
  const tag = `cancel by ${inputName} ${name}`;
  const { ctx, p, errors } = await open();
  const { sel } = await reachDiscover(p, name);
  const anchor = await anchorOf(p, id);
  const startY = await p.evaluate(() => Math.round(scrollY));
  await p.click(sel);
  await midMove(p, startY);
  await INPUTS[inputName](p, ctx);
  await p.waitForTimeout(2800);
  const s1 = await settled(p);
  await p.waitForTimeout(800);
  judgeCancelled(tag, s1, await settled(p), anchor);
  noErrors(tag, errors);
  await ctx.close();
}

/** Keys that do not move the page must leave the move running. */
async function runNotCancelled(label, press, after) {
  const tag = `does not cancel: ${label}`;
  const { ctx, p, errors } = await open();
  const { sel } = await reachDiscover(p, 'Law');
  const anchor = await anchorOf(p, 'law');
  const startY = await p.evaluate(() => Math.round(scrollY));
  if (label.includes('rail')) { await p.locator(link('law')).focus(); await p.keyboard.press('Enter'); }
  else await p.click(sel);
  await midMove(p, startY);
  await press(p);
  await p.waitForTimeout(4500);
  const s = await settled(p, 'law');
  ok(`${tag}: the move still arrives`, s.travel === '' && s.active === 'law' && s.own > 0.95 && Math.abs(s.y - anchor) <= 3, JSON.stringify(s));
  ok(`${tag}: rail on the destination`, s.rail === 'law', `rail=${s.rail}`);
  if (after) await after(p, tag);
  noErrors(tag, errors);
  await ctx.close();
}

if (want('directions')) {
  for (const [name] of DIRECTIONS) for (let rep = 1; rep <= REPS; rep++) await runDirection('mark', name, rep);
  for (const [name] of DIRECTIONS) await runDirection('rail', name, 1);
  for (const [name] of DIRECTIONS) await runDirection('key', name, 1);
}

if (want('rooms')) {
  for (const [from, to] of [['science', 'technology'], ['law', 'medicine'], ['design', 'business'], ['architecture', 'design'], ['technology', 'law'], ['business', 'architecture'], ['medicine', 'science']]) await runRoomToRoom(from, to);
}

if (want('careers')) {
  for (const [name, course] of DIRECTIONS) await runCareersPinned(name, course);
  for (const layout of Object.keys(LAYOUTS)) for (const [name, course] of DIRECTIONS) await runCareersFlow(layout, name, course);
}

if (want('cancel') && !process.env.CONTROL) {
  for (const inputName of Object.keys(INPUTS)) for (const [name] of DIRECTIONS) await runCancel(inputName, name);

  await runNotCancelled('Tab', (p) => p.keyboard.press('Tab'));
  await runNotCancelled('Shift', (p) => p.keyboard.press('Shift'));
  await runNotCancelled('Space on the focused mark', (p) => p.keyboard.press(' '));
  await runNotCancelled('ArrowDown moving along the rail', (p) => p.keyboard.press('ArrowDown'), async (p, tag) => {
    ok(`${tag}: focus moved along the rail`, await p.evaluate((h) => document.activeElement?.getAttribute('href') === h, '#explore-architecture'));
  });

  // the same direction pressed again while the page has arrived and the room is still faded out: the move must finish, never stay hidden
  for (const name of ['Medicine', 'Business', 'Science']) {
    const id = name.toLowerCase();
    const { ctx, p } = await open();
    await reachDiscover(p, name);
    const anchor = await anchorOf(p, id);
    await p.click(link(id));
    const landed = await p.evaluate(({ anchor, sel }) => new Promise((res) => {
      const t0 = performance.now();
      const tick = () => {
        if (document.getElementById('act-hero').dataset.travel === 'out' && Math.abs(scrollY - anchor) <= 3) { document.querySelector(sel).click(); return res(true); }
        if (performance.now() - t0 > 5000) return res(false);
        requestAnimationFrame(tick);
      };
      tick();
    }), { anchor, sel: link(id) });
    await p.waitForTimeout(4500);
    const s = await settled(p, id);
    ok(`pressed again while settling ${name}: the press landed mid-move`, landed);
    ok(`pressed again while settling ${name}: the room is shown and the rail is right`, s.travel === '' && s.own > 0.95 && s.active === id && s.rail === id, JSON.stringify(s));
    await ctx.close();
  }

  // a different direction pressed on the way: the second choice wins
  {
    const { ctx, p } = await open();
    await reachDiscover(p, 'Medicine');
    await p.click(link('medicine'));
    await p.waitForTimeout(350);
    await p.click(link('law'));
    await p.waitForTimeout(5000);
    const s = await settled(p, 'law');
    ok('changed mind on the way: ends on the second direction', s.travel === '' && s.own > 0.95 && s.active === 'law' && s.rail === 'law', JSON.stringify(s));
    await ctx.close();
  }

  // a different direction pressed during the fade-in: the second choice wins and the first cannot unlock the rail
  {
    const { ctx, p } = await open();
    await reachDiscover(p, 'Medicine');
    await p.click(link('medicine'));
    const landed = await p.evaluate((sel) => new Promise((res) => {
      const t0 = performance.now();
      const tick = () => {
        if (document.getElementById('act-hero').dataset.travel === 'in') { document.querySelector(sel).click(); return res(true); }
        if (performance.now() - t0 > 5000) return res(false);
        requestAnimationFrame(tick);
      };
      tick();
    }), link('science'));
    await startSampler(p, 'science', 3500);
    await p.waitForTimeout(3900);
    const trace = await p.evaluate(() => window.__s);
    const s = await settled(p, 'science');
    const wrong = trace.filter((r) => r[TRAVEL] !== '' && r[RAIL_NOW] !== 'science');
    ok('changed mind during the fade-in: the press landed', landed);
    ok('changed mind during the fade-in: rail stays on the new destination', wrong.length === 0, `${wrong.length} of ${trace.length} frames wrong`);
    ok('changed mind during the fade-in: ends on the second direction', s.travel === '' && s.own > 0.95 && s.active === 'science' && s.rail === 'science', JSON.stringify(s));
    await ctx.close();
  }

  // a wheel during the fade-in: the visitor keeps control and the rail is released
  {
    const { ctx, p } = await open();
    const { sel } = await reachDiscover(p, 'Law');
    await p.click(sel);
    await p.waitForFunction(() => document.getElementById('act-hero').dataset.travel === 'in', null, { timeout: 5000, polling: 'raf' });
    await p.mouse.wheel(0, 460);
    await p.waitForTimeout(2800);
    const s = await settled(p);
    ok('wheel during the fade-in: rail follows the room on screen', s.travel === '' && !!s.active && s.rail === s.active && s.active !== 'law', JSON.stringify(s));
    await ctx.close();
  }

  // cancelling a move that started in Scene 7
  for (const inputName of Object.keys(INPUTS)) {
    const tag = `See careers cancelled by ${inputName}`;
    const { ctx, p, errors } = await open();
    const btn = await sheetWith(p, 'Medicine', 'medicine-mbbs');
    const anchor = await anchorOf(p, 'medicine');
    const startY = await p.evaluate(() => Math.round(scrollY));
    await btn.click({ timeout: 8000 });
    await midMove(p, startY);
    await INPUTS[inputName](p, ctx);
    await p.waitForTimeout(2800);
    const s1 = await settled(p);
    await p.waitForTimeout(800);
    judgeCancelled(tag, s1, await settled(p), anchor);
    noErrors(tag, errors);
    await ctx.close();
  }

  // Ctrl+click on a rail link stays a browser action: a new tab, and no travel here
  {
    const { ctx, p } = await open();
    await reachDiscover(p, 'Law');
    const y = await p.evaluate(() => Math.round(scrollY));
    const [tab] = await Promise.all([ctx.waitForEvent('page', { timeout: 6000 }).catch(() => null), p.click(link('law'), { modifiers: ['Control'] })]);
    await p.waitForTimeout(600);
    const s = await settled(p);
    ok('Ctrl+click: opens a new tab', !!tab);
    ok('Ctrl+click: this page does not travel', s.travel === '' && Math.abs(s.y - y) <= 1, JSON.stringify(s));
    await ctx.close();
  }
}

await b.close();
console.log(`\n${PART}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
