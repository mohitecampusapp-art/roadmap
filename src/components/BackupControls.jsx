import { useRef } from 'react';
import { tracks } from '../data/trackLite.js';
import { exportBackup, importBackup } from '../lib/backup.js';

export default function BackupControls({ onMessage }) {
  const fileRef = useRef(null);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!window.confirm('Restoring a backup will replace the progress and notes in this browser. Continue?')) return;
    try {
      const n = await importBackup(file, tracks);
      onMessage(`✅ ${n} items restore hue. Page reload ho raha hai...`);
      setTimeout(() => window.location.reload(), 900);
    } catch (err) {
      onMessage(`❌ ${err.message}`);
    }
  };

  return (
    <>
      <button type="button" onClick={() => onMessage(`💾 Backup downloaded (${exportBackup(tracks)} items)`)}>
        💾 Backup
      </button>
      <button type="button" onClick={() => fileRef.current?.click()}>
        📥 Restore
      </button>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
    </>
  );
}
