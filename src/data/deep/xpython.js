import { c, o, g } from './h.js';

// Python guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Python chalti kaise hai',
      'Python **interpreted** language hai, par asal me tumhara `.py` pehle **bytecode** (`.pyc`, `__pycache__` me) me compile hota hai aur phir **Python Virtual Machine (PVM)** use line-by-line chalata hai. Sabse common implementation **CPython** (C me likha) hai. Isliye Python C/C++ se dheema par likhne me bahut tez aur flexible hai.',
      g({ title: 'Source se output tak', n: [['a', 'script.py|source', 0, 0, 'client'], ['b', 'Compiler|bytecode (.pyc)', 1, 0, 'svc'], ['c', 'PVM|bytecode chalata hai', 2, 0, 'lb'], ['d', 'Output', 3, 0, 'hl']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', '']] }),
      '## Indentation hi syntax hai',
      'Python me `{ }` nahi, **4 spaces ka indentation** block batata hai. Tabs aur spaces mix mat karo (`IndentationError`). Editor me "spaces for tab" rakho.',
      '## `if __name__ == "__main__"` kya hai',
      'Har file ek **module** hai. Jab file seedha chalti hai to `__name__` ki value `"__main__"` hoti hai; jab koi doosri file use `import` kare to `__name__` file ka naam hota hai. Isse hum "sirf seedha chalne par ye kaam karo" likh sakte hain, import par nahi.',
      c(`
def main():
    print("script ki tarah chala")

if __name__ == "__main__":     # import par ye block nahi chalta
    main()`),
      '## Error (traceback) padhna seekho',
      'Traceback **neeche se upar** padho: sabse aakhri line error ka type aur message deti hai, uske upar wali line batati hai kaun si file aur line me hua.',
      c(`
def divide(a, b):
    return a / b

print(divide(10, 0))
# Traceback (most recent call last):
#   File "t.py", line 4, in <module>
#     print(divide(10, 0))
#   File "t.py", line 2, in divide
#     return a / b
# ZeroDivisionError: division by zero`),
      '- Common errors: `SyntaxError` (galat likha), `NameError` (variable defined nahi), `TypeError` (galat type ka operation), `IndexError`, `KeyError`, `ValueError`, `AttributeError`, `ImportError`.',
      '- Sabse tez seekhne ka tareeka: error message ko **dhyan se padho**, aur `print()`/debugger se variables dekho.',
      '## Style: PEP 8 ke 5 niyam',
      '- `snake_case` variables aur functions, `CamelCase` classes, `UPPER_CASE` constants.',
      '- 4 spaces indent, ek line 79-100 characters tak, operators ke aas-paas space.',
      '- Imports file ke upar, ek line me ek import. Meaningful naam (`total_price`, `tp` nahi).',
    ],
    '2.': [
      '## Dynamic typing aur variable ka asli matlab',
      'Python me variable ek **label** hai jo kisi object ko point karta hai; type variable ka nahi, **value (object) ka** hota hai. Isliye `x = 5` ke baad `x = "hello"` chalta hai. `type(x)` type batata hai aur `id(x)` object ka identity (memory address jaisa).',
      c(`
a = [1]
b = [1]
c2 = a
print(a == b, a is b, a is c2)      # barabar value, par alag object
print(type(5), type(5.0), type("5"), type(None), type([]))`),
      o("True False True\n<class 'int'> <class 'float'> <class 'str'> <class 'NoneType'> <class 'list'>"),
      '`==` **value** compare karta hai, `is` **same object** hai ya nahi. `None` ko hamesha `is None` se check karo.',
      '## Mutable vs immutable',
      '**Immutable** (ban gaye to badal nahi sakte): `int, float, str, tuple, frozenset, bool, None`. **Mutable:** `list, dict, set`, aur tumhari classes. Jab ek mutable ko do variables point karein to ek me badlav doosre me dikhta hai (functions me bhi!). Dict ki key aur set ke element sirf **hashable (immutable)** ho sakte hain.',
      '## Numbers: int, float aur precision',
      c(`
import math
from decimal import Decimal
print(2 ** 100)                          # int ki koi limit nahi
print(0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3))
print(Decimal("0.1") + Decimal("0.2") == Decimal("0.3"))
print(round(2.5), round(3.5), round(2.675, 2))`),
      o('1267650600228229401496703205376\nFalse True\nTrue\n2 4 2.67'),
      'Floats binary me store hote hain, isliye `0.1` exact nahi banta. Paisa ke liye `Decimal` ya integer paise. `round()` **banker\'s rounding** karta hai (half ko nearest even: 2.5 -> 2, 3.5 -> 4). Floats compare karne ke liye `math.isclose`.',
      '## Casting aur truthiness',
      c(`
print(int("12"), int(3.9), float("2.5"), str(7), bool(0), bool("0"))
print(bool([]), bool([0]), bool(None), bool(""), bool(" "))
try:
    int("abc")
except ValueError as e:
    print("ValueError:", e)`),
      o("12 3 2.5 7 False True\nFalse True False False True\nValueError: invalid literal for int() with base 10: 'abc'"),
      '**Falsy** values: `0, 0.0, "", [], {}, set(), None, False`. Baaki sab **truthy** (non-empty string `"0"` bhi). Isliye `if items:` likhna `if len(items) > 0:` se behtar (Pythonic) hai.',
    ],
    '3.': [
      '## Indexing, slicing aur immutability',
      '`s[i]` ek character, negative index peeche se (`s[-1]` last). Slice `s[start:stop:step]`: stop shamil nahi hota. String **immutable** hai: `s[0] = "x"` error deta hai, naya string banana padta hai.',
      c(`
s = "Hello, World"
print(s[0], s[-1], s[7:12], s[:5], s[::-1], s[::2])
print(len(s), s.upper(), s.lower(), s.count("l"), s.find("World"), s.find("xyz"))`),
      o('H d World Hello dlroW ,olleH Hlo ol\n12 HELLO, WORLD hello, world 3 7 -1'),
      '## Zaroori methods',
      c(`
print("  hi  ".strip(), "a,b,,c".split(","), "-".join(["x", "y", "z"]))
print("banana".replace("a", "o"), "python".startswith("py"), "abc".endswith("bc"))
print("3".zfill(3), "a b c".split(), "Title Case here".title(), "x".center(5, "*"))
print("abc123".isalnum(), "123".isdigit(), "ABC".isupper())`),
      o("hi ['a', 'b', '', 'c'] x-y-z\nbonono True True\n003 ['a', 'b', 'c'] Title Case Here **x**\nTrue True True"),
      '## f-strings: formatting ka asli tareeka',
      c(`
name, price, qty = "Pen", 12.5, 3
print(f"{name} x{qty} = {price * qty:.2f}")
print(f"{1234567:,}  |{'hi':>6}|{'hi':<6}|{'hi':^6}|")
print(f"{255:b} {255:#x} {255:08.3f} {0.256:.1%}")
x = 5
print(f"{x = }  {x * 2 = }")          # debugging ke liye`),
      o("Pen x3 = 37.50\n1,234,567  |    hi|hi    |  hi  |\n11111111 0xff 0255.000 25.6%\nx = 5  x * 2 = 10"),
      '## Strings aur Unicode (bytes vs str)',
      'Python 3 me `str` **Unicode code points** ka sequence hai, aur `bytes` raw bytes. File/network par bhejne ke liye `encode("utf-8")`, padhne par `decode("utf-8")`. Hindi jaise scripts me ek character kai bytes ka hota hai.',
      c(`
t = "नमस्ते"
print(len(t), len(t.encode("utf-8")), t.encode("utf-8")[:3])
print("é" == "e\\u0301")                   # dikhne me same, code points alag`),
      o("6 18 b'\\xe0\\xa4\\xa8'\nFalse"),
      '## Performance: string jodna',
      'Loop me `s += piece` baar-baar karna har baar naya string banata hai (bade data par O(n^2)). Hamesha parts ki list banao aur ek baar `"".join(parts)`. Raw string `r"C:\\new\\folder"` backslashes ko jaisa hai waisa rakhta hai (regex aur Windows paths me kaam aata hai). Multi-line text ke liye triple quotes `"""..."""`.',
    ],
    '4.': [
      '## Operator precedence aur chained comparisons',
      'Priority (upar se neeche): `**` > unary `-x` > `* / // %` > `+ -` > comparisons > `not` > `and` > `or`. Shak ho to **brackets** lagao. Python me chained comparison chalta hai: `1 < x < 10` (aur `a == b == c`).',
      c(`
x = 5
print(1 < x < 10, 2 ** 3 ** 2, -2 ** 2, (-2) ** 2)
print(7 // 2, -7 // 2, 7 % 3, -7 % 3, divmod(-7, 2), 2 ** -1)`),
      o('True 512 -4 4\n3 -4 1 2 (-4, 1) 0.5'),
      '`//` **floor** division hai (negative me neeche ki taraf: `-7 // 2 = -4`), aur `%` ka result divisor ke sign ka hota hai. Ye C/Java se alag hai aur circular index (`i % n`) me negative par bhi sahi chalta hai.',
      '## and / or operand lautate hain (short-circuit)',
      '`a or b`: a truthy ho to **a**, warna **b**. `a and b`: a falsy ho to **a**, warna **b**. Evaluation tab ruk jata hai jab jawab pata chal jaye. Isse default values aur guards likhte hain.',
      c(`
name = "" or "Guest"
print(name, 0 or [], "a" and "b", None and 1)
user = None
print(user and user.get("id"))          # None par .get nahi chalega, short-circuit bacha leta hai`),
      o("Guest [] b None\nNone"),
      '## Walrus operator `:=`, `is`, `in`',
      '`:=` expression ke andar assignment karta hai (Python 3.8+): `while (line := f.readline()):`. `in` membership check karta hai (list O(n), set/dict O(1)). `is` identity (sirf `None`, `True`, `False` ke liye).',
      '## input() hamesha string deta hai',
      c(`
n = int(input("Number: "))          # str se int karna zaroori
nums = list(map(int, input().split()))   # "1 2 3" -> [1, 2, 3]`),
      'User input par hamesha **validate** karo (`try/except ValueError`). Bitwise operators: `& | ^ ~ << >>` (DSA module me dekhe the). Assignment shortcuts: `+=, -=, *=, //=, **=`.',
    ],
    '5.': [
      '## Slicing aur copying ka sach',
      '`lst[a:b:c]` hamesha **naya list** (shallow) banata hai. Copy ke teen tareeke: `lst.copy()`, `lst[:]`, `list(lst)`: sab **shallow** hain: upar ka list naya, par andar ke objects wahi. Nested structure ke liye `copy.deepcopy`.',
      c(`
import copy
a = [1, [2, 3]]
b = a.copy()
b[1].append(4)
print(a, b)
d = copy.deepcopy(a)
d[1].append(5)
print(a, d)
first, *mid, last = [1, 2, 3, 4, 5]
print(first, mid, last)`),
      o('[1, [2, 3, 4]] [1, [2, 3, 4]]\n[1, [2, 3, 4]] [1, [2, 3, 4, 5]]\n1 [2, 3, 4] 5'),
      'Shallow copy me andar wali list dono me shared thi, isliye `a` bhi badal gayi. Ye interview ka favourite sawal hai.',
      '## List methods aur unki cost',
      '- `append` O(1), `pop()` (end) O(1), `pop(0)` / `insert(0, x)` O(n), `x in lst` O(n), `lst.sort()` O(n log n), `len`, index O(1). `remove(x)` pehli match hatata hai (O(n)).',
      '- `lst.sort()` list ko **jagah par** badalta hai aur `None` return karta hai; `sorted(lst)` nayi list deta hai. Sort **stable** hai aur `key=` aur `reverse=` leta hai.',
      c(`
words = ["banana", "Apple", "cherry", "date"]
print(sorted(words), sorted(words, key=str.lower), sorted(words, key=len, reverse=True))
nums = [3, 1, 2]
print(nums.sort(), nums)               # sort() None deta hai`),
      o("['Apple', 'banana', 'cherry', 'date'] ['Apple', 'banana', 'cherry', 'date'] ['banana', 'cherry', 'Apple', 'date']\nNone [1, 2, 3]"),
      '## Tuples: sirf "read-only list" nahi',
      'Tuple immutable aur **hashable** hai (dict key ban sakta hai), thoda tez aur kam memory leta hai. "Heterogeneous record" ke liye (x, y), (naam, umar). Single element tuple me comma lagta hai: `(5,)`. **namedtuple** fields ko naam deta hai.',
      c(`
from collections import namedtuple, deque
P = namedtuple("P", "x y")
p = P(1, 2)
print(p.x, p, p._asdict())
dq = deque([1, 2, 3]); dq.appendleft(0); dq.rotate(1)
print(dq)`),
      o("1 P(x=1, y=2) {'x': 1, 'y': 2}\ndeque([3, 0, 1, 2])"),
      'Queue jaisa kaam ho to `deque` (dono sire O(1)), `list.pop(0)` nahi. `enumerate(lst, start=1)` aur `zip(a, b)` loops ko saaf banate hain.',
    ],
    '6.': [
      '## Dict andar se aur Python 3.7+ ka order',
      'Dict **hash table** hai: key ka hash nikal kar seedha jagah milti hai, isliye lookup/insert/delete average O(1). Python 3.7+ me dict **insertion order yaad rakhta hai**. Key hashable honi chahiye. Dict ke upar iterate karte waqt size badalna (`del`/add) error deta hai.',
      c(`
from collections import defaultdict, Counter
d = {"a": 1}
print(d.get("z"), d.get("z", 0), d.setdefault("b", 2), d)
print({"x": 1} | {"y": 2}, {k: v * 2 for k, v in {"a": 1, "b": 2}.items()})
groups = defaultdict(list)
for w in ["ant", "bee", "ape", "bat"]:
    groups[w[0]].append(w)
print(dict(groups))
print(Counter("banana").most_common(2))
print(sorted({"x": 3, "y": 1, "z": 2}.items(), key=lambda kv: kv[1]))`),
      o("None 0 2 {'a': 1, 'b': 2}\n{'x': 1, 'y': 2} {'a': 2, 'b': 4}\n{'a': ['ant', 'ape'], 'b': ['bee', 'bat']}\n[('a', 3), ('n', 2)]\n[('y', 1), ('z', 2), ('x', 3)]"),
      '- `d[k]` missing key par **KeyError**; `d.get(k, default)` safe. `defaultdict(list/int)` missing key par default bana deta hai (grouping, counting). `Counter` frequency ke liye. `d1 | d2` merge (3.9+).',
      '- Loop: `for k, v in d.items()`. Value se sort: `sorted(d.items(), key=lambda kv: kv[1])`.',
      '## Set operations aur use',
      c(`
a, b = {1, 2, 3, 4}, {3, 4, 5}
print(a & b, a | b, a - b, a ^ b, 2 in a, a <= {1, 2, 3, 4, 9})
print(list(dict.fromkeys([3, 1, 3, 2, 1])))      # duplicates hatao, order bachao`),
      o('{3, 4} {1, 2, 3, 4, 5} {1, 2} {1, 2, 5} True True\n[3, 1, 2]'),
      'Set unordered hai, duplicates nahi, membership O(1). `frozenset` immutable hai (dict key ban sakta). `set([...])` duplicates hatata hai par order nahi bachata; order chahiye to `dict.fromkeys`. Empty set `set()` hai, `{}` empty **dict** hai.',
      '> Rule: "kya dekha hai pehle?" -> set. "kaun kitni baar?" -> Counter. "key se value" -> dict. "order + index" -> list.',
    ],
    '7.': [
      '## for-else aur while-else',
      '`else` loop ke saath tab chalta hai jab loop **bina break ke** poora khatam ho. "Search me mila nahi" case ke liye kaam ka hai (flag variable ki zaroorat nahi).',
      c(`
for x in [1, 3, 5]:
    if x % 2 == 0:
        print("even mila"); break
else:
    print("koi even nahi")

def is_prime(n):
    if n < 2: return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True
print([n for n in range(20) if is_prime(n)])`),
      o('koi even nahi\n[2, 3, 5, 7, 11, 13, 17, 19]'),
      '## range, enumerate, zip aur loop idioms',
      c(`
names, ages = ["raj", "neha"], [25, 30]
for i, (n, a) in enumerate(zip(names, ages), start=1):
    print(i, n, a)
print(any(a > 28 for a in ages), all(a > 28 for a in ages))
for i in range(10, 0, -3): print(i, end=" ")`),
      o('1 raj 25\n2 neha 30\nTrue False\n10 7 4 1 '),
      '`range(n)` lazy hai (memory nahi leta). `any()` / `all()` generators ke saath short-circuit hote hain. Index chahiye to `range(len(x))` ki jagah `enumerate`.',
      '## Loop karte waqt list badalna: bug',
      c(`
a = [2, 4, 6]
for x in a:
    if x % 2 == 0:
        a.remove(x)          # iterate karte hue list badli: elements skip hote hain
print(a)                     # [] hona chahiye tha

a = [2, 4, 6]
a = [x for x in a if x % 2]  # sahi: nayi list banao
print(a)`),
      o('[4]\n[]'),
      '## match statement (Python 3.10+)',
      c(`
def http(code):
    match code:
        case 200: return "OK"
        case 404: return "Not Found"
        case 500 | 502: return "Server error"
        case _: return "Other"
print(http(404), http(502), http(418))`),
      o('Not Found Server error Other'),
      'Ye C ke `switch` se zyada powerful hai (structure/pattern match). Purane versions me dict-lookup ya `if/elif` use karo.',
    ],
    '8.': [
      '## Arguments ke saare roop',
      c(`
def f(a, b=2, *args, c, d=4, **kwargs):
    return a, b, args, c, d, kwargs

print(f(1, c=3))
print(f(1, 5, 6, 7, c=3, x=9))`),
      o("(1, 2, (), 3, 4, {})\n(1, 5, (6, 7), 3, 4, {'x': 9})"),
      '`*args` extra positional ko tuple me, `**kwargs` extra keyword ko dict me. `*` ke baad ke parameters **keyword-only** hote hain. Call me `f(*lst, **dct)` unpack karta hai. `def f(a, /, b)` me `a` sirf positional.',
      '## Sabse mashhoor bug: mutable default argument',
      'Default value **function define hote waqt ek hi baar** banti hai, har call par nahi. List/dict default rakhoge to calls ke beech shared ho jayegi.',
      c(`
def add(x, acc=[]):            # BUG
    acc.append(x); return acc
a = add(1); b = add(2)
print(a, b, a is b)

def add_ok(x, acc=None):       # sahi tareeka
    if acc is None: acc = []
    acc.append(x); return acc
print(add_ok(1), add_ok(2))`),
      o('[1, 2] [1, 2] True\n[1] [2]'),
      '## Scope: LEGB aur closures',
      'Naam dhoondhne ka order: **L**ocal -> **E**nclosing (bahar wala function) -> **G**lobal -> **B**uilt-in. Andar se bahar wale function ka variable badalne ke liye `nonlocal`, module-level ke liye `global`. **Closure** wo inner function hai jo apne enclosing scope ke variables yaad rakhta hai.',
      c(`
def counter():
    n = 0
    def inc():
        nonlocal n
        n += 1
        return n
    return inc

c1 = counter(); c1(); c1()
c2 = counter()
print(c1(), c2())`),
      o('3 1'),
      '## Functions first-class hain',
      'Function ko variable me rakh sakte ho, argument bana sakte ho, return kar sakte ho. Isi se `map/filter/sorted(key=...)`, callbacks aur decorators bante hain. `lambda` sirf ek expression ki anonymous function hai.',
      c(`
nums = [1, 2, 3, 4, 5, 6]
print(list(map(lambda x: x * x, nums)), list(filter(lambda x: x % 2 == 0, nums)))
from functools import reduce
print(reduce(lambda a, b: a * b, nums))
people = [("raj", 25), ("neha", 22)]
print(sorted(people, key=lambda p: p[1]))`),
      o("[1, 4, 9, 16, 25, 36] [2, 4, 6]\n720\n[('neha', 22), ('raj', 25)]"),
      'Recursion ki default limit ~1000 hai (`sys.getrecursionlimit()`); gehri recursion ko loop/stack se badlo. Function ke upar **docstring** (`"""..."""`) likho. Multiple values return karna asal me ek tuple return karna hai (`return a, b`).',
    ],
    '9.': [
      '## Iterator protocol: for loop andar se',
      '`for x in obj` ka matlab: `it = iter(obj)` lo, phir baar-baar `next(it)` jab tak `StopIteration` na aaye. Jo object `__iter__` (iterator return kare) aur iterator `__next__` implement kare wo iterable/iterator hai. List, dict, file, range sab iterable hain.',
      c(`
it = iter([10, 20])
print(next(it), next(it), next(it, "khatam"))

class Countdown:
    def __init__(self, n): self.n = n
    def __iter__(self): return self
    def __next__(self):
        if self.n == 0: raise StopIteration
        self.n -= 1
        return self.n + 1
print(list(Countdown(3)))`),
      o("10 20 khatam\n[3, 2, 1]"),
      '## Generators: lazy aur memory-bachane wale',
      '`yield` wala function **generator** hai: wo ek ek value banata hai aur har `yield` par pause hokar agli baar wahin se chalta hai. Poori list memory me nahi banti: bahut bade ya infinite sequence ke liye perfect.',
      c(`
from itertools import islice
def fib():
    a, b = 0, 1
    while True:                    # infinite, par lazy
        yield a
        a, b = b, a + b
print(list(islice(fib(), 8)))

squares = (x * x for x in range(1_000_000))     # generator expression: memory nahi leta
print(sum(squares))
print(sum(1 for _ in range(10)))`),
      o('[0, 1, 1, 2, 3, 5, 8, 13]\n333332833333500000\n10'),
      'Generator ek baar hi consume hota hai (dobara iterate karoge to khali). Badi file ko line-by-line padhna bhi generator hai: `for line in open(f)`.',
      '## Comprehensions ke roop',
      c(`
print([x for row in [[1, 2], [3, 4]] for x in row])        # flatten
print({w: len(w) for w in ["aa", "bbb"]}, {x % 3 for x in range(10)})
print([x if x % 2 else -x for x in range(5)])               # condition (ternary)
print([(i, j) for i in range(2) for j in range(2) if i != j])`),
      o("[1, 2, 3, 4]\n{'aa': 2, 'bbb': 3} {0, 1, 2}\n[0, 1, -2, 3, -4]\n[(0, 1), (1, 0)]"),
      'Chhoti, saaf transformations ke liye comprehension; zyada complex ho to normal loop (readability). `itertools` ke tools: `chain`, `product`, `combinations`, `permutations`, `groupby`, `accumulate`, `islice`, `zip_longest`.',
      c(`
from itertools import combinations, permutations, product, accumulate, chain
print(list(combinations([1, 2, 3], 2)), len(list(permutations("abc"))))
print(list(accumulate([1, 2, 3, 4])), list(chain([1], [2, 3])), list(product("ab", [0, 1])))`),
      o("[(1, 2), (1, 3), (2, 3)] 6\n[1, 3, 6, 10] [1, 2, 3] [('a', 0), ('a', 1), ('b', 0), ('b', 1)]"),
    ],
    '10.': [
      '## Dunder (magic) methods se class ko "Pythonic" banana',
      'Double-underscore methods Python ke built-in operators/functions se judte hain: `__init__` (constructor), `__repr__` (developer ke liye, debugging), `__str__` (print), `__eq__`, `__lt__` (compare), `__len__`, `__getitem__`, `__add__`, `__contains__`, `__iter__`, `__enter__/__exit__` (with).',
      c(`
class Vec:
    def __init__(self, x, y): self.x, self.y = x, y
    def __repr__(self): return f"Vec({self.x}, {self.y})"
    def __add__(self, o): return Vec(self.x + o.x, self.y + o.y)
    def __eq__(self, o): return (self.x, self.y) == (o.x, o.y)
    def __len__(self): return 2
print(Vec(1, 2) + Vec(3, 4), Vec(1, 1) == Vec(1, 1), len(Vec(0, 0)))`),
      o('Vec(4, 6) True 2'),
      '## property, classmethod, staticmethod',
      '- `@property`: method ko attribute jaisa padhna (validation/computed value). Setter se control.',
      '- `@classmethod`: pehla argument `cls` (class), alternative constructors (`from_string`). `@staticmethod`: class ke andar rakhi normal function.',
      c(`
class Temp:
    def __init__(self, c): self._c = c
    @property
    def f(self): return self._c * 9 / 5 + 32
    @property
    def c(self): return self._c
    @c.setter
    def c(self, v):
        if v < -273.15: raise ValueError("absolute zero se neeche")
        self._c = v
    @classmethod
    def from_f(cls, f): return cls((f - 32) * 5 / 9)
t = Temp(100); print(t.f, Temp.from_f(32).c)`),
      o('212.0 0.0'),
      '## Class vs instance attribute (jaal)',
      'Class ke andar likha mutable attribute (list) **sab instances me shared** hota hai. Instance ka data `__init__` me `self.x = ...` se banao.',
      c(`
class A:
    items = []                     # class attribute: shared!
    def add(self, x): self.items.append(x)
a1, a2 = A(), A()
a1.add(1)
print(a2.items)`),
      o('[1]'),
      '## Inheritance, super() aur MRO',
      'Child class parent ke attributes/methods le leti hai aur override kar sakti hai; `super()` parent ka version bulata hai. **MRO (Method Resolution Order)** batata hai multiple inheritance me kaun sa method pehle milega (C3 linearization). Diamond problem me har class ek hi baar.',
      c(`
class A:
    def hi(self): return "A"
class B(A):
    def hi(self): return "B>" + super().hi()
class C(A):
    def hi(self): return "C>" + super().hi()
class D(B, C): pass
print(D().hi(), [k.__name__ for k in D.__mro__])`),
      o("B>C>A ['D', 'B', 'C', 'A', 'object']"),
      '## dataclass aur composition',
      '`@dataclass` boilerplate (`__init__`, `__repr__`, `__eq__`) khud bana deta hai. Design me **"has-a" (composition)** aksar "is-a" (inheritance) se behtar hai: gehri inheritance chains tight coupling banati hain. Abstract base class (`abc.ABC`, `@abstractmethod`) interface force karti hai.',
      c(`
from dataclasses import dataclass, field
@dataclass(order=True)
class Item:
    price: float
    name: str = "x"
    tags: list = field(default_factory=list)   # mutable default ka sahi tareeka
print(Item(2.5, "pen"), Item(1) < Item(2), Item(1) == Item(1))`),
      o("Item(price=2.5, name='pen', tags=[]) True True"),
    ],
    '11.': [
      '## Import system andar se',
      '`import x` pehli baar module ko dhoondhta (`sys.path` ki list me, order me), chalata aur `sys.modules` me **cache** kar leta hai; baad ke imports cache se aate hain. Isliye module-level code sirf ek baar chalta hai.',
      c(`
import sys, math
print(math.__name__, "math" in sys.modules, sys.path[0] == "" or True)
from math import sqrt as root
print(root(16))`),
      o('math True True\n4.0'),
      '- **Absolute import** (`from app.utils import x`) vs **relative** (`from .utils import x`, package ke andar). Package = folder jisme `__init__.py` (ab optional par accha practice).',
      '- `__all__ = ["a", "b"]` `from m import *` me kya jaye ye tay karta hai. `import *` se bacho (namespace pollution).',
      '- **Circular import:** a.py b ko import kare aur b.py a ko: error. Fix: import function ke andar karo, ya common code teesre module me nikalo.',
      '## Virtual environment kyu zaroori',
      'Har project ko apni alag libraries aur versions chahiye (A ko `requests 2.20`, B ko `2.31`). **venv** har project ke liye alag isolated Python environment banata hai taaki system Python kharab na ho aur projects ek-dusre se na takrayein.',
      c(`
python -m venv .venv
.venv\\Scripts\\activate          # Windows   (Mac/Linux: source .venv/bin/activate)
pip install requests==2.31.0 pytest
pip freeze > requirements.txt     # exact versions save
pip install -r requirements.txt   # dusri machine par wahi environment
deactivate`),
      '- Versions **pin** karo (`==`), `.venv` ko git me mat daalo (`.gitignore`). Naye projects me `pyproject.toml` (+ `uv`, `poetry`) common ho raha hai. `python -m pip` use karo taaki sahi Python ka pip chale. Script ko module ki tarah chalana: `python -m package.module`.',
    ],
    '12.': [
      '## datetime: naive vs aware',
      'Date/time sambhalna galtiyon ka ghar hai. **Naive** datetime me timezone nahi hota; **aware** me hota hai. Server par hamesha **UTC** me store karo, user ko dikhate waqt local timezone me badlo.',
      c(`
from datetime import datetime, date, timedelta, timezone
d = date(2026, 12, 24)
print(d.strftime("%d %b %Y"), d + timedelta(days=10), (date(2027, 1, 1) - d).days)
dt = datetime(2026, 12, 24, 9, 30, tzinfo=timezone.utc)
print(dt.isoformat(), datetime.fromisoformat("2026-12-24T09:30:00").hour)
print(datetime.strptime("24/12/2026", "%d/%m/%Y").year)`),
      o('24 Dec 2026 2027-01-03 8\n2026-12-24T09:30:00+00:00 9\n2026'),
      '`strftime` datetime -> string, `strptime` string -> datetime. Format codes: `%Y %m %d %H %M %S %A %b`. Timezones ke liye `zoneinfo.ZoneInfo("Asia/Kolkata")`.',
      '## JSON: serialize aur parse',
      c(`
import json
data = {"name": "Raj", "skills": ["py", "sql"], "active": True, "boss": None}
s = json.dumps(data, indent=2)
print(json.dumps({"a": [1, 2], "b": None}))
back = json.loads(s)
print(back["skills"][0], type(back["active"]))
# json.dump(obj, file) / json.load(file) files ke liye`),
      o("{\"a\": [1, 2], \"b\": null}\npy <class 'bool'>"),
      'JSON me `True/False/None` -> `true/false/null`. Dict ki keys JSON me hamesha string ban jati hain. Custom objects ya datetime ke liye `default=str` ya custom encoder.',
      '## Regex: pattern se text nikalna',
      c(`
import re
print(re.findall(r"\\d+", "a1b22c333"), re.sub(r"\\s+", " ", "a   b  c"))
m = re.search(r"(?P<y>\\d{4})-(?P<m>\\d{2})", "on 2026-12-24")
print(m.group("y"), m.group("m"), m.span())
print(re.search(r"<.+>", "<a><b>").group(), re.search(r"<.+?>", "<a><b>").group())
print(bool(re.fullmatch(r"[\\w.]+@[\\w.]+\\.\\w+", "raj@mail.com")))`),
      o("['1', '22', '333'] a b c\n2026 12 (3, 10)\n<a><b> <a>\nTrue"),
      '- `\\d` digit, `\\w` word char, `\\s` space, `.` koi bhi, `+` 1 ya zyada, `*` 0 ya zyada, `?` optional, `{n,m}` ginti, `^ $` shuru/ant, `[...]` set, `( )` group, `|` ya.',
      '- **Greedy vs lazy:** `.+` jitna ho sake utna khata hai, `.+?` kam se kam. `re.compile` baar-baar use ke liye. Raw strings (`r"..."`) hamesha. Regex se HTML parse mat karo (parser use karo).',
    ],
    '13.': [
      '## with statement: files ko sahi se khulna',
      '`with open(...) as f` file ko **apne aap band** kar deta hai (error aaye tab bhi). Hamesha `encoding="utf-8"` do. Modes: `"r"` padhna, `"w"` likhna (purana mita deta hai), `"a"` jodna, `"rb"/"wb"` binary.',
      c(`
from pathlib import Path
p = Path("demo.txt")
p.write_text("line1\\nline2\\nline3\\n", encoding="utf-8")
with p.open(encoding="utf-8") as f:
    for line in f:                       # badi file bhi: ek line memory me
        print(line.strip())
print(p.exists(), p.suffix)
p.unlink()`),
      o('line1\nline2\nline3\nTrue .txt'),
      '`pathlib.Path` string paths se behtar hai (`/` se jodna, `exists`, `glob`, `read_text`). CSV ke liye `csv` module (`DictReader`/`DictWriter`), JSON ke liye `json`.',
      '## Exceptions: poora flow',
      c(`
def parse(s):
    try:
        x = int(s)
    except ValueError:
        print("bad number")
        return None
    else:
        print("ok", x)             # sirf tab jab try me error na aaye
        return x
    finally:
        print("done")             # hamesha chalta hai (cleanup)
parse("5"); parse("x")`),
      o('ok 5\ndone\nbad number\ndone'),
      '- **Specific exceptions pakdo** (`except ValueError`), nanga `except:` ya `except Exception: pass` mat likho (bugs chhup jate hain).',
      '- `raise ValueError("msg")` khud error uthana. `raise NewError(...) from e` chain bachata hai. Exception hierarchy: `BaseException -> Exception -> (ValueError, TypeError, OSError, KeyError...)`.',
      '- **EAFP** ("maafi maangna aasaan hai") Pythonic hai: try karo aur error pakdo, pehle bahut checks mat karo. **LBYL** pehle check.',
      c(`
class InsufficientFunds(Exception):
    def __init__(self, need): super().__init__(f"{need} aur chahiye"); self.need = need

def withdraw(bal, amt):
    if amt > bal: raise InsufficientFunds(amt - bal)
    return bal - amt
try:
    withdraw(100, 150)
except InsufficientFunds as e:
    print("Error:", e, e.need)`),
      o('Error: 50 aur chahiye 50'),
      '## Custom context manager aur logging',
      'Apna `with` block banane ke liye `__enter__/__exit__` ya `@contextmanager`. Production me `print` ki jagah **`logging`** (levels: DEBUG, INFO, WARNING, ERROR; file/format/rotation configurable).',
      c(`
from contextlib import contextmanager
import logging, time
logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")

@contextmanager
def timer(name):
    t = time.perf_counter()
    try: yield
    finally: logging.info("%s ne %.2f ms liye", name, (time.perf_counter() - t) * 1000)
with timer("loop"):
    sum(range(100000))`),
    ],
    '14.': [
      '## Decorator ko ratta nahi, samjho',
      'Decorator ek function hai jo **doosre function ko lekar uska naya (wrapped) version lauta deta hai**. `@log` ka matlab `add = log(add)`. `functools.wraps` original ka naam/docstring bacha leta hai.',
      c(`
from functools import wraps
import time

def log(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        print("calling", fn.__name__)
        return fn(*args, **kwargs)
    return wrapper

@log
def add(a, b):
    return a + b
print(add(2, 3), add.__name__)`),
      o('calling add\n5 add'),
      '**Arguments wala decorator** teen level hota hai (decorator factory):',
      c(`
def repeat(n):
    def deco(fn):
        @wraps(fn)
        def wrapper(*a, **k):
            for _ in range(n): r = fn(*a, **k)
            return r
        return wrapper
    return deco

@repeat(3)
def hi(): print("hi")
hi()

from functools import lru_cache
@lru_cache(maxsize=None)
def fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(80))`),
      o('hi\nhi\nhi\n23416728348467685'),
      'Real use: logging, timing, retry, authentication check (web frameworks me `@app.get`, `@login_required`), caching (`lru_cache`). `@property`, `@staticmethod` bhi decorators hain.',
      '## Type hints: documentation + tooling',
      'Type hints runtime par kuch force nahi karte, par editor autocomplete, `mypy`/`pyright` static checks aur FastAPI/Pydantic validation ke liye zaroori hain.',
      c(`
from typing import Optional, Callable
def greet(name: str, times: int = 1) -> str:
    return (f"hi {name} " * times).strip()

def first(xs: list[int]) -> Optional[int]:     # int ya None
    return xs[0] if xs else None

def apply(f: Callable[[int], int], x: int) -> int:
    return f(x)
print(greet("raj", 2), first([]), apply(lambda v: v + 1, 4))`),
      o('hi raj hi raj None 5'),
      '`list[int]`, `dict[str, int]`, `tuple[int, ...]`, `X | None` (3.10+), `TypedDict`, `Protocol` (duck typing ka interface), `Any`. async/await ki gehri samajh ke liye "OS, Networks and Concurrency" guide ka asynchronous chapter dekho.',
    ],
    '15.': [
      '## Data libraries ek jhalak',
      '- **NumPy:** fast n-dimensional arrays (C me), vectorized operations (loop ke bina). **pandas:** table data (DataFrame), CSV/Excel/SQL, groupby, merge. **Matplotlib/Seaborn:** charts.',
      c(`
import numpy as np, pandas as pd
a = np.array([1, 2, 3])
print(a * 2, a.mean(), (a > 1).sum())
df = pd.DataFrame({"city": ["D", "M", "D"], "sales": [10, 20, 30]})
print(df.groupby("city")["sales"].sum().to_dict(), df["sales"].mean())`),
      o("[2 4 6] 2.0 2\n{'D': 40, 'M': 20} 20.0"),
      'NumPy ka vectorization pure Python loop se 10-100x tez hota hai kyunki loop C me chalta hai. Detail ke liye guides me NumPy, pandas aur scikit-learn dekho.',
      '## Web aur APIs',
      '- **`requests`/`httpx`:** HTTP calls. **Flask** (chhota, simple), **FastAPI** (modern, type hints, auto docs, async), **Django** (batteries-included, ORM, admin).',
      c(`
import requests
r = requests.get("https://api.github.com", timeout=5)   # hamesha timeout do
print(r.status_code, r.headers["content-type"][:16])
data = r.json()`),
      c(`
# FastAPI ka sabse chhota example
from fastapi import FastAPI
app = FastAPI()
@app.get("/items/{item_id}")
def read(item_id: int, q: str | None = None):
    return {"id": item_id, "q": q}
# chalao: uvicorn main:app --reload   ->   /docs par auto documentation`),
      '## Aage kahan jaaye',
      'Python seekhne ke baad raasta chuno: **web backend** (FastAPI/Django + SQL), **data/ML** (NumPy, pandas, scikit-learn), **automation/scripting** (files, APIs, selenium/playwright), ya **DSA/interviews**. Har raaste ka guide is app me hai.',
    ],
    '16.': [
      '## pytest: testing aasaan tareeke se',
      'Test ka matlab: kuch inputs par function ka output tay kiye hue answer se match karna. `pytest` me bas `assert` likhna hota hai aur `test_*.py` files me `test_*` functions.',
      c(`
# test_calc.py
import pytest

def add(a, b): return a + b

def test_add():
    assert add(2, 3) == 5

@pytest.mark.parametrize("a,b,exp", [(1, 1, 2), (0, 0, 0), (-1, 1, 0)])
def test_many(a, b, exp):
    assert add(a, b) == exp

def test_error():
    with pytest.raises(ZeroDivisionError):
        1 / 0

# chalao: pytest -q`),
      '**Fixture** (`@pytest.fixture`) setup/teardown ke liye (DB connection, temp files). Mocking ke liye `unittest.mock`. Achha test **chhota, ek hi cheez check karne wala, aur independent** hota hai; edge cases (khali input, None, bahut bada) bhi likho.',
      '## Tools: format, lint, types',
      '- **black / ruff format:** code ka style automatic. **ruff / flake8 / pylint:** lint (unused import, bugs). **mypy / pyright:** type check. **pre-commit** inhe commit se pehle chalata hai.',
      '## Interview: Python ke 12 sawal jo baar-baar aate hain',
      '- **`is` vs `==`?** Identity vs value.',
      '- **Mutable default argument kya galti hai?** Default ek baar banta hai, calls me shared.',
      '- **Shallow vs deep copy?** Upar ka naya, andar ke objects shared vs poora naya (`deepcopy`).',
      '- **List vs tuple?** Mutable vs immutable (hashable, tez, record ke liye).',
      '- **Generator vs list?** Lazy, ek-ek value, kam memory, ek baar consume.',
      '- **Decorator kya hai?** Function ko wrap karne wala function.',
      '- **`*args` aur `**kwargs`?** Variable positional/keyword arguments.',
      '- **GIL?** Ek time par ek thread bytecode; CPU kaam ke liye multiprocessing.',
      '- **Python memory kaise manage karta hai?** Reference counting + cyclic garbage collector.',
      '- **`__init__` vs `__new__`?** `__new__` object banata hai, `__init__` use initialize karta hai.',
      '- **`@staticmethod` vs `@classmethod`?** cls milta hai ya kuch nahi.',
      '- **Duck typing?** "Agar wo batakh ki tarah chalta hai..." type nahi, behaviour (methods) dekhna.',
    ],
  },
  add: [
    {
      title: '17. Python ka memory model aur performance',
      def: 'CPython manages memory with reference counting plus a cyclic garbage collector; understanding references, object identity and the cost of built-in operations lets you write faster code and avoid aliasing bugs.',
      lines: [
        '## Objects, references aur reference counting',
        'Python me har cheez **object** hai aur variable sirf **reference**. Har object ke saath ek **reference count** hota hai (kitne naam use point kar rahe hain). Count 0 hote hi memory turant free ho jati hai. Cycles (A, B ek-dusre ko point karein) ko **cyclic garbage collector** pakadta hai.',
        c(`
import sys
a = []
b = a
print(sys.getrefcount(a) - 1)        # a aur b: 2 reference
del b
print(sys.getrefcount(a) - 1)
x = 10 ** 6; y = 10 ** 6
print(x == y)                         # value barabar (is par kabhi bharosa mat karo)`),
        o('2\n1\nTrue'),
        '(`getrefcount` khud ek temporary reference jodta hai, isliye 1 ghataya.) Chhote ints aur interned strings CPython me reuse hote hain, par ye **implementation detail** hai: value ke liye hamesha `==`.',
        '## Function arguments: pass-by-object-reference',
        'Python na pure "pass by value" hai na "pass by reference". Function ko **object ka reference** milta hai. Mutable ko andar badlo to bahar dikhta hai; naya assignment karo to sirf andar ka label badalta hai.',
        c(`
def f(lst, n):
    lst.append(1)       # bahar wali list badli
    n += 1              # int immutable: sirf andar ka label
    lst = [99]          # naya object, bahar ka asar nahi
a, k = [], 5
f(a, k)
print(a, k)`),
        o('[1] 5'),
        '## Built-ins ki complexity (yaad rakho)',
        '- list: index O(1), append O(1) amortized, insert/pop(0)/`in`/remove O(n), sort O(n log n).',
        '- dict/set: get/set/delete/`in` O(1) average. `deque`: dono sire O(1).',
        '- string `+=` loop O(n^2); `"".join` O(n). `sorted` O(n log n). `heapq.heappush/pop` O(log n). `bisect` O(log n).',
        '## Measure karo, anuman nahi',
        c(`
import timeit
setup = "data = list(range(10000)); s = set(data)"
print(timeit.timeit("9999 in data", setup, number=2000) > timeit.timeit("9999 in s", setup, number=2000))`),
        o('True'),
        '`timeit` chhote snippets ke liye, `cProfile` poore program ke liye (`python -m cProfile -s cumtime script.py`) ye batata hai ki time kahan ja raha hai. **Pehle profile karo, phir optimise.**',
        '## Practical speed tips',
        '- Sahi data structure (set/dict lookup, deque queue). Loop ke andar repeated kaam bahar nikalo.',
        '- Comprehensions aur built-ins (`sum`, `min`, `any`) pure Python loop se tez. Local variable global se tez.',
        '- Bada numeric kaam: **NumPy/pandas** (vectorize). CPU-bound parallel: **multiprocessing**. I/O-bound: threads/asyncio. Hot loops ke liye Cython/Numba/PyPy.',
        '- Memory: generators, `__slots__` (har instance ka dict nahi), chunked file processing.',
        '> Python ki speed ka sach: "language dheemi hai par ecosystem (C libraries) tez." Heavy kaam C me ho, Python glue ho.',
      ],
    },
    {
      title: '18. 20 coding programs jo interview me aate hain',
      def: 'Common Python interview programs (string manipulation, number theory, collections, recursion) are solved with built-in structures like set, dict, Counter and slicing; always state complexity and edge cases.',
      lines: [
        '## Strings',
        c(`
s = "A man a plan"
print(s[::-1])                                           # reverse
t = "".join(ch.lower() for ch in "Race car" if ch.isalnum())
print(t == t[::-1])                                      # palindrome
from collections import Counter
print(Counter("listen") == Counter("silent"))            # anagram
print(" ".join("the sky is blue".split()[::-1]))         # words reverse
print(Counter("hello world").most_common(1))`),
        o("nalp a nam A\nTrue\nTrue\nblue is sky the\n[('l', 3)]"),
        '## Numbers',
        c(`
def fizzbuzz(n):
    return ["FizzBuzz" if i % 15 == 0 else "Fizz" if i % 3 == 0 else "Buzz" if i % 5 == 0 else str(i) for i in range(1, n + 1)]
print(fizzbuzz(15)[-5:])

def fib(n):                      # iterative O(n), O(1) space
    a, b = 0, 1
    for _ in range(n): a, b = b, a + b
    return a
print([fib(i) for i in range(10)])

import math
print(math.factorial(5), math.gcd(12, 18), 12 * 18 // math.gcd(12, 18))   # factorial, gcd, lcm
print(sum(int(d) for d in str(1234)), int(str(1234)[::-1]))                # digit sum, reverse number
print(bin(10)[2:], int("1010", 2))                                         # binary conversion`),
        o("['11', 'Fizz', '13', '14', 'FizzBuzz']\n[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]\n120 6 36\n10 4321\n1010 10"),
        '## Lists aur collections',
        c(`
from collections import Counter
a = [5, 1, 5, 3, 9, 9]
print(list(dict.fromkeys(a)))              # duplicates hatao, order bachao
print(sorted(set(a))[-2])                  # doosra sabse bada
print(max(a), min(a), sum(a) / len(a))
def flatten(x):
    out = []
    for i in x:
        out.extend(flatten(i)) if isinstance(i, list) else out.append(i)
    return out
print(flatten([1, [2, [3, 4]], 5]))
print([list(r) for r in zip(*[[1, 2, 3], [4, 5, 6]])])     # matrix transpose
def rotate(l, k): k %= len(l); return l[-k:] + l[:-k]
print(rotate([1, 2, 3, 4, 5], 2))
print(Counter("to be or not to be".split()))`),
        o("[5, 1, 3, 9]\n5\n9 1 5.333333333333333\n[1, 2, 3, 4, 5]\n[[1, 4], [2, 5], [3, 6]]\n[4, 5, 1, 2, 3]\nCounter({'to': 2, 'be': 2, 'or': 1, 'not': 1})"),
        '## Do-sum, parentheses, binary search',
        c(`
def two_sum(a, t):
    seen = {}
    for i, x in enumerate(a):
        if t - x in seen: return [seen[t - x], i]
        seen[x] = i
print(two_sum([2, 7, 11, 15], 9))

def balanced(s):
    st, pair = [], {")": "(", "]": "[", "}": "{"}
    for ch in s:
        if ch in "([{": st.append(ch)
        elif not st or st.pop() != pair.get(ch): return False
    return not st
print(balanced("{[()]}"), balanced("(]"))

from bisect import bisect_left
a = [1, 3, 5, 7]; i = bisect_left(a, 5)
print(i if i < len(a) and a[i] == 5 else -1)`),
        o('[0, 1]\nTrue False\n2'),
        '## Class aur pattern sawal',
        c(`
class Stack:
    def __init__(self): self._d = []
    def push(self, x): self._d.append(x)
    def pop(self): return self._d.pop()
    def peek(self): return self._d[-1]
    def __len__(self): return len(self._d)
s = Stack(); s.push(1); s.push(2)
print(s.pop(), len(s))

for i in range(1, 4): print("*" * i)          # pattern`),
        o('2 1\n*\n**\n***'),
        '## Har program ke baad batao',
        '**Time/space complexity**, **edge cases** (khali input, ek element, duplicates, negative, bahut bada), aur agar ho sake to **doosra tareeka** (built-in vs manual). Practice: har program ko bina dekhe likho, phir apne examples se test karo.',
      ],
    },
  ],
};
