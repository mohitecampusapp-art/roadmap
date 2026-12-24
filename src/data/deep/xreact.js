import { c, o } from './h.js';

// "React" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## React kaise sochta hai: UI = f(state)',
      'React me aap DOM ko haath se nahi badalte. Aap **state** badalte ho aur React naya UI calculate karke sirf badla hua hissa DOM me lagata hai. Isko **declarative** UI kehte hain (batao kya dikhna chahiye, kaise badalna hai wo React sambhalta hai).',
      '- **Virtual DOM + reconciliation:** React pichhla aur naya element tree compare (diff) karta hai, aur sirf zaroori DOM changes karta hai. Isi diff me `key` ka role aata hai.',
      '- **Render vs commit:** render phase me component function chalta hai (pure hona chahiye, side-effect nahi), commit phase me DOM update hota hai aur effects chalte hain.',
      '- Vite: `npm create vite@latest app -- --template react`, `npm run dev` (HMR se turant refresh), `npm run build` (production bundle). `src/main.jsx` me `createRoot(...).render(<App />)` entry point hai.',
      '- **Folder structure (chhota project):** `components/`, `pages/`, `hooks/`, `lib/` (helpers, api), `assets/`. Feature badhe to feature-wise folders (`features/cart/...`).',
      '- React sirf UI library hai. Routing, data fetching, forms ke liye alag tools (React Router, TanStack Query, React Hook Form); framework chahiye to Next.js / Remix.',
    ],
    '2.': [
      '## JSX ke rules aur Component design',
      'JSX = JavaScript ke andar HTML jaisa syntax; compile hokar `React.createElement(...)` calls banta hai. Rules: ek hi root (ya `<>...</>` fragment), `class` ki jagah `className`, `for` ki jagah `htmlFor`, har tag band, attributes camelCase (`onClick`, `tabIndex`).',
      c(`function Price({ amount, currency = "INR" }) {
  const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency });
  return <span className="price">{fmt.format(amount)}</span>;
}
// {} ke andar koi bhi JS expression; if/for statement nahi (ternary / && / map use karo)
function List({ items }) {
  if (items.length === 0) return <p>Kuch nahi mila</p>;
  return (
    <ul>
      {items.map(it => <li key={it.id}>{it.name}</li>)}
    </ul>
  );
}`),
      '- **key:** list me har item ki stable, unique identity (database id). Array index tab hi theek jab list kabhi reorder/insert/delete nahi hoti, warna state galat item par chipak jaati hai.',
      '- **Conditional render:** `{cond && <X/>}` me `cond` `0` ho to "0" screen par dikhta hai; `cond ? <X/> : null` ya `!!cond` use karo.',
      '- **Component naam capital se** shuru hona chahiye (`<Card/>`), lowercase ko React HTML tag samajhta hai.',
      '- **children prop:** `<Card><p>hi</p></Card>`; Card ke andar `{children}`. Composition se layout components (Modal, Layout) banate hain.',
      '- Chhote, ek kaam wale components banao. Jab ek component 150+ lines ho ya 2 kaam kare, tod do.',
      '- **XSS:** React `{text}` ko escape karta hai (safe). `dangerouslySetInnerHTML` sirf sanitized HTML ke liye.',
    ],
    '3.': [
      '## State ka sahi use: immutable updates aur batching',
      '- State ko **kabhi seedha mutate mat karo**; naya object/array do, taaki React ko badlaav dikhe.',
      c(`const [todos, setTodos] = useState([{ id: 1, text: "a", done: false }]);
// add
setTodos(prev => [...prev, { id: Date.now(), text: "b", done: false }]);
// update ek item
setTodos(prev => prev.map(t => t.id === 1 ? { ...t, done: !t.done } : t));
// delete
setTodos(prev => prev.filter(t => t.id !== 1));`),
      '- **Functional update** (`setN(n => n + 1)`) tab chahiye jab naya state purane par depend kare. React updates ko **batch** karta hai, isliye `setN(n+1); setN(n+1);` sirf +1 deta hai, par `setN(n=>n+1)` do baar +2.',
      c(`const [n, setN] = useState(0);
function bad()  { setN(n + 1); setN(n + 1); }          // +1
function good() { setN(x => x + 1); setN(x => x + 1); } // +2`),
      '- State **snapshot** hai: ek render me `n` ki value fixed rehti hai, `setN` ke turant baad `console.log(n)` purani value dikhata hai.',
      '- **Derived data ko state mat banao:** `fullName = first + " " + last` render me nikalo. Do jagah same data = sync bugs.',
      '- **Lifting state up:** do siblings ko same data chahiye to state common parent me rakho aur props se bhejo. Bahut door ho to Context/store.',
      '- **Controlled vs uncontrolled:** controlled input me value state se (`value` + `onChange`), uncontrolled me `ref` se DOM se padhte hain.',
    ],
    '4.': [
      '## Forms ko sahi se handle karna',
      c(`function Signup() {
  const [form, setForm] = useState({ email: "", pw: "" });
  const [err, setErr] = useState({});
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  function validate() {
    const e = {};
    if (!/^\\S+@\\S+\\.\\S+$/.test(form.email)) e.email = "Sahi email daalo";
    if (form.pw.length < 8) e.pw = "Kam se kam 8 characters";
    return e;
  }
  async function onSubmit(ev) {
    ev.preventDefault();                       // page reload roko
    const e = validate();
    setErr(e);
    if (Object.keys(e).length) return;
    await fetch("/api/signup", { method: "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
  }
  return (
    <form onSubmit={onSubmit} noValidate>
      <input value={form.email} onChange={set("email")} />
      {err.email && <small role="alert">{err.email}</small>}
      <input type="password" value={form.pw} onChange={set("pw")} />
      {err.pw && <small role="alert">{err.pw}</small>}
      <button disabled={!form.email || !form.pw}>Sign up</button>
    </form>
  );
}`),
      '- Ek `set(key)` helper se har input ke liye alag handler nahi likhna padta. Checkbox ke liye `e.target.checked`, select/radio ke liye `e.target.value`.',
      '- Submit ke dauraan button disable karo (double submit rokne ke liye) aur loading/error state dikhao.',
      '- Bade forms me **React Hook Form** (kam re-render) + **Zod** (schema validation) use karo. Validation server par bhi zaroor, client wali sirf UX ke liye hai.',
      '- Accessibility: har input ka `<label htmlFor>`, errors ke liye `role="alert"`, keyboard se submit (Enter).',
      '- Event handler me `onClick={fn()}` galat hai (render par hi chal jayega), `onClick={fn}` ya `onClick={() => fn(id)}` likho.',
    ],
    '5.': [
      '## useEffect: dependency array, cleanup, aur kab nahi chahiye',
      '`useEffect` render ke **baad** chalta hai aur bahari duniya se sync karne ke liye hai (network, subscription, timer, DOM API). Dependencies me wo saari values hoti hain jo effect ke andar use hui hain.',
      c(`useEffect(() => { ... });            // har render ke baad
useEffect(() => { ... }, []);          // sirf mount par
useEffect(() => { ... }, [id]);        // id badle tab`),
      c(`function User({ id }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    const ctl = new AbortController();
    setUser(null); setError(null);
    fetch("/api/users/" + id, { signal: ctl.signal })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(setUser)
      .catch(e => { if (e.name !== "AbortError") setError(e); });
    return () => ctl.abort();           // cleanup: id badle ya unmount ho to purani request cancel
  }, [id]);
  if (error) return <p>Error</p>;
  return user ? <h2>{user.name}</h2> : <p>Loading...</p>;
}`),
      '- **Cleanup** zaroori: `setInterval` -> `clearInterval`, `addEventListener` -> `removeEventListener`, subscription -> unsubscribe, fetch -> abort. Warna memory leak aur race condition (purana response naye ko overwrite kare).',
      '- **StrictMode (dev)** effects ko ek baar extra mount/unmount karta hai taaki cleanup ki galtiyan pakdi jayein. Isliye dev me effect 2 baar chalta dikh sakta hai, production me nahi.',
      '- **Infinite loop:** effect ke andar state set karo aur wahi state dependency ho, ya dependency me har render naya banne wala object/function daalo.',
      '- **"You might not need an effect":** props/state se calculate hone wali value render me nikalo; user ke click par jo hona hai wo event handler me; effect sirf external sync ke liye.',
      '- Data fetching ke liye effect ki jagah **TanStack Query/SWR** behtar (cache, retry, dedupe, loading states).',
    ],
    '6.': [
      '## Hooks ka gehra use: useRef, useMemo, useCallback, useReducer, Context',
      '- **useRef:** value jo render ke beech bachi rehti hai par badalne par re-render nahi karti. Do kaam: DOM element (`ref={inputRef}`; `inputRef.current.focus()`) aur mutable box (timer id, previous value).',
      '- **useMemo(fn, deps):** costly calculation cache. **useCallback(fn, deps):** function ka same reference (jab child `React.memo` ho ya function dependency me ho). Har jagah mat lagao: bina measure kiye ye khud overhead hain.',
      c(`const filtered = useMemo(
  () => items.filter(i => i.name.toLowerCase().includes(q.toLowerCase())),
  [items, q]
);`),
      '- **useReducer:** jab state ke kai connected hisse ya complex transitions hon. Logic ek jagah (reducer), testable.',
      c(`function reducer(state, action) {
  switch (action.type) {
    case "add":    return { ...state, items: [...state.items, action.item] };
    case "remove": return { ...state, items: state.items.filter(i => i.id !== action.id) };
    case "clear":  return { ...state, items: [] };
    default: throw new Error("unknown " + action.type);
  }
}
const [cart, dispatch] = useReducer(reducer, { items: [] });
dispatch({ type: "add", item: { id: 1, name: "Pen" } });`),
      '- **Context:** prop drilling hatane ke liye (theme, user, language). Dhyan: Context value badle to uske **saare consumers re-render** hote hain, isliye bahut tezi se badalne wala data (mouse position) context me mat rakho, aur value ko `useMemo` se stable rakho.',
      c(`const AuthCtx = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const value = useMemo(() => ({ user, login: setUser, logout: () => setUser(null) }), [user]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
export const useAuth = () => useContext(AuthCtx);`),
      '- **Custom hook** = `use` se shuru hone wala function jo hooks use karta hai; logic reuse ke liye (`useLocalStorage`, `useDebounce`, `useFetch`). **Hooks ke rules:** sirf top level par (loop/if ke andar nahi), sirf component ya custom hook me.',
      c(`function useDebounce(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}`),
    ],
    '7.': [
      '## Routing, styling aur global state ke options',
      c(`import { BrowserRouter, Routes, Route, Link, useParams, Navigate } from "react-router-dom";
function Product() { const { id } = useParams(); return <h1>Product {id}</h1>; }
<BrowserRouter>
  <nav><Link to="/">Home</Link> <Link to="/p/7">Item 7</Link></nav>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/p/:id" element={<Product />} />
    <Route path="/old" element={<Navigate to="/" replace />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
</BrowserRouter>`),
      '- **Protected route:** wrapper component jo `user` na ho to `<Navigate to="/login" />` karta hai. Asli security server par hoti hai; client route guard sirf UX hai.',
      '- **Code splitting:** `const Admin = lazy(() => import("./Admin")); <Suspense fallback={<Spinner/>}><Admin/></Suspense>` bundle chhota aur first load tez.',
      '- **Styling:** plain CSS/CSS Modules (scope local), Tailwind (utility classes), styled-components/emotion (CSS-in-JS). Team ka standard follow karo.',
      '- **State kahan rakho (nirnay):** UI ka local state -> `useState`; kuch components ke beech -> lift up / Context; server se aaya data -> TanStack Query (server state alag, client state alag); bada complex global client state -> Redux Toolkit / Zustand.',
      '- **Redux Toolkit** ka flow: component `dispatch(action)` -> reducer naya state -> store -> `useSelector` se UI. Predictable aur DevTools time travel; chhote apps ke liye overkill.',
    ],
    '8.': [
      '## Performance aur Testing ko sahi se karna',
      '- **Re-render kab hota hai:** state/props badle, parent re-render hua, ya subscribed context badla. Re-render hamesha bura nahi; tabhi dhyan do jab UI atakta ho (DevTools Profiler se measure).',
      '- **Tarike:** `React.memo` (props same to skip), state ko neeche le jao (jis component ko chahiye wahi rakhe), list me virtualization (`react-window`) 1000+ rows ke liye, images lazy + sahi size, code split, `useTransition` / `useDeferredValue` se heavy update ko low priority.',
      c(`const Row = React.memo(function Row({ item, onPick }) {
  return <li onClick={() => onPick(item.id)}>{item.name}</li>;
});
// parent me onPick = useCallback(...) taaki memo kaam kare`),
      '- **Error boundary:** class component jo child render error pakadta hai aur fallback UI dikhata hai (app puri safed nahi hoti). `react-error-boundary` library use karo.',
      '- **Testing:** Vitest/Jest + **React Testing Library** (user ki tarah test karo: text/role se dhundo, click karo, result dekho; implementation details nahi).',
      c(`import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
test("counter badhta hai", async () => {
  render(<Counter />);
  await userEvent.click(screen.getByRole("button", { name: /add/i }));
  expect(screen.getByText("Count: 1")).toBeInTheDocument();
});`),
      '- Network ko **MSW** se mock karo. E2E ke liye Playwright/Cypress (poora flow browser me).',
    ],
    '9.': [
      '## React interview ke sawal aur javab',
      '- **Virtual DOM kya hai?** DOM ka halka JS copy. State badalne par naya tree banta hai, purane se diff hota hai, sirf farak DOM me lagta hai.',
      '- **Props vs State?** Props parent se aate hain, child unhe badal nahi sakta (read-only). State component ki apni hai aur badalne par re-render hota hai.',
      '- **Keys kyu?** Diff algorithm ko batate hain kaun sa item wahi hai; galat key se state/focus galat item par chali jaati hai.',
      '- **useEffect vs useLayoutEffect?** Layout effect paint se **pehle** sync chalta hai (measure/DOM adjust, flicker bachane ko); effect paint ke baad.',
      '- **Controlled vs uncontrolled components?** State se value vs DOM se value (ref).',
      '- **Prop drilling kaise bachaoge?** Composition (children), Context, ya state library.',
      '- **State batching / stale closure?** Event handler/effect apne render ki purani value dekh sakta hai; functional update ya sahi dependencies se bachao.',
      '- **SSR vs CSR vs SSG?** CSR browser me render (SEO/first paint dheema), SSR server par har request, SSG build time par. Next.js teeno deta hai. Hydration = server HTML par JS events jodna.',
      '- **React 18/19 features:** concurrent rendering, `useTransition`, automatic batching, Suspense, Server Components, `use`, Actions.',
      '## Practice projects (is order me)',
      '- 1) Todo (CRUD + localStorage), 2) Weather app (fetch + loading/error), 3) Shopping cart (useReducer + Context), 4) Auth flow (protected routes + JWT), 5) Dashboard (charts, filters, pagination), 6) Chat/Kanban (drag-drop, optimistic update). Har project me test aur deploy (Vercel/Netlify) zaroor karo.',
    ],
  },
  add: [
    {
      title: '10. React ke 12 common bugs aur unka fix',
      def: 'Most React bugs come from mutating state, stale closures in effects, missing cleanup, unstable keys and unnecessary derived state; fixing them means treating state as immutable snapshots and syncing effects with correct dependencies.',
      lines: [
        '## Bug 1: state mutate karna',
        c(`// Galat: same array reference, React ko badlaav nahi dikhta
items.push(x); setItems(items);
// Sahi
setItems([...items, x]);`),
        '## Bug 2: stale closure (purani value)',
        c(`useEffect(() => {
  const id = setInterval(() => setN(n + 1), 1000);   // n hamesha 0 dikhega
  return () => clearInterval(id);
}, []);
// Fix: functional update
useEffect(() => {
  const id = setInterval(() => setN(x => x + 1), 1000);
  return () => clearInterval(id);
}, []);`),
        '## Bug 3: effect me race condition',
        'Search box me teji se type karne par purani request ka response baad me aakar naye ko overwrite kar deta hai. Fix: cleanup me `abort()` ya `let ignore = true` flag, ya TanStack Query.',
        '## Bug 4: index ko key banana',
        'List me upar naya item add karne par har input ki value ek jagah khisak jaati hai. Fix: database id / `crypto.randomUUID()` (item banate waqt ek baar).',
        '## Bug 5: object/array dependency me',
        c(`const opts = { page: 1 };                     // har render naya object
useEffect(() => { load(opts); }, [opts]);      // har render par chalega (loop)
// Fix: primitive dependency [page] ya useMemo`),
        '## Bug 6: derived state ko state banana',
        'Props se aayi value `useState(props.x)` me copy karoge to props badalne par state update nahi hoti. Seedha props use karo ya `key` badal kar component reset karo.',
        '## Bug 7: state set ke turant baad purani value padhna',
        c(`setCount(5);
console.log(count);        // purani value (snapshot)
// Naya value chahiye to alag variable me rakho ya useEffect([count]) me dekho`),
        '## Bug 8: conditional hooks',
        c(`if (open) { const [x, setX] = useState(0); }   // Galat: hooks ka order badal jata hai
// Hooks hamesha top level par, condition andar ke JSX/logic me`),
        '## Bug 9: `0 && <X/>`',
        '`{items.length && <List/>}` me length 0 ho to screen par `0` chhapta hai. Fix: `items.length > 0 && ...`.',
        '## Bug 10: async function ko seedha effect me dena',
        c(`useEffect(async () => { ... }, []);          // Galat: Promise return hota hai, cleanup nahi
useEffect(() => { (async () => { ... })(); }, []); // Sahi`),
        '## Bug 11: unmounted component par setState / memory leak',
        'Timer/listener/subscription cleanup me hatao. Naye React me warning hat gayi par leak tab bhi hota hai.',
        '## Bug 12: bahut zyada re-render',
        'Context me roz badalne wali value, parent me inline object/function props, ek bada state object. Fix: state ko neeche le jao, context todo (alag contexts), memo + stable references, aur pehle Profiler se measure karo.',
        '> Debug tip: React DevTools Components tab me props/state dekho, Profiler me "why did this render" on karo.',
      ],
    },
  ],
};
