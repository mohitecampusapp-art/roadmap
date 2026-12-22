import fs from 'node:fs';
import { buildPlan, MINUTES } from '../src/lib/planner.js';
import { computeStats } from '../src/lib/game.js';
const fde = JSON.parse(fs.readFileSync(new URL('../src/data/fde.json', import.meta.url)));
const track = { phases: fde };
let ok = true; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) ok = false; };
const st = (checks) => computeStats(track.phases, checks, true);
for (const m of MINUTES) {
  const p = buildPlan(track, st({}), {}, m);
  t(`${m} min: ${p.steps.length} steps, used ${p.used}`, p.steps.length >= 1 && (p.steps.length === 1 || p.used - (p.flash ? 15 : 0) <= m + 45));
}
const p0 = buildPlan(track, st({}), {}, 60);
t('first step is phase 0 topic 0 notes', p0.steps[0].phase === 0 && p0.steps[0].idx === 0 && p0.steps[0].panel === 'n');
const p1 = buildPlan(track, st({ 'r0-0-n': true }), { 'r0-0-n': true }, 60);
t('read section skipped', !(p1.steps[0].idx === 0 && p1.steps[0].panel === 'n'));
const only = {}; track.phases[0].tasks.forEach((_, i) => (only[`0-${i}`] = true));
const p2 = buildPlan(track, st(only), only, 120);
t('locked phase 1 not suggested (gate not passed)', p2.empty || p2.steps.every((s) => s.phase === 0));
process.exit(ok ? 0 : 1);
