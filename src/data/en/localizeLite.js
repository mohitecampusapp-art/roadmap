import { getLang } from '../../lib/lang.js';
import { LITE_EN } from './liteEn.js';

// Lite tracks (data/trackLite.js): phase titles/weeks/topic names follow the language switch.
export function localizeLite(tracks) {
  for (const t of tracks) {
    const en = LITE_EN[t.id]; if (!en) continue;
    const hi = t.phases; let cache;
    Object.defineProperty(t, 'phases', {
      enumerable: true, configurable: true,
      get: () => (getLang() !== 'en' ? hi : (cache ||= hi.map((p, i) => ({ ...p, title: en[i].title, weeks: en[i].weeks, tasks: p.tasks.map((x, j) => ({ ...x, t: en[i].tasks[j] })) })))),
    });
  }
  return tracks;
}
