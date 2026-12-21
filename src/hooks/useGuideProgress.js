import { useCallback, useEffect, useState } from 'react';

const KEY = 'guides-progress-v1';

// Guides ka progress sabhi tracks mein ek jaisa rehta hai (Python ek baar padha to har jagah padha hua).
export function useGuideProgress() {
  const [done, setDone] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(done));
    } catch {
      /* ignore */
    }
  }, [done]);
  const toggle = useCallback((key, value) => setDone((d) => ({ ...d, [key]: value })), []);
  return [done, toggle];
}
