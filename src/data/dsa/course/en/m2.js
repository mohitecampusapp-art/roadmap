import { c, d, g } from '../../../deep/h.js';

// English version of module m2. Positional: order = tools/en-dump.mjs m2. null = keep original.
export default [
  /* 0 */ 'Complexity: understand Big-O properly',
  /* 1 */ 'Time and space complexity, deriving complexity from loops and recursion, and choosing an algorithm from the constraints.',
  /* 2 */ 'Why complexity: how we measure the speed of an algorithm',
  /* 3 */ '## Precise definition',
  /* 4 */ '- **Time complexity:** how the number of operations grows as the input size `n` grows. We measure the **growth rate**, not seconds.',
  /* 5 */ '- **Big-O (upper bound):** `f(n) = O(g(n))` if there are constants `c > 0` and `n0` such that `f(n) <= c * g(n)` for every `n >= n0`.',
  /* 6 */ '- Meaning: for large `n`, f(n) does not grow faster than a multiple of g(n). Constants and smaller terms are ignored: `3n^2 + 5n + 7 = O(n^2)`.',
  /* 7 */ '## Why not measure in seconds',
  /* 8 */ 'One algorithm took 2 seconds on your laptop and another took 0.5 seconds on a different laptop. Did the algorithm become faster? No, the machine was faster. That is why we do not count seconds; we count **how many more steps are needed when the input size n grows**. That is the real speed, because hardware keeps changing but the growth pattern does not.',
  /* 9 */ 'Suppose a phone book has 100,000 names. **Way 1:** look at names one by one from the first page; in the worst case you look at 100,000. **Way 2:** if the book is sorted, open in the middle; if your name is larger go to the right half, if smaller go to the left half. Half is left each time, so you find it in only about 17 steps (because 2^17 = 131,072). Both are correct, but one takes 100,000 steps and the other 17. With 1 million names the first takes 1 million, the second only 20. This is the difference between **O(n)** and **O(log n)**.',
  /* 10 */ '## What Big-O means',
  /* 11 */ 'Big-O gives an **upper bound** in the worst case: "the algorithm will not be slower than this." We look only at the biggest term and drop constants, because for a very large n that term decides everything. For example `3n^2 + 5n + 7` grows like `n^2` for large n, so it is **O(n^2)**.',
  /* 12 */ '- For different inputs use different variables: for two arrays it is O(a + b) or O(a * b), not n.',
  /* 13 */ '## A small experiment',
  /* 14 */ 'Both give the same answer, but the slow one is O(n^2) (5 billion comparisons for n = 100,000) and the fast one is O(n). The fast one needed extra memory (a set); that is the trade-off.',
  /* 15 */ '> In an interview always state the complexity: "This is O(n) time and O(1) extra space." That one line makes you stand out.',
  /* 16 */ c(`
def f(n):
    c = 0
    for i in range(n):          # n times
        for j in range(n):      # n times for every i
            c += 1
    return c`),
  /* 17 */ d(`
n = 3:
i=0: j=0,1,2   -> 3 operations
i=1: j=0,1,2   -> 3 operations
i=2: j=0,1,2   -> 3 operations
total = 9 = 3^2

n = 10 -> 100,  n = 100 -> 10000   (n grew 10x, work grew 100x) => O(n^2)
`),
  /* 18 */ '## Common mistakes',
  /* 19 */ '- Treating Big-O as "exact time". It is only an estimate of growth.',
  /* 20 */ '- Multiplying two separate loops (one after another). One after another = **add** (`O(n + m)`), one inside another = **multiply**.',
  /* 21 */ 'What does Big-O tell us?',
  /* 22 */ 'Only the memory usage',
  /* 23 */ 'Big-O is an upper bound (worst case) on the growth rate, independent of hardware.',
  /* 24 */ 'We take the biggest term and drop the constants.',
  /* 25 */ 'About how many steps does binary search take on 1 million sorted items?',
  /* 26 */ 'What is the complexity of a nested loop over two different arrays a and b?',
  /* 27 */ 'Different inputs get different variables; a nested loop multiplies.',
  /* 28 */ 'How to derive complexity from code',
  /* 29 */ '## Precise definition',
  /* 30 */ '- **Rule of thumb:** one loop running `n` times = O(n); nested = multiply; a loop that halves each time (`i //= 2` or `i *= 2`) = **O(log n)**; recursion that splits into two branches and halves in each = O(n log n) (merge sort).',
  /* 31 */ '- **Dominant term:** in a sum keep the fastest growing term and drop the rest.',
  /* 32 */ 'If a loop runs n times and the work inside is O(1), the total is O(n).',
  /* 33 */ c(`
def total(a):
    s = 0
    for x in a:        # n times
        s += x         # O(1)
    return s`),
  /* 34 */ '## Rule 2: separate blocks are added',
  /* 35 */ 'First one loop, then another loop (not nested): O(n) + O(n) = O(2n) = **O(n)**. The bigger one wins: O(n) + O(n^2) = O(n^2).',
  /* 36 */ 'In `triangle` the total is 0+1+...+(n-1) = n(n-1)/2, which is still **O(n^2)** (being half makes no difference).',
  /* 37 */ '## Rule 4: when the size halves each time = O(log n)',
  /* 38 */ c(`
def halves(n):
    steps = 0
    while n > 1:
        n //= 2          # halves each time
        steps += 1
    return steps
print(halves(1024))`),
  /* 39 */ 'Halving 1024 ten times gives 1 (2^10 = 1024). This pattern appears in binary search, the height of a balanced tree and in heaps. If the loop has `i *= 2` it is still O(log n).',
  /* 40 */ '## Rule 5: log work inside a loop = O(n log n)',
  /* 41 */ 'Processing n items by repeatedly halving (merge sort) or doing binary search n times are both **O(n log n)**. This is the best complexity of comparison sorting.',
  /* 42 */ 'In recursion look at **how many calls** x **work per call**. In `fib(n) = fib(n-1) + fib(n-2)` every call makes two calls: about 2^n calls, **O(2^n)**. The same problem becomes O(n) with memoization (module 12). If the recursion makes only one call (`fact(n) = n * fact(n-1)`) there are n calls, **O(n)** time and **O(n) stack space**.',
  /* 43 */ g({ title: 'Recursion tree of fib(4): the same work again and again', n: [['a', 'fib(4)', 1, 0, 'svc'], ['b', 'fib(3)', 0, 1, 'svc'], ['c', 'fib(2)', 2, 1, 'svc'], ['d', 'fib(2)', 0, 2, 'ext'], ['e', 'fib(1)', 1, 2, 'svc'], ['f', 'fib(1)', 2, 2, 'svc'], ['h', 'fib(0)', 3, 2, 'svc']], e: [['a', 'b', ''], ['a', 'c', ''], ['b', 'd', ''], ['b', 'e', ''], ['c', 'f', ''], ['c', 'h', '']], note: 'fib(2) was computed twice. As n grows this repetition becomes exponential.' }),
  /* 44 */ '## Watch the built-in operations',
  /* 45 */ 'The functions you call inside a loop have their own cost: `x in list` O(n), `list.insert(0, x)` O(n), `sorted(a)` O(n log n), `s += ch` (string) O(len). An innocent looking `if x in lst` inside a loop turns O(n) into O(n^2).',
  /* 46 */ c(`
def slow(a, b):
    out = []
    for x in a:                 # n
        if x in b:              # b is a list: O(m)  -> O(n*m)
            out.append(x)
    return out

def fast(a, b):
    sb = set(b)                 # O(m)
    return [x for x in a if x in sb]   # O(n) -> total O(n + m)
print(fast([1, 2, 3], [2, 3, 4]))`),
  /* 47 */ d(`
n = 16:
i = 1  -> 2  -> 4  -> 8  -> 16 (16 < 16 is false, stops)
iterations = 4 = log2(16)

n = 1024 -> only 10 iterations.  n = 10^9 -> only ~30 iterations.
`),
  /* 48 */ g({ title: 'How many operations each complexity gives (n = 1000)', n: [['a', 'O(1)|1', 0, 0, 'db'], ['b', 'O(log n)|~10', 1, 0, 'db'], ['c', 'O(n)|1,000', 2, 0, 'hl'], ['d2', 'O(n log n)|~10,000', 0, 1, 'hl'], ['e2', 'O(n^2)|1,000,000', 1, 1, 'client'], ['f2', 'O(2^n)|10^301 (will not run)', 2, 1, 'ext']], e: [] }),
  /* 49 */ '## Common mistakes',
  /* 50 */ '- `for i in range(n): for j in range(i):` does `n(n-1)/2` work, which is still **O(n^2)**.',
  /* 51 */ '- Built-in calls also have a cost: `x in list`, `list.insert(0, x)`, `s1 + s2`, `sorted()` are all hidden loops.',
  /* 52 */ 'What is the complexity of a loop with `i *= 2` (from 1 up to n)?',
  /* 53 */ 'i doubles every time, so reaching n takes log2(n) steps.',
  /* 54 */ 'Two separate (not nested) loops, one O(n) and one O(n^2). Total?',
  /* 55 */ 'We do not write O(n + n^2) separately',
  /* 56 */ 'We keep the dominant term O(n^2).',
  /* 57 */ 'Total n(n-1)/2 steps, which is O(n^2).',
  /* 58 */ 'Every call makes two calls, so the calls grow exponentially.',
  /* 59 */ 'What is the complexity of `for x in a: if x in lst` where lst is a list?',
  /* 60 */ 'List membership is O(m) and it happens n times.',
  /* 61 */ 'Space complexity and choosing an algorithm from constraints',
  /* 62 */ '## Precise definition',
  /* 63 */ '- **Space complexity:** how much **extra memory** the algorithm needs beyond the input, as a function of `n`. The recursion **call stack is counted too**.',
  /* 64 */ '- **In-place:** O(1) extra memory (only a few variables). The work is done by modifying the input itself.',
  /* 65 */ '## What is space complexity',
  /* 66 */ 'The **extra** memory an algorithm needs beyond the input is its space complexity. The input is usually not counted. One variable = O(1). A new list of size n = O(n). The recursion call stack is also space.',
  /* 67 */ c(`
def sum_inplace(a):        # extra: one variable -> O(1) space
    s = 0
    for x in a:
        s += x
    return s

def doubled(a):            # new list -> O(n) space
    return [x * 2 for x in a]

def fact(n):               # recursion depth n -> O(n) stack space
    return 1 if n <= 1 else n * fact(n - 1)`),
  /* 68 */ 'An **in-place** algorithm does its work by modifying the input array itself (O(1) extra). In an interview, "do it without extra space" means this.',
  /* 69 */ '- **O(2^n):** all subsets, naive recursion. **O(n!):** all permutations.',
  /* 70 */ 'Competitive and interview platforms run about 10^8 simple operations in one second. Look at the limit of n in the problem to decide which complexity will work:',
  /* 71 */ 'Example: if n = 10^5, O(n^2) = 10^10 steps, which would take ~100 seconds and fail. O(n log n) is ~1.7 x 10^6 steps, passes easily. So reading the constraint is the first hint for optimisation.',
  /* 72 */ 'Often to reduce one you have to increase the other. A hash map (O(n) space) turns an O(n^2) problem into O(n). A precomputed table (extra memory) makes repeated work happen once. In an interview mention both and ask: "Which matters more, memory or time?"',
  /* 73 */ '> Remember: recursion also uses stack space, so before claiming "O(1) space" check that you are not using recursion.',
  /* 74 */ d(`
n (input size)      Complexity that can run
n <= 10             O(n!), O(2^n)   (brute force, backtracking)
n <= 20             O(2^n)
n <= 500            O(n^3)
n <= 5,000          O(n^2)
n <= 10^5 / 10^6    O(n log n) or O(n)
n <= 10^9 or more   O(log n) or O(1)  (binary search, math)

Rule of thumb: about 10^7 to 10^8 simple operations in one second.
`),
  /* 75 */ d(`
total(3): frames on the stack: total(3) -> total(2) -> total(1) -> total(0)
max depth = n + 1 frames  => extra space O(n), even though no list was created.
In the loop version (s += i) the space is O(1).
`),
  /* 76 */ '## Common mistakes',
  /* 77 */ '- Assuming recursion uses O(1) space. If the depth is `n`, the stack is O(n).',
  /* 78 */ '- Python\'s default recursion limit is ~1000; for large `n` use a loop or an iterative approach.',
  /* 79 */ 'Which algorithm is safe for n = 10^5?',
  /* 80 */ 'O(n^2) = 10^10 steps is far too many, O(n log n) is about 1.7 million steps.',
  /* 81 */ 'What is the space complexity of a function with recursion depth n?',
  /* 82 */ 'Every pending call takes one stack frame.',
  /* 83 */ 'What is an in-place algorithm?',
  /* 84 */ 'One that works by modifying the input itself with O(1) extra space',
  /* 85 */ 'One that works only on sorted data',
  /* 86 */ 'In-place means working inside the input, without a big extra structure.',
  /* 87 */ 'What does the constraint n <= 20 hint at?',
  /* 88 */ 'A small n allows an exponential brute force.',
  /* 89 */ 'Best, worst, average and amortized; Big-Omega and Theta',
  /* 90 */ '## Precise definition',
  /* 91 */ '- **Best case:** the work on the most favourable input (in linear search, the first element: O(1)).',
  /* 92 */ '- **Worst case:** the worst input (element not found: O(n)). In interviews they **by default ask for the worst case**.',
  /* 93 */ '- **Average case:** the average over all inputs. **Amortized:** the average over a long sequence of operations (dynamic array append is amortized O(1)).',
  /* 94 */ '## One algorithm, different inputs, different time',
  /* 95 */ 'In **linear search**, if the element is at the first place it takes 1 step (best case), and at the end or not present it takes n steps (worst case). On average it is about n/2. In interviews, unless told otherwise, we report the **worst case** because that is the guarantee.',
  /* 96 */ '- **Big-O (upper bound):** "not more than this." Linear search is O(n).',
  /* 97 */ '- **Big-Omega (lower bound):** "not less than this." The best case of linear search is Omega(1).',
  /* 98 */ '- **Big-Theta (tight):** upper and lower bound are the same. Summing an array always takes n steps, so Theta(n).',
  /* 99 */ 'In everyday talk people say "O(n)" and usually mean the tight bound, but technically Big-O is only an upper bound.',
  /* 100 */ 'Quick sort is O(n log n) on average, but if the pivot is always the smallest/largest (like an already sorted array with the first element as pivot) it becomes O(n^2). That is why we use a random pivot or median-of-three. Merge sort is always O(n log n) but takes O(n) extra space.',
  /* 101 */ 'Python list `append` is mostly O(1), but when the internal array is full a bigger array must be created and everything copied, which is O(n) once. This happens only occasionally (the capacity doubles), so **n appends total O(n)** and each append is **amortized** O(1). Amortized means: sometimes expensive, but cheap on average over the whole sequence.',
  /* 102 */ c(`
import sys
a = []
last = 0
for i in range(40):
    a.append(i)
    size = sys.getsizeof(a)
    if size != last:
        print(len(a), size)      # capacity grows only a few times
        last = size`),
  /* 103 */ 'In this loop the size changes only a few times (in CPython in steps like 4, 8, 16, 24, 32, 40); only those are the expensive appends. The exact numbers depend on the Python version, so the output is not written here.',
  /* 104 */ 'If the capacity grew by +1 each time, every append would copy, O(n^2) in total. With doubling the total copies stay n/2 + n/4 + ... < n. This idea is also used in hash table resizing.',
  /* 105 */ '> Interview line: "Append is amortized O(1) because a resize happens only occasionally and the capacity doubles."',
  /* 106 */ d(`
a = [7, 3, 9, 1, 5]

find(a, 7): found at i=0            -> 1 comparison   (best O(1))
find(a, 1): i=0,1,2,3 -> found      -> 4 comparisons  (middle)
find(a, 8): checked i=0..4, absent  -> 5 comparisons  (worst O(n))
`),
  /* 107 */ d(`
capacity 1 -> 2 -> 4 -> 8  (double when full, copy old items)
append 1: cap1 ok            cost 1
append 2: full, grow to 2    cost 1 + copy 1
append 3: full, grow to 4    cost 1 + copy 2
append 4: ok                 cost 1
append 5: full, grow to 8    cost 1 + copy 4
...
8 appends total ~ 8 + (1+2+4) = 15 => average per append < 2 = O(1) amortized
`),
  /* 108 */ '## Common mistakes',
  /* 109 */ '- It is fine to take the worst case as "the complexity", but for things like quicksort the average differs (O(n log n) vs worst O(n^2)).',
  /* 110 */ 'If the element is missing or at the end, the whole array must be scanned.',
  /* 111 */ 'Why is Python list append called amortized O(1)?',
  /* 112 */ 'A resize happens only occasionally and the capacity doubles',
  /* 113 */ 'Every append is truly O(1) without any resize',
  /* 114 */ 'Append is O(n)',
  /* 115 */ 'A list has a fixed size',
  /* 116 */ 'The occasional O(n) copy is spread over n appends, giving O(1) on average.',
  /* 117 */ 'When is the worst case of quick sort?',
  /* 118 */ 'A bad pivot is chosen (like the first element of a sorted array)',
  /* 119 */ 'The array is small',
  /* 120 */ 'A bad pivot makes the partition very lopsided, O(n^2).',
  /* 121 */ 'What does Big-Theta tell us?',
  /* 122 */ 'A tight bound (both upper and lower)',
  /* 123 */ 'Only the upper bound',
  /* 124 */ 'Only the lower bound',
  /* 125 */ 'Theta applies when O and Omega are of the same order.',
];
