import { useEffect, useMemo, useRef, useState } from 'react';
import { tr, useLang } from '../lib/lang.js';
import LangSwitch from './LangSwitch.jsx';
import { tracks } from '../data/trackLite.js';
import { useActivity, getActivityMap, dayKeyOf, logActivity } from '../lib/activity.js';
import { SAVED, WEAK, loadSet } from '../lib/ivstore.js';
import { toggleTheme, usePrefs } from '../lib/prefs.js';
import { taskKey } from '../lib/game.js';

const readJson = (k, d = {}) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };

/** Real data se numbers: koi fake stat nahi. */
function collect() {
  const perTrack = tracks.map((t) => {
    const checks = readJson(t.storageKey);
    const total = t.phases.reduce((s, p) => s + p.tasks.length, 0);
    const done = t.phases.reduce((s, p) => s + p.tasks.filter((_, ti) => checks[taskKey(p.n, ti)]).length, 0);
    return { id: t.id, label: t.label, total, done };
  });
  const ui = readJson('dsa-course-ui-v1');
  return {
    perTrack,
    ticks: perTrack.reduce((s, x) => s + x.done, 0),
    dsaDone: Object.keys(ui.done || {}).length,
    saved: loadSet(SAVED).size,
    weak: loadSet(WEAK).size,
  };
}

const BADGES = [
  ['Starter', 'First day', (s) => s.days >= 1, (s) => `${Math.min(s.days, 1)}/1 day`],
  ['3-day streak', '3 days in a row', (s) => s.best >= 3, (s) => `${Math.min(s.best, 3)}/3`],
  ['Week warrior', '7 days in a row', (s) => s.best >= 7, (s) => `${Math.min(s.best, 7)}/7`],
  ['Habit', '30 days in a row', (s) => s.best >= 30, (s) => `${Math.min(s.best, 30)}/30`],
  ['Roadmap walker', '25 topics tick', (s) => s.ticks >= 25, (s) => `${Math.min(s.ticks, 25)}/25`],
  ['Roadmap runner', '100 topics tick', (s) => s.ticks >= 100, (s) => `${Math.min(s.ticks, 100)}/100`],
  ['DSA beginner', '10 DSA lessons', (s) => s.dsaDone >= 10, (s) => `${Math.min(s.dsaDone, 10)}/10`],
  ['DSA grinder', '50 DSA lessons', (s) => s.dsaDone >= 50, (s) => `${Math.min(s.dsaDone, 50)}/50`],
  ['Focused', '5 focus sessions', (s) => s.focus >= 5, (s) => `${Math.min(s.focus, 5)}/5`],
];

function bestStreak(map) {
  const days = Object.keys(map).filter((k) => map[k] > 0).sort();
  let best = 0, run = 0, prev = null;
  for (const k of days) {
    const d = new Date(`${k}T00:00:00`);
    run = prev && Math.round((d - prev) / 86400000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

function Heatmap({ map }) {
  const weeks = 26;
  const cells = useMemo(() => {
    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - (weeks * 7 - 1));
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7)); // Monday se shuru
    const out = [];
    for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const key = dayKeyOf(d);
      out.push({ key, n: map[key] || 0, label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) });
    }
    return out;
  }, [map]);
  const lvl = (n) => (n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 7 ? 3 : 4);
  const total = cells.reduce((s, c) => s + c.n, 0);
  const activeDays = cells.filter((c) => c.n > 0).length;
  return (
    <div>
      <div className="hm" role="img" aria-label={tr(`Last 26 weeks: ${activeDays} active days, ${total} activities`, `Pichhle 26 hafton me ${activeDays} din active, ${total} kaam`)}>
        {cells.map((c) => <i key={c.key} className={`l${lvl(c.n)}`} title={`${c.label}: ${c.n} ${tr('activities', 'kaam')}`} />)}
      </div>
      <div className="hm-leg"><span>{tr('Less', 'Kam')}</span><i className="l0" /><i className="l1" /><i className="l2" /><i className="l3" /><i className="l4" /><span>{tr('More', 'Zyada')}</span></div>
    </div>
  );
}

const POMO = 'pomodoro-v1';
const MODES = { focus: 25 * 60, break: 5 * 60 };
const loadPomo = () => { const p = readJson(POMO); return { mode: p.mode === 'break' ? 'break' : 'focus', endsAt: p.endsAt || null, left: p.left || null, sessions: p.sessions || {} }; };

