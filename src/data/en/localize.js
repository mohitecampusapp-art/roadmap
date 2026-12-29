import { getLang } from '../../lib/lang.js';
import { EN_TRACKS, englishPhases } from './index.js';
import { META_EN } from './meta.js';

// Full tracks (data/tracks.js): phases + header strings follow the language switch at read time.
export function localizeFull(tracks) {
  for (const t of tracks) {
    const hi = t.phases; let en;
    const m = META_EN[t.id];
    const base = { subtitle: t.subtitle, footer: t.footer, goalbox: t.goalbox };
    const def = (k, get) => Object.defineProperty(t, k, { get, enumerable: true, configurable: true });
    if (EN_TRACKS[t.id]) def('phases', () => (getLang() === 'en' ? (en ||= englishPhases(t.id, hi)) : hi));
    if (m) {
      def('subtitle', () => (getLang() === 'en' ? m.subtitle : base.subtitle));
      def('footer', () => (getLang() === 'en' ? m.footer : base.footer));
      def('goalbox', () => (getLang() === 'en' ? { ...base.goalbox, text: m.goalText } : base.goalbox));
    }
  }
  return tracks;
}
