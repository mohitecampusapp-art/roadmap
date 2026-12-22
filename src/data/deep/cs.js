import { c, d, o } from './h.js';

// Computer Science core: fundamentals, programming, Java, OOP, complexity, problem solving, discrete maths, memory, functional
export default {
  title: 'CS Core for SDE (A to Z)',
  intro: 'Computer fundamentals, programming basics, Java, OOP, complexity, problem solving, discrete maths, memory management aur functional programming. SDE ki neev yahin se banti hai.',
  chapters: [
    { title: '1. Computer Fundamentals', def: 'A computer takes input, processes it with the CPU using memory, and produces output. Programs are stored as binary instructions that the CPU fetches, decodes and executes.',
      lines: [
        '## Computer kaise kaam karta hai',
        '- Har computer ke 4 kaam: **Input** (keyboard), **Processing** (CPU), **Storage** (RAM/disk), **Output** (screen).',
        d(`
 +---------+     +-----------------------+     +----------+
 |  Input  | --> |  CPU (ALU + Control)  | --> |  Output  |
 +---------+     +-----------+-----------+     +----------+
                             |
                     +-------+-------+
                     |  RAM  <-> Disk |
                     +---------------+`),
        '## Main hardware parts',
        '- **CPU:** instructions chalata hai (cores, clock speed GHz). **ALU** maths/logic, **Control Unit** order, **Registers** sabse tez chhoti memory.',
        '- **RAM:** temporary tez memory (band hote hi data ud jata hai). **Storage (SSD/HDD):** permanent. **Cache (L1/L2/L3):** CPU ke paas ki bahut tez memory.',
        '## Memory hierarchy',
        d(`
 Registers   ~1 ns     chhota, mehenga
 L1 Cache    ~1-2 ns
 L2/L3       ~5-30 ns
 RAM         ~100 ns
 SSD         ~100 us
 HDD         ~10 ms    bada, sasta`),
        '## Binary aur number systems',
        '- Computer sirf 0 aur 1 (bits) samajhta hai. 8 bits = 1 byte. Binary, octal, hex ek dusre mein badalte hain.',
        c(`
print(bin(10), hex(255), int("1010", 2))
print(0b1010 & 0b0110, 0b1010 | 0b0110, 5 << 1)`),
        o("0b1010 0xff 10"), o("2 14 10"),
        '## Software ke layers',
        '- **Hardware -> OS (kernel) -> Libraries -> Applications**. Programming language ka code **compiler/interpreter** se machine code banta hai.',
        '## Fetch-Decode-Execute cycle',
        '- CPU ek instruction memory se laata (fetch), samajhta (decode), chalata (execute), aur repeat. Ye har second arabon baar hota hai.',
        '> Interview: "Program run hone par kya hota hai?" -> disk se RAM mein load, CPU instructions fetch-decode-execute, OS process banata hai.',
      ] },
    { title: '2. Programming Fundamentals', def: 'Programming fundamentals are the building blocks every language shares: variables, data types, operators, conditions, loops, functions and basic data structures.',
      lines: [
        '## Har language ke common blocks',
        '- **Variables & data types** (int, float, string, bool), **operators**, **conditions** (if/else), **loops** (for/while), **functions**, **collections** (array/list, map).',
        c(`
# Python mein ek chhota program
def grade(marks):
    if marks >= 90: return "A"
    elif marks >= 75: return "B"
    return "C"

scores = {"asha": 92, "ravi": 78, "meena": 60}
for name, m in scores.items():
    print(name, grade(m))`),
        o('asha A'), o('ravi B'), o('meena C'),
        '## Compiled vs interpreted',
        '- **Compiled** (C, Go, Rust): pehle poora machine code, tez. **Interpreted** (Python, JS): line by line chalta hai. **Hybrid** (Java): bytecode + JVM/JIT.',
        '## Static vs dynamic typing',
        '- Static (Java, TypeScript): type compile time par check, galtiyan jaldi. Dynamic (Python, JS): runtime par, flexible.',
        '## Pass by value vs reference',
        c(`
def add_item(lst): lst.append(1)      # list mutable: bahar bhi badla
def change(n): n = 99                 # int immutable: bahar nahi badla
a, x = [], 5
add_item(a); change(x)
print(a, x)`),
        o('[1] 5'),
        '## Debugging ka habit',
        '- Error message padho, chhota example banao, print/debugger se values dekho, ek baar mein ek cheez badlo.',
        '> Tip: ek language ko achhe se seekho (Python ya Java), baaki concepts wahi rehte hain.',
      ] },
    { title: '3. Java ya Python: kaunsi language?', def: 'Choose one general-purpose language and master it. Python is fastest for learning and interviews; Java is strongly typed and dominant in enterprise backends. The concepts transfer between them.',
      lines: [
        '## Kaunsi chunein?',
        '- **Python:** aasan syntax, DSA aur AI/data ke liye best, interviews mein chhota code. **Java:** strongly typed, enterprise/Android/backend (Spring), bade companies mein common.',
        '- Rule: pehli language ek hi pakdo (Python recommended). Java baad mein 3-4 hafte mein aa jati hai.',
        '## Same program, dono mein',
        c(`
# Python
nums = [3, 1, 2]
print(sorted(nums), sum(nums))`),
        c(`
// Java
import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> nums = Arrays.asList(3, 1, 2);
        Collections.sort(nums);
        System.out.println(nums + " " + nums.stream().mapToInt(i -> i).sum());
    }
}`),
        '## Java ke zaroori concepts',
        '- **JVM/JRE/JDK:** code `.java` -> `javac` -> bytecode `.class` -> JVM chalata hai (platform independent).',
        '- **Primitives** (int, double, boolean) vs **Objects** (String, Integer). `String` immutable.',
        '- **Collections:** ArrayList, HashMap, HashSet, PriorityQueue. **Exceptions:** checked (compile time handle) vs unchecked.',
        c(`
import java.util.*;
public class Demo {
    public static void main(String[] a) {
        Map<String, Integer> count = new HashMap<>();
        for (String w : "to be or not to be".split(" "))
            count.merge(w, 1, Integer::sum);
        System.out.println(count);
    }
}`),
        o('{not=1, be=2, or=1, to=2}   // order alag ho sakta hai'),
        '## Python vs Java quick table',
        '- Speed: Java tez. Likhne ki speed: Python tez. Typing: Java static, Python dynamic. Threads: Java real parallel, Python GIL. Jobs: dono mein bahut.',
        '> Detailed Python ke liye "Python (A to Z)" guide, aur Java interview ke liye Interview section dekho.',
      ] },
    { title: '4. Object-Oriented Programming (OOP)', def: 'OOP models software as objects that bundle data and behaviour. Its four pillars are encapsulation, abstraction, inheritance and polymorphism.',
      lines: [
        '## Class aur object',
        '- **Class** blueprint, **object** uska instance. Object = **state** (data) + **behaviour** (methods).',
        '## 4 pillars',
        '- **Encapsulation:** data aur methods ek jagah, data ko private rakhna.',
        '- **Abstraction:** sirf zaroori dikhana, andar ki detail chhupana (interface).',
        '- **Inheritance:** child parent ki cheezein reuse kare ("is-a").',
        '- **Polymorphism:** same method alag objects par alag kaam.',
        c(`
from abc import ABC, abstractmethod

class Shape(ABC):                         # abstraction
    @abstractmethod
    def area(self): ...

class Rect(Shape):                        # inheritance
    def __init__(self, w, h): self._w, self._h = w, h     # encapsulation
    def area(self): return self._w * self._h

class Circle(Shape):
    def __init__(self, r): self._r = r
    def area(self): return 3.14159 * self._r ** 2

for s in [Rect(2, 3), Circle(1)]:         # polymorphism
    print(round(s.area(), 2))`),
        o('6'), o('3.14'),
        '## Composition vs inheritance',
        '- **"Has-a"** (composition) aksar **"is-a"** (inheritance) se behtar: kam coupling, aasan badlav. "Favour composition over inheritance."',
        c(`
class Engine:
    def start(self): return "vroom"
class Car:
    def __init__(self): self.engine = Engine()      # composition
    def start(self): return self.engine.start()`),
        '## Class diagram (UML)',
        d(`
 +-----------------+        +-----------------+
 |     Shape       |<|------|      Rect       |
 |-----------------|        |-----------------|
 | +area(): float  |        | -w, -h          |
 +-----------------+        | +area()         |
        ^                   +-----------------+
        |
 +-----------------+
 |     Circle      |
 +-----------------+`),
        '## Aur terms',
        '- **Overloading** (same naam, alag params, compile time), **overriding** (child parent ka method badle), **interface/abstract class**, **static**, **constructor**, **access modifiers** (public/private/protected).',
        '> Interview: 4 pillars ko ek real example (Payment: Card/UPI) se samjhao.',
      ] },
    { title: '5. Time aur Space Complexity', def: 'Time and space complexity describe how an algorithm\'s running time and memory grow with input size n, expressed in Big-O notation.',
      lines: [
        '## Kyun zaroori',
        '- Same kaam ke kai tareeke hote hain; complexity batati hai kaun bade input par tez rahega. n = 10 par farak nahi, n = 10 lakh par bahut.',
        '## Common growth rates (chhote se bade)',
        d(`
 O(1)  < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n) < O(n!)
 hash    binary     loop   merge sort   nested    subsets   permutations
 lookup  search                         loops`),
        '## Kaise nikalein',
        '- Loops count karo, nested ko multiply, alag blocks ko add (sabse bada rakho), constants hata do.',
        c(`
def has_pair(a, t):               # O(n^2) time, O(1) space
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] + a[j] == t: return True
    return False

def has_pair_fast(a, t):          # O(n) time, O(n) space
    seen = set()
    for x in a:
        if t - x in seen: return True
        seen.add(x)
    return False`),
        '## Time vs space trade-off',
        '- Zyada memory (set/dict/cache) dekar time bachate hain; ya in-place karke memory bachate hain. Dono bolo.',
        '## Best, average, worst',
        '- Quick sort: average O(n log n), worst O(n^2). Hash lookup: average O(1), worst O(n). Interview mein usually worst case.',
        '## Amortised',
        '- Dynamic array ka append kabhi kabhi O(n) (resize) par average O(1).',
        '> Detail aur examples: "DSA (A to Z)" aur DSA page ka complexity chapter.',
      ] },
    { title: '6. Problem Solving', def: 'Problem solving is a repeatable process: understand the problem, work through examples, find a brute-force solution, optimise it with the right pattern, code it and verify with edge cases.',
      lines: [
        '## 7 step framework',
        '- 1) **Samjho:** input/output/constraints, 2) **Examples** (chhote aur edge), 3) **Brute force** bolo, 4) **Optimise** (pattern/data structure), 5) **Code**, 6) **Dry run**, 7) **Complexity** batao.',
        d(`
 Problem --> Examples --> Brute force --> Optimise --> Code --> Test
                |                           ^
                +------ edge cases ---------+`),
        '## Pattern pehchano',
        '- Sorted + pair -> two pointers. Subarray/substring -> sliding window. "Duplicate/count" -> hash map. Level order/shortest path -> BFS. Sab combinations -> backtracking. Optimal + overlapping -> DP. Top K -> heap.',
        '## Worked example: Two Sum',
        c(`
# Brute force O(n^2) -> hash map O(n)
def two_sum(nums, target):
    pos = {}
    for i, x in enumerate(nums):
        if target - x in pos: return [pos[target - x], i]
        pos[x] = i
print(two_sum([2, 7, 11, 15], 9))`),
        o('[0, 1]'),
        '## Edge cases ki list',
        '- Empty input, ek element, duplicates, negative numbers, bahut bada n, already sorted, sab same.',
        '## Interview mein bolte jao',
        '- Soch ko loud bolo, assumptions poochho, trade-off batao. Stuck ho to simpler version solve karo.',
        '> Practice: roz 1-2 problems, pattern wise; solution dekhne ke baad bina dekhe dobara likho.',
      ] },
    { title: '7. Discrete Mathematics', def: 'Discrete mathematics covers logic, sets, relations, combinatorics, graphs and number theory, the mathematical foundation of algorithms, databases and cryptography.',
      lines: [
        '## Kya padhna hai aur kyun',
        '- **Logic** (AND/OR/NOT, implication), **sets**, **relations/functions**, **combinatorics** (counting), **probability**, **graphs**, **number theory** (mod, gcd, primes), **proofs** (induction).',
        '## Logic',
        c(`
p, q = True, False
print(p and q, p or q, not p, (not p) or q)   # p -> q  ==  (not p) or q`),
        o('False True False False'),
        '## Sets (SQL aur dict se link)',
        c(`
A, B = {1, 2, 3}, {3, 4}
print(A | B, A & B, A - B, A ^ B)            # union, intersection, difference, symmetric`),
        o('{1, 2, 3, 4} {3} {1, 2} {1, 2, 4}'),
        '## Counting (combinatorics)',
        c(`
from math import comb, perm, factorial
print(factorial(5), perm(5, 2), comb(5, 2))   # 120 20 10`),
        o('120 20 10'),
        '- Permutation: order matter. Combination: order nahi. n elements ke subsets = 2^n.',
        '## Number theory',
        c(`
from math import gcd
print(gcd(12, 18), pow(2, 10, 1000), 17 % 5)     # gcd, modular power, mod`),
        o('6 24 2'),
        '- Use: hashing (mod), cryptography (RSA), cyclic problems, overflow se bachna (mod 10^9+7).',
        '## Induction aur recurrence',
        '- Induction se algorithm ka proof. Recurrence T(n) = 2T(n/2) + n -> O(n log n) (merge sort).',
        '## Graph theory',
        '- Nodes + edges. Tree = connected graph bina cycle (n-1 edges). Degree, path, cycle, connected components.',
        '> Interview: "Kitne tareeko se ...", "Pigeonhole principle", "gcd/mod" jaise sawal aate hain.',
      ] },
    { title: '8. Memory Management', def: 'Memory management decides how a program gets and frees memory. Stack memory is automatic and fast, heap memory is dynamic and is freed manually or by a garbage collector.',
      lines: [
        '## Stack aur heap',
        d(`
 High address
 +-------------------+
 |      Stack        |  <- function calls, local vars (auto free)
 |        |          |
 |        v          |
 |                   |
 |        ^          |
 |        |          |
 |       Heap        |  <- objects/malloc (manual ya GC)
 +-------------------+
 |  Data (globals)   |
 |  Code (text)      |
 +-------------------+
 Low address`),
        '- **Stack:** chhota, tez, LIFO, function khatam hote hi saaf. Bahut gehri recursion = **stack overflow**.',
        '- **Heap:** bada, dynamic, objects yahin; fragmentation ho sakti hai.',
        '## Manual vs automatic',
        '- **Manual** (C/C++): malloc/free, new/delete. Galti = **memory leak** (free nahi kiya), **dangling pointer** (free ke baad use), **double free**.',
        '- **Garbage collection** (Java, Python, JS, Go): runtime unreachable objects ko khud hata deta hai.',
        '- **Ownership** (Rust): compiler compile time par memory sambhalta hai, GC nahi.',
        '## Reference counting vs tracing GC',
        c(`
import sys
a = []
b = a                       # ek hi list, 2 references
print(sys.getrefcount(a))   # (argument ka +1 bhi gina jata hai)
del b`),
        '- Python: reference counting + cycle collector. Java: generational GC (Young -> Old).',
        '## Memory leak GC wali languages mein bhi',
        '- Jab object ka reference bacha rahe: bada global list/cache, event listener hataya nahi, static map. Fix: references chhodo, WeakMap/WeakReference, bounded cache.',
        '## Virtual memory aur paging',
        '- OS har process ko apna virtual address space deta hai; pages RAM aur disk (swap) ke beech move hote hain. RAM kam to **thrashing**.',
        '> Interview: stack vs heap, GC kaise kaam karta hai, memory leak kaise dhoondte hain (heap snapshot/profiler).',
      ] },
    { title: '9. Functional Programming', def: 'Functional programming builds programs from pure functions and immutable data, treating functions as values, which makes code easier to test and reason about.',
      lines: [
        '## Core ideas',
        '- **Pure function:** same input -> same output, koi side effect nahi. **Immutability:** data badalne ke bajay naya banao. **First-class functions:** function ko variable ki tarah pass/return. **Higher-order functions:** map, filter, reduce.',
        c(`
from functools import reduce
nums = [1, 2, 3, 4, 5]
squares = list(map(lambda x: x * x, nums))
evens = list(filter(lambda x: x % 2 == 0, nums))
total = reduce(lambda a, b: a + b, nums)
print(squares, evens, total)`),
        o('[1, 4, 9, 16, 25] [2, 4] 15'),
        '## Pure vs impure',
        c(`
total = 0
def impure(x):               # global badalta hai (side effect)
    global total; total += x; return total

def pure(t, x):              # sirf input se output
    return t + x`),
        '## Closures aur currying',
        c(`
def multiplier(n):
    return lambda x: x * n          # closure: n yaad rakhta hai
double = multiplier(2)
print(double(21))`),
        o('42'),
        '## Immutability ke fayde',
        '- Threads mein safe (shared mutable state nahi), debugging aasan, caching/memoisation aasan.',
        c(`
from functools import lru_cache
@lru_cache(None)
def fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)    # pure => cache safe
print(fib(60))`),
        o('1548008755920'),
        '## JavaScript/React mein',
        '- `map/filter/reduce`, spread se naya array/object, React state ko mutate nahi karna, Redux reducers pure functions.',
        '> Interview: pure function kya hai, side effect, closure, map vs forEach, immutability kyun.',
      ] },
  ],
};
