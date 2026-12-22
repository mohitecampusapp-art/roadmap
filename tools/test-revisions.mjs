import { advance, dueList, newEntry, DAY, INTERVALS } from '../src/lib/revisions.js';
let ok = true; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) ok = false; };
const t0 = 1_000_000_000_000;
let e = newEntry(t0);
t('first review due after 1 day', e.due === t0 + DAY && e.stage === 0);
t('not due before 1 day', dueList({ a: e }, t0 + DAY - 1).length === 0);
t('due at 1 day', dueList({ a: e }, t0 + DAY).length === 1);
const days = [];
let now = t0;
for (let s = 0; s < 5; s += 1) { now = Math.max(now, e.due); e = advance(e, now); days.push(e.stage < 5 ? Math.round((e.due - t0) / DAY) : 'end'); }
t(`on-time schedule is ${JSON.stringify(days)}`, JSON.stringify(days) === JSON.stringify([3, 7, 14, 30, 'end']));
t('finished after 5 reviews', e.stage === INTERVALS.length && dueList({ a: e }, t0 + 999 * DAY).length === 0);
let late = advance(newEntry(t0), t0 + 10 * DAY);
t('late review: next due at least 1 day later (not instantly)', late.due >= t0 + 11 * DAY);
process.exit(ok ? 0 : 1);
