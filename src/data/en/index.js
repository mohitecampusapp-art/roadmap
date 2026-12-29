import { toEnglishPhases, applyFixes } from './walkTrack.js';

// English overlays per track: ./tracks/<trackId>.js (positional array, null = keep) + ./fixes-<trackId>.json (exact-match map).
const files = import.meta.glob('./tracks/*.js', { eager: true });
const fixFiles = import.meta.glob('./fixes-*.json', { eager: true });
export const EN_TRACKS = {};
for (const p in files) EN_TRACKS[p.replace('./tracks/', '').replace('.js', '')] = files[p].default;
const FIXES = {};
for (const p in fixFiles) FIXES[p.replace('./fixes-', '').replace('.json', '')] = fixFiles[p].default;
export const englishPhases = (id, phases) => applyFixes(toEnglishPhases(phases, EN_TRACKS[id]), FIXES[id]);