function Pomodoro() {
  const [st, setSt] = useState(loadPomo);
  const [now, setNow] = useState(Date.now());
  const stRef = useRef(st);
  stRef.current = st;
  const save = (n) => { setSt(n); try { localStorage.setItem(POMO, JSON.stringify(n)); } catch { /* ignore */ } };
  useEffect(() => {
    if (!st.endsAt) return undefined;
    const t = setInterval(() => {
      setNow(Date.now());
      const s = stRef.current;
      if (s.endsAt && Date.now() >= s.endsAt) {
        const today = dayKeyOf(new Date());
        const sessions = s.mode === 'focus' ? { ...s.sessions, [today]: (s.sessions[today] || 0) + 1 } : s.sessions;
        if (s.mode === 'focus') logActivity(1);
        save({ mode: s.mode === 'focus' ? 'break' : 'focus', endsAt: null, left: null, sessions });
      }
    }, 500);
    return () => clearInterval(t);
  }, [st.endsAt]);
  const left = st.endsAt ? Math.max(0, Math.ceil((st.endsAt - now) / 1000)) : st.left ?? MODES[st.mode];
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const running = !!st.endsAt;
  const start = () => save({ ...st, endsAt: Date.now() + left * 1000, left: null });
  const pause = () => save({ ...st, endsAt: null, left: Math.max(1, Math.ceil((st.endsAt - Date.now()) / 1000)) });
  const reset = () => save({ ...st, endsAt: null, left: null });
  const sw = (mode) => save({ ...st, mode, endsAt: null, left: null });
  const today = st.sessions[dayKeyOf(new Date())] || 0;
  return (
    <section className="pf-card" aria-label="Focus timer">
      <h2>Focus timer</h2>
      <div className="pomo-modes" role="tablist">
        {['focus', 'break'].map((m) => <button key={m} type="button" role="tab" aria-selected={st.mode === m} className={st.mode === m ? 'on' : ''} onClick={() => sw(m)}>{m === 'focus' ? 'Focus 25' : 'Break 5'}</button>)}
      </div>
      <div className="pomo-time" role="timer" aria-live="off">{mm}:{ss}</div>
      <div className="pomo-btns">
        {running ? <button type="button" className="pf-btn" onClick={pause}>Pause</button> : <button type="button" className="pf-btn pri" onClick={start}>{st.left ? 'Resume' : 'Start'}</button>}
        <button type="button" className="pf-btn" onClick={reset}>Reset</button>
      </div>
      <p className="pf-note">{tr(`${today} focus sessions today. Each completed session counts as 1 activity toward today\'s goal.`, `Aaj ${today} focus session. Har poora session aaj ke goal me 1 kaam gina jata hai.`)}</p>
    </section>
  );
}

export default function ProfilePage({ onHome, onGo }) {
  useLang();
  const act = useActivity();
  const prefs = usePrefs();
  const map = getActivityMap();
  const data = useMemo(collect, []);
  const focus = Object.values(readJson(POMO).sessions || {}).reduce((s, n) => s + n, 0);
  const stat = { days: Object.values(map).filter((n) => n > 0).length, best: bestStreak(map), ticks: data.ticks, dsaDone: data.dsaDone, focus };
  const earned = BADGES.filter((b) => b[2](stat)).length;

  return (
    <div className="pf">
      <header className="pf-head">
        <button type="button" className="pf-back" onClick={onHome}>← Home</button>
        <h1>Profile and stats</h1>
        <LangSwitch />
        <button type="button" className="pf-btn" onClick={toggleTheme}>{prefs.theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
      </header>

      <div className="pf-grid3">
        <div className="pf-stat"><b>{act.streak}</b><span>Day streak</span></div>
        <div className="pf-stat"><b>{act.today}/{act.goal}</b><span>{tr("Today's goal", "Aaj ka goal")}</span></div>
        <div className="pf-stat"><b>{stat.days}</b><span>Active days</span></div>
        <div className="pf-stat"><b>{stat.best}</b><span>Best streak</span></div>
        <div className="pf-stat"><b>{data.ticks}</b><span>Roadmap topics</span></div>
        <div className="pf-stat"><b>{data.dsaDone}</b><span>DSA lessons</span></div>
      </div>

      <section className="pf-card" aria-label="Activity">
        <h2>Study activity</h2>
        <Heatmap map={map} />
      </section>

      <section className="pf-card" aria-label="Roadmap progress">
        <h2>Roadmap progress</h2>
        <ul className="pf-rm">
          {data.perTrack.map((t) => {
            const pct = t.total ? Math.round((t.done / t.total) * 100) : 0;
            return (
              <li key={t.id}>
                <button type="button" onClick={() => onGo(t.id)}>
                  <span className="n">{t.label}</span>
                  <span className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label={`${t.label} progress`}><i style={{ width: `${pct}%` }} /></span>
                  <span className="p">{t.done}/{t.total}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <Pomodoro />

      <section className="pf-card" aria-label="Badges">
        <h2>Badges <small>{earned}/{BADGES.length}</small></h2>
        <ul className="pf-badges">
          {BADGES.map((b) => {
            const ok = b[2](stat);
            return <li key={b[0]} className={ok ? 'ok' : ''}><b>{b[0]}</b><span>{b[1]}</span><em>{ok ? 'Earned' : b[3](stat)}</em></li>;
          })}
        </ul>
      </section>

      <section className="pf-card" aria-label="Interview">
        <h2>Interview prep</h2>
        <p className="pf-note">{tr('Saved questions', 'Saved questions')}: <b>{data.saved}</b>. {tr('Marked for revision (missed in mock)', 'Revision wale (mock me galat)')}: <b>{data.weak}</b>.</p>
        <button type="button" className="pf-btn pri" onClick={() => onGo('interview')}>{tr('Open interview section', 'Interview section kholo')}</button>
      </section>
    </div>
  );
}
