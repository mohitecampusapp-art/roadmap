import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm34',
  title: 'Must-Know: Data Structures aur Patterns',
  blurb: 'Interview ke liye zaroori data structures ki cheat sheet aur 15 patterns ko pehchanne ka tareeka.',
  lessons: [
    {
      id: 'm34l1', title: 'Must-Know Data Structures: kab kaun sa', mins: 18,
      def: 'A small set of data structures covers almost every interview problem: arrays and strings, hash maps and sets, stacks and queues, linked lists, heaps, trees and BSTs, tries, graphs and union-find; choosing correctly means knowing each structure core operations with their complexities and the signal in the problem statement that points to it.',
      lines: [
        '## Kyun ye cheat sheet',
        'Interview me problem dekh ke **sabse pehle sahi data structure** chunna hota hai. Neeche har structure ki: kya karta hai, kaun si operation kitni tez hai, Python me kya use karna hai, aur problem me kya **ishara** milta hai jo us structure ki taraf le jata hai.',
        '## Ek table me sab (operations ki complexity)',
        d(`
Structure         Access   Search   Insert        Delete        Note
----------------  -------  -------  ------------  ------------  -------------------------------
Array / list      O(1)     O(n)     O(n) / end O(1) O(n) / end O(1)  index se seedha, beech me shift
Linked list       O(n)     O(n)     O(1) agar node pata   O(1)    pointers; random access nahi
Stack (list)      top O(1) O(n)     push O(1)     pop O(1)      LIFO
Queue (deque)     ends O(1) O(n)    O(1)          O(1)          FIFO; list.pop(0) O(n) hota hai
Hash map / set    -        O(1)*    O(1)*         O(1)*         *average, order ka guarantee nahi
Heap              min O(1) O(n)     O(log n)      O(log n)      sirf min/max tez
BST (balanced)    -        O(log n) O(log n)      O(log n)      sorted order, range queries
Trie              -        O(L)     O(L)          O(L)          L = word ki lambai, prefix queries
Union-Find        -        ~O(1)    ~O(1) union   -             groups, connectivity
Graph (adj list)  -        O(V+E)   O(1) edge     O(deg)        BFS/DFS ke saath
`),
        '## 1. Array / String',
        '**Ishara:** order matter karta hai, index se kaam, subarray/substring, sorted ho to binary search, ya chhoti fixed range. **Tools:** two pointers, sliding window, prefix sum, sorting.',
        '## 2. Hash Map / Set',
        '**Ishara:** "kya ye pehle dekha?", "kitni baar aaya?", "pair dhundho jiska sum = target", "duplicates", "group karo (anagrams)". Lookup `O(1)` hone se `O(n^2)` ko `O(n)` banata hai.',
        c(`
from collections import Counter, defaultdict
print(Counter("banana"))
print(Counter("banana").most_common(1))
d = {"a": 3, "b": 1, "c": 2}
print(sorted(d.items(), key=lambda kv: kv[1]))
a, b = {1, 2, 3}, {2, 3, 4}
print(a & b, a | b, a - b)`),
        o("Counter({'a': 3, 'n': 2, 'b': 1})"),
        o("[('a', 3)]"),
        o("[('b', 1), ('c', 2), ('a', 3)]"),
        o('{2, 3} {1, 2, 3, 4} {1}'),
        '## 3. Stack aur Queue',
        '**Stack ishara:** "matching brackets", "undo", "next greater", "nested structure", DFS ka iterative roop. **Queue ishara:** "level by level", "shortest path (unweighted)", "sliding window max" (deque), task scheduling.',
        c(`
from collections import deque
q = deque([1, 2, 3])
q.appendleft(0)
x = q.pop()
print(x, list(q))
stack = []
stack.append(1)
stack.append(2)
print(stack.pop(), stack)`),
        o('3 [0, 1, 2]'),
        o('2 [1]'),
        '`list.pop(0)` aur `list.insert(0, x)` `O(n)` hain. Queue ke liye hamesha `collections.deque`.',
        '## 4. Linked List',
        '**Ishara:** "pointers badlo", "reverse", "merge", "cycle", "O(1) insert/delete diye hue node par", LRU. **Tools:** dummy head, fast/slow pointers, reverse karna. Python me interview me node class di hoti hai.',
        '## 5. Heap / Priority Queue',
        '**Ishara:** "k-th largest/smallest", "top k", "merge k sorted", "hamesha sabse chhota/bada chahiye jab data aata rahe", "median" (do heaps), scheduling. Python `heapq` **min-heap** hai (max ke liye negative).',
        c(`
import heapq
h = [5, 1, 4]
heapq.heapify(h)
print(heapq.heappop(h), heapq.nlargest(2, [5, 1, 4, 9]))
from bisect import bisect_left, bisect_right
print(bisect_left([1, 3, 3, 5], 3), bisect_right([1, 3, 3, 5], 3))`),
        o('1 [9, 5]'),
        o('1 3'),
        '## 6. Tree aur BST',
        '**Ishara:** hierarchy, "left/right", "ancestor", "path sum", BST ho to sorted order aur `O(log n)` search. **Tools:** DFS (pre/in/post), BFS (level), recursion me `return value` se andar ki jaankari upar bhejna.',
        '## 7. Trie',
        '**Ishara:** "prefix", "autocomplete", "dictionary me words", "word search II". Har node ke `children` dict aur `is_end` flag.',
        '## 8. Graph',
        '**Ishara:** "nodes aur connections", "network", "dependencies", "grid" (har cell ek node), "shortest path", "kitne groups/islands". **Tools:** BFS (unweighted shortest), DFS (components, cycle), Dijkstra (weighted), topological sort (dependency order), Union-Find.',
        '## 9. Union-Find (DSU)',
        '**Ishara:** "kya do cheezein connected hain?", "kitne groups", edges dheere-dheere aate hain, Kruskal, cycle detection undirected.',
        c(`
class DSU:
    def __init__(self, n):
        self.p = list(range(n))
    def find(self, x):
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]
            x = self.p[x]
        return x
    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        self.p[ra] = rb
        return True
u = DSU(5)
u.union(0, 1)
u.union(3, 4)
u.union(1, 2)
print(u.find(0) == u.find(2), u.find(2) == u.find(3))`),
        o('True False'),
        g({ title: 'Problem ka ishara -> structure', n: [['p', 'Problem padho', 0, 1, 'client'], ['h', 'Dekha/ginti/pair -> Hash map', 1, 0, 'svc'], ['s', 'Nesting/next greater -> Stack', 1, 1, 'svc'], ['q', 'Level/shortest -> Queue (BFS)', 1, 2, 'svc'], ['k', 'Top k / min-max -> Heap', 2, 0, 'db'], ['t', 'Prefix -> Trie', 2, 1, 'db'], ['u', 'Groups / connected -> DSU', 2, 2, 'db']], e: [['p', 'h', ''], ['p', 's', ''], ['p', 'q', ''], ['h', 'k', ''], ['s', 't', ''], ['q', 'u', '']] }),
        '## Chunav ka tareeka (flow)',
        d(`
1. Input kya hai? (array, string, tree, graph, intervals, matrix)
2. Kaun si query baar-baar? (lookup, min/max, prefix, order, connectivity)
3. Us query ko O(1) / O(log n) kaun sa structure deta hai?
4. Space kitni lagegi aur kya chalega?
5. Ek structure kaafi nahi to DO jodo (RandomizedSet = hash + array, LRU = hash + linked list)
`),
        '## Python me tez reference',
        d(`
list           append/pop end O(1), insert(0) O(n), x in list O(n), sort() Timsort O(n log n)
dict / set     get/set/in O(1) average; dict ab insertion-ordered
deque          appendleft/popleft O(1)
heapq          min-heap; heappush/heappop O(log n); heapify O(n); nlargest(k)
bisect         bisect_left/right O(log n) sorted list par; insort O(n)
collections    Counter, defaultdict, OrderedDict, deque
str            immutable; s += x O(n) copy; "".join(parts) O(n)
`),
        '## Common galtiyan',
        '- Queue ke liye list ka `pop(0)` lagana.',
        '- Hash map ko ordered maan lena (sorted order chahiye to sort ya BST).',
        '- `x in list` ko `O(1)` samajhna.',
        '- Max-heap ke liye `heapq` me negative lagana bhool jana.',
        '- Pehle brute force bata ke bahut der baad structure badalna. Structure ka ishara pehle dhundho.',
      ],
      quiz: [
        ['"Pehle dekha hai kya" wale sawal me?', 'Hash set', 'Sorted list', 'Stack', 'Heap', 'In check O(1) average.'],
        ['Top k elements ke liye?', 'Heap', 'Stack', 'Trie', 'Union-Find', 'Size k ka heap O(n log k).'],
        ['Bracket matching kis se?', 'Stack', 'Queue', 'Heap', 'Hash set', 'Last open pehle band hona chahiye.'],
        ['Level by level traversal?', 'Queue (BFS)', 'Stack', 'Heap', 'Trie', 'Queue FIFO se level order milta hai.'],
        ['Prefix queries ke liye?', 'Trie', 'Heap', 'Stack', 'Deque', 'Har prefix ek path.'],
        ['Kaun se groups connected hain?', 'Union-Find', 'Stack', 'Trie', 'Heap', 'Union aur find ~ O(1).'],
        ['Python me queue ke liye?', 'collections.deque', 'list.pop(0)', 'heapq', 'set', 'deque me dono sire par O(1).'],
      ],
    },
    {
      id: 'm34l2', title: 'Must-Know Patterns: pehchano aur lagao', mins: 20,
      def: 'Interview problems repeat a small number of solution patterns (two pointers, sliding window, prefix sums, fast and slow pointers, binary search, monotonic stack, intervals, DFS/BFS, backtracking, dynamic programming, heaps, union-find, topological sort), and the skill is to map the wording of a problem to the pattern whose template then gives the algorithm and its complexity directly.',
      lines: [
        '## Pattern kya hai',
        'Naye sawal ko zero se nahi, **jaane-pehchane template** se hal karte hain. Yaad rakhne ka tareeka: **ishara (signal) -> pattern -> template -> complexity**. Ye lesson 15 patterns ka summary hai, har ek ka ishara aur ek chhota verified example. Poori detail unke apne lessons me hai.',
        '## 1. Two Pointers',
        'Ishara: **sorted array**, pair/triplet dhundho, palindrome, in-place compaction. Do pointer shuru aur aakhir se aate hain.',
        c(`
def two_sum_sorted(a, target):
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == target:
            return [l, r]
        if s < target:
            l += 1
        else:
            r -= 1
print(two_sum_sorted([1, 2, 4, 7, 11, 15], 15))`),
        o('[2, 4]'),
        '`O(n)`. Sorted hone se har step par ek pointer ko hatana safe hota hai.',
        '## 2. Sliding Window',
        'Ishara: **contiguous subarray/substring**, "longest/shortest with condition", fixed size `k`. Window ko aage badhao, sum ya count ko update karo (`O(1)`).',
        c(`
def max_sum_k(a, k):
    s, best = 0, float("-inf")
    for i, x in enumerate(a):
        s += x
        if i >= k:
            s -= a[i - k]
        if i >= k - 1:
            best = max(best, s)
    return best
print(max_sum_k([2, 1, 5, 1, 3, 2], 3))`),
        o('9'),
        '## 3. Prefix Sum',
        'Ishara: **range sum bar-bar**, "subarray sum = k". `prefix[i]` = pehle `i` elements ka sum. Range `[l, r)` ka sum = `prefix[r] - prefix[l]`.',
        c(`
a = [3, 1, 4, 1, 5, 9]
p = [0]
for x in a:
    p.append(p[-1] + x)
print(p, p[5] - p[2])`),
        o('[0, 3, 4, 8, 9, 14, 23] 10'),
        '## 4. Fast & Slow Pointers',
        'Ishara: **linked list me cycle**, beech ka node, "kth from end". Ek pointer 1 kadam, doosra 2 kadam; cycle ho to mil jaate hain. `O(n)` time, `O(1)` space.',
        '## 5. Binary Search (aur "answer par binary search")',
        'Ishara: **sorted ya monotonic**, "minimum jo condition satisfy kare". Answer ki range par binary search, condition check function ke saath.',
        c(`
def min_eating_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        hours = sum(-(-p // mid) for p in piles)
        if hours <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo
print(min_eating_speed([3, 6, 7, 11], 8), min_eating_speed([30, 11, 23, 4, 20], 5))`),
        o('4 30'),
        '`-(-p // mid)` ceiling division hai. `O(n log max)`.',
        '## 6. Monotonic Stack',
        'Ishara: **next greater/smaller element**, histogram, daily temperatures. Stack me indexes rakho jinke values ghat-te (ya badhte) hon; naya bada element aate hi pichhle chhote resolve ho jaate hain.',
        c(`
def next_greater(a):
    res, st = [-1] * len(a), []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            res[st.pop()] = x
        st.append(i)
    return res
print(next_greater([2, 1, 2, 4, 3]))`),
        o('[4, 2, 4, -1, -1]'),
        '## 7. Merge Intervals',
        'Ishara: **intervals**, overlap, meeting rooms. Start se sort karo, phir ek-ek ko aakhri merged se compare.',
        c(`
def merge(intervals):
    intervals.sort()
    out = []
    for s, e in intervals:
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out
print(merge([[1, 3], [8, 10], [2, 6], [15, 18]]))`),
        o('[[1, 6], [8, 10], [15, 18]]'),
        '## 8. DFS / BFS (tree, graph, grid)',
        'Ishara: **connected components, islands, shortest path (BFS), paths (DFS)**. Grid me har cell ek node.',
        c(`
def num_islands(g):
    R, C, n = len(g), len(g[0]), 0
    def dfs(r, c):
        if 0 <= r < R and 0 <= c < C and g[r][c] == 1:
            g[r][c] = 0
            dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1)
    for r in range(R):
        for c in range(C):
            if g[r][c] == 1:
                n += 1
                dfs(r, c)
    return n
print(num_islands([[1, 1, 0, 0], [0, 1, 0, 1], [0, 0, 0, 1], [1, 0, 0, 0]]))`),
        o('3'),
        '## 9. Backtracking',
        'Ishara: **sab combinations/permutations/subsets**, "saare valid arrangements". Choose, explore, un-choose.',
        c(`
def subsets(nums):
    res = [[]]
    for x in nums:
        res += [cur + [x] for cur in res]
    return res
print(subsets([1, 2, 3]))`),
        o('[[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]'),
        '## 10. Dynamic Programming',
        'Ishara: **optimal (min/max/count)**, overlapping subproblems, "kitne tareeke", choices har step par. State, transition, base case likho.',
        c(`
def max_subarray(a):
    cur = best = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best
print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))`),
        o('6'),
        '## 11 se 15 (sankshep)',
        d(`
11. Heap / Top K          "k-th largest", merge k lists, running median           heap O(n log k)
12. Union-Find            connected groups, Kruskal, redundant connection         ~O(alpha(n)) per op
13. Topological Sort      dependencies / prerequisites / build order              BFS (Kahn) O(V + E)
14. Trie                  prefix search, word dictionary                           O(L) per word
15. Bit Manipulation      single number, power of two, subsets as masks            XOR, shifts, masks
`),
        '## Pattern pehchanne ka cheat sheet',
        d(`
Sorted array + pair/triplet               -> Two Pointers (ya Binary Search)
Longest/shortest substring/subarray       -> Sliding Window
Subarray sum, range query                 -> Prefix Sum (+ hash map)
Linked list cycle / middle                -> Fast & Slow
"Minimum X such that condition"           -> Binary Search on Answer
Next greater / smaller                    -> Monotonic Stack
Intervals overlap / free time             -> Sort + Merge (ya Line Sweep)
Connected / shortest path / levels        -> BFS, DFS
All combinations / permutations           -> Backtracking
Min/max/count with choices                -> Dynamic Programming
Top k / k-th / merge k sorted             -> Heap
Groups join hote jaate hain               -> Union-Find
Dependencies / order                      -> Topological Sort
Prefix of words                           -> Trie
`),
        g({ title: 'Pattern chunne ka flow', n: [['p', 'Problem padho', 0, 1, 'client'], ['i', 'Input ka type|array / string / tree / graph', 1, 1, 'svc'], ['k', 'Keyword dhundho|longest, k-th, all, connected', 2, 1, 'hl'], ['t', 'Pattern ka template', 3, 0, 'db'], ['c', 'Complexity check|n ke hisaab se chalega?', 3, 2, 'ext']], e: [['p', 'i', ''], ['i', 'k', ''], ['k', 't', ''], ['k', 'c', 'n bada hai?'], ['c', 't', '']] }),
        '## Constraints se ishara',
        d(`
n <= 20            exponential chalega: backtracking, bitmask DP (2^n)
n <= 1000          O(n^2) chalega: DP, nested loops
n <= 10^5          O(n log n) ya O(n): sort, heap, binary search, two pointers
n <= 10^6 ya zyada O(n) ya O(log n)
Matrix 50 x 50     DFS/BFS/DP theek
`),
        '## Practice ka tareeka',
        '- Har pattern ke **3 sawal** khud likh ke hal karo (easy, medium, ek tricky).',
        '- Hal hone ke baad likho: "ishara kya tha? pattern kaun sa? complexity?"',
        '- Ek sawal 20 minute me na ho to solution padho, phir **next din dobara** khud likho (spaced repetition).',
        '## Common galtiyan',
        '- Pattern pehle chun ke problem ko us me zabardasti fit karna. Constraints aur input dekho.',
        '- Sliding window aur two pointers ko mix kar dena (window contiguous hoti hai, two pointers me pair ka sambandh).',
        '- Binary search me `lo/hi` update galat rakhna (infinite loop).',
        '- Backtracking me un-choose bhool jana.',
        '- DP ka base case aur state pehle na likhna.',
      ],
      quiz: [
        ['Sorted array me pair sum target?', 'Two pointers', 'Sliding window', 'Stack', 'Trie', 'Dono sire se, sum ke hisaab se ek pointer hilao.'],
        ['Longest substring with condition?', 'Sliding window', 'Binary search', 'Heap', 'DSU', 'Contiguous range ko expand/shrink.'],
        ['Next greater element?', 'Monotonic stack', 'Heap', 'Queue', 'Hash map', 'Stack se ek hi pass me.'],
        ['"Minimum speed/capacity jo condition satisfy kare"?', 'Binary search on answer', 'DP', 'Backtracking', 'Greedy only', 'Monotonic condition par binary search.'],
        ['Saare subsets/permutations?', 'Backtracking', 'Two pointers', 'Binary search', 'Prefix sum', 'Choose, explore, un-choose.'],
        ['n <= 20 se kya ishara?', 'Exponential (backtracking / bitmask)', 'O(log n) hi', 'Hash map', 'Trie', '2^20 ~ 10^6 chalta hai.'],
        ['Prerequisites / dependencies?', 'Topological sort', 'Sliding window', 'Heap', 'Prefix sum', 'DAG me valid order.'],
      ],
    },
  ],
};
