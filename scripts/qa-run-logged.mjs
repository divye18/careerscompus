#!/usr/bin/env node
/**
 * Runs a QA script and preserves the evidence: stdout and stderr in separate files with a unique name per run (never
 * overwritten), plus exit code or signal, duration, free memory, and server health polled during the run.
 * Usage: node scripts/qa-run-logged.mjs <logDir> <label> <script> [args...]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
const [dir, label, script, ...args] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const stamp = `${new Date().toISOString().replace(/[:.]/g, '-')}-${process.pid}`;
const base = `${dir}/${label}-${stamp}`;
const out = fs.openSync(`${base}.stdout.log`, 'wx');
const err = fs.openSync(`${base}.stderr.log`, 'wx');
const t0 = Date.now();
const health = [];
// The poll ticks every 3s. A much longer gap between ticks means the host was suspended (sleep or Modern Standby) or
// stalled, and the run's result says nothing about the site: it is reported as INVALID instead of as a failure.
let lastTick = Date.now(), maxGapMs = 0;
const poll = setInterval(async () => {
  const t = Date.now();
  maxGapMs = Math.max(maxGapMs, t - lastTick);
  lastTick = t;
  try {
    const r = await fetch('http://localhost:3100/robots.txt', { signal: AbortSignal.timeout(4000) });
    health.push({ atMs: t - t0, status: r.status, ms: Date.now() - t });
  } catch (e) {
    health.push({ atMs: t - t0, error: e.cause?.code || e.message });
  }
}, 3000);
const memStart = os.freemem();
// Optional: QA_PROBE names a preload module that records browser events to <base>.events.log.
const probe = process.env.QA_PROBE ? ['--import', pathToFileURL(process.env.QA_PROBE).href] : [];
const child = spawn(process.execPath, [...probe, script, ...args], { stdio: ['ignore', out, err], env: { ...process.env, QA_EVENTS: `${base}.events.log` } });
child.on('exit', (code, signal) => {
  clearInterval(poll);
  const worst = Math.max(0, ...health.map((h) => h.ms ?? 0));
  maxGapMs = Math.max(maxGapMs, Date.now() - lastTick);
  const hostSuspended = maxGapMs > 15000;
  const summary = { label, script, args, code, signal, durationMs: Date.now() - t0, maxTimerGapMs: maxGapMs, hostSuspended, freeMemMbStart: Math.round(memStart / 1048576), freeMemMbEnd: Math.round(os.freemem() / 1048576), load: os.loadavg(), healthPolls: health.length, healthFailures: health.filter((h) => h.error || h.status !== 200), slowestHealthMs: worst };
  fs.writeFileSync(`${base}.summary.json`, JSON.stringify(summary, null, 1));
  const tail = fs.readFileSync(`${base}.stdout.log`, 'utf8').trim().split('\n').pop();
  const failures = (fs.readFileSync(`${base}.stdout.log`, 'utf8').match(/^FAIL .*$/gm) ?? []).length;
  const stderrSize = fs.statSync(`${base}.stderr.log`).size;
  console.log(`${hostSuspended ? 'INVALID(host suspended or stalled ' + Math.round(maxGapMs / 1000) + 's) ' : ''}${label} exit=${code} ${Math.round(summary.durationMs / 1000)}s fails=${failures} stderr=${stderrSize}b healthFail=${summary.healthFailures.length} slowest=${worst}ms | ${String(tail).slice(0, 80)}`);
  process.exit(0);
});
