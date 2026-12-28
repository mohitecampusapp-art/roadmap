import { c, o } from '../h.js';
import { d } from '../../deep/h.js';

export default {
  id: 'm33',
  title: 'Complexity Drills: Easy, Medium, Hard',
  blurb: 'Code dekho, time aur space complexity batao. Har drill ka jawab aur wajah saath me.',
  lessons: [
    {
      id: 'm33l1', title: 'Complexity Drills: Easy', mins: 15,
      def: 'Complexity drills train you to read code and state its time and space complexity by counting how many times the innermost statement runs as a function of the input size n, treating sequential blocks as sums, nested loops as products, halving or doubling loops as logarithms, and dropping constants and lower-order terms.',
      lines: [
        '## Drill kaise karein',
        'Har snippet ko pehle **khud** hal karo, phir jawab dekho. Teen sawal puchho:',
        '- Sabse **andar wali line** kitni baar chalti hai (n ke hisaab se)?',
        '- Loops **ek ke baad ek** hain (jodo) ya **ek ke andar** (guna karo)?',
        '- Variable **+1 se badhta hai, ya double/half hota hai**? (double/half = `log`).',
        'Phir constants aur chhote terms hata do (`3n + 5` -> `O(n)`).',
        d(`
Quick table
for i in range(n)                      n
for i in range(0, n, 2)                n / 2   -> O(n)
for i in range(n): for j in range(n)   n x n   -> O(n^2)
i = 1; while i < n: i *= 2             log2 n
Do loops ek ke baad ek                 jodo (n + m)
`),
        '## Drill 1',
        c(`
def f1(arr):
    total = 0
    for x in arr:
        total += x
    return total`),
        'Jawab: **Time `O(n)`**, **Space `O(1)`**. Ek loop, `n` elements, sirf ek variable `total`.',
        '## Drill 2',
        c(`
def f2(a, b):
    for x in a:
        print(x)
    for y in b:
        print(y)`),
        'Jawab: **`O(n + m)`** (`n = len(a)`, `m = len(b)`). Loops **alag-alag** hain, isliye jodte hain. Agar dono ki ek hi lambai `n` ho to `O(n)`.',
        '## Drill 3',
        c(`
def f3(arr):
    count = 0
    for i in range(len(arr)):
        for j in range(len(arr)):
            count += 1
    return count`),
        'Jawab: **`O(n^2)`**. Andar wali line `n x n` baar. Space `O(1)`.',
        '## Drill 4: j, i se shuru',
        c(`
def pairs(n):
    count = 0
    for i in range(n):
        for j in range(i + 1, n):
            count += 1
    return count
print(pairs(5), pairs(10))`),
        o('10 45'),
        'Jawab: **`O(n^2)`**. Andar ki ginti `(n-1) + (n-2) + ... + 1 = n(n-1)/2`. `n = 5` par 10, `n = 10` par 45. Aadha hone se complexity nahi badalti (constant `1/2` hat jata hai).',
        '## Drill 5: double hota hua',
        c(`
def f5(n):
    steps = 0
    i = 1
    while i < n:
        i *= 2
        steps += 1
    return steps
print(f5(1024), f5(16))`),
        o('10 4'),
        'Jawab: **`O(log n)`**. `i` har baar double, to `n` tak pahunchne me `log2 n` kadam (`1024` par 10).',
        '## Drill 6: sqrt',
        c(`
def f6(n):
    i, steps = 1, 0
    while i * i <= n:
        i += 1
        steps += 1
    return steps
print(f6(1_000_000))`),
        o('1000'),
        'Jawab: **`O(sqrt n)`**. Loop tab tak chalta hai jab tak `i^2 <= n`, yaani `i <= sqrt n`. `10^6` par sirf 1000. Prime check isi tarah `O(sqrt n)` me hota hai.',
        '## Drill 7: constant ke andar',
        c(`
def f7(arr):
    for x in arr:
        for _ in range(100):
            pass`),
        'Jawab: **`O(n)`**. Andar ka loop `100` baar chalta hai, jo **constant** hai, `n` par nirbhar nahi. `100n` ka `O(n)`.',
        '## Drill 8: aadhe tak',
        c(`
def f8(n):
    for i in range(n // 2):
        print(i)`),
        'Jawab: **`O(n)`**. `n/2` ka bhi constant factor hat jata hai.',
        '## Drill 9: `in` ka chhupa hua loop',
        c(`
def has_dup_list(arr):
    seen = []
    for x in arr:
        if x in seen:
            return True
        seen.append(x)
    return False

def has_dup_set(arr):
    seen = set()
    for x in arr:
        if x in seen:
            return True
        seen.add(x)
    return False`),
        'Jawab: `has_dup_list` **`O(n^2)`** (har `x in list` khud `O(n)` ka scan), `has_dup_set` **`O(n)`** average (`x in set` `O(1)`). Space dono `O(n)`. **Built-in operations ki cost bhi gino**: `in list`, `list.insert(0, x)`, `s[i:j]` slicing, `+` string concat sab `O(n)` ho sakte hain.',
        '## Drill 10: recursion',
        c(`
def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)`),
        'Jawab: **Time `O(n)`** (`n` calls, har ek `O(1)`), **Space `O(n)`** (call stack `n` gehra). Recursion me space me stack depth bhi ginte hain.',
        '## Cheat sheet (is lesson ka saar)',
        d(`
Ek loop                      O(n)
Sequential loops             O(n + m)
Nested loops (dono n tak)    O(n^2)
Nested, j = i+1 se           O(n^2)   (n(n-1)/2)
Double/half hota variable    O(log n)
i*i <= n                     O(sqrt n)
Andar constant loop          O(n)
x in list (loop ke andar)    O(n^2)
x in set  (loop ke andar)    O(n)
Linear recursion             time O(n), stack space O(n)
`),
        '## Common galtiyan',
        '- Constants ko complexity me rakhna (`O(2n)`).',
        '- Sequential loops ko guna kar dena.',
        '- `m` aur `n` do alag inputs ko ek hi `n` maan lena.',
        '- Recursion ka stack space bhool jana.',
        '- `in`, slicing, concat ki chhupi cost ignore karna.',
      ],
      quiz: [
        ['Do loops ek ke baad ek, n aur m?', 'O(n + m)', 'O(n x m)', 'O(n^2)', 'O(log n)', 'Sequential matlab jodo.'],
        ['for i in range(n): for j in range(i + 1, n)?', 'O(n^2)', 'O(n)', 'O(n log n)', 'O(2^n)', 'n(n-1)/2.'],
        ['i = 1; while i < n: i *= 2?', 'O(log n)', 'O(n)', 'O(sqrt n)', 'O(1)', 'Double hone se log2 n kadam.'],
        ['while i * i <= n: i += 1?', 'O(sqrt n)', 'O(n)', 'O(log n)', 'O(n^2)', 'i, sqrt n tak badhta hai.'],
        ['Loop ke andar x in list?', 'O(n^2)', 'O(n)', 'O(1)', 'O(log n)', 'list me in khud O(n).'],
        ['Linear recursion fact(n) ki space?', 'O(n)', 'O(1)', 'O(log n)', 'O(n^2)', 'Call stack n gehra.'],
        ['for x in arr: for _ in range(100): ...?', 'O(n)', 'O(n^2)', 'O(100n^2)', 'O(1)', '100 constant hai.'],
      ],
    },
    {
      id: 'm33l2', title: 'Complexity Drills: Medium', mins: 17,
      def: 'Medium complexity drills involve dependent nested loops, geometric sums, two-pointer amortization, recursion with slicing or branching, and hidden costs of built-in operations, where the work per iteration changes with the loop variable and must be summed rather than multiplied.',
      lines: [
        '## Ab loops ek-dusre par depend karte hain',
        'Easy me inner loop ki ginti fixed thi. Yahan inner loop ki ginti **outer variable par** depend karti hai, isliye total ko **jodna** (sum) padta hai. Dhyan do: kai baar jawab seedha "guna" se alag aata hai.',
        '## Drill 1: outer double, inner n',
        c(`
def m1(n):
    steps = 0
    i = 1
    while i < n:
        for j in range(n):
            steps += 1
        i *= 2
    return steps
print(m1(16))`),
        o('64'),
        'Jawab: **`O(n log n)`**. Outer `log n` baar (`i = 1, 2, 4, 8`), har baar inner `n`. `16 x 4 = 64`.',
        '## Drill 2: outer double, inner i tak',
        c(`
def m2(n):
    steps = 0
    i = 1
    while i < n:
        for j in range(i):
            steps += 1
        i *= 2
    return steps
print(m2(16))`),
        o('15'),
        'Jawab: **`O(n)`**. Inner ki ginti `1 + 2 + 4 + 8 = 15 = 2^4 - 1`. **Geometric series** ka sum aakhri term ka ~2 guna hota hai, `log n` se guna nahi. Isi wajah se heap banana (`build_heap`) `O(n)` hota hai, `n log n` nahi.',
        '## Drill 3: pointer wapas nahi jata (two pointers)',
        c(`
def m3(a, k):
    n, j, moves = len(a), 0, 0
    for i in range(n):
        while j < n and a[j] - a[i] < k:
            j += 1
            moves += 1
    return moves
print(m3(list(range(10)), 4))`),
        o('10'),
        'Jawab: **`O(n)`**. Dikhne me nested loop hai, par `j` **kabhi peeche nahi jata**. Total `j` ke badhav `n` se zyada nahi, aur `i` ke `n`. Isliye `O(n + n) = O(n)`. Isi ko **amortized analysis** kehte hain (sliding window, monotonic stack).',
        '## Drill 4: slicing wali binary search',
        c(`
def bs_slice(a, x):
    if not a:
        return False
    mid = len(a) // 2
    if a[mid] == x:
        return True
    if a[mid] < x:
        return bs_slice(a[mid + 1:], x)
    return bs_slice(a[:mid], x)`),
        'Jawab: **`O(n)`** time (aur space), `O(log n)` nahi. Recurrence `T(n) = T(n/2) + n` (slice copy `O(n)`). Sum `n + n/2 + n/4 + ... = 2n`. Index (`lo, hi`) pass karoge to `T(n) = T(n/2) + 1 = O(log n)`.',
        '## Drill 5: naive vs memoized Fibonacci',
        c(`
calls = 0
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)
fib(20)
print(calls)

from functools import lru_cache
@lru_cache(None)
def fib2(n):
    return n if n < 2 else fib2(n - 1) + fib2(n - 2)`),
        o('21891'),
        'Jawab: `fib` **`O(2^n)`** (tight `O(1.618^n)`), `fib(20)` par 21891 calls. `fib2` **`O(n)`** time, `O(n)` space. Memoization har subproblem ek baar hi hal karti hai.',
        '## Drill 6: loop me sort',
        c(`
def m6(arr):
    out = []
    for i in range(len(arr)):
        out.append(sorted(arr)[i])
    return out`),
        'Jawab: **`O(n^2 log n)`**. Har iteration me `sorted(arr)` `O(n log n)`, aur `n` iterations. Sort loop ke **bahar** nikaalo to `O(n log n)`.',
        '## Drill 7: string jodna',
        c(`
def build1(n):
    s = ""
    for i in range(n):
        s += str(i)
    return s

def build2(n):
    parts = []
    for i in range(n):
        parts.append(str(i))
    return "".join(parts)`),
        'Jawab (theory): `build1` worst case **`O(n^2)`** (har `+=` naya string copy karta hai; CPython kabhi optimise bhi kar deta hai), `build2` **`O(n)`** (`join` ek baar). Interview me `join` wala hi likho.',
        '## Drill 8: subsets banana',
        c(`
def subsets(nums):
    res = [[]]
    for x in nums:
        res += [cur + [x] for cur in res]
    return res
print(len(subsets([1, 2, 3, 4])))`),
        o('16'),
        'Jawab: **Time `O(n x 2^n)`**, **Space `O(n x 2^n)`**. Subsets `2^n` hain aur har ek ko copy karne me `O(n)`. Permutations ke liye `O(n x n!)`.',
        '## Drill 9: grid par BFS',
        c(`
from collections import deque
def bfs(grid):
    R, C = len(grid), len(grid[0])
    seen = [[False] * C for _ in range(R)]
    q = deque([(0, 0)])
    seen[0][0] = True
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = r + dr, c + dc
            if 0 <= a < R and 0 <= b < C and not seen[a][b]:
                seen[a][b] = True
                q.append((a, b))`),
        'Jawab: **Time `O(R x C)`**, **Space `O(R x C)`**. Har cell ek baar queue me, har cell par 4 padosi (constant). Graph me `O(V + E)`.',
        '## Cheat sheet',
        d(`
Outer i *= 2, inner n         O(n log n)
Outer i *= 2, inner i         O(n)           (geometric sum)
Two pointers (j wapas nahi)   O(n)           amortized
Slicing recursion             copy ki cost joda jata hai
Naive fib                     O(2^n),  memo -> O(n)
Loop me sort                  O(n^2 log n)   sort bahar nikaalo
s += x loop                   O(n^2) worst,  join -> O(n)
Subsets                       O(n 2^n)
Grid BFS/DFS                  O(R x C)
`),
        '## Common galtiyan',
        '- Geometric sum ko `log n x n` maan lena.',
        '- Two pointers ko nested loop dekh ke `O(n^2)` kehna.',
        '- Slicing / copy ki cost chhod dena.',
        '- Memoization ke baad bhi `O(2^n)` kehna.',
        '- Output ke size ko complexity me na ginna (subsets ka output hi `2^n`).',
      ],
      quiz: [
        ['Outer i *= 2, inner range(i)?', 'O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)', 'Geometric sum 1 + 2 + 4 + ... ~ 2n.'],
        ['Two pointers (j kabhi peeche nahi) ki complexity?', 'O(n)', 'O(n^2)', 'O(n log n)', 'O(log n)', 'Amortized: dono pointers total n badhte hain.'],
        ['Slicing wali recursive binary search?', 'O(n)', 'O(log n)', 'O(1)', 'O(n log n)', 'n + n/2 + n/4 + ... copy.'],
        ['Naive Fibonacci?', 'O(2^n)', 'O(n)', 'O(n^2)', 'O(log n)', 'Overlapping subproblems.'],
        ['Memoized Fibonacci?', 'O(n)', 'O(2^n)', 'O(log n)', 'O(n^2)', 'Har n ek baar hal.'],
        ['Loop ke andar sorted(arr)?', 'O(n^2 log n)', 'O(n log n)', 'O(n)', 'O(n^2)', 'n iterations x n log n.'],
        ['Subsets generate karne ki time?', 'O(n x 2^n)', 'O(2^n)', 'O(n^2)', 'O(n!)', '2^n subsets, har ko O(n) copy.'],
      ],
    },
    {
      id: 'm33l3', title: 'Complexity Drills: Hard', mins: 18,
      def: 'Hard complexity drills include harmonic sums, amortized dynamic arrays, recurrences solved with the master theorem or recursion tree, nested-sqrt loops giving log log n, heap construction, recursion depth versus total work, and pseudo-polynomial dynamic programming, where the answer needs a derivation rather than a pattern match.',
      lines: [
        '## Yahan formula chahiye, pattern se nahi chalega',
        'In drills me jawab ke liye **sum nikalna** ya **recurrence solve karna** padta hai. Har ek ke saath wajah bhi likhi hai. Jawab dekhne se pehle kam se kam ek line me apna reasoning likho.',
        '## Drill 1: harmonic sum',
        c(`
def h1(n):
    steps = 0
    for i in range(1, n + 1):
        for j in range(i, n + 1, i):
            steps += 1
    return steps
print(h1(100))`),
        o('482'),
        'Jawab: **`O(n log n)`**. `i` ke liye inner loop `n / i` baar chalta hai. Total `n/1 + n/2 + n/3 + ... + n/n = n x (1 + 1/2 + ... + 1/n) = n x H(n) ~ n ln n`. `n = 100` par 482 (`100 x ln 100 ~ 460`). Isi se **Sieve of Eratosthenes** `O(n log log n)` aata hai.',
        '## Drill 2: i squared tak',
        c(`
def h2(n):
    steps = 0
    for i in range(n):
        for j in range(i * i):
            steps += 1
    return steps
print(h2(10))`),
        o('285'),
        'Jawab: **`O(n^3)`**. Sum `0^2 + 1^2 + ... + (n-1)^2 = (n-1) n (2n-1) / 6 ~ n^3/3`. `n = 10` par 285. Square ka sum cubic hota hai.',
        '## Drill 3: dynamic array ka append (amortized)',
        c(`
def total_copies(m):
    cap, length, copies = 1, 0, 0
    for _ in range(m):
        if length == cap:
            copies += length
            cap *= 2
        length += 1
    return copies, cap
print(total_copies(1000))`),
        o('(1023, 1024)'),
        'Jawab: har `append` **amortized `O(1)`**. Kabhi kabhi `O(n)` copy hota hai (bhar jane par), par copies ka total `1 + 2 + 4 + ... + 512 = 1023 < 2m`. Isliye `m` appends ki total cost `O(m)`, yaani `O(1)` per append. Worst case ek single append `O(n)`.',
        '## Drill 4: sqrt ghatate jao',
        c(`
import math
def h4(n):
    steps = 0
    while n > 2:
        n = int(math.sqrt(n))
        steps += 1
    return steps
print(h4(65536))`),
        o('4'),
        'Jawab: **`O(log log n)`**. `65536 -> 256 -> 16 -> 4 -> 2`, sirf 4 kadam. Har baar exponent aadha hota hai (`2^16 -> 2^8 -> 2^4 -> 2^2`), to kadam `log2(log2 n)`.',
        '## Drill 5: recurrences (master theorem aur tree)',
        d(`
a) T(n) = 4 T(n/2) + n^2        a=4, b=2, n^(log2 4) = n^2 = f(n)  -> case 2 -> O(n^2 log n)
b) T(n) = 3 T(n/2) + n          n^1.585 > n                        -> case 1 -> O(n^1.585)
c) T(n) = T(n/2) + n            f(n) = n bada (case 3)             -> O(n)
d) T(n) = 2 T(n - 1) + 1        har level calls double             -> O(2^n)
e) T(n) = T(n - 1) + n          n + (n-1) + ... + 1                -> O(n^2)
f) T(n) = T(n/3) + T(2n/3) + n  har level par kaam n, depth log_{3/2} n -> O(n log n)
g) T(n) = 2 T(n/2) + 1          leaves ka kaam jeetta hai (n)       -> O(n)
`),
        '(f) master theorem me nahi aata (subproblems barabar size ke nahi), isliye **recursion tree**: har level par total kaam `n`, aur sabse lamba raasta `log_{3/2} n` gehra, to `O(n log n)`.',
        '## Drill 6: heap banana',
        c(`
import heapq
def build1(arr):
    h = []
    for x in arr:
        heapq.heappush(h, x)
    return h

def build2(arr):
    h = list(arr)
    heapq.heapify(h)
    return h`),
        'Jawab: `build1` **`O(n log n)`** (`n` pushes, har ek `log n`). `build2` (`heapify`) **`O(n)`**. Wajah: neeche ke levels me node zyada hain par unhe kam neeche jaana padta hai. Kaam `sum (n / 2^h) x h` jo `O(n)` tak simit hota hai (geometric-jaisa).',
        '## Drill 7: recursion depth vs total work',
        c(`
def dfs(node):
    if not node:
        return 0
    return 1 + max(dfs(node.left), dfs(node.right))`),
        'Jawab: **Time `O(n)`** (har node ek baar). **Space = call stack = tree ki height `h`**: balanced me `O(log n)`, skewed (chain) me `O(n)`. Isliye "space complexity" ke jawab me **worst case height** batao.',
        '## Drill 8: knapsack DP (pseudo-polynomial)',
        c(`
def knap(wt, val, W):
    dp = [0] * (W + 1)
    for i in range(len(wt)):
        for w in range(W, wt[i] - 1, -1):
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i])
    return dp[W]`),
        'Jawab: **Time `O(n x W)`**, **Space `O(W)`**. `W` ek **number** hai, aur input ki lambai `log W` bits hai, isliye `O(nW)` **input size ke hisaab se exponential** hai (pseudo-polynomial). Interview me yehi nuance batane se points milte hain.',
        '## Drill 9: permutations',
        c(`
def permutations(nums):
    res = []
    def go(k):
        if k == len(nums):
            res.append(nums[:])
            return
        for i in range(k, len(nums)):
            nums[k], nums[i] = nums[i], nums[k]
            go(k + 1)
            nums[k], nums[i] = nums[i], nums[k]
    go(0)
    return res
print(len(permutations([1, 2, 3, 4])))`),
        o('24'),
        'Jawab: **Time `O(n x n!)`** (`n!` leaves, har par `O(n)` copy), **recursion space `O(n)`** (output ko chhodke). Output hi `n x n!` size ka hai.',
        '## Cheat sheet',
        d(`
n/1 + n/2 + ... + n/n          O(n log n)      harmonic (sieve ka base)
sum of i^2 (i < n)             O(n^3)
append amortized               O(1)             doubling, copies < 2 x appends
x = sqrt(x) repeat             O(log log n)
heapify                        O(n),  n pushes O(n log n)
DFS space                      O(height)        O(log n) .. O(n)
knapsack DP                    O(nW)            pseudo-polynomial
permutations                   O(n x n!)
T(n)=T(n/3)+T(2n/3)+n          O(n log n)       recursion tree
`),
        '## Interview me jawab kaise do',
        '"Time `O(n log n)` kyunki outer loop `n` baar aur inner `n/i`, jo harmonic sum hai." **Wajah ek line me** batao. Phir space alag se. Aur "worst case" ya "amortized" ka shabd saaf bolo.',
        '## Common galtiyan',
        '- Harmonic sum ko `O(n^2)` kehna.',
        '- Amortized `O(1)` ko worst case `O(1)` kehna.',
        '- `heapify` ko `O(n log n)` kehna.',
        '- DFS ka space seedha `O(log n)` kehna (skewed tree ka khayal na rakhna).',
        '- Pseudo-polynomial ko polynomial kehna.',
      ],
      quiz: [
        ['sum over i of n/i (i = 1..n)?', 'O(n log n)', 'O(n)', 'O(n^2)', 'O(log n)', 'Harmonic series ~ n ln n.'],
        ['sum of i^2 for i < n?', 'O(n^3)', 'O(n^2)', 'O(n)', 'O(n^4)', '~ n^3 / 3.'],
        ['Dynamic array append?', 'Amortized O(1)', 'Hamesha O(1)', 'O(n) hamesha', 'O(log n)', 'Copies ka total < 2 x appends.'],
        ['n = sqrt(n) repeat?', 'O(log log n)', 'O(log n)', 'O(sqrt n)', 'O(n)', 'Exponent har baar aadha.'],
        ['heapify ki complexity?', 'O(n)', 'O(n log n)', 'O(log n)', 'O(n^2)', 'Neeche ke bahut nodes kam shift.'],
        ['T(n) = 4T(n/2) + n^2?', 'O(n^2 log n)', 'O(n^2)', 'O(n^3)', 'O(n log n)', 'Master case 2.'],
        ['Knapsack O(nW) kaisa hai?', 'Pseudo-polynomial', 'Polynomial in input bits', 'Linear', 'Logarithmic', 'W ek value hai, bits log W.'],
      ],
    },
  ],
};
