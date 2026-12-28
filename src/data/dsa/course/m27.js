import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm27',
  title: 'Divide and Conquer aur Recurrence Relations',
  blurb: 'Badi problem ko tod ke hal karna, aur uski running time ko recurrence se nikalna.',
  lessons: [
    {
      id: 'm27l1', title: 'Introduction to Divide and Conquer', mins: 15,
      def: 'Divide and conquer solves a problem by splitting it into smaller independent subproblems of the same kind, solving each recursively until a base case is reached, and then combining the sub-answers into the answer for the whole problem; merge sort, quick sort, binary search, fast exponentiation and counting inversions are classic examples.',
      lines: [
        '## Teen step ka pattern',
        'Badi problem ko seedha hal karna mushkil ho to use **chhote hisson** me todo, har hisse ko **wahi tareeka** laga ke hal karo, aur aakhir me chhote answers ko **jodo**.',
        d(`
1. DIVIDE   problem ko (aksar) 2 ya zyada chhote subproblems me todo
2. CONQUER  har subproblem ko recursively hal karo (bahut chhota ho to seedha, base case)
3. COMBINE  sub-answers ko jod ke asli answer banao
`),
        g({ title: 'Divide and Conquer ka tree', n: [['p', 'Problem (size n)', 1, 0, 'client'], ['a', 'Subproblem (n/2)', 0, 1, 'svc'], ['b', 'Subproblem (n/2)', 2, 1, 'svc'], ['c', 'Base case|seedha hal', 0, 2, 'db'], ['d', 'Base case|seedha hal', 2, 2, 'db'], ['r', 'COMBINE|sub-answers jodo', 1, 3, 'hl']], e: [['p', 'a', 'divide'], ['p', 'b', 'divide'], ['a', 'c', ''], ['b', 'd', ''], ['c', 'r', ''], ['d', 'r', '']] }),
        '## Pehchaan: kab D&C lagana hai',
        '- Problem **same type ke chhote versions** me tootti hai (array ka aadha hissa bhi array hai).',
        '- Subproblems **independent** hain (ek ka answer doosre ke andar ghusta nahi). Agar subproblems overlap karte hain to **dynamic programming** (memoization) behtar hai.',
        '- Combine step **sasta** hai (aksar `O(n)` ya `O(1)`).',
        '- Problem naturally tree jaisi hai ya "beech se aadha karo" jaisa tareeka laagu hota hai.',
        '## Example 1: Binary search (sabse seedha)',
        'Divide: beech ka element dekho, aadha array chuno. Conquer: sirf **ek** hissa. Combine: kuch nahi (answer wahi hai).',
        c(`
def bsearch(a, x, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo > hi:
        return -1
    mid = (lo + hi) // 2
    if a[mid] == x:
        return mid
    if a[mid] < x:
        return bsearch(a, x, mid + 1, hi)
    return bsearch(a, x, lo, mid - 1)
print(bsearch([1, 3, 5, 7, 9, 11], 7), bsearch([1, 3, 5], 4))`),
        o('3 -1'),
        '## Example 2: Fast power (x^n)',
        '`x^n = (x^(n/2))^2`, aur `n` odd ho to ek extra `x`. `n` ko har baar aadha karte hain, to sirf `O(log n)` multiplications.',
        c(`
def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return half * half * x
print(power(2, 10), power(3, 13))`),
        o('1024 1594323'),
        'Dhyan: `power(x, n // 2)` **ek hi baar** bulao aur result ko `half` me rakho. Do baar bulaoge to wahi kaam do baar hoga aur `O(log n)` ki jagah `O(n)` ban jayega.',
        '## Example 3: Maximum Subarray (D&C wala tareeka)',
        'Array ko beech se todo. Sabse bada sum teen jagah ho sakta hai: **left half me**, **right half me**, ya **beech ko cross karke**. Cross wala `O(n)` me nikalte hain: beech se left me sabse bada suffix sum + beech se right me sabse bada prefix sum.',
        c(`
def max_sub(a, l, r):
    if l == r:
        return a[l]
    m = (l + r) // 2
    s, left_best = 0, float("-inf")
    for i in range(m, l - 1, -1):
        s += a[i]
        left_best = max(left_best, s)
    s, right_best = 0, float("-inf")
    for i in range(m + 1, r + 1):
        s += a[i]
        right_best = max(right_best, s)
    return max(max_sub(a, l, m), max_sub(a, m + 1, r), left_best + right_best)
A = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
print(max_sub(A, 0, len(A) - 1))`),
        o('6'),
        'Answer `4, -1, 2, 1 = 6`. Time `T(n) = 2T(n/2) + O(n) = O(n log n)`. (Kadane `O(n)` me ye karta hai, par ye D&C ka achha practice example hai.)',
        '## Example 4: Count Inversions (merge sort ka twist)',
        'Inversion = jodi `(i, j)` jahan `i < j` par `a[i] > a[j]`. Merge sort karte waqt, jab right ka element left ke element se chhota nikle, to left me bacha poora hissa uske saath inversion banata hai.',
        c(`
def count_inv(a):
    if len(a) < 2:
        return a, 0
    m = len(a) // 2
    left, x = count_inv(a[:m])
    right, y = count_inv(a[m:])
    merged, i, j, cnt = [], 0, 0, x + y
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
            cnt += len(left) - i
    merged += left[i:] + right[j:]
    return merged, cnt
print(count_inv([2, 4, 1, 3, 5]), count_inv([5, 4, 3, 2, 1])[1])`),
        o('([1, 2, 3, 4, 5], 3) 10'),
        d(`
[2, 4, 1, 3, 5]  -> inversions: (2,1) (4,1) (4,3) = 3
Reverse sorted [5,4,3,2,1] -> har jodi inversion: C(5,2) = 10
Brute force O(n^2), merge sort wala tareeka O(n log n)
`),
        '## Classic D&C problems ki list',
        d(`
Merge sort             divide beech se, combine = merge O(n)          O(n log n)
Quick sort             divide = partition (kaam yahin), combine = 0   O(n log n) avg
Binary search          ek hi hissa chuno                              O(log n)
Fast power             half ko square                                 O(log n)
Count inversions       merge ke dauran ginti                          O(n log n)
Closest pair of points left/right + strip                             O(n log n)
Karatsuba multiply     3 recursive multiplications, 4 nahi            O(n^1.585)
Strassen matrix mult   7 multiplications, 8 nahi                      O(n^2.81)
Tree problems          left subtree + right subtree + root            O(n)
`),
        '## D&C vs DP vs Greedy',
        d(`
D&C     subproblems independent, answers jodte hain      merge sort, binary search
DP      subproblems OVERLAP, answers store (memo)         Fibonacci, knapsack
Greedy  har step par locally best, peeche nahi dekhte      activity selection
Fibonacci par D&C (seedha recursion) exponential ho jata hai kyunki subproblems overlap.
`),
        '## Common galtiyan',
        '- Base case bhool jana ya galat rakhna (infinite recursion).',
        '- Recursive call do baar likhna jab ek hi baar chahiye (fast power).',
        '- Array slicing se `O(n)` copy har level par (Python me `a[:m]` copy banata hai). Index (`lo, hi`) pass karna behtar.',
        '- Overlapping subproblems par plain D&C lagana (DP chahiye).',
        '- Combine step ko mehnga (`O(n^2)`) bana dena, jisse faayda khatam.',
      ],
      quiz: [
        ['Divide and conquer ke teen steps?', 'Divide, conquer, combine', 'Sort, search, return', 'Hash, store, lookup', 'Push, pop, peek', 'Todo, recursively hal karo, answers jodo.'],
        ['D&C kab theek nahi (DP behtar)?', 'Jab subproblems overlap karte hon', 'Jab array sorted ho', 'Jab n chhota ho', 'Jab recursion ho', 'Overlap par wahi kaam baar-baar hota hai, memoization chahiye.'],
        ['Fast power ki complexity?', 'O(log n)', 'O(n)', 'O(n log n)', 'O(1)', 'n har baar aadha hota hai.'],
        ['power(x, n//2) do baar bulane se kya hota hai?', 'O(log n) ki jagah O(n) ho jata hai', 'Kuch nahi', 'Result galat', 'Tez ho jata hai', 'Recursion tree har level par double ho jata hai.'],
        ['[2, 4, 1, 3, 5] me inversions?', '3', '2', '4', '5', '(2,1), (4,1), (4,3).'],
        ['Max Subarray D&C me cross-mid sum kaise nikalte hain?', 'Beech se left ka best suffix + beech se right ka best prefix', 'Poore array ka sum', 'Sirf beech ka element', 'Sorting se', 'Dono taraf O(n) me scan karke jodte hain.'],
        ['Merge sort me combine step?', 'Do sorted halves ko merge karna', 'Partition', 'Pivot chunna', 'Swap', 'Merge O(n) hai, kaam yahin hota hai.'],
      ],
    },
    {
      id: 'm27l2', title: 'Recurrence Relations aur Master Theorem', mins: 18,
      def: 'A recurrence relation expresses the running time T(n) of a recursive algorithm in terms of T on smaller inputs plus the non-recursive work, and it is solved by unrolling, a recursion tree, substitution, or the master theorem, which for T(n) = a T(n/b) + f(n) compares f(n) with n^(log_b a) to give Theta(n^(log_b a)), Theta(n^(log_b a) log n) or Theta(f(n)).',
      lines: [
        '## Recurrence kya hai',
        'Recursive function ka time khud usi function ke chhote calls ke time par depend karta hai. Isko equation me likhna hi **recurrence relation** hai.',
        d(`
Merge sort:     T(n) = 2 T(n/2) + n        do aadhe calls + merge ka O(n) kaam
Binary search:  T(n) = T(n/2) + 1           ek aadha call + O(1) compare
Linear recursion (sum of list): T(n) = T(n-1) + 1
Fibonacci:      T(n) = T(n-1) + T(n-2) + 1
Base: T(1) = 1  (ya koi constant)
`),
        '## Tareeka 1: Unrolling (expand karo)',
        'Equation ko baar-baar khud me daalo jab tak pattern dikh jaye.',
        d(`
T(n) = T(n-1) + 1
     = T(n-2) + 1 + 1
     = T(n-3) + 3
     ...
     = T(n-k) + k        k = n - 1 par base T(1)
     = T(1) + (n - 1) = O(n)

T(n) = T(n/2) + 1
     = T(n/4) + 2
     = T(n/2^k) + k      n/2^k = 1 -> k = log2 n
     = O(log n)
`),
        '## Tareeka 2: Recursion tree',
        'Har level par kitna **total kaam** hota hai, ye likho, phir saare levels jodo. `T(n) = 2T(n/2) + n` ke liye:',
        d(`
level 0:  1 node  size n          kaam n
level 1:  2 nodes size n/2        kaam 2 x n/2 = n
level 2:  4 nodes size n/4        kaam 4 x n/4 = n
...
level k:  2^k nodes size n/2^k    kaam n
Levels ki ginti: log2 n (jab size 1 ho jaye)
Total = n x log2 n  =>  T(n) = O(n log n)
`),
        c(`
def work(n):
    if n <= 1:
        return 0
    return n + work(n // 2) + work(n - n // 2)
print(work(8), work(16), work(1024))`),
        o('24 64 10240'),
        '`work(8) = 8 * 3 = 24`, `work(16) = 16 * 4 = 64`, `work(1024) = 1024 * 10 = 10240`. Yaani sach me `n log2 n`.',
        g({ title: 'Recursion tree: har level par kaam', n: [['l0', 'Level 0|1 x n = n', 1, 0, 'client'], ['l1', 'Level 1|2 x n/2 = n', 1, 1, 'svc'], ['l2', 'Level 2|4 x n/4 = n', 1, 2, 'svc'], ['lk', 'Level log n|n x 1 = n', 1, 3, 'db'], ['t', 'Total = n log n', 2, 3, 'hl']], e: [['l0', 'l1', ''], ['l1', 'l2', ''], ['l2', 'lk', '...'], ['lk', 't', 'sab jodo']] }),
        '## Tareeka 3: Master Theorem (shortcut)',
        'Form: `T(n) = a T(n/b) + f(n)` jahan `a >= 1` (subproblems ki ginti), `b > 1` (har ka size `n/b`), `f(n)` = divide + combine ka kaam. Pehle `n^(log_b a)` nikalo (ye **leaves ka kaam** hai) aur `f(n)` se compare karo.',
        d(`
Case 1: f(n) chhota  (f(n) = O(n^(log_b a - e)))      T(n) = Theta(n^(log_b a))
        leaves ka kaam jeetta hai
Case 2: f(n) barabar (f(n) = Theta(n^(log_b a)))      T(n) = Theta(n^(log_b a) x log n)
        har level ka kaam same, levels = log n
Case 3: f(n) bada    (f(n) = Omega(n^(log_b a + e)))  T(n) = Theta(f(n))
        root ka kaam jeetta hai (plus regularity condition)
`),
        '## Master theorem ke examples',
        d(`
T(n) = 2T(n/2) + n        a=2, b=2, n^(log2 2) = n,   f = n      case 2 -> Theta(n log n)   merge sort
T(n) = T(n/2) + 1         a=1, b=2, n^0 = 1,          f = 1      case 2 -> Theta(log n)     binary search
T(n) = 2T(n/2) + 1        a=2, b=2, n^1,              f = 1      case 1 -> Theta(n)         tree traversal
T(n) = 4T(n/2) + n        a=4, b=2, n^2,              f = n      case 1 -> Theta(n^2)
T(n) = 3T(n/2) + n        a=3, b=2, n^1.585,          f = n      case 1 -> Theta(n^1.585)   Karatsuba
T(n) = T(n/2) + n         a=1, b=2, n^0 = 1,          f = n      case 3 -> Theta(n)         quickselect avg
T(n) = 2T(n/2) + n^2      a=2, b=2, n^1,              f = n^2    case 3 -> Theta(n^2)
`),
        'Karatsuba ka check: `3^10 = 59049` multiplications `n = 1024` ke liye, jabki `1024^2 = 1048576`. Aur `1024^1.585` lagbhag 59064, yaani formula theek hai.',
        '## Master theorem kab lagta hai',
        '- Subproblems **barabar size** ke (`n/b`) hon, aur `a`, `b` constants hon.',
        '- `f(n)` polynomial jaisa ho. `f(n) = n log n` jaise gap wale cases par seedha nahi lagta (extended version chahiye).',
        '- Ye **nahi** lagta: `T(n) = T(n-1) + T(n-2)` (size ghatta hai, bhaagta nahi), ya `T(n) = 2T(n/2) + n/log n`.',
        '## Substraction wali recurrences: `T(n) = aT(n-1) + f(n)`',
        d(`
T(n) = T(n-1) + 1          -> O(n)            ek chain
T(n) = T(n-1) + n          -> O(n^2)          n + (n-1) + ... + 1
T(n) = 2T(n-1) + 1         -> O(2^n)          Tower of Hanoi (har level par calls double)
T(n) = T(n-1) + T(n-2) + 1 -> O(phi^n) ~ O(1.618^n)   naive Fibonacci
`),
        c(`
calls = 0
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(10), calls)`),
        o('55 177'),
        '`fib(10)` ke liye 177 calls. Har `n` badhne par calls lagbhag 1.6x. Isliye naive Fibonacci exponential hai aur **memoization** ya DP chahiye: subproblems overlap karte hain, isliye ye D&C ka sahi case nahi.',
        '## Tareeka 4: Substitution (guess aur proof)',
        'Guess karo `T(n) <= c n log n`, phir induction se dikhao ki recurrence ke baad bhi wahi bound rehta hai.',
        d(`
T(n) = 2T(n/2) + n,  guess T(n) <= c n log n
T(n) <= 2 (c (n/2) log(n/2)) + n
     =  c n (log n - 1) + n
     =  c n log n - c n + n
     <= c n log n        jab c >= 1
Guess sahi.
`),
        '## Quick sort ki recurrence',
        d(`
Best/average (partition aadha-aadha):  T(n) = 2T(n/2) + n   -> O(n log n)
Worst (pivot hamesha min/max):         T(n) = T(n-1) + n     -> O(n^2)
Isi wajah se random pivot ya median-of-three lete hain.
`),
        '## Interview me kaise bolo',
        '"Mera function do aadhe size ke calls karta hai aur har level par `O(n)` kaam hota hai, to `T(n) = 2T(n/2) + n`, jo master theorem ke case 2 se `O(n log n)` hai." Itna bolna kaafi hota hai. Calls ki ginti aur har call ka kaam alag alag likhne ki aadat daalo.',
        '## Common galtiyan',
        '- `f(n)` me sirf combine ka kaam gina, divide ka kaam (jaise partition ya slicing) bhool gaye.',
        '- `a` aur `b` ulta likhna (`a` calls ki ginti hai, `b` size ka bhaag).',
        '- Master theorem ko `T(n-1)` wali recurrences par lagana.',
        '- Space complexity bhool jana: recursion depth `log n` (balanced) ya `n` (skewed) stack leta hai.',
        '- Array slicing ka `O(n)` kharch `f(n)` me na jodna.',
      ],
      quiz: [
        ['T(n) = 2T(n/2) + n ka solution?', 'Theta(n log n)', 'Theta(n)', 'Theta(n^2)', 'Theta(log n)', 'Master case 2: n^(log2 2) = n = f(n).'],
        ['T(n) = T(n/2) + 1 ka solution?', 'Theta(log n)', 'Theta(n)', 'Theta(n log n)', 'Theta(1)', 'Binary search ki recurrence, levels = log n.'],
        ['T(n) = T(n-1) + n ka solution?', 'O(n^2)', 'O(n)', 'O(n log n)', 'O(2^n)', 'n + (n-1) + ... + 1.'],
        ['T(n) = 3T(n/2) + n ka solution?', 'Theta(n^1.585)', 'Theta(n log n)', 'Theta(n^2)', 'Theta(n)', 'n^(log2 3) leaves ka kaam f(n) = n se bada hai (case 1).'],
        ['Master theorem me a kya hai?', 'Subproblems ki ginti', 'Har subproblem ka size', 'Combine ka kaam', 'Base case', 'T(n) = a T(n/b) + f(n).'],
        ['Recursion tree me total kaam kaise nikalte hain?', 'Har level ka kaam nikal ke levels par jodte hain', 'Sirf root ka', 'Sirf leaves ka', 'Sirf depth', 'Level-wise sum.'],
        ['Naive Fibonacci ki recurrence?', 'T(n) = T(n-1) + T(n-2) + 1, exponential', 'T(n) = 2T(n/2) + n', 'T(n) = T(n-1) + 1', 'T(n) = T(n/2) + 1', 'Size ghatta hai (bhaagta nahi), master theorem nahi lagta, aur ~1.618^n calls.'],
      ],
    },
  ],
};
