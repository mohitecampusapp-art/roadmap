// Poora progress + notes ek JSON file mein download karo aur wapas load karo (browser data saaf ho jaye to bhi safe).
const FIXED = [
  'history-v1', 'interview-saved-v1', 'interview-weak-v1', 'srs-v1', 'dsa-solved-v1', 'dsa-mock-v1', 'dsa-course-v1', 'dsa-course-ui-v1',
  'lang-v1',
  'highlights-v1',
  'guides-progress-v1', 'reading-prefs-v1', 'activity-v1', 'last-read-v1', 'cards-v1', 'roadmap-active-tab',
  'revisions-v1', 'plan-v1', 'daily-minutes-v1', 'quiz-stats-v1', 'bookmarks-v1',
];
const MAX_BYTES = 8 * 1024 * 1024;

export const backupKeys = (tracks) => [
  ...FIXED,
  ...tracks.flatMap((t) => [t.storageKey, `${t.storageKey}-notes`, `${t.storageKey}-lock`]),
];

export function exportBackup(tracks) {
  const data = {};
  backupKeys(tracks).forEach((k) => {
    const v = localStorage.getItem(k);
    if (v !== null) data[k] = v;
  });
  const file = { app: 'roadmaps-react', version: 1, exportedAt: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(file)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `roadmaps-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return Object.keys(data).length;
}

// File ko check karke hi restore karta hai. Sirf apni known keys likhta hai, baaki sab ignore.
export async function importBackup(file, tracks) {
  if (file.size > MAX_BYTES) throw new Error('File bahut badi hai.');
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error(tr('This is not a valid backup file.', 'Ye valid backup file nahi hai.'));
  }
  if (!parsed || parsed.app !== 'roadmaps-react' || typeof parsed.data !== 'object' || parsed.data === null) {
    throw new Error(tr('This does not look like a backup file from this app.', 'Ye is app ki backup file nahi lagti.'));
  }
  const allowed = new Set(backupKeys(tracks));
  const plain = (k) => k.endsWith('-lock') || k === 'roadmap-active-tab';
  const entries = Object.entries(parsed.data).filter(([k, v]) => allowed.has(k) && typeof v === 'string');
  for (const [k, v] of entries) {
    if (plain(k)) continue;
    try {
      JSON.parse(v);
    } catch {
      throw new Error(`Backup entry "${k}" is invalid.`);
    }
  }
  if (!entries.length) throw new Error('No data found in the backup.');
  entries.forEach(([k, v]) => localStorage.setItem(k, v));
  return entries.length;
}
