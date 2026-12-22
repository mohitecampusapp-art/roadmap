import { useEffect, useState } from 'react';
import { readMinutes, speechText } from '../lib/readtools.js';

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

// Reading time + Read aloud + English/Hinglish switch, notes/chapter ke upar.
export default function ReadTools({ lines, def }) {
  const lang = 'hi';
  const [on, setOn] = useState(false);
  useEffect(() => () => { if (canSpeak) window.speechSynthesis.cancel(); }, []);
  useEffect(() => { if (canSpeak) { window.speechSynthesis.cancel(); setOn(false); } }, [lang]);

  const toggle = () => {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    if (on) { synth.cancel(); setOn(false); return; }
    synth.cancel();
    const parts = speechText(lines, def);
    const voices = synth.getVoices();
    const want = lang === 'en' ? 'en-IN' : 'hi-IN';
    const v = voices.find((x) => x.lang === want) || voices.find((x) => x.lang.startsWith(want.slice(0, 2)));
    parts.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = want;
      if (v) u.voice = v;
      if (i === parts.length - 1) { u.onend = () => setOn(false); u.onerror = () => setOn(false); }
      synth.speak(u);
    });
    setOn(true);
  };

  return (
    <div className="rtools">
      <span className="rt-time">~{readMinutes(lines)} min read</span>
      {canSpeak ? (
        <button type="button" className="rt-listen" onClick={toggle}>{on ? '■ Stop' : '▶ Listen'}</button>
      ) : (
        <span className="muted">Read aloud is not supported in this browser.</span>
      )}
    </div>
  );
}
