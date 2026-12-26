// node tools/test-logic.mjs : streak, backup validation aur flashcard deck ki ginti check karta hai (bina browser).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
let fails = 0;
const ok = (name, cond, extra = '') => { console.log(cond ? 'PASS' : 'FAIL', name, extra); if (!cond) fails += 1; };

// 1) streak: aaj + pichle 2 din = 3, beech mein gap par tootna
const pad = (n) => String(n).padStart(2, '0');
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = (off) => { const d = new Date(); d.setDate(d.getDate() + off); return key(d); };
store.set('activity-v1', JSON.stringify({ [day(0)]: 1, [day(-1)]: 2, [day(-2)]: 1, [day(-4)]: 5 }));
const act = await import(pathToFileURL(path.join(root, 'src/lib/activity.js')).href);
let snap;
const un = (await import(pathToFileURL(path.join(root, 'node_modules/react/index.js')).href)).default;
// hook ke bina snapshot: logActivity ke baad localStorage se verify
act.logActivity();
const saved = JSON.parse(store.get('activity-v1'));
ok('logActivity aaj ka count badhata hai', saved[day(0)] === 2, JSON.stringify(saved[day(0)]));
ok('streak 3 din (gap ke baad tootti hai)', act.getActivity().streak === 3, 'streak=' + act.getActivity().streak);
act.setLastRead('fde', { phase: 1, idx: 2, panel: 'n' });
ok('lastRead save hota hai', JSON.parse(store.get('last-read-v1')).fde.idx === 2);

// 2) backup import: galat file reject, sahi file sirf known keys likhe
const tracksSrc = fs.readFileSync(path.join(root, 'src/data/tracks.js'), 'utf8');
const storageKeys = [...tracksSrc.matchAll(/storageKey: '([^']+)'/g)].map((m) => m[1]);
ok('8 tracks ke storageKey mile', storageKeys.length === 8, storageKeys.join(','));
const backup = await import(pathToFileURL(path.join(root, 'src/lib/backup.js')).href);
const tracks = storageKeys.map((storageKey) => ({ storageKey }));
const mk = (obj) => ({ size: 100, text: async () => JSON.stringify(obj) });
let threw = false;
try { await backup.importBackup(mk({ app: 'other', data: {} }), tracks); } catch { threw = true; }
ok('galat app ki file reject', threw);
threw = false;
try { await backup.importBackup(mk({ app: 'roadmaps-react', data: { 'fde-roadmap-v1': '{bad json' } }), tracks); } catch { threw = true; }
ok('kharab JSON value reject', threw);
const n = await backup.importBackup(mk({ app: 'roadmaps-react', data: { 'fde-roadmap-v1': '{"1-0":true}', 'evil-key': '"x"', 'fde-roadmap-v1-lock': 'off' } }), tracks);
ok('sirf known keys likhi gayi (evil-key nahi)', n === 2 && !store.has('evil-key'), `n=${n}`);
ok('restore ki hui value sahi', store.get('fde-roadmap-v1') === '{"1-0":true}');

// 3) flashcards: har topic mein q hai, deck ki ginti
for (const t of ['fde', 'sde', 'ds', 'aiml', 'qa', 'da', 'devops']) {
  const d = JSON.parse(fs.readFileSync(path.join(root, `src/data/${t}.json`), 'utf8'));
  let cards = 0, bad = 0;
  for (const p of d) for (const k of p.tasks) for (const qa of [k.q, k.q2].filter(Boolean)) { cards += 1; if (!Array.isArray(qa) || qa.length < 2 || !qa[0] || !qa[1]) bad += 1; }
  ok(`${t}: flashcards`, bad === 0 && cards > 0, `${cards} cards`);
}
console.log(fails ? `\n${fails} FAILED` : '\nsab pass');
process.exit(fails ? 1 : 0);
