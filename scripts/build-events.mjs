#!/usr/bin/env node
// ============================================================================
// build-events.mjs (site-resident copy of the Prevailing Path events engine)
//
// Merges every data/event-sources/events-*.json into src/data/events.json.
// Each event carries its own status. Authoritative events (confirmed | verify |
// done) are the spine and always kept; proposed (working-draft) events are
// layered in only where the spine has not filled that slot, matched by
// date + category so a confirmed weekly replaces its proposed twin.
//
// The daily refresh task overwrites data/event-sources/events-confirmed.json
// from the live calendar, then runs this. Canonical engine: ../engine/scripts.
// Run from the repo root: node scripts/build-events.mjs
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(ROOT, 'data', 'event-sources');
const OUT = path.join(ROOT, 'src', 'data', 'events.json');

const SERIES = {
  'music-bingo': ['music bingo'],
  'live-music': ['music at the marina', 'live music'],
  'nfl': ['nfl', 'football sunday', 'football monday'],
};
const AUTHORITATIVE = new Set(['confirmed', 'verify', 'done']);
const slug = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
function category(title) {
  const t = (title || '').toLowerCase();
  for (const [cat, subs] of Object.entries(SERIES)) if (subs.some((s) => t.includes(s))) return cat;
  return slug(title);
}
function minutes(time) {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(time || '');
  if (!m) return 0;
  let h = Number(m[1]); const mi = Number(m[2]); const ap = (m[3] || '').toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + mi;
}

const files = fs.readdirSync(SRC_DIR).filter((f) => /^events-.*\.json$/.test(f)).map((f) => path.join(SRC_DIR, f));
let all = [];
const report = [];
for (const f of files) {
  const raw = JSON.parse(fs.readFileSync(f, 'utf8'));
  const arr = Array.isArray(raw) ? raw : (raw.events || []);
  report.push([path.basename(f), arr.length]);
  all = all.concat(arr);
}

const spine = [], proposed = [];
for (const e of all) {
  if (!e || !e.date || e.status === 'cancelled') continue;
  if (e.status === 'proposed') proposed.push(e); else spine.push(e);
}
const spineKeys = new Set(spine.map((e) => `${e.date}|${category(e.what)}`));
let merged = [...spine];
let dropped = 0;
for (const e of proposed) {
  if (spineKeys.has(`${e.date}|${category(e.what)}`)) { dropped++; continue; }
  merged.push(e);
}
const seen = new Set();
merged = merged.filter((e) => { const k = `${e.date}|${e.time}|${e.what}`; if (seen.has(k)) return false; seen.add(k); return true; });
merged.sort((a, b) => a.date === b.date ? minutes(a.time) - minutes(b.time) : a.date.localeCompare(b.date));

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(merged, null, 2) + '\n');

for (const [n, c] of report) console.log('input', n, c);
console.log(`spine ${spine.length}, proposed kept ${proposed.length - dropped}, dropped ${dropped}, written ${merged.length}`);
