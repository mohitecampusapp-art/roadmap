import { useEffect, useMemo, useState } from 'react';
import LangSwitch from './LangSwitch.jsx';
import { tr, useLang } from '../lib/lang.js';
import { useSrs, dueItems, reviewed } from '../lib/srs.js';
import { DSA_CUR } from '../lib/dsaCur.js';
import { guideMeta as guides } from '../data/deep/meta.js';
import { tracks } from '../data/trackLite.js';
import { GOAL, getActivity, useActivity } from '../lib/activity.js';
import { computeStats, taskKey } from '../lib/game.js';
import { toggleTheme, usePrefs } from '../lib/prefs.js';
import { FAQS, GUIDE_ICONS, TRACK_INFO, photos, TECH_GUIDE } from './landing/data.js';
import { Icon } from './landing/icons.jsx';
import './landing/landing.css';

const BASE = import.meta.env.BASE_URL;
const readJson = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k)) || {};
  } catch {
    return {};
  }
};
const go = (id) => (e) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/** Real photo if the file exists in src/assets/photos, else the designed fallback. */
const SHORT = { fde: 'FDE', sde: 'SDE', aiml: 'AI/ML' };

function Photo({ name, alt, ratio, children }) {
  const src = photos[name];
  return (
    <div className="lp-photo" style={src ? { aspectRatio: ratio } : undefined}>
      {src ? <img src={src} alt={alt} loading="lazy" decoding="async" /> : children}
    </div>
  );
}

function Logo({ onClick }) {
  return (
    <a href="./" className="lp-logo" onClick={onClick} aria-label="Roadmaps home">
      <img src={`${BASE}favicon.png`} alt="" width="34" height="34" />
      <span>Roadmaps</span>
    </a>
  );
}

