import { c, d, g } from '../../../deep/h.js';

// English version of module m14. Positional: order = tools/en-dump.mjs m14. null = keep original.
export default [
  /* 0 */ 'Advanced structures and interview strategy',
  /* 1 */ 'Trie, Union-Find, Fenwick/Segment tree and a practice plan for interviews.',
  /* 2 */ '## Precise definition',
  /* 3 */ '- **Trie (prefix tree):** a tree where **every edge is a character**; the path from the root to a node is a prefix. The `is_end` flag on a node says that a complete word ends here.',
  /* 4 */ '## Why a trie',
  /* 5 */ 'Autocomplete, spell checker, "all words with this prefix": with a hash set you have to scan every word for a prefix search. In a **trie** every node is a character; one path from the root spells a word/prefix. Operations are **O(L)** (L = word length), even with millions of words stored.',
  /* 6 */ c(`
class Trie:
    def __init__(self):
        self.root = {}
    def insert(self, w):
        node = self.root
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = True                   # a word ends here
    def _find(self, s):
        node = self.root
        for ch in s:
            if ch not in node: return None
            node = node[ch]
        return node
    def search(self, w):
        n = self._find(w)
        return bool(n and "$" in n)
    def starts_with(self, p):
        return self._find(p) is not None
    def words(self, p):                    # autocomplete
        out = []
        def dfs(node, path):
            if "$" in node: out.append(path)
            for ch in sorted(k for k in node if k != "$"):
                dfs(node[ch], path + ch)
        n = self._find(p)
        if n: dfs(n, p)
        return out

t = Trie()
for w in ["apple", "app", "apt"]: t.insert(w)
print(t.search("app"), t.search("ap"), t.starts_with("ap"))
print(t.words("ap"))
`),
  /* 7 */ 'Searching `"ap"` gives False because "ap" itself is not a word (no end marker `$`), but starts_with is True.',
  /* 8 */ '## Complexity and trade-offs',
  /* 9 */ '- Insert/search/prefix: **O(L)**. Space: worst case O(total characters x alphabet) if you use an array(26) instead of a dict.',
  /* 10 */ '- A hash set search is O(L) (to compute the hash) but there is no **prefix** query. In a trie the prefix is natural.',
  /* 11 */ '## Where it appears',
  /* 12 */ '- **Word Search II** (many words in a grid): build a trie and walk the trie along with DFS; prune as soon as the prefix is not in the trie.',
  /* 13 */ '## Dry run: insert "cat", "car" and queries',
  /* 14 */ g({ title: 'Trie: cat and car', n: [['r', 'root', 0, 1, 'client'], ['c', 'c', 1, 1, 'svc'], ['a', 'a', 2, 1, 'svc'], ['t', 't (end)', 3, 0, 'db'], ['r2', 'r (end)', 3, 2, 'db']], e: [['r', 'c', ''], ['c', 'a', ''], ['a', 't', ''], ['a', 'r2', '']] }),
  /* 15 */ d(`
insert "cat": created nodes c, a, t, is_end = True on t
insert "car": found old c, a; r is new, is_end = True on r

search("car")     reached c a r, is_end True  -> True
search("ca")      reached c a, is_end False   -> False (a prefix, not a word)
startsWith("ca")  reached c a                 -> True
search("cap")     no child for 'p'            -> False
`),
  /* 16 */ '## Common mistakes',
  /* 17 */ '- The difference between `search` and `startsWith`: search checks `is_end`.',
  /* 18 */ '- Memory: a 26-size array in every node vs a dict. For a small alphabet a dict takes less space.',
  /* 19 */ 'Always O(1)',
  /* 20 */ 'One step down for every character.',
  /* 21 */ 'Which query is a trie especially good for?',
  /* 22 */ 'Words with a common prefix share one path.',
  /* 23 */ 'Why the end marker `$`?',
  /* 24 */ 'To tell that a word ends here',
  /* 25 */ 'To save memory',
  /* 26 */ 'For sorting',
  /* 27 */ 'No reason',
  /* 28 */ 'Otherwise you cannot tell "app" from the prefix "ap".',
  /* 29 */ 'It can use more memory',
  /* 30 */ 'It cannot be sorted',
  /* 31 */ 'Prefix is not found',
  /* 32 */ 'A node/pointer for every character.',
  /* 33 */ '## Precise definition',
  /* 34 */ '- **Union-Find (DSU):** tracks **disjoint sets** of elements. `find(x)` = the representative (root) of the set, `union(a, b)` = joining two sets.',
  /* 35 */ '- With **path compression** (link nodes straight to the root during find) and **union by rank/size** it is amortized **~O(1)** (inverse Ackermann).',
  /* 36 */ '- Uses: connected components, cycle detection (undirected), Kruskal MST, "are a and b connected".',
  /* 37 */ 'Friendship relations keep arriving ("A and B are friends", "B and C are friends"). You repeatedly ask "are A and C in the same group?" and "how many groups are there?". Running BFS every time is expensive. **Union-Find** does both in almost O(1).',
  /* 38 */ 'Every group has one **representative (root)**. `parent[x]` = the parent of x; the root\'s parent is itself. **find(x)** walks up to the root. **union(a, b)** attaches one root under the other. Two optimizations: **path compression** (while walking in find, link everything straight to the root) and **union by size** (the smaller tree goes under the larger).',
  /* 39 */ c(`
class DSU:
    def __init__(self, n):
        self.p = list(range(n)); self.size = [1] * n; self.count = n
    def find(self, x):
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]       # path compression
            x = self.p[x]
        return x
    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False                # already one group
        if self.size[ra] < self.size[rb]: ra, rb = rb, ra
        self.p[rb] = ra; self.size[ra] += self.size[rb]
        self.count -= 1
        return True

d = DSU(6)
d.union(0, 1); d.union(1, 2); d.union(3, 4)
print(d.count, d.find(0) == d.find(2), d.find(2) == d.find(3))
`),
  /* 40 */ '3 unions in 6 nodes (each successful union removes one group): 6 - 3 = **3 groups** (`{0,1,2}`, `{3,4}`, `{5}`). The amortized cost is **O(alpha(n))**, practically constant.',
  /* 41 */ 'One extra edge has been added to a tree. Find the edge that creates the cycle. Union the edges one by one; the edge whose union returns False (both already connected) is the cycle edge.',
  /* 42 */ '(Run it together with the `DSU` class above.) This is the same union-find that does the cycle check in **Kruskal MST**: sort the edges by weight and take each one that does not form a cycle.',
  /* 43 */ '## When to use',
  /* 44 */ '- Dynamic connectivity (edges keep arriving, and you repeatedly ask about connectivity).',
  /* 45 */ '- If the graph is static and you need the components only once, DFS/BFS is enough too.',
  /* 46 */ d(`
start: parent = [0, 1, 2, 3, 4]      components = 5
union(0,1): find(0)=0, find(1)=1 different -> parent[1] = 0        parent=[0,0,2,3,4]   comps=4
union(1,2): find(1)=0, find(2)=2 different -> parent[2] = 0        parent=[0,0,0,3,4]   comps=3
union(3,4): find(3)=3, find(4)=4 different -> parent[4] = 3        parent=[0,0,0,3,3]   comps=2
find(2) = 0 ,  connected(2, 4)?  0 != 3  -> False
union(2,4): find 0 and 3 -> parent[3] = 0                          comps=1
If find(a) == find(b) the edge in union forms a cycle.
`),
  /* 47 */ '## Common mistakes',
  /* 48 */ '- Before a union compare the roots of both (not the nodes).',
  /* 49 */ 'find and union',
  /* 50 */ 'push and pop',
  /* 51 */ 'insert and delete',
  /* 52 */ 'enqueue and dequeue',
  /* 53 */ 'Which set it is, and joining two sets.',
  /* 54 */ 'What does path compression do?',
  /* 55 */ 'Links nodes straight to the root during find',
  /* 56 */ 'Sorts the tree',
  /* 57 */ 'Deletes nodes',
  /* 58 */ 'Builds a heap',
  /* 59 */ 'It makes later finds faster.',
  /* 60 */ 'Both are already in one group (a cycle)',
  /* 61 */ 'Why union-find in Kruskal?',
  /* 62 */ 'For the cycle check',
  /* 63 */ 'For sorting',
  /* 64 */ 'For the heap',
  /* 65 */ 'For shortest path',
  /* 66 */ 'To decide whether an edge would form a cycle.',
  /* 67 */ 'Fenwick tree and segment tree: range queries',
  /* 68 */ '## Precise definition',
  /* 69 */ '- **Range query problem:** repeated "sum/min of l..r" and "update i" on an array. A prefix sum breaks on updates.',
  /* 70 */ '- **Fenwick tree (BIT):** prefix sum and point update both **O(log n)**, with short code. **Segment tree:** range query/update O(log n) for any associative operation (sum, min, max, gcd).',
  /* 71 */ '- Fenwick is **1-based**; `i & -i` gives the lowest set bit (the length of that node\'s range).',
  /* 72 */ 'A prefix sum array gives a range sum in O(1), but changing one element means rebuilding the whole prefix array in O(n). A plain array has O(1) update but O(n) range sum. If you need both fast, use a **Fenwick (BIT)** or **segment tree**: both **O(log n)**.',
  /* 73 */ 'A small array where each index holds the partial sum of some range. The trick: the **lowest set bit** of the index (`i & -i`) says how many elements it covers. Update runs `i += i & -i` and query runs `i -= i & -i`. The code is very short, which is why it is an interview favourite.',
  /* 74 */ 'A tree where every node stores the answer (sum, min, max, gcd) for a range of the array; the root is the whole array, the children are its two halves. Query and point update are **O(log n)**. Fenwick is easy only for invertible things (sum); for queries like **min/max** you need a segment tree. **Lazy propagation** makes range updates O(log n) too.',
  /* 75 */ '## What to use when',
  /* 76 */ '- Only prefix/range sum + point update: **Fenwick**.',
  /* 77 */ '- No updates: a plain **prefix sum** / sparse table.',
  /* 78 */ d(`
tree[1] = a1             = 1
tree[2] = a1 + a2        = 3
tree[3] = a3             = 3
tree[4] = a1+a2+a3+a4    = 10
tree[5] = a5             = 5

prefix(5): i=5 (101b) -> tree[5]=5, i -= i&-i -> 4 -> tree[4]=10, i -> 0     = 15
prefix(3): i=3 (011b) -> tree[3]=3, i -> 2 -> tree[2]=3, i -> 0              = 6
sum(2..4) = prefix(4) - prefix(1) = 10 - 1 = 9   (2+3+4)

update(i, +delta): i = 3: tree[3], then i += i&-i -> 4: tree[4], then 8 (beyond n) stop
`),
  /* 79 */ '## Common mistakes',
  /* 80 */ '- Fenwick is 1-based; add `+1` when connecting it to a 0-based array.',
  /* 81 */ '- If you need range min/max or a lazy range update use a segment tree; Fenwick is natural only for invertible operations (sum).',
  /* 82 */ 'Every step adds/subtracts the lowest bit of the index.',
  /* 83 */ 'Needs it sorted',
  /* 84 */ 'Changing one element changes all the prefixes after it.',
  /* 85 */ 'For range min query + update?',
  /* 86 */ 'Min is not invertible; a segment tree works.',
  /* 87 */ 'What does `i & -i` give?',
  /* 88 */ 'In a Fenwick tree it gives the jump size.',
  /* 89 */ 'Interview preparation: an 8-week plan and habits',
  /* 90 */ '## Precise definition',
  /* 91 */ '- **Structure of an interview answer:** (1) restate the problem and ask about edge cases, (2) state the brute force and its complexity, (3) optimize (recognise the pattern), (4) code, (5) **dry run** on your own example, (6) state the complexity.',
  /* 92 */ '- **Pattern recognition:** sorted + pair = two pointers; subarray/substring = sliding window or prefix sum + hash; "k-th / top k" = heap; "shortest / level" = BFS; "all combinations" = backtracking; "min/max over choices with repeats" = DP; "dependencies" = topological sort; "connected" = DFS/BFS/Union-Find.',
  /* 93 */ '## Course finished, now practice',
  /* 94 */ 'You have seen every major data structure and pattern. Now the real learning will come from **solving problems yourself**. Focus on **patterns** more than quantity: 5-8 problems for each pattern, and a note for every mistake.',
  /* 95 */ '## This routine for every problem',
  /* 96 */ '1. Try on your own for 15-20 minutes (examples on paper, brute force).',
  /* 97 */ '2. If you get stuck, look at a **hint**, not the solution. Then try 10 more minutes.',
  /* 98 */ '3. After solving, write the complexity and look at a **second approach**.',
  /* 99 */ '4. Solve the same problem **again after 3 days** without looking (spaced repetition; use this app\'s Revise today).',
  /* 100 */ '## What to say in an interview',
  /* 101 */ '- State the brute force + its complexity, then the idea to optimize (which pattern).',
  /* 102 */ '- Keep talking while you code. Clean naming, helper functions.',
  /* 103 */ '- Dry run on a small example, test edge cases, state the final complexity.',
  /* 104 */ '## Common mistakes',
  /* 105 */ '- Coding straight away without thinking. Forgetting edge cases (empty, one element, duplicates).',
  /* 106 */ '- Only reading solutions and not writing them yourself. Learning happens when you get stuck.',
  /* 107 */ '## What to do next',
  /* 108 */ 'Take the final exam, then try the app\'s **DSA mock rounds** (timed), and mark chapter practice problems as "solved". Revise concepts from the 19 categories of the Interview section.',
  /* 109 */ '> Consistency > intensity. 1 problem a day for 100 days = 100 problems and solid patterns.',
  /* 110 */ 'What helps most in interview preparation?',
  /* 111 */ 'Pattern-wise practice and reviewing mistakes',
  /* 112 */ 'Only reading lots of solutions',
  /* 113 */ 'Only hard problems',
  /* 114 */ 'Patterns apply to new problems too.',
  /* 115 */ 'What should you do first when stuck?',
  /* 116 */ 'Look at a hint, not the solution directly',
  /* 117 */ 'Read the solution directly',
  /* 118 */ 'Give up on the problem',
  /* 119 */ 'Copy the code',
  /* 120 */ 'It keeps the brain working and the learning gets deeper.',
  /* 121 */ 'When should you solve the same problem again?',
  /* 122 */ 'Never',
  /* 123 */ 'Spaced repetition makes memory solid.',
  /* 124 */ 'What should you say before coding in an interview?',
  /* 125 */ 'The approach and the complexity',
  /* 126 */ 'Nothing',
  /* 127 */ 'Only the programming language',
  /* 128 */ 'Your salary',
  /* 129 */ 'The interviewer wants to see your thinking.',
];
