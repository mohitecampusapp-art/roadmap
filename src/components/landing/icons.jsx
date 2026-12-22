const P = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
export const Icon = {
  Route: () => <svg {...P}><circle cx="6" cy="5" r="2" /><circle cx="18" cy="19" r="2" /><path d="M8 5h6a3 3 0 0 1 0 6H10a3 3 0 0 0 0 6h6" /></svg>,
  Book: () => <svg {...P}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5" /></svg>,
  Chat: () => <svg {...P}><path d="M4 5h16v11H9l-5 4z" /></svg>,
  Target: () => <svg {...P}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /></svg>,
  Cards: () => <svg {...P}><rect x="3" y="6" width="14" height="12" rx="2" /><path d="M7 3h13a1 1 0 0 1 1 1v11" /></svg>,
  Wrench: () => <svg {...P}><path d="M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 0-2-2z" /></svg>,
  Chart: () => <svg {...P}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>,
  Wifi: () => <svg {...P}><path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0" /><circle cx="12" cy="19" r="1" /></svg>,
  Arrow: () => <svg {...P} width="18" height="18"><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
  Check: () => <svg {...P} width="18" height="18" strokeWidth="2.2"><path d="M5 13l4 4L19 7" /></svg>,
  Plus: () => <svg {...P} width="18" height="18"><path d="M12 5v14M5 12h14" /></svg>,
  Minus: () => <svg {...P} width="18" height="18"><path d="M5 12h14" /></svg>,
  Menu: () => <svg {...P}><path d="M4 7h16M4 12h16M4 17h16" /></svg>,
  Close: () => <svg {...P}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  Sun: () => <svg {...P} width="20" height="20"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" /></svg>,
  Moon: () => <svg {...P} width="20" height="20"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>,
};
