import { c, o } from './h.js';

// "JavaScript (A to Z)" ko deep karne wala extra content
export default {
  more: {
    '2.': [
      '## var vs let vs const, TDZ aur coercion',
      '`var` function-scoped hai aur hoist hota hai (value `undefined` ke saath), `let`/`const` block-scoped hain aur declaration se pehle **Temporal Dead Zone (TDZ)** me hote hain: us jagah access karoge to `ReferenceError`. `const` binding ko dobara assign nahi karne deta, par object/array ke andar ka data badal sakta hai.',
      c(`console.log(a); // undefined (var hoisted)
var a = 1;
try { console.log(b); } catch (e) { console.log(e.name); } // TDZ
let b = 2;
const arr = [1];
arr.push(2);          // allowed, binding same hai
console.log(arr);`),
      o('undefined\nReferenceError\n[ 1, 2 ]'),
      '- **== vs ===:** `==` types convert karke compare karta hai (`0 == "0"` true, `null == undefined` true), `===` bina conversion ke. Hamesha `===` use karo.',
      '- **Falsy values (8):** `false, 0, -0, 0n, "", null, undefined, NaN`. Baaki sab truthy, yahan tak ki `"0"`, `[]`, `{}`.',
      '- **typeof:** `typeof null` = `"object"` (purana bug), `typeof []` = `"object"` (array check ke liye `Array.isArray`), `typeof function(){}` = `"function"`.',
      '- **Number ki limit:** numbers 64-bit float hain, isliye `0.1 + 0.2 = 0.30000000000000004`. Bade integers ke liye `BigInt` (`123n`), paise ke liye integer paise (cents) me store karo.',
      c(`console.log(1 + "2", "3" - 1, [] + {}, true + 1);
console.log(0.1 + 0.2 === 0.3, Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON);
console.log(Number("12px"), parseInt("12px"), +"", Number(null), Number(undefined));`),
      o('12 2 [object Object] 2\nfalse true\nNaN 12 0 0 NaN'),
      '> Interview tip: "primitive vs reference" poochenge. Primitives (string, number, boolean, null, undefined, symbol, bigint) value se copy hote hain; objects/arrays/functions **reference** se, isliye `b = a` ke baad `b.x = 1` a ko bhi badalta hai.',
    ],
    '3.': [
      '## String aur Number ke kaam ke methods',
      '- Strings **immutable** hain: `s[0] = "x"` kuch nahi karta, har method naya string deta hai.',
      '- Common: `slice(start, end)`, `substring`, `indexOf/includes/startsWith/endsWith`, `replace/replaceAll`, `split`, `trim`, `padStart(2, "0")`, `repeat`, `at(-1)`.',
      c(`const s = "  Hello, JS World  ";
console.log(s.trim().toUpperCase());
console.log(s.trim().split(", "));
console.log("5".padStart(3, "0"), "abc".at(-1), "ha".repeat(3));
console.log("a-b-c".replaceAll("-", "+"));
const name = "Raj", n = 3;
console.log(\`\${name} ke \${n * 2} kitaabein\`);`),
      o('HELLO, JS WORLD\n[ \'Hello\', \'JS World\' ]\n005 c hahaha\na+b+c\nRaj ke 6 kitaabein'),
      '- **Number formatting:** `(1234.5678).toFixed(2)` = `"1234.57"` (string deta hai!), `Number.isInteger`, `toLocaleString("en-IN")` = `1,234.568`.',
      '- **Math:** `Math.round/floor/ceil/trunc`, `Math.max(...arr)`, `Math.random()` (0 se 1 ke beech). Range random: `Math.floor(Math.random() * (max - min + 1)) + min`.',
      '- **Unicode:** emoji 2 UTF-16 units lete hain, `"😀".length` = 2. Sahi gino to `[..."😀"].length` = 1.',
    ],
    '4.': [
      '## Loops ke sahi use aur common galtiyan',
      '- `for` index chahiye to, `for...of` values (arrays, strings, Map, Set) ke liye, `for...in` object ki **keys** ke liye (array par mat use karo, order/prototype issues).',
      '- `forEach` me `break`/`return` loop nahi rokta aur `await` sequentially nahi chalta; wahan `for...of` use karo.',
      c(`const o = { a: 1, b: 2 };
for (const k in o) console.log(k, o[k]);
for (const [k, v] of Object.entries(o)) console.log(k + "=" + v);
for (const ch of "hi") console.log(ch);
let i = 0;
outer: for (let x = 0; x < 3; x++) {
  for (let y = 0; y < 3; y++) {
    if (x * y === 2) { i = x + "" + y; break outer; }
  }
}
console.log(i);`),
      o('a 1\nb 2\na=1\nb=2\nh\ni\n12'),
      '- **Closure in loop (classic):** `var` ke saath `setTimeout` loop me sab same `i` dekhte hain; `let` har iteration ka naya binding deta hai.',
      c(`for (var i = 0; i < 3; i++) setTimeout(() => process.stdout.write(i + " "), 0);
for (let j = 0; j < 3; j++) setTimeout(() => process.stdout.write(j + " "), 0);`),
      o('3 3 3 0 1 2'),
      '- **switch** me `break` bhoolne par next case bhi chal jata hai (fall-through). Short-circuit: `a && b`, `a || b`, `a ?? b` (sirf null/undefined par default), `a?.b` (optional chaining).',
    ],
    '5.': [
      '## Hoisting, closures aur this ka poora sach',
      'Function declarations poori tarah hoist hoti hain (declaration se pehle call chal jata hai), function expressions/arrow sirf variable ki tarah (var => undefined, let/const => TDZ).',
      c(`console.log(add(2, 3));      // 5
function add(a, b) { return a + b; }
try { mul(2, 3); } catch (e) { console.log(e.name); }
const mul = (a, b) => a * b;`),
      o('5\nReferenceError'),
      '**Closure** = function + uski bani hui jagah ka scope jo function ke bahar jaane ke baad bhi zinda rehta hai. Use: private state, factories, memoization, debounce.',
      c(`function counter() {
  let n = 0;
  return { inc: () => ++n, get: () => n };
}
const c1 = counter(), c2 = counter();
c1.inc(); c1.inc(); c2.inc();
console.log(c1.get(), c2.get());`),
      o('2 1'),
      c(`function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}
const search = debounce(q => console.log("search", q), 300);
search("a"); search("ab"); search("abc"); // sirf last wala chalega`),
      o('search abc'),
      '- **Currying / partial:** `const add = a => b => a + b; add(2)(3)` = 5.',
      '- **Pure function:** same input same output, koi side-effect nahi; testing aur React ke liye zaroori.',
      '- **Default/rest/spread:** `function f(a, b = 2, ...rest)`, `Math.max(...[1,5,3])`, `{...obj, x: 1}`.',
      '- **IIFE:** `(function(){ ... })()` pehle scope banane ke liye use hota tha; ab modules aur block scope kaafi hain.',
      '> Interview: "closure ka practical example do" => counter/private variable ya debounce. "var-let loop output?" => upar waali 3 3 3 vs 0 1 2.',
    ],
    '6.': [
      '## this, prototype aur copy ke rules',
      '`this` is baat se tay hota hai ki function **kaise call hua**: `obj.fn()` => obj; plain `fn()` => undefined (strict) / global; `new F()` => naya object; `fn.call(x)/apply/bind` => x. **Arrow function** ka apna `this` nahi, wo bani hui jagah se leta hai.',
      c(`const user = {
  name: "Raj",
  hi() { return "hi " + this.name; },
  later() { return [1].map(() => this.name); },   // arrow: this = user
};
console.log(user.hi(), user.later());
const f = user.hi;
try { console.log(f()); } catch (e) { console.log("lost this"); }
console.log(f.call({ name: "Asha" }), f.bind({ name: "Ravi" })());`),
      o('hi Raj [ \'Raj\' ]\nhi undefined\nhi Asha hi Ravi'),
      '(Browser/non-strict me `f()` ka `this` global hota hai, isliye `undefined` naam milta hai; module/class code strict hota hai aur error aa sakta hai.)',
      '- **Prototype chain:** object me property na mile to uske `__proto__` me dhundhta hai, phir uske, `null` tak. `class` sirf iska sugar hai.',
      '- **Shallow vs deep copy:** `{...o}`/`Object.assign`/`slice()` sirf upar ka level copy karte hain. Poori copy: `structuredClone(o)` (functions nahi chalte) ya JSON trick (Date/undefined kharab).',
      c(`const a = { n: 1, in: { x: 1 } };
const s = { ...a }, d = structuredClone(a);
a.in.x = 99;
console.log(s.in.x, d.in.x);
console.log(Object.freeze({ k: 1 }) === Object.freeze({ k: 1 }));`),
      o('99 1\nfalse'),
      '- **Destructuring:** `const { a, b: renamed = 5, ...rest } = obj; const [x, , z] = arr;`; swap: `[a, b] = [b, a]`.',
      '- **Object helpers:** `Object.keys/values/entries/fromEntries`, `hasOwn`, getters/setters, `Symbol` keys, `JSON.stringify(obj, null, 2)`.',
    ],
    '7.': [
      '## Array methods: kaun sa kab',
      '- **Naya array deti hain (immutable style):** `map`, `filter`, `slice`, `concat`, `flat`, `flatMap`, `toSorted`, `toReversed`.',
      '- **Original badalti hain:** `push/pop/shift/unshift/splice/sort/reverse/fill`. React state me inhe seedha mat chalao.',
      '- **Ek value deti hain:** `reduce`, `find`, `findIndex`, `some`, `every`, `includes`, `indexOf`.',
      c(`const orders = [
  { id: 1, user: "A", amt: 250 },
  { id: 2, user: "B", amt: 100 },
  { id: 3, user: "A", amt: 400 },
];
const total = orders.reduce((s, o) => s + o.amt, 0);
const byUser = orders.reduce((m, o) => {
  (m[o.user] ||= []).push(o.id);
  return m;
}, {});
const big = orders.filter(o => o.amt > 200).map(o => o.id);
console.log(total, byUser, big);
console.log(orders.some(o => o.amt > 300), orders.every(o => o.amt > 100));`),
      o('750 { A: [ 1, 3 ], B: [ 2 ] } [ 1, 3 ]\ntrue false'),
      '**Sort ki galti:** default `sort()` elements ko **string** maan kar sort karta hai.',
      c(`console.log([10, 9, 1, 100].sort());
console.log([10, 9, 1, 100].sort((a, b) => a - b));
console.log([[1, [2]], [3]].flat(Infinity));
console.log(Array.from({ length: 3 }, (_, i) => i * i));`),
      o('[ 1, 10, 100, 9 ]\n[ 1, 9, 10, 100 ]\n[ 1, 2, 3 ]\n[ 0, 1, 4 ]'),
      '- `splice(i, n, ...items)` original badalta hai, `slice` nahi: dono ka confusion interview me aam hai.',
      '- Duplicate hatao: `[...new Set(arr)]`. Max: `Math.max(...arr)`. Sum: `reduce`. Chunk/group ke liye reduce ya `Object.groupBy` (naye runtimes).',
    ],
    '8.': [
      '## Map vs Object, Set, Date aur Regex ke practical use',
      '- **Map** me kisi bhi type ki key (object bhi), insertion order, `size`, aur frequent add/delete par achha. **Object** JSON ke liye aur fixed shape ke liye. **Set** me unique values, `has` O(1).',
      c(`const m = new Map([["a", 1]]);
m.set({ id: 1 }, "obj-key").set(2, "num");
console.log(m.size, m.get("a"), [...m.keys()].length);
const A = new Set([1, 2, 3]), B = new Set([2, 3, 4]);
console.log([...A].filter(x => B.has(x)), [...new Set([...A, ...B])]);
const freq = {};
for (const ch of "banana") freq[ch] = (freq[ch] || 0) + 1;
console.log(freq);`),
      o('3 1 3\n[ 2, 3 ] [ 1, 2, 3, 4 ]\n{ b: 1, a: 3, n: 2 }'),
      '- **Date ki galtiyan:** month 0-based hota hai (`new Date(2026, 0, 1)` = 1 Jan). `new Date("2026-01-01")` UTC maana jata hai, `"2026-01-01T00:00"` local. Storage ke liye ISO string ya timestamp (`Date.now()`) use karo.',
      '- `toISOString()`, `toLocaleDateString("en-IN")`, din ka antar: `(d2 - d1) / 86400000`.',
      '- **Regex flags:** `g` global, `i` ignore-case, `m` multiline, `u` unicode. Named groups: `(?<yr>\\d{4})`.',
      c(`const re = /(?<yr>\\d{4})-(?<mo>\\d{2})/;
console.log("on 2026-07-15".match(re).groups.yr);
console.log("a1b22c333".match(/\\d+/g));
console.log("Hello World".replace(/o/g, "0"));
console.log(/^[\\w.+-]+@\\w+\\.\\w{2,}$/.test("raj@mail.com"));`),
      o('2026\n[ \'1\', \'22\', \'333\' ]\nHell0 W0rld\ntrue'),
      '> WeakMap/WeakSet keys ko garbage collect hone dete hain (cache/metadata ke liye). Regex se HTML parse mat karo.',
    ],
    '9.': [
      '## Classes, private fields aur ES modules',
      c(`class Account {
  #balance = 0;                      // private field
  static count = 0;
  constructor(owner) { this.owner = owner; Account.count++; }
  deposit(n) {
    if (n <= 0) throw new Error("amount > 0");
    this.#balance += n;
    return this;
  }
  get balance() { return this.#balance; }
}
class Savings extends Account {
  addInterest(r) { return this.deposit(this.balance * r); }
}
const s = new Savings("Raj");
s.deposit(1000).addInterest(0.1);
console.log(s.balance, Account.count, s instanceof Account);
console.log(s.#balance);`),
      o('1100 1 true\nSyntaxError (class ke bahar #balance access nahi hota)'),
      '- `extends` me constructor me `super(...)` pehle call karna padta hai. `super.method()` parent ka method bulata hai.',
      '- Class methods `this` ko bind nahi karte: `button.onclick = obj.method` me `this` kho jata hai; arrow field (`handle = () => {...}`) ya `bind` use karo.',
      '- **ES modules:** `export const x`, `export default fn`, `import { x } from "./a.js"`, `import * as all`, dynamic `await import("./big.js")` (lazy load). Modules strict mode me chalte hain, har file ka apna scope.',
      '- **CommonJS (Node):** `require` / `module.exports`; ESM me `import`. Dono mix karna Node me issue deta hai (`"type": "module"` package.json me).',
      '- Composition vs inheritance: pehle chhote functions/objects jodo; inheritance tab jab sach me "is-a" ho.',
    ],
    '10.': [
      '## DOM me performance aur safe tareeke',
      '- `querySelector(All)` CSS selector se, `getElementById` sabse tez. `querySelectorAll` static list deta hai.',
      '- `textContent` safe hai, `innerHTML` me user input daloge to **XSS** hoga (script inject). User ka text hamesha `textContent` ya framework escaping se dikhao.',
      c(`const list = document.querySelector("#list");
const frag = document.createDocumentFragment();
["a", "b", "c"].forEach(t => {
  const li = document.createElement("li");
  li.textContent = t;                 // safe
  li.classList.add("item");
  frag.appendChild(li);
});
list.appendChild(frag);              // ek hi baar DOM touch`),
      '- **Reflow/repaint:** loop me baar-baar layout padhna/likhna (`offsetHeight` phir style set) dheema hai; reads ek saath, writes ek saath karo.',
      '- `dataset` (`data-id` attributes), `closest()`, `matches()`, `classList.toggle`, `insertAdjacentHTML`, `IntersectionObserver` (lazy-load/infinite scroll), `MutationObserver`.',
      '- Script ko `defer` ya body ke end me do taki DOM ready ho; `DOMContentLoaded` event bhi hota hai.',
    ],
    '11.': [
      '## Event bubbling, delegation aur storage',
      'Event 3 phases me chalta hai: **capture** (upar se neeche) -> **target** -> **bubble** (neeche se upar). Default listeners bubble phase me hote hain.',
      c(`list.addEventListener("click", e => {
  const li = e.target.closest("li");   // delegation: ek listener sab bacchon ke liye
  if (!li || !list.contains(li)) return;
  console.log("clicked", li.textContent);
});
form.addEventListener("submit", e => {
  e.preventDefault();                  // page reload roko
  e.stopPropagation();                 // bubble roko (zarurat ho tabhi)
});`),
      '- **Delegation ke fayde:** kam listeners, naye add hue elements par bhi kaam karta hai.',
      '- `e.target` (jis par click hua) vs `e.currentTarget` (jis par listener laga hai).',
      '- Scroll/resize/input jaise baar-baar aane wale events par **debounce** (ruko phir chalao) ya **throttle** (har X ms me ek baar) lagao.',
      '- `{ once: true }`, `{ passive: true }` options; `removeEventListener` ke liye same function reference chahiye.',
      '- **Storage:** `localStorage` (permanent, ~5MB, sirf strings, same origin), `sessionStorage` (tab band to ganyab), cookies (server ko har request ke saath jaati hain), IndexedDB (bada structured data).',
      c(`localStorage.setItem("cfg", JSON.stringify({ dark: true }));
const cfg = JSON.parse(localStorage.getItem("cfg") ?? "{}");
console.log(cfg.dark);`),
      o('true'),
      '> Token/password localStorage me rakhna XSS me chori ho sakta hai; sensitive cheez ke liye httpOnly cookie behtar.',
    ],
    '12.': [
      '## Event loop, microtasks aur async patterns',
      'JS single-threaded hai. **Call stack** khali hone par event loop pehle saari **microtasks** (Promise `.then`, `await` ke baad ka code, `queueMicrotask`) chalata hai, phir ek **macrotask** (`setTimeout`, I/O, UI event), phir dobara.',
      c(`console.log("1 sync");
setTimeout(() => console.log("4 timeout"), 0);
Promise.resolve().then(() => console.log("3 microtask"));
(async () => { console.log("2 sync inside async"); await null; console.log("3b after await"); })();
console.log("2b sync end");`),
      o('1 sync\n2 sync inside async\n2b sync end\n3 microtask\n3b after await\n4 timeout'),
      '- **Promise states:** pending -> fulfilled / rejected (ek hi baar badalta hai).',
      '- `Promise.all` (sab chahiye, ek fail to sab fail), `allSettled` (sab ka result), `race` (jo pehle khatam), `any` (pehla success).',
      c(`const wait = (ms, v, fail) => new Promise((res, rej) =>
  setTimeout(() => (fail ? rej(new Error(v)) : res(v)), ms));
(async () => {
  console.time("parallel");
  const r = await Promise.all([wait(100, "a"), wait(100, "b")]);   // ~100ms
  console.timeEnd("parallel");
  const s = await Promise.allSettled([wait(10, "ok"), wait(10, "bad", true)]);
  console.log(r, s.map(x => x.status));
  try { await wait(10, "boom", true); } catch (e) { console.log("caught", e.message); }
})();`),
      o('parallel: ~100ms\n[ \'a\', \'b\' ] [ \'fulfilled\', \'rejected\' ]\ncaught boom'),
      '- **Galti:** `await` ko loop me ek-ek karke chalana (sequential, dheema) jab calls independent hon; `Promise.all(items.map(...))` use karo.',
      '- **fetch** sirf network error par reject hota hai; 404/500 par nahi. `if (!res.ok) throw ...` khud karo.',
      c(`async function getJSON(url, signal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}
const ctl = new AbortController();
setTimeout(() => ctl.abort(), 5000);        // timeout
getJSON("/api/items", ctl.signal).catch(e => console.log(e.name));`),
      '- **Retry with backoff**, `AbortController` se cancel, aur race condition (purana response naye ko overwrite kare) bachane ke liye latest request ka id check karo.',
    ],
    '13.': [
      '## Errors handle karna aur debugging',
      '- Types: `SyntaxError`, `ReferenceError`, `TypeError` (undefined ki property padhna), `RangeError`. Custom error `class AppError extends Error`.',
      c(`class ValidationError extends Error {
  constructor(field, msg) { super(msg); this.name = "ValidationError"; this.field = field; }
}
function parseAge(x) {
  if (!Number.isInteger(+x) || +x < 0) throw new ValidationError("age", "invalid age");
  return +x;
}
try { parseAge("abc"); }
catch (e) {
  if (e instanceof ValidationError) console.log(e.name, e.field);
  else throw e;                       // anjaan error dabao mat
} finally { console.log("cleanup"); }`),
      o('ValidationError age\ncleanup'),
      '- Promise me unhandled rejection process/page ko girata hai: har chain me `.catch` ya `try/catch` + await.',
      '- **Debugging:** `console.table/group/time`, `debugger;` statement, DevTools Sources breakpoints, Network tab, `console.trace()`.',
      '- Best practice: `"use strict"`/modules, ESLint + Prettier, `const` default, chhote pure functions, optional chaining `?.`, input validate karo, error ko swallow mat karo.',
    ],
    '14.': [
      '## Node.js: module, npm aur ek chhota server',
      '- Node = V8 engine + libuv (event loop, async I/O). Request par thread nahi banata, isliye I/O-heavy kaam me scalable; CPU-heavy kaam event loop rok deta hai (worker_threads/child process use karo).',
      c(`import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const server = createServer(async (req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true }));
  }
  try {
    const txt = await readFile("./data.txt", "utf8");
    res.end(txt);
  } catch {
    res.writeHead(500).end("error");
  }
});
server.listen(3000, () => console.log("http://localhost:3000"));`),
      '- **package.json:** `dependencies` (runtime) vs `devDependencies` (build/test), `scripts`, `"type": "module"`. `package-lock.json` exact versions lock karta hai, commit karo. `node_modules` commit nahi.',
      '- `process.env.PORT` se config; secrets `.env` me, git me nahi. `process.argv` CLI args deta hai.',
      '- **Tooling:** npm/pnpm, Vite/esbuild (bundle), ESLint, Prettier, Jest/Vitest (test), TypeScript (type safety).',
    ],
  },
  add: [
    {
      title: '16. Prototype, this aur event loop: interview ke gehre sawal',
      def: 'JavaScript interviews test the runtime model: prototype chain for inheritance, how this is bound at call time, closures capturing scope, and the event loop ordering microtasks before macrotasks.',
      lines: [
        '## Prototype chain khud banake samjho',
        c(`function Animal(name) { this.name = name; }
Animal.prototype.speak = function () { return this.name + " makes a sound"; };
function Dog(name) { Animal.call(this, name); }
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;
Dog.prototype.speak = function () { return Animal.prototype.speak.call(this) + " (woof)"; };
const d = new Dog("Tommy");
console.log(d.speak());
console.log(d instanceof Animal, Object.getPrototypeOf(d) === Dog.prototype);
console.log(d.hasOwnProperty("name"), d.hasOwnProperty("speak"));`),
        o('Tommy makes a sound (woof)\ntrue true\ntrue false'),
        'Lookup: `d.speak` -> d ke apne me nahi -> `Dog.prototype` me mila. Method na mile to `Animal.prototype` -> `Object.prototype` -> `null`.',
        '## Output batao (classic questions)',
        c(`console.log(typeof NaN, typeof [], typeof null, typeof undefined);
console.log([1, 2, 3] + [4]);
console.log(0.1 * 3, 9007199254740993);
console.log([..."abc"].map((x, i) => x + i));
console.log([1, 2, 3].map(parseInt));
console.log(typeof typeof 1);`),
        o('number object object undefined\n1,2,34\n0.30000000000000004 9007199254740992\n[ \'a0\', \'b1\', \'c2\' ]\n[ 1, NaN, NaN ]\nstring'),
        '`map(parseInt)` me parseInt ko (value, index) milta hai, index radix ban jata hai: `parseInt("2", 1)` = NaN, `parseInt("3", 2)` = NaN.',
        '## Event loop ka bada order',
        c(`console.log("A");
setTimeout(() => console.log("B"), 0);
setTimeout(() => console.log("C"), 10);
Promise.resolve().then(() => console.log("D")).then(() => console.log("E"));
queueMicrotask(() => console.log("F"));
console.log("G");`),
        o('A\nG\nD\nF\nE\nB\nC'),
        'Sync (A, G) -> microtasks queue order me (D, F), D ka `.then` E naya microtask banata hai (F ke baad) -> phir timers (B, C).',
        '## `this` ke 5 rules (yaad rakho)',
        '- 1) `new` binding, 2) explicit (`call/apply/bind`), 3) implicit (`obj.fn()`), 4) default (global/undefined), 5) arrow = lexical. Priority isi order me.',
      ],
    },
    {
      title: '17. Modern JS (ES6+) ek nazar me aur 15 coding programs',
      def: 'Modern JavaScript adds destructuring, spread, optional chaining, nullish coalescing, modules and async/await, and interviews often ask for small utilities like debounce, deep clone, flatten, memoize and promise helpers.',
      lines: [
        '## ES6+ cheat sheet',
        '- **ES6 (2015):** let/const, arrow, class, template literal, destructuring, spread/rest, default params, Promise, Map/Set, modules, for...of, Symbol.',
        '- **ES2017:** async/await, `Object.entries/values`. **ES2018:** object spread, `finally`. **ES2019:** `flat/flatMap`, `Object.fromEntries`.',
        '- **ES2020:** `?.`, `??`, BigInt, `Promise.allSettled`. **ES2021:** `replaceAll`, `||=`, `&&=`, `??=`. **ES2022:** `at()`, private `#x`, top-level await, `Object.hasOwn`. **ES2023:** `toSorted`, `findLast`.',
        '## Coding programs (har ek chalake dekho)',
        c(`// 1. Flatten (recursive)
const flat = a => a.reduce((r, x) => r.concat(Array.isArray(x) ? flat(x) : x), []);
console.log(flat([1, [2, [3, [4]]]]));

// 2. Memoize
function memo(fn) {
  const cache = new Map();
  return n => cache.has(n) ? cache.get(n) : (cache.set(n, fn(n)), cache.get(n));
}
const fib = memo(n => n < 2 ? n : fib(n - 1) + fib(n - 2));
console.log(fib(50));

// 3. Throttle
function throttle(fn, ms) {
  let last = 0;
  return (...a) => { const now = Date.now(); if (now - last >= ms) { last = now; fn(...a); } };
}

// 4. Deep clone (simple)
const clone = o => o === null || typeof o !== "object" ? o
  : Array.isArray(o) ? o.map(clone)
  : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, clone(v)]));
console.log(clone({ a: [1, { b: 2 }] }));

// 5. Palindrome / reverse / anagram
const isPal = s => { const t = s.toLowerCase().replace(/[^a-z0-9]/g, ""); return t === [...t].reverse().join(""); };
const isAna = (a, b) => [...a].sort().join("") === [...b].sort().join("");
console.log(isPal("A man, a plan, a canal: Panama"), isAna("listen", "silent"));`),
        o('[ 1, 2, 3, 4 ]\n12586269025\n{ a: [ 1, { b: 2 } ] }\ntrue true'),
        c(`// 6. Group by
const groupBy = (arr, f) => arr.reduce((m, x) => ((m[f(x)] ||= []).push(x), m), {});
console.log(groupBy([1, 2, 3, 4, 5], x => x % 2 ? "odd" : "even"));

// 7. Unique + count
const count = arr => arr.reduce((m, x) => (m[x] = (m[x] || 0) + 1, m), {});
console.log(count(["a", "b", "a"]));

// 8. Two sum with Map
function twoSum(nums, t) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (seen.has(t - nums[i])) return [seen.get(t - nums[i]), i];
    seen.set(nums[i], i);
  }
}
console.log(twoSum([2, 7, 11, 15], 9));

// 9. Promise.all khud banao
const myAll = ps => new Promise((res, rej) => {
  const out = []; let left = ps.length;
  if (!left) return res(out);
  ps.forEach((p, i) => Promise.resolve(p).then(v => { out[i] = v; if (!--left) res(out); }, rej));
});
myAll([1, Promise.resolve(2), new Promise(r => setTimeout(() => r(3), 20))]).then(console.log);

// 10. Retry
async function retry(fn, n = 3) {
  for (let i = 0; i < n; i++) {
    try { return await fn(); } catch (e) { if (i === n - 1) throw e; }
  }
}`),
        o('{ odd: [ 1, 3, 5 ], even: [ 2, 4 ] }\n{ a: 2, b: 1 }\n[ 0, 1 ]\n[ 1, 2, 3 ]'),
        c(`// 11. Curry
const curry = fn => function c(...a) { return a.length >= fn.length ? fn(...a) : (...b) => c(...a, ...b); };
console.log(curry((a, b, c) => a + b + c)(1)(2)(3));

// 12. Pipe / compose
const pipe = (...fs) => x => fs.reduce((v, f) => f(v), x);
console.log(pipe(x => x + 1, x => x * 2)(3));

// 13. bind khud banao
Function.prototype.myBind = function (ctx, ...pre) {
  const fn = this;
  return (...args) => fn.apply(ctx, [...pre, ...args]);
};
console.log(function (a, b) { return this.x + a + b; }.myBind({ x: 1 }, 2)(3));

// 14. Event emitter
class Emitter {
  #h = {};
  on(e, f) { (this.#h[e] ||= []).push(f); return this; }
  emit(e, ...a) { (this.#h[e] || []).forEach(f => f(...a)); }
}
new Emitter().on("hi", n => console.log("hello", n)).emit("hi", "Raj");

// 15. Chunk
const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
console.log(chunk([1, 2, 3, 4, 5], 2));`),
        o('6\n8\n6\nhello Raj\n[ [ 1, 2 ], [ 3, 4 ], [ 5 ] ]'),
        '> Har program ko pehle bina chalaye soch kar output batao, phir chalake check karo: yahi interview practice hai.',
      ],
    },
  ],
};
