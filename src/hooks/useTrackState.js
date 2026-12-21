import { useCallback, useEffect, useState } from 'react';
import { cpKey, taskKey } from '../lib/game.js';

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full ya blocked: app phir bhi chalti rahe */
  }
}

/**
 * Ek track ka saved state: checkboxes, apni notes, lock on/off.
 * Keys purane HTML version jaisi hi hain (storageKey, storageKey-notes, storageKey-lock).
 */
export function useTrackState(storageKey) {
  const [checks, setChecks] = useState(() => load(storageKey, {}));
  const [notes, setNotes] = useState(() => load(`${storageKey}-notes`, {}));
  const [lockOn, setLockOn] = useState(() => {
    try {
      return localStorage.getItem(`${storageKey}-lock`) !== 'off';
    } catch {
      return true;
    }
  });

  useEffect(() => save(storageKey, checks), [storageKey, checks]);
  useEffect(() => save(`${storageKey}-notes`, notes), [storageKey, notes]);
  useEffect(() => {
    try {
      localStorage.setItem(`${storageKey}-lock`, lockOn ? 'on' : 'off');
    } catch {
      /* ignore */
    }
  }, [storageKey, lockOn]);

  const setCheck = useCallback((key, value) => {
    setChecks((c) => ({ ...c, [key]: value }));
  }, []);

  // Checkpoint tick karne par: saare checkpoints ho jaayein to main task bhi tick ho jaata hai.
  const setCheckpoint = useCallback((phaseN, taskIdx, cpIdx, value, cpCount) => {
    setChecks((c) => {
      const next = { ...c, [cpKey(phaseN, taskIdx, cpIdx)]: value };
      let all = true;
      for (let j = 0; j < cpCount; j += 1) if (!next[cpKey(phaseN, taskIdx, j)]) all = false;
      next[taskKey(phaseN, taskIdx)] = all;
      return next;
    });
  }, []);

  const setNote = useCallback((key, value) => {
    setNotes((n) => ({ ...n, [key]: value }));
  }, []);

  // Reset sirf progress hatata hai. Apni likhi hui notes nahi.
  const resetProgress = useCallback(() => setChecks({}), []);

  return { checks, notes, lockOn, setLockOn, setCheck, setCheckpoint, setNote, resetProgress };
}