function Header({ onStart, onInterview, onBookmarks, bookmarkCount, onSearch }) {
  const [open, setOpen] = useState(false);
  const p = usePrefs();
  const links = [['Home', 'top'], ['Roadmaps', 'roadmaps'], ['Guides', 'guides'], ['How It Works', 'how'], ['FAQs', 'faq']];
  const nav = (id) => (e) => {
    setOpen(false);
    if (id === 'top') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else go(id)(e);
  };
  return (
    <header className="lp-header">
      <div className="lp-wrap lp-header-in">
        <Logo onClick={nav('top')} />
        <nav className={`lp-nav${open ? ' open' : ''}`} aria-label="Main">
          {links.map(([l, id]) => (
            <a key={id} href={`#${id}`} onClick={nav(id)}>{l}</a>
          ))}
          <a href="#interview" className="lp-nav-iv" onClick={(e) => { e.preventDefault(); setOpen(false); onInterview(); }}>Interview</a>
        </nav>
        <div className="lp-actions">
          <LangSwitch className="lp-lang" />
          <button type="button" className="lp-icon-btn" onClick={toggleTheme} aria-label={p.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            {p.theme === 'dark' ? <Icon.Sun /> : <Icon.Moon />}
          </button>
          <button type="button" className="lp-icon-btn" onClick={onSearch} aria-label="Search (Ctrl K)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></svg>
          </button>
          <button type="button" className="lp-icon-btn lp-bm" onClick={onBookmarks} aria-label={`Bookmarks (${bookmarkCount})`}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
            {bookmarkCount > 0 && <span>{bookmarkCount}</span>}
          </button>
          <button type="button" className="lp-btn lp-btn-primary lp-hide-sm" onClick={onStart}>Start Learning</button>
          <button type="button" className="lp-icon-btn lp-menu" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
            {open ? <Icon.Close /> : <Icon.Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

function PathPreview({ track, max = 4, done = 0 }) {
  const items = track.phases.slice(0, max);
  return (
    <ol className="lp-path">
      {items.map((ph, i) => (
        <li key={ph.n} className={i < done ? 'done' : i === done ? 'now' : ''}>
          <span className="dot" />
          <span className="t">{ph.title}</span>
          <span className="w">{ph.weeks}</span>
        </li>
      ))}
    </ol>
  );
}

const SAMPLE_TABS = {
  Notes: [
    ['p', 'Python mein list ek aisa data structure hai jisme hum multiple values ko ek hi variable mein store kar sakte hain.'],
    ['code', 'fruits = ["Apple", "Mango", "Banana"]\nprint(fruits[0])'],
    ['out', 'Apple'],
    ['tip', 'Python lists mutable hoti hain, matlab aap unki values baad mein change kar sakte ho.'],
  ],
  Chapter: [
    ['p', 'Index 0 se shuru hota hai. fruits[-1] last item deta hai.'],
    ['code', 'fruits.append("Orange")\nprint(len(fruits))'],
    ['out', '4'],
  ],
  'Q&A': [['q', 'What is the difference between a list and a tuple?'], ['p', 'A list is mutable and a tuple is immutable. Use a tuple for fixed data.']],
  'My Notes': [['p', 'Your own notes save automatically in this browser.']],
};

function ReaderPreview() {
  const [tab, setTab] = useState('Notes');
  const [done, setDone] = useState(false);
  return (
    <div className="lp-reader" role="group" aria-label="Preview of the learning reader (sample content)">
      <div className="lp-reader-bar"><span>Sample preview</span><span>Python · Topic 3 of 8</span></div>
      <h3>Python Lists</h3>
      <div className="lp-tabs" role="tablist">
        {Object.keys(SAMPLE_TABS).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      <div className="lp-reader-body">
        {SAMPLE_TABS[tab].map(([k, v], i) =>
          k === 'code' ? <pre key={i} className="lp-code">{v}</pre>
          : k === 'out' ? <pre key={i} className="lp-code out"><b>Output</b>{v}</pre>
          : k === 'tip' ? <p key={i} className="lp-tip"><b>Quick tip</b>{v}</p>
          : k === 'q' ? <p key={i} className="lp-q">{v}</p>
          : <p key={i}>{v}</p>,
        )}
      </div>
      <div className="lp-reader-foot">
        <div className="lp-bar"><i style={{ width: done ? '100%' : '62%' }} /></div>
        <button type="button" className={`lp-btn lp-btn-sm${done ? ' lp-btn-primary' : ''}`} onClick={() => setDone((d) => !d)}>
          {done ? 'Marked as read' : 'Mark as read'}
        </button>
      </div>
    </div>
  );
}

function Phone({ track }) {
  return (
    <div className="lp-phone" aria-hidden="true">
      <div className="lp-phone-screen">
        <b className="lp-phone-title">{track.label} roadmap</b>
        <div className="lp-bar"><i style={{ width: '38%' }} /></div>
        <PathPreview track={track} max={4} done={1} />
        <ul className="lp-phone-tasks">
          {track.phases[0].tasks.slice(0, 3).map((t, i) => (
            <li key={i} className={i === 0 ? 'on' : ''}><span />{t.t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div className="lp-faq">
      {FAQS.map(([q, a], i) => (
        <div key={q} className={`lp-faq-item${open === i ? ' open' : ''}`}>
          <h3>
            <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} id={`faqb-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{q}</span>
              {open === i ? <Icon.Minus /> : <Icon.Plus />}
            </button>
          </h3>
          <div id={`faq-${i}`} role="region" aria-labelledby={`faqb-${i}`} className="lp-faq-a"><p>{a}</p></div>
        </div>
      ))}
    </div>
  );
}

function ReviseToday({ onOpenDsa, onOpenInterview }) {
  const all = useSrs();
  const due = dueItems(all);
  if (!due.length) return null;
  const open = (x) => {
    if (x.kind === 'dsa') { try { localStorage.setItem(DSA_CUR, String(x.idx)); } catch { /* ignore */ } onOpenDsa(); }
    else { try { localStorage.setItem('interview-open-v1', 'list'); } catch { /* ignore */ } onOpenInterview(); }
  };
  return (
    <section className="lp-sec lp-wrap lp-revise" id="revise" aria-label="Revise today">
      <div className="lp-head"><h2>Revise today</h2><p>{due.length} item{due.length > 1 ? 's' : ''} due for a quick revision (1, 3 and 7 days after you studied them).</p></div>
      <ul>
        {due.slice(0, 6).map((x) => (
          <li key={x.id}>
            <button type="button" className="lp-rv-open" onClick={() => open(x)}><b>{x.title}</b><small>{x.sub}</small></button>
            <button type="button" className="lp-rv-done" onClick={() => reviewed(x.id)}>Done</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Home({ onOpenInterview, onOpenDsa, onOpenTrack, onOpenGuides, onOpenBookmarks, onSearch, bookmarkCount = 0 }) {
  useLang();
  const act = useActivity();
  const data = useMemo(() => {
    let topics = 0;
    let done = 0;
    let xp = 0;
    const per = tracks.map((t) => {
      const checks = readJson(t.storageKey);
      let total = 0;
      let d = 0;
      t.phases.forEach((p) => p.tasks.forEach((_, i) => { total += 1; if (checks[taskKey(p.n, i)]) d += 1; }));
      topics += total;
      done += d;
      xp += computeStats(t.phases, checks, true).xp;
      return { t, total, done: d };
    });
    return { per, topics, done, xp };
  }, []);
  const next = useMemo(() => data.per.filter((x) => x.done > 0 && x.done < x.total).slice(0, 3).map(({ t }) => {
    const checks = readJson(t.storageKey);
    for (const p of t.phases) for (let i = 0; i < p.tasks.length; i += 1) if (!checks[taskKey(p.n, i)]) return { t, ph: p.n, title: p.tasks[i].t };
    return null;
  }).filter(Boolean), [data]);
  const chapters = useMemo(() => Object.values(guides).reduce((a, g) => a + g.chapters, 0), []);
  let lastTab = null;
  try {
    lastTab = localStorage.getItem('roadmap-active-tab');
  } catch {
    /* ignore */
  }
  const returning = data.done > 0 || !!lastTab;
  const toRoadmaps = (e) => go('roadmaps')(e);
  const start = () => document.getElementById('roadmaps')?.scrollIntoView({ behavior: 'smooth' });
  const fde = tracks[0];
  const streak = act.streak;
  const real = data.done > 0 || streak > 0;
  const sample = { streak: 5, today: 2, xp: 340, level: 'Apprentice', done: 12, total: 37, phase: 38 };
  const show = real
    ? { streak, today: Math.min(getActivity().today, 99), xp: data.xp, level: '', done: data.done, total: data.topics, phase: Math.round((data.done / data.topics) * 100) }
    : sample;
  useEffect(() => { document.title = 'Roadmaps: free tech learning in Hinglish'; }, []);

  return (
    <div className="lp" id="top">
      <Header onSearch={onSearch} onInterview={onOpenInterview} onStart={start} onBookmarks={onOpenBookmarks} bookmarkCount={bookmarkCount} />
      <main>
        {/* HERO */}
        <section className="lp-hero lp-wrap">
          <div className="lp-hero-copy">
            <p className="lp-eyebrow">{tr('Free tech learning', 'Free tech learning in Hinglish')}</p>
            {real ? <h1>Welcome back. <em>Keep your streak going.</em></h1> : <h1>Your tech career starts with a <em>clear roadmap.</em></h1>}
            <p className="lp-lead">Learn programming, AI, data science and more with step-by-step roadmaps, {tr('clear notes', 'simple Hinglish notes')}, practical projects and interview preparation. Completely free, without any login.</p>
            <div className="lp-cta">
              <button type="button" className="lp-btn lp-btn-primary lp-btn-lg" onClick={toRoadmaps}>
                {returning ? 'Continue Learning' : 'Explore Roadmaps'} <Icon.Arrow />
              </button>
              <button type="button" className="lp-btn lp-btn-lg" onClick={() => onOpenGuides()}>Browse Guides</button>
            </div>
            <ul className="lp-trust">
              <li><Icon.Check /> 100% Free</li>
              <li><Icon.Check /> No Login Required</li>
              <li><Icon.Check /> Learn Offline</li>
            </ul>
          </div>
          <div className="lp-hero-media">
            {real ? (
              <div className="lp-today" aria-label="Your day">
                <div className="lp-today-top">
                  <svg viewBox="0 0 80 80" width="92" height="92" role="img" aria-label={`Daily goal ${Math.min(show.today, GOAL)} of ${GOAL}`}>
                    <circle cx="40" cy="40" r="33" fill="none" stroke="var(--line)" strokeWidth="8" />
                    <circle cx="40" cy="40" r="33" fill="none" stroke="var(--green)" strokeWidth="8" strokeLinecap="round" strokeDasharray={207.3} strokeDashoffset={207.3 * (1 - Math.min(1, show.today / GOAL))} transform="rotate(-90 40 40)" />
                    <text x="40" y="46" textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--text)">{Math.min(show.today, GOAL)}/{GOAL}</text>
                  </svg>
                  <div><small>Today's goal</small><b>{show.today >= GOAL ? 'Goal complete' : (GOAL - show.today) + ' more to go'}</b></div>
                </div>
                <ul className="lp-today-stats">
                  <li><b>{show.streak}</b><span>day streak</span></li>
                  <li><b>{show.xp}</b><span>XP</span></li>
                  <li><b>{show.done}/{show.total}</b><span>topics done</span></li>
                </ul>
                {next[0] ? (
                  <div className="lp-today-next">
                    <small>Up next · {next[0].t.label}</small>
                    <b>{next[0].title}</b>
                    <button type="button" className="lp-btn lp-btn-primary" onClick={() => onOpenTrack(next[0].t.id)}>Open roadmap</button>
                  </div>
                ) : (
                  <div className="lp-today-next">
                    <small>Pick something</small>
                    <b>Revise with flashcards or try a DSA problem</b>
                    <button type="button" className="lp-btn lp-btn-primary" onClick={onOpenDsa}>Open DSA practice</button>
                  </div>
                )}
              </div>
            ) : (
              <svg className="lp-illus" viewBox="0 0 480 400" role="img" aria-label="A learning path with milestones leading to a job-ready flag">
                <rect x="20" y="20" width="440" height="360" rx="28" fill="var(--soft)" />
                <path d="M70 330 C 160 330, 120 250, 220 250 S 300 170, 340 150 S 400 100, 410 90" fill="none" stroke="var(--green)" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 14" />
                <g fill="var(--green)"><circle cx="70" cy="330" r="14" /><circle cx="220" cy="250" r="14" /><circle cx="340" cy="150" r="14" /></g>
                <g fill="var(--card)" stroke="var(--line)" strokeWidth="2"><rect x="60" y="260" width="110" height="34" rx="10" /><rect x="180" y="180" width="120" height="34" rx="10" /><rect x="300" y="80" width="120" height="34" rx="10" /></g>
                <g fontSize="14" fontWeight="700" fill="var(--text)" fontFamily="inherit"><text x="76" y="282">Basics</text><text x="196" y="202">Projects</text><text x="316" y="102">Job ready</text></g>
                <path d="M405 90 V 40 L 440 52 L 405 64" fill="var(--green)" stroke="var(--green)" strokeWidth="4" strokeLinejoin="round" />
                <g stroke="var(--text2)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M60 70 l-22 18 22 18" /><path d="M130 70 l22 18 -22 18" /><path d="M105 64 l-16 48" /></g>
              </svg>
            )}
          </div>
        </section>

        {/* STRIP */}
        <section className="lp-strip" aria-label="Platform highlights">
          <ul className="lp-wrap">
            <li><b>{tracks.length}</b><span>Career Roadmaps</span></li>
            <li><b>{Object.keys(guides).length}</b><span>Detailed Guides</span></li>
            <li><b>800</b><span>Interview Q&amp;As</span></li>
            <li><b>Free</b><span>Forever</span></li>
          </ul>
        </section>

        {/* UP NEXT: asli progress se */}
        {next.length > 0 && (
          <section className="lp-sec lp-wrap" aria-label="Up next">
            <div className="lp-head"><h2>Up next for you</h2><p>Your next unfinished topic in each roadmap you have started.</p></div>
            <ul className="lp-next">
              {next.map((n) => (
                <li key={n.t.id}>
                  <div><small>{n.t.label} · Phase {n.ph}</small><b>{n.title}</b></div>
                  <button type="button" className="lp-btn" onClick={() => onOpenTrack(n.t.id)}>Open roadmap</button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* REVISE TODAY */}
        <ReviseToday onOpenDsa={onOpenDsa} onOpenInterview={onOpenInterview} />

        {/* ROADMAPS */}
        <section className="lp-sec lp-wrap" id="roadmaps">
          <div className="lp-head">
            <h2>Choose your career path</h2>
            <p>Start from the basics and build job-ready skills with a structured learning path.</p>
          </div>
          <div className="lp-cards">
            {data.per.map(({ t, total, done }) => {
              const info = TRACK_INFO[t.id];
              return (
                <button type="button" key={t.id} className="lp-tcard" data-t={t.id} onClick={() => onOpenTrack(t.id)} aria-label={`Open ${info.name} roadmap`}>{SHORT[t.id] || info.name}</button>
              );
            })}
          </div>
        </section>


        {/* HOW IT WORKS */}
        <section className="lp-sec lp-alt" id="how">
          <div className="lp-wrap lp-split">
            <div className="lp-split-media">
              <Photo name="mobile" alt="Roadmaps on a phone" ratio="auto"><Phone track={fde} /></Photo>
            </div>
            <div>
              <h2>Learning made simple.</h2>
              <p className="lp-lead2">Confused about where to start? Follow a clear learning path and focus on one topic at a time.</p>
              <ol className="lp-steps">
                {[
                  ['Choose your roadmap', 'Select the career you want to pursue.'],
                  ['Learn step by step', 'Understand concepts through simple Hinglish explanations.'],
                  ['Practise what you learn', 'Complete checkpoints, projects and interview questions.'],
                  ['Track your progress', 'Build consistency and unlock new learning phases.'],
                ].map(([h, p], i) => (
                  <li key={h}><span className="n">{String(i + 1).padStart(2, '0')}</span><div><h3>{h}</h3><p>{p}</p></div></li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* STUDY TOOLS */}
        <section className="lp-sec lp-wrap" id="tools">
          <div className="lp-head">
            <h2>Study tools that fit around your day.</h2>
            <p>Plan your time, revise at the right moment and read the way you like. All of it is free and saved on your device.</p>
          </div>
          <ul className="lp-feat-list lp-tools">
            {[
              [Icon.Route, 'Personalised Roadmap', 'Tell us your goal, experience and weekly hours. Get a target date and a pace check.'],
              [Icon.Target, 'Daily Study Planner', 'Pick your minutes for the day and get a list of topics that fit.'],
              [Icon.Cards, 'Revision Scheduler', 'Finished topics come back after 1, 3, 7, 14 and 30 days.'],
              [Icon.Chart, 'Weak Topic Detection', 'Flashcard results show which topics need more practice.'],
              [Icon.Book, 'Bookmarks', 'Save topics, guide chapters and code snippets.'],
              [Icon.Wrench, 'Text Highlighting', 'Select any sentence and mark it yellow, green, blue or pink.'],
              [Icon.Arrow, 'Learning History', 'Jump back to the topics and chapters you opened recently.'],
              [Icon.Check, 'Estimated Reading Time', 'See roughly how many minutes each topic and chapter takes.'],
              [Icon.Wifi, 'Read Aloud', 'Listen to notes with your browser text-to-speech, where supported.'],
            ].map(([I, t, p]) => (
              <li key={t}><span className="ic"><I /></span><div><h3>{t}</h3><p>{p}</p></div></li>
            ))}
          </ul>
        </section>

        {/* GUIDES */}
        <section className="lp-sec lp-wrap" id="guides">
          <div className="lp-head">
            <h2>Explore detailed technical guides.</h2>
            <p>Learn individual technologies at your own pace with chapter-by-chapter explanations.</p>
          </div>
          <ul className="lp-guides">
            {GUIDE_ICONS.map((g) => (
              <li key={g.id}>
                <button type="button" onClick={() => onOpenGuides(g.id)}>
                  <svg viewBox="0 0 24 24" width="28" height="28" role="img" aria-label={g.name}><path d={g.icon.path} fill={`#${g.icon.hex}`} /></svg>
                  <span><b>{g.name}</b><small>{guides[g.id].chapters} chapters</small></span>
                  <Icon.Arrow />
                </button>
              </li>
            ))}
          </ul>
          <p className="lp-center"><button type="button" className="lp-btn lp-btn-lg" onClick={() => onOpenGuides('sdemap')}>SDE: 70 Topics Map</button>{' '}<button type="button" className="lp-btn lp-btn-lg" onClick={() => onOpenGuides()}>Explore All {Object.keys(guides).length} Guides <Icon.Arrow /></button></p>
        </section>

        {/* PROGRESS (dark) */}
        <section className="lp-sec lp-dark">
          <div className="lp-wrap lp-split">
            <div>
              <h2>Small steps. Real progress.</h2>
              <p className="lp-lead2">Complete topics, maintain your learning streak and unlock new phases as you build your skills.</p>
              <button type="button" className="lp-btn lp-btn-mint lp-btn-lg" onClick={toRoadmaps}>Start Your Learning Journey <Icon.Arrow /></button>
            </div>
            <div className="lp-dash" aria-label={real ? 'Your progress' : 'Sample progress preview'}>
              <p className="lp-mini-label">{real ? 'Your progress' : 'Preview with sample data'}</p>
              <div className="lp-dash-grid">
                <div><small>Learning streak</small><b>{show.streak} days</b></div>
                <div><small>Daily goal</small><b>{show.today} / 2</b></div>
                <div><small>XP</small><b>{show.xp}</b></div>
                <div><small>{real ? 'Topics' : 'Level'}</small><b>{real ? 'Done' : show.level}</b></div>
              </div>
              <div className="lp-dash-row"><span>Completed topics</span><span>{show.done} / {show.total}</span></div>
              <div className="lp-bar lp-bar-dark"><i style={{ width: `${show.phase}%` }} /></div>
              <PathPreview track={fde} max={4} done={1} />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-sec lp-wrap lp-narrow" id="faq">
          <div className="lp-head"><h2>Frequently asked questions</h2></div>
          <Faq />
        </section>

        {/* CTA */}
        <section className="lp-cta-sec">
          <div className="lp-wrap lp-split">
            <div>
              <h2>Ready to start learning?</h2>
              <p className="lp-lead2">Choose your roadmap and take the first step towards your tech career today.</p>
              <button type="button" className="lp-btn lp-btn-primary lp-btn-lg" onClick={toRoadmaps}>{returning ? 'Continue Learning' : 'Explore Free Roadmaps'} <Icon.Arrow /></button>
              <p className="lp-small">No login. No payment. Just learning.</p>
            </div>
            <Photo name="cta" alt="A student studying at home" ratio="4 / 3">
              <div className="lp-cta-fallback">
                <p className="lp-mini-label">Your next step</p>
                <PathPreview track={tracks[1]} max={4} done={0} />
              </div>
            </Photo>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap lp-foot-grid">
          <div>
            <Logo onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
            <p>Free, structured tech learning in simple Hinglish.</p>
          </div>
          <div>
            <h4>Career Roadmaps</h4>
            <ul>{tracks.map((t) => <li key={t.id}><button type="button" onClick={() => onOpenTrack(t.id)}>{t.label}</button></li>)}</ul>
          </div>
          <div>
            <h4>Learning</h4>
            <ul>
              <li><button type="button" onClick={() => onOpenGuides()}>Technical Guides</button></li>
              <li><a href="#how" onClick={go('how')}>How It Works</a></li>
              <li><a href="#reader" onClick={go('reader')}>Learning Reader</a></li>
            </ul>
          </div>
          <div>
            <h4>Resources</h4>
            <ul>
              <li><a href="#faq" onClick={go('faq')}>FAQs</a></li>
              <li><a href="#roadmaps" onClick={go('roadmaps')}>All Roadmaps</a></li>
            </ul>
          </div>
        </div>
        <div className="lp-wrap lp-foot-bottom"><span>© 2026 Roadmaps. All rights reserved.</span><span>Made for learners in India.</span></div>
      </footer>
    </div>
  );
}
