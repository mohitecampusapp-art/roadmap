import { useEffect, useMemo, useState } from 'react';
import { guideMeta as guides } from '../data/deep/meta.js';
import { tracks } from '../data/trackLite.js';
import { getActivity, useActivity } from '../lib/activity.js';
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

function Header({ onStart, onInterview, onBookmarks, bookmarkCount }) {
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
          <button type="button" className="lp-icon-btn" onClick={toggleTheme} aria-label={p.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            {p.theme === 'dark' ? <Icon.Sun /> : <Icon.Moon />}
          </button>
          <button type="button" className="lp-icon-btn lp-bm" onClick={onBookmarks} aria-label={`Bookmarks (${bookmarkCount})`}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
            {bookmarkCount > 0 && <span>{bookmarkCount}</span>}
          </button>
          <button type="button" className="lp-btn lp-hide-sm" onClick={onInterview}>Interview</button>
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

export default function Home({ onOpenInterview, onOpenDsa, onOpenTrack, onOpenGuides, onOpenBookmarks, bookmarkCount = 0 }) {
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
  const chapters = useMemo(() => Object.values(guides).reduce((a, g) => a + g.chapters, 0), []);
  let lastTab = null;
  try {
    lastTab = localStorage.getItem('roadmap-active-tab');
  } catch {
    /* ignore */
  }
  const startId = tracks.some((t) => t.id === lastTab) ? lastTab : tracks[0].id;
  const returning = data.done > 0 || !!lastTab;
  const toRoadmaps = (e) => go('roadmaps')(e);
  const start = () => (returning ? onOpenTrack(startId) : document.getElementById('roadmaps')?.scrollIntoView({ behavior: 'smooth' }));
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
      <div className="lp-announce" role="region" aria-label="Announcement">
        <span>New: DSA course page and 800 interview Q&As.</span>
        <button type="button" onClick={onOpenDsa}>DSA <Icon.Arrow /></button>
        <button type="button" onClick={onOpenInterview}>Interview <Icon.Arrow /></button>
      </div>
      <Header onInterview={onOpenInterview} onStart={start} onBookmarks={onOpenBookmarks} bookmarkCount={bookmarkCount} />
      <main>
        {/* HERO */}
        <section className="lp-hero lp-wrap">
          <div className="lp-hero-copy">
            <p className="lp-eyebrow">Free tech learning in Hinglish</p>
            <h1>Your tech career starts with a <em>clear roadmap.</em></h1>
            <p className="lp-lead">Learn programming, AI, data science and more with step-by-step roadmaps, simple Hinglish notes, practical projects and interview preparation. Completely free, without any login.</p>
            <div className="lp-cta">
              <button type="button" className="lp-btn lp-btn-primary lp-btn-lg" onClick={returning ? () => onOpenTrack(startId) : toRoadmaps}>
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
            <Photo name="hero" alt="A student studying programming on a laptop" ratio="5 / 4">
              <div className="lp-hero-fallback">
                <p className="lp-mini-label">Preview · {fde.label} roadmap</p>
                <PathPreview track={fde} max={5} done={1} />
                <div className="lp-bar"><i style={{ width: '24%' }} /></div>
                <p className="lp-mini-note">Phase by phase, one topic at a time.</p>
              </div>
            </Photo>
            <div className="lp-float" aria-label="Sample progress">
              <span>Today's goal</span><b>2 / 2 done</b>
              <div className="lp-bar"><i style={{ width: '100%' }} /></div>
            </div>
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
                <article key={t.id} className="lp-card" data-t={t.id}>
                  <Photo name={t.id} alt={`${info.name} roadmap`} ratio="16 / 10">
                    <div className="lp-card-fallback">
                      <PathPreview track={t} max={3} done={done > 0 ? 1 : 0} />
                    </div>
                  </Photo>
                  <div className="lp-card-body">
                    <p className="lp-card-meta">{t.label} · {t.duration.split('(')[0].trim()} · {total} topics</p>
                    <h3>{info.name}</h3>
                    <p>{info.desc}</p>
                    <ul className="lp-tech">{info.tech.map((x) => (TECH_GUIDE[x] ? <li key={x}><button type="button" className="lp-tag" onClick={() => onOpenGuides(TECH_GUIDE[x])} title={`Open the ${x} guide`}>{x}</button></li> : <li key={x}>{x}</li>))}</ul>
                    <button type="button" className="lp-link" onClick={() => onOpenTrack(t.id)}>
                      {done > 0 ? `Continue roadmap (${done}/${total})` : 'Start roadmap'} <Icon.Arrow />
                    </button>
                  </div>
                </article>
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

        {/* READER */}
        <section className="lp-sec lp-wrap lp-split lp-split-rev" id="reader">
          <div>
            <h2>Complex topics. Simple explanations.</h2>
            <p className="lp-lead2">Understand difficult programming concepts in the language you are comfortable with. Try the sample reader: switch tabs and mark the topic as read.</p>
            <ul className="lp-check">
              <li><Icon.Check /> Notes in Hinglish with an English interview definition</li>
              <li><Icon.Check /> Code with a copy button and clear output</li>
              <li><Icon.Check /> Questions that reveal the answer when you tap</li>
            </ul>
          </div>
          <ReaderPreview />
        </section>

        {/* FEATURES */}
        <section className="lp-sec lp-alt">
          <div className="lp-wrap">
            <div className="lp-head"><h2>Everything you need to keep learning.</h2></div>
            <div className="lp-feat-grid">
              <Photo name="features" alt="A student learning on a smartphone" ratio="1 / 1">
                <div className="lp-feat-fallback">
                  <p className="lp-mini-label">Flashcard preview</p>
                  <div className="lp-flash"><small>Docker basics</small><b>What is layer caching?</b><button type="button" className="lp-btn lp-btn-sm" tabIndex={-1}>Show answer</button></div>
                  <div className="lp-streak"><b>{show.streak}</b> day streak</div>
                </div>
              </Photo>
              <ul className="lp-feat-list">
                {[
                  [Icon.Route, 'Structured Roadmaps', 'Follow an organised path from beginner to advanced concepts.'],
                  [Icon.Book, 'Hinglish Notes', 'Understand technical concepts through familiar language.'],
                  [Icon.Chat, 'Interview Preparation', 'Practise important technical questions and answers.'],
                  [Icon.Target, 'Daily Learning Goals', 'Build a consistent learning habit.'],
                  [Icon.Cards, 'Interactive Flashcards', 'Revise important concepts quickly.'],
                  [Icon.Wrench, 'Practical Projects', 'Apply your knowledge to real-world problems.'],
                  [Icon.Chart, 'Progress Tracking', 'See your completed topics, levels and achievements.'],
                  [Icon.Wifi, 'Offline-Friendly Learning', 'Continue studying when internet connectivity is limited.'],
                ].map(([I, h, p]) => (
                  <li key={h}><span className="ic"><I /></span><div><h3>{h}</h3><p>{p}</p></div></li>
                ))}
              </ul>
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
          <p className="lp-center"><button type="button" className="lp-btn lp-btn-lg" onClick={() => onOpenGuides()}>Explore All {Object.keys(guides).length} Guides <Icon.Arrow /></button></p>
        </section>

        {/* PROGRESS (dark) */}
        <section className="lp-sec lp-dark">
          <div className="lp-wrap lp-split">
            <div>
              <h2>Small steps. Real progress.</h2>
              <p className="lp-lead2">Complete topics, maintain your learning streak and unlock new phases as you build your skills.</p>
              <button type="button" className="lp-btn lp-btn-mint lp-btn-lg" onClick={returning ? () => onOpenTrack(startId) : toRoadmaps}>Start Your Learning Journey <Icon.Arrow /></button>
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
              <button type="button" className="lp-btn lp-btn-primary lp-btn-lg" onClick={returning ? () => onOpenTrack(startId) : toRoadmaps}>{returning ? 'Continue Learning' : 'Explore Free Roadmaps'} <Icon.Arrow /></button>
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
