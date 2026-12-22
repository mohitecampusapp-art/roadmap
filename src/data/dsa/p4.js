import { c, o } from './h.js';

export default [
  {
    title: 'Advanced data structures',
    topics: ['Advanced Data Structures', 'Trie', 'Segment Trees', 'Fenwick Trees', 'Disjoint Set (Union-Find)', 'Suffix Trees and Arrays'],
    def: 'Advanced structures solve specific problems faster than general ones: a trie for prefix search, segment and Fenwick trees for range queries with updates, union-find for connectivity, and suffix arrays for substring search.',
    lines: [
      '## Trie (prefix tree)',
      '- Har node ek character; root se path = word/prefix. Insert/search/prefix **O(L)** (L = word length). Use: autocomplete, spell check, dictionary.',
      c(`
class Trie:
    def __init__(self):
        self.kids, self.end = {}, False
    def insert(self, w):
        n = self
        for ch in w: n = n.kids.setdefault(ch, Trie())
        n.end = True
    def _walk(self, s):
        n = self
        for ch in s:
            n = n.kids.get(ch)
            if not n: return None
        return n
    def search(self, w):  n = self._walk(w); return bool(n and n.end)
    def starts(self, p):  return self._walk(p) is not None

t = Trie()
for w in ["car", "cart", "dog"]: t.insert(w)
print(t.search("car"), t.search("ca"), t.starts("ca"), t.starts("do"))`),
      o('True False True True'),
      '## Segment tree',
      '- Array par **range query (sum/min/max) aur point update dono O(log n)**. Naive: query O(n). Tree ke leaf array ke elements, parent = left aur right ka combine.',
      c(`
class SegTree:
    def __init__(self, a):
        self.n = len(a); self.t = [0] * (2 * self.n)
        self.t[self.n:] = a
        for i in range(self.n - 1, 0, -1): self.t[i] = self.t[2 * i] + self.t[2 * i + 1]
    def update(self, i, v):
        i += self.n; self.t[i] = v
        while i > 1:
            i //= 2; self.t[i] = self.t[2 * i] + self.t[2 * i + 1]
    def query(self, l, r):                  # [l, r) sum
        res, l, r = 0, l + self.n, r + self.n
        while l < r:
            if l & 1: res += self.t[l]; l += 1
            if r & 1: r -= 1; res += self.t[r]
            l //= 2; r //= 2
        return res

s = SegTree([1, 3, 5, 7, 9, 11])
print(s.query(1, 4)); s.update(2, 10); print(s.query(1, 4))`),
      o('15'), o('20'),
      '## Fenwick tree (Binary Indexed Tree)',
      '- Prefix sum + update, **O(log n)**, code bahut chhota, memory O(n). Segment tree se simple par sirf invertible operations (sum) ke liye best.',
      c(`
class Fenwick:
    def __init__(self, n): self.t = [0] * (n + 1)
    def add(self, i, d):                    # i 1-indexed
        while i < len(self.t): self.t[i] += d; i += i & -i
    def prefix(self, i):
        s = 0
        while i > 0: s += self.t[i]; i -= i & -i
        return s

f = Fenwick(5)
for i, v in enumerate([2, 1, 4, 3, 5], 1): f.add(i, v)
print(f.prefix(3), f.prefix(5) - f.prefix(2))`),
      o('7 12'),
      '## Disjoint set (Union-Find)',
      '- Elements ko groups mein rakhta hai. **find** (kis group mein), **union** (do groups jodo). Path compression + union by rank se lagbhag **O(1)** (inverse Ackermann). Use: connected components, cycle detect, Kruskal.',
      c(`
class DSU:
    def __init__(self, n): self.p, self.sz = list(range(n)), [1] * n
    def find(self, x):
        while self.p[x] != x: self.p[x] = self.p[self.p[x]]; x = self.p[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b: return False
        if self.sz[a] < self.sz[b]: a, b = b, a
        self.p[b] = a; self.sz[a] += self.sz[b]; return True

d = DSU(5); d.union(0, 1); d.union(3, 4)
print(d.find(0) == d.find(1), d.find(1) == d.find(3), d.union(0, 1))`),
      o('True False False'),
      '## Suffix array aur suffix tree',
      '- Ek string ke saare suffixes ka sorted order (**suffix array**) ya compressed trie (**suffix tree**). Substring search O(m log n) (array) ya O(m) (tree). Use: pattern matching, bioinformatics, longest repeated substring.',
      c(`
s = "banana"
sa = sorted(range(len(s)), key=lambda i: s[i:])      # simple O(n^2 log n) version
print(sa, [s[i:] for i in sa])`),
      o("[5, 3, 1, 0, 4, 2] ['a', 'ana', 'anana', 'banana', 'na', 'nana']"),
      '- Interview mein trie, union-find aur kabhi kabhi segment/Fenwick poochte hain; suffix structures zyadatar contests/advanced rounds mein.',
    ],
    practice: [['Implement Trie (Prefix Tree)', 'Medium'], ['Number of Provinces', 'Medium'], ['Range Sum Query - Mutable', 'Medium'], ['Redundant Connection', 'Medium']],
  },
  {
    title: 'Complex data structures and indexing',
    topics: ['Complex Data Structures', '2-3 Trees', 'B / B+ Trees', 'Skip List', 'ISAM', 'Indexing', 'Linear', 'Tree-Based'],
    def: 'Complex structures such as B/B+ trees, 2-3 trees, skip lists and ISAM are balanced or layered designs built for databases and storage, where reading from disk is the bottleneck and indexing makes lookups fast.',
    lines: [
      '## 2-3 tree',
      '- Balanced search tree: har node mein **1 key (2 children) ya 2 keys (3 children)**. Saare leaves ek hi level par. Insert par node 3 keys ka ho jaye to **split** karke beech wali key upar bhejo. Height O(log n); AVL/B-tree ka seedha concept.',
      c(`
# 2-3 tree mein insert 10, 20, 30:
# [10 20]  -> 30 dala to [10 20 30] (overflow)
# split: beech (20) upar, 10 aur 30 alag bacche
#      [20]
#     /    \\
#  [10]    [30]`),
      '## B-Tree aur B+ Tree',
      '- **B-tree (order m):** node mein kai keys, bahut saare bacche (50-1000). Height bahut kam (1 crore rows ke liye ~3-4 levels), isliye **disk reads kam**. Saare leaves same depth; node bharne par split, kam hone par merge/borrow.',
      '- **B+ tree:** actual data sirf **leaves** mein, leaves ek linked list se jude hue. Isse **range query** (BETWEEN, ORDER BY) bahut tez. Database indexes (MySQL InnoDB, PostgreSQL) aur file systems isi par bane hain.',
      c(`
# B+ tree (order 4) ka dhancha:
#            [ 30 | 60 ]                  <- internal: sirf keys (raste)
#          /      |      \\
#   [10 20] -> [30 40 50] -> [60 70 80]   <- leaves: data, linked
#
# 40 dhoondo: 30 <= 40 < 60 beech wala rasta -> leaf mein mil gaya.
# 35 se 65 range: 35 ke leaf se shuru karke linked leaves padhte jao.`),
      '## Skip list',
      '- Linked list ke upar **express lanes**: har upar ka level kuch elements chhodta hai. Random levels se search/insert/delete **O(log n) expected**. Balanced tree jaisa, par code aasan aur concurrent use ke liye accha (Redis sorted set).',
      c(`
# Level 3:  1 ---------------------------> 9
# Level 2:  1 --------> 5 --------------> 9
# Level 1:  1 --> 3 --> 5 --> 7 --> 9
# 7 dhundo: upar se shuru, bade level par jitna aage ja sako jao, phir neeche aao.`),
      '## ISAM (Indexed Sequential Access Method)',
      '- Purana disk index: data ek **fixed sorted file** mein, upar static multi-level index. Padhna tez, par **insert hone par overflow pages** bante hain aur performance girti hai (index badalta nahi). B+ tree isi ki limitation door karta hai (dynamic).',
      '## Indexing',
      '- Index = lookup ko tez karne wala extra structure (book ka index). Bina index **full scan O(n)**, index ke saath O(log n) ya O(1).',
      '- **Linear indexing:** sorted array/file par binary search ya sparse index (har k-th record ka pointer). Simple, par insert mehenga.',
      '- **Tree-based indexing:** B / B+ tree, jo insert-delete ke saath balanced rehta hai. Database ka default.',
      '- **Hash index:** sirf equality (=) ke liye O(1), range ke liye nahi.',
      c(`
# Linear (sorted) index par binary search
import bisect
names = ["amit", "bina", "chirag", "divya", "esha"]     # sorted index
i = bisect.bisect_left(names, "chirag")
print(i, names[i] == "chirag")

# SQL mein
# CREATE INDEX idx_email ON users(email);   -- WHERE email = ? tez
# EXPLAIN SELECT * FROM users WHERE email = 'a@b.com';   -- index scan dikhega`),
      o('2 True'),
      '> Tip: trade-off yaad rakho: index read tez karta hai par write (insert/update) thoda slow aur memory zyada leta hai. Jo column WHERE/JOIN/ORDER BY mein aata hai sirf usi par index lagao.',
    ],
    practice: [['Design Skiplist', 'Hard'], ['Insert Delete GetRandom O(1)', 'Medium'], ['Time Based Key-Value Store', 'Medium']],
  },
  {
    title: 'Problem solving techniques',
    topics: ['Problem Solving Techniques', 'Brute Force', 'Backtracking', 'Greedy Algorithms', 'Randomised Algorithms', 'Divide and Conquer', 'Recursion', 'Dynamic Programming'],
    def: 'Problem-solving techniques are general strategies for designing algorithms: brute force tries everything, backtracking prunes bad branches, greedy takes the best local choice, divide and conquer splits the problem, and dynamic programming reuses overlapping subproblems.',
    lines: [
      '## Brute force',
      '- Saari possibilities try karo. Sabse pehle yahi socho (correct hota hai), phir optimise. Interview mein pehle brute force bolna accha hai.',
      c(`
def two_sum_brute(a, t):                  # O(n^2)
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] + a[j] == t: return [i, j]

print(two_sum_brute([3, 2, 4], 6))`),
      o('[1, 2]'),
      '## Recursion',
      '- Function khud ko chhote input par call kare. Do cheezein zaroori: **base case** (rukna) aur **recursive case** (chhota problem). Depth zyada ho to stack overflow.',
      c(`
def factorial(n): return 1 if n <= 1 else n * factorial(n - 1)
def power(x, n):                           # O(log n)
    if n == 0: return 1
    h = power(x, n // 2)
    return h * h if n % 2 == 0 else h * h * x

print(factorial(5), power(2, 10))`),
      o('120 1024'),
      '## Backtracking',
      '- Choose -> explore -> **un-choose**. Jaise hi partial answer galat dikhe, wahin ruk jao (prune). Use: subsets, permutations, N-Queens, sudoku.',
      c(`
def subsets(nums):
    res, path = [], []
    def go(i):
        if i == len(nums): res.append(path[:]); return
        path.append(nums[i]); go(i + 1)        # lo
        path.pop();           go(i + 1)        # chhodo
    go(0); return res

print(subsets([1, 2, 3]))`),
      o('[[1, 2, 3], [1, 2], [1, 3], [1], [2, 3], [2], [3], []]'),
      c(`
def permutations(nums):
    res = []
    def go(path, left):
        if not left: res.append(path); return
        for i in range(len(left)):
            go(path + [left[i]], left[:i] + left[i + 1:])
    go([], nums); return res

print(permutations([1, 2, 3]))`),
      o('[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]'),
      '## Greedy',
      '- Har step par abhi ka sabse accha choice, aage ki fikr nahi. Sirf tab sahi jab problem mein **greedy-choice property** ho (proof ya counter-example socho). Example: activity selection, coin change (sirf canonical coins), jump game.',
      c(`
def max_activities(intervals):             # end time se sort
    count, end = 0, float("-inf")
    for s, e in sorted(intervals, key=lambda x: x[1]):
        if s >= end: count += 1; end = e
    return count

print(max_activities([(1, 3), (2, 5), (4, 7), (1, 8), (5, 9), (8, 10)]))`),
      o('3'),
      '## Divide and conquer',
      '- **Divide** (todo), **conquer** (recursively hal karo), **combine** (jodo). Merge sort, quick sort, binary search, closest pair, Karatsuba. Recurrence: T(n) = 2T(n/2) + O(n) -> O(n log n).',
      c(`
def max_subarray_dc(a, lo, hi):
    if lo == hi: return a[lo]
    mid = (lo + hi) // 2
    left, s = float("-inf"), 0
    for i in range(mid, lo - 1, -1): s += a[i]; left = max(left, s)
    right, s = float("-inf"), 0
    for i in range(mid + 1, hi + 1): s += a[i]; right = max(right, s)
    return max(max_subarray_dc(a, lo, mid), max_subarray_dc(a, mid + 1, hi), left + right)

a = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
print(max_subarray_dc(a, 0, len(a) - 1))`),
      o('6'),
      '## Randomised algorithms',
      '- Random choice se average case tez ya simple banta hai. **Las Vegas:** hamesha sahi, time random (randomised quicksort). **Monte Carlo:** time fixed, answer kabhi galat (Miller-Rabin prime test, pi estimate).',
      c(`
import random
def estimate_pi(n=200000):
    inside = sum(random.random() ** 2 + random.random() ** 2 <= 1 for _ in range(n))
    return 4 * inside / n

def quickselect(a, k):                     # k-th smallest, average O(n)
    p = random.choice(a)
    lo, eq, hi = [x for x in a if x < p], [x for x in a if x == p], [x for x in a if x > p]
    if k < len(lo): return quickselect(lo, k)
    if k < len(lo) + len(eq): return p
    return quickselect(hi, k - len(lo) - len(eq))

print(round(estimate_pi(), 1), quickselect([7, 2, 9, 4, 1], 2))`),
      o('3.1 4'),
      '## Dynamic programming (DP)',
      '- Jab **overlapping subproblems** + **optimal substructure** ho: har subproblem ka answer ek baar nikalo aur yaad rakho. Do tareeqe: **top-down (memoization)** aur **bottom-up (table)**.',
      '- Steps: 1) state define karo (dp[i] ka matlab), 2) transition likho, 3) base case, 4) order, 5) answer kahan hai.',
      c(`
# 1D: climbing stairs / house robber
def rob(a):
    prev = cur = 0
    for x in a: prev, cur = cur, max(cur, prev + x)
    return cur
print(rob([2, 7, 9, 3, 1]))`),
      o('12'),
      c(`
# Coin change: kam se kam sikke
def coin_change(coins, amt):
    dp = [0] + [float("inf")] * amt
    for a in range(1, amt + 1):
        for c in coins:
            if c <= a: dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amt] if dp[amt] != float("inf") else -1
print(coin_change([1, 2, 5], 11))`),
      o('3   # 5 + 5 + 1'),
      c(`
# 2D: Longest Common Subsequence aur 0/1 knapsack
def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            dp[i][j] = dp[i-1][j-1] + 1 if a[i-1] == b[j-1] else max(dp[i-1][j], dp[i][j-1])
    return dp[-1][-1]

def knapsack(w, v, cap):
    dp = [0] * (cap + 1)
    for wi, vi in zip(w, v):
        for c in range(cap, wi - 1, -1): dp[c] = max(dp[c], dp[c - wi] + vi)
    return dp[cap]

print(lcs("abcde", "ace"), knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))`),
      o('3 9'),
      '> Tip: DP pehchaan: "kitne tareeqe", "minimum/maximum", "possible hai ya nahi" + choices har step par. Pehle recursion likho, phir memoize, phir table.',
    ],
    practice: [['Subsets', 'Medium'], ['Permutations', 'Medium'], ['N-Queens', 'Hard'], ['Climbing Stairs', 'Easy'], ['Coin Change', 'Medium'], ['Longest Common Subsequence', 'Medium'], ['Jump Game', 'Medium']],
  },
  {
    title: 'Problem-solving patterns',
    topics: ['Two Pointer Technique', 'Sliding Window Technique', 'Fast and Slow Pointers', 'Cyclic Sort', 'Merge Intervals', 'Two Heaps', 'Kth Element', 'Island Traversal', 'Multi-threaded'],
    def: 'Patterns are reusable templates for common problem shapes, such as two pointers, sliding window, fast and slow pointers, cyclic sort, merge intervals, two heaps and top-k. Recognising the pattern is most of the solution.',
    lines: [
      '## Two pointer technique',
      '- Do pointers (start/end ya same direction). Sorted array, pair, palindrome. O(n) bina extra space.',
      c(`
def pair_sum_sorted(a, t):
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == t: return [l, r]
        if s < t: l += 1
        else:     r -= 1

def max_water(h):                          # container with most water
    l, r, best = 0, len(h) - 1, 0
    while l < r:
        best = max(best, min(h[l], h[r]) * (r - l))
        if h[l] < h[r]: l += 1
        else: r -= 1
    return best

print(pair_sum_sorted([1, 2, 4, 7, 11], 9), max_water([1, 8, 6, 2, 5, 4, 8, 3, 7]))`),
      o('[1, 3] 49'),
      '## Sliding window',
      '- Subarray/substring jisme condition ho (sum, distinct chars). Window ko aage badhao, zarurat par left se sikodo. O(n).',
      c(`
def longest_unique(s):
    last, l, best = {}, 0, 0
    for r, ch in enumerate(s):
        if ch in last and last[ch] >= l: l = last[ch] + 1
        last[ch] = r; best = max(best, r - l + 1)
    return best

def max_sum_k(a, k):                       # fixed window
    cur = sum(a[:k]); best = cur
    for i in range(k, len(a)):
        cur += a[i] - a[i - k]; best = max(best, cur)
    return best

print(longest_unique("abcabcbb"), max_sum_k([2, 1, 5, 1, 3, 2], 3))`),
      o('3 9'),
      '## Fast and slow pointers',
      '- Ek pointer 1 step, doosra 2 step. Cycle detect, middle, cycle ki shuruat, "happy number". (Code "Linked lists" chapter mein.)',
      c(`
def is_happy(n):
    def nxt(x): return sum(int(d) ** 2 for d in str(x))
    slow, fast = n, nxt(n)
    while fast != 1 and slow != fast:
        slow, fast = nxt(slow), nxt(nxt(fast))
    return fast == 1

print(is_happy(19), is_happy(2))`),
      o('True False'),
      '## Cyclic sort',
      '- Array mein numbers 1..n ya 0..n-1 range mein hon to har number ko uske index par bhej do. O(n), O(1) space. Missing/duplicate numbers ke liye.',
      c(`
def find_missing(a):                       # 0..n mein se ek missing
    i, n = 0, len(a)
    while i < n:
        j = a[i]
        if j < n and a[i] != a[j]: a[i], a[j] = a[j], a[i]
        else: i += 1
    for i in range(n):
        if a[i] != i: return i
    return n

print(find_missing([3, 0, 1]))`),
      o('2'),
      '## Merge intervals',
      '- Start se sort karo, overlap par merge. Meeting rooms, insert interval, calendar problems.',
      c(`
def merge(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]: out[-1][1] = max(out[-1][1], e)
        else: out.append([s, e])
    return out

print(merge([[1, 3], [2, 6], [8, 10], [15, 18]]))`),
      o('[[1, 6], [8, 10], [15, 18]]'),
      '## Two heaps',
      '- Ek **max-heap** (chhoti aadhi) aur ek **min-heap** (badi aadhi). Dono ke top se **running median** O(log n) mein.',
      c(`
import heapq
class MedianFinder:
    def __init__(self): self.lo, self.hi = [], []      # lo = max-heap (negated)
    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo): heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def median(self):
        return -self.lo[0] if len(self.lo) > len(self.hi) else (-self.lo[0] + self.hi[0]) / 2

m = MedianFinder()
for x in [5, 2, 8]: m.add(x)
print(m.median()); m.add(1); print(m.median())`),
      o('5'), o('3.5'),
      '## Kth element (top-K)',
      '- K bade/chhote elements: size-K ka heap rakho. O(n log k). Ya quickselect (average O(n)).',
      c(`
import heapq
from collections import Counter
def kth_largest(a, k):
    h = a[:k]; heapq.heapify(h)                # min-heap size k
    for x in a[k:]:
        if x > h[0]: heapq.heapreplace(h, x)
    return h[0]

def top_k_frequent(a, k):
    return [x for x, _ in Counter(a).most_common(k)]

print(kth_largest([3, 2, 1, 5, 6, 4], 2), top_k_frequent([1, 1, 1, 2, 2, 3], 2))`),
      o('5 [1, 2]'),
      '## Island traversal (grid DFS/BFS)',
      '- Grid mein connected cells ko ek "island" maano. Har unvisited 1 par DFS karo, usse visited mark karo. O(rows * cols).',
      c(`
def num_islands(grid):
    R, C, count = len(grid), len(grid[0]), 0
    def sink(r, c):
        if 0 <= r < R and 0 <= c < C and grid[r][c] == "1":
            grid[r][c] = "0"
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)): sink(r + dr, c + dc)
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1": count += 1; sink(r, c)
    return count

g = [list("11000"), list("11000"), list("00100"), list("00011")]
print(num_islands(g))`),
      o('3'),
      '## Multi-threaded approach',
      '- Bade data par kaam ko hisson mein baant kar **threads/processes** mein chalana (parallel). Python mein CPU-heavy kaam ke liye `multiprocessing` (GIL ki wajah se threads I/O-bound ke liye).',
      c(`
from concurrent.futures import ProcessPoolExecutor

def count_primes(rng):
    lo, hi = rng
    return sum(all(n % d for d in range(2, int(n ** 0.5) + 1)) for n in range(max(lo, 2), hi))

if __name__ == "__main__":
    chunks = [(0, 25000), (25000, 50000), (50000, 75000), (75000, 100000)]
    with ProcessPoolExecutor() as ex:
        print(sum(ex.map(count_primes, chunks)))`),
      o('9592   # 1 lakh se chhote primes'),
      '- Dhyan: shared data par **race condition** (lock/queue use karo), **deadlock** (locks ka fixed order). Merge sort aur MapReduce parallel ke classic examples hain.',
      '> Tip: pattern pehchano: sorted + pair -> two pointers. Subarray/substring -> window. Linked list cycle -> fast/slow. 1..n range -> cyclic sort. Overlap -> intervals. Median -> two heaps. Top K -> heap. Grid components -> island DFS.',
    ],
    practice: [['3Sum', 'Medium'], ['Longest Substring Without Repeating Characters', 'Medium'], ['Missing Number', 'Easy'], ['Merge Intervals', 'Medium'], ['Find Median from Data Stream', 'Hard'], ['Number of Islands', 'Medium']],
  },
  {
    title: 'Platforms to practice and study plan',
    topics: ['Platforms to Practice', 'LeetCode', 'Edabit'],
    def: 'Practice platforms such as LeetCode, Edabit, HackerRank and Codeforces give graded problems; consistent daily practice by pattern is what builds interview-ready DSA skill.',
    lines: [
      '## Platforms',
      '- **LeetCode:** interview ke liye standard. Topic-wise tags, company tags, daily problem. Free plan kaafi.',
      '- **Edabit:** bilkul beginner, chhote language-fundamental challenges, jaldi confidence banane ke liye.',
      '- **HackerRank / CodeChef / Codeforces / GeeksforGeeks:** contests, practice sets aur explanations.',
      '- **NeetCode / Striver sheets:** curated problem lists (roadmap jaisa order).',
      '## 12 hafte ka plan',
      '- **Hafta 1-2:** language + complexity + arrays/strings (Easy).',
      '- **Hafta 3-4:** hashing, two pointers, sliding window, stack/queue.',
      '- **Hafta 5-6:** linked list, recursion, sorting, binary search.',
      '- **Hafta 7-8:** trees, BST, heap.',
      '- **Hafta 9-10:** graphs (BFS/DFS, Dijkstra, union-find).',
      '- **Hafta 11-12:** DP, backtracking, greedy + mock interviews.',
      '## Kaise practice karein',
      '- Roz 1-2 problems, pattern ke hisaab se. Pehle 20-30 min khud socho, phir hint, phir solution.',
      '- Solution dekhne ke baad **bina dekhe dobara likho**. 3 din baad phir karo (revision).',
      '- Har problem ke baad likho: pattern kya tha, time/space kya tha, kaunsi galti hui.',
      '- Interview mein: sawal dohrao, examples/edge cases poocho, brute force bolo, optimise karo, code likho, dry-run karo, complexity batao.',
      '> Tip: is app ke Flashcards aur Revision scheduler se concepts yaad rakho, aur Highlight se zaroori lines mark karo.',
    ],
    practice: [],
  },
];
