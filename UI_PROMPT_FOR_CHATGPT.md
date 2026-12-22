# Prompt: ChatGPT se UI redesign mangne ke liye

(Neeche ka poora block copy karke ChatGPT mein paste karo. Saath mein 2-3 screenshots attach karna: ek mobile par track page, ek topic khula hua, ek Guides drawer.)

---

```
You are a senior product designer + frontend engineer. Redesign the UI/UX of my learning web app. Mobile-first, because most of my users read on Android phones. The current UI works but feels boring, cluttered and not enjoyable to read for long. I want it to feel like a calm, modern, premium study app (think Duolingo's progress feel + Notion's clean reading + Linear's polish), not a generic dashboard.

## What the app is
"Roadmaps": a free, no-login, offline-friendly learning app. React 19 + Vite, plain CSS (no UI library), data in JSON. All progress saved in localStorage. Content language: Hinglish (Hindi written in English letters). Users are Indian students and freshers preparing for tech jobs.

## Tracks (tabs, top of the page, one horizontally scrollable line, never wraps)
FDE, SDE 2027, Data Scientist, AI/ML, QA Tester, Data Analyst, DevOps. Each track has its own accent colour and dark/light theme. Plus a "Guides" button (top right) that opens a side drawer.

## Structure of one track
- Hero: title, subtitle, duration, level strip (e.g. Python > Maths > Classic ML > Deep Learning > LLMs > Deploy).
- Daily card: streak, "today x/2 topics" goal, a "Continue where I left" button, a Flashcards button.
- HUD / game stats: XP, level (7 levels with titles), progress bar, topics done.
- Toolbar: reading controls (font A- / A+, light/dark), search, expand/collapse all, lock toggle, print, backup/restore, reset.
- Optional info cards: market impact (3 columns: less value / more value / new skills), rules or resources card, goal box.
- Phases (6 to 9 per track). Each phase is a collapsible card: number, title, weeks, goal, progress ring. Inside: list of topics, then a Phase Gate (checklist you must tick to unlock the next phase, like a game level lock), then a phase project.
- Phase locking: phase N+1 stays locked until phase N's gate is passed. +100 XP on passing.

## One topic (the most important screen, where users spend 90% of time)
A topic card with: title, short description, 3 key points, a one-line code example, "Q&A" interview questions (tap to reveal answer), and a progress state. It expands into section pills (tabs): 
1. Notes (full notes in Hinglish, headings, bullets, tips, code lines, output blocks)
2. Chapter (a longer deep-dive version)
3. Q&A + 3 checkpoints to tick
4. My notes (user's own textarea, autosaved)
Each section has a "Maine ye padh liya" (I read this) button that ticks and auto-opens the next section. Topic can be marked done. XP: topic 10, checkpoint 5, gate item 20.
Content blocks inside notes: ## heading, - bullet, > tip box, $ code line, => output block, **bold**, `inline code`.

## Guides (side drawer, off-canvas)
26 W3Schools-style deep guides (SQL, Python, JavaScript, Git, React, Docker, Kubernetes, etc.), each with 6-18 chapters. Drawer has: search, "For this track" vs "All guides" lists, a resume card, then a chapter reader with sticky Prev/Next, a per-chapter tick, progress per guide.

## Other features that must still fit in
Flashcards modal (flip cards from all Q&A), backup/restore (JSON file), toast messages, print-friendly view, hash routing (#fde, #aiml...), keyboard accessible.

## Problems with the current UI (please fix these)
1. Too many controls visible at once on mobile; toolbar is crowded.
2. Topic pages feel like a wall of text; hard to keep reading. Spacing, line length, type scale and hierarchy are weak.
3. Phase and topic cards all look the same; no visual rhythm, no sense of "I'm making progress".
4. The gamification (XP, levels, locks) exists but feels like a bolt-on, not part of the design.
5. Code blocks and output blocks are plain; tips/warnings are not distinct.
6. Navigation inside a long page is hard (long scroll, no sense of where I am).
7. Dark theme is flat and muddy; light theme is an afterthought.

## What I want from you
Step 1 (design, no code yet): 
- A short design direction: mood, typography (free Google Fonts, one for UI, one mono for code, good Devanagari-free Latin Hinglish readability), spacing scale, radius, shadows, motion principles.
- A colour system: neutral scale for dark and light, plus one accent per track (7 accents), semantic colours (success, warning, tip, danger), contrast-checked (WCAG AA).
- Component specs: tab bar, hero, daily card, HUD, toolbar (collapse into an overflow/"more" menu on mobile), phase card (collapsed/expanded/locked/passed states), topic card, section pills, notes reader, tip/code/output blocks, gate checklist, drawer, flashcard, toast, progress ring/bar, empty/locked states.
- Mobile layout first (360px wide), then tablet, then desktop. Include thumb-reachable bottom navigation if you think it helps (e.g. Home / Roadmap / Guides / Cards / Profile), but keep it compatible with a horizontally scrollable track tab bar.
- A reading mode: distraction-free topic reader (max ~65 characters per line, comfortable line-height, sticky mini progress, swipe or buttons for next topic).
- Micro-interactions: tick animation, XP gain pop, unlock animation when a phase gate passes, streak flame, confetti on finishing a phase (respect prefers-reduced-motion).
- Ideas to make long pages navigable: sticky phase indicator, table of contents sheet, "jump to next unfinished topic".

Step 2 (code): after I approve the direction, give me production-ready React components + one CSS file (plain CSS with CSS variables, no Tailwind, no component library) that I can drop into my existing project. Keep the same data shape and the same localStorage keys; do not change my logic, only presentation. Provide it file by file.

## Constraints
- Mobile-first, works at 360px, no horizontal page scroll (only the tab bar scrolls horizontally).
- Light and dark theme via a data-theme attribute on <html>; track accent via data-track on <html>.
- Fast: no heavy libraries; animations with CSS only; respect prefers-reduced-motion.
- Accessible: real buttons, focus rings, aria for tabs/accordions/dialogs, 44px touch targets.
- Text is Hinglish, so give comfortable Latin typography.
- Give 2 alternative visual directions first (e.g. "Calm paper" vs "Neon game"), with a one-paragraph pitch each, and recommend one. Then wait for my pick.

Ask me at most 3 clarifying questions only if truly needed; otherwise start with the two directions.
```

---

## Kaise use karein
1. Upar wala block ChatGPT mein paste karo.
2. App ke 3 screenshots attach karo (mobile par track page, ek topic khula hua, Guides drawer).
3. Pehle woh 2 design directions dega. Ek chuno, phir code maango.
4. Jab code mile, mujhe (Claude Code) bolo: main use project mein integrate kar dunga, logic ko bina chhede.
