#!/usr/bin/env node
// Map a raw Google Calendar export (JSON with an `events` array) into the
// site's confirmed-events schema at data/event-sources/events-confirmed.json.
// Usage: node scripts/calendar-to-confirmed.mjs <raw-calendar.json>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rawPath = process.argv[2];
if (!rawPath) { console.error('need raw calendar json path'); process.exit(1); }
const OUT = path.join(ROOT, 'data', 'event-sources', 'events-confirmed.json');

const data = JSON.parse(fs.readFileSync(rawPath, 'utf8'));
const events = data.events || data.items || [];

const to12h = (hhmm) => {
  let [h, m] = hhmm.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12; if (h === 0) h = 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
};
const cleanTitle = (s) => (s || '').trim().replace(/\s*-\s*$/, '').trim();
const whereFor = (t) => /marina|cruise|boat|paddle|kayak|mahjong|pontoon/.test((t || '').toLowerCase()) ? 'The Marina' : 'The Pub';

const rows = [];
for (const e of events) {
  if (!e || e.status === 'cancelled') continue;
  const st = e.start || {};
  let date, time;
  if (st.dateTime) { date = st.dateTime.slice(0, 10); time = to12h(st.dateTime.slice(11, 16)); }
  else if (st.date) { date = st.date; time = 'All day'; }
  else continue;
  const what = cleanTitle(e.summary);
  if (!what) continue;
  rows.push({ date, time, what, where: whereFor(what), status: 'confirmed', source: 'calendar' });
}
const seen = new Set();
const out = rows.filter((r) => { const k = `${r.date}|${r.time}|${r.what}`; if (seen.has(k)) return false; seen.add(k); return true; });
out.sort((a, b) => a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date));
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log('confirmed written:', out.length, '->', OUT);
