import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

export default {
  id: 'm14',
  title: 'Advanced structures aur interview strategy',
  blurb: 'Trie, Union-Find, Fenwick/Segment tree aur interview ke liye practice plan.',
  lessons: [
    {
      id: 'm14l1', title: 'Trie: prefix tree', mins: 12,
      def: 'A trie stores strings character by character in a tree so that insert, search and prefix queries take O(L) time for a word of length L, independent of how many words are stored.',
      lines: [
        '## Kyu trie',
        'Autocomplete, spell checker, "is prefix ke saare words": hash set me prefix search ke liye har word dekhna padta hai. **Trie** me har node ek character hai; root se ek raasta ek word/prefix batata hai. Operations **O(L)** (L = word ki length), chahe lakhon words store hon.',
        g({ title: 'Trie: app, apple, apt', n: [['r', 'root', 0, 1, 'client'], ['a', 'a', 1, 1, 'svc'], ['p', 'p', 2, 1, 'svc'], ['p2', 'p (app)', 3, 0, 'hl'], ['t', 't (apt)', 3, 2, 'hl'], ['l', 'l - e (apple)', 4, 0, 'svc']], e: [['r', 'a', ''], ['a', 'p', ''], ['p', 'p2', ''], ['p', 't', ''], ['p2', 'l', '']] }),
        c(`
class Trie:
    def __init__(self):
        self.root = {}
    def insert(self, w):
        node = self.root
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = True                   # word yahan khatam hota hai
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
print(t.words("ap"))`),
        o("True False True\n['app', 'apple', 'apt']"),
        '`"ap"` search me False kyunki "ap" khud koi word nahi (end marker `$` nahi), par starts_with True.',
        '## Complexity aur trade-off',
        '- Insert/search/prefix: **O(L)**. Space: worst case O(total characters x alphabet) agar dict ki jagah array(26) use ho.',
        '- Hash set se search O(L) (hash nikalne me) par **prefix** query nahi hoti. Trie me prefix natural hai.',
        '## Kahan aata hai',
        '- Autocomplete / search suggestions, spell check, IP routing (longest prefix match).',
        '- **Word Search II** (grid me kai words): trie banao aur DFS ke saath trie me chalo, jaise hi prefix trie me na ho prune karo.',
        '- Maximum XOR of two numbers (binary trie).',
      ],
      quiz: [
        ['Trie me search ki complexity?', 'O(L), L = word length', 'O(n) words ki ginti', 'O(log n)', 'O(1) hamesha', 'Har character par ek step neeche.'],
        ['Trie kis query ke liye khaas hai?', 'Prefix search/autocomplete', 'Range sum', 'Shortest path', 'Sorting numbers', 'Common prefix wale words ek hi path share karte hain.'],
        ['End marker `$` kyu?', 'Word yahan khatam hota hai ye batane ke liye', 'Memory bachane ke liye', 'Sorting ke liye', 'Koi reason nahi', 'Warna "app" aur "ap" (prefix) me farak nahi pata chalta.'],
        ['Trie ka downside?', 'Memory zyada lag sakti hai', 'Slow search', 'Sort nahi ho sakta', 'Prefix nahi milta', 'Har character ke liye node/pointer.'],
      ],
    },
    {
      id: 'm14l2', title: 'Union-Find (Disjoint Set)', mins: 13,
      def: 'Union-Find keeps elements in disjoint sets with find (which set) and union (merge sets) operations that run in near-constant amortized time with path compression and union by size; it detects cycles and connected components.',
      lines: [
        '## Problem',
        'Dosti ke relations aate rahte hain ("A aur B dost", "B aur C dost"). Baar-baar poochna hai "kya A aur C ek hi group me hain?" aur "kitne groups hain?". Har baar BFS chalana mehnga hai. **Union-Find** ye dono kaam almost O(1) me karta hai.',
        '## Idea',
        'Har group ka ek **representative (root)** hota hai. `parent[x]` = x ka parent; root ka parent wo khud. **find(x)** root tak chalta hai. **union(a, b)** ek root ko doosre ke neeche laga deta hai. Do optimizations: **path compression** (find me chalte hue sab ko seedha root se jod do) aur **union by size** (chhota tree bade ke neeche).',
        c(`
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
        if ra == rb: return False                # pehle se ek hi group
        if self.size[ra] < self.size[rb]: ra, rb = rb, ra
        self.p[rb] = ra; self.size[ra] += self.size[rb]
        self.count -= 1
        return True

d = DSU(6)
d.union(0, 1); d.union(1, 2); d.union(3, 4)
print(d.count, d.find(0) == d.find(2), d.find(2) == d.find(3))`),
        o('3 True False'),
        '6 nodes me 3 unions (har successful union se group 1 kam): 6 - 3 = **3 groups** (`{0,1,2}`, `{3,4}`, `{5}`). Amortized cost **O(alpha(n))**, jo practically constant hai.',
        '## Redundant Connection (cycle wali edge)',
        'Tree me ek extra edge judi hai. Wo edge dhoondho jo cycle banati hai. Edges ek-ek karke union karo; jis edge par union False aaye (dono pehle se connected) wahi cycle wali edge hai.',
        c(`
def redundant(edges):
    d = DSU(len(edges) + 1)
    for a, b in edges:
        if not d.union(a, b):
            return [a, b]
print(redundant([[1, 2], [1, 3], [2, 3]]))`),
        o('[2, 3]'),
        '(Upar wale `DSU` class ko saath me rakhkar chalao.) Ye wahi union-find hai jo **Kruskal MST** me cycle check karta hai: edges ko weight se sort karo, jo cycle na banaye use lo.',
        '## Kab use karo',
        '- Dynamic connectivity (edges aate jaate hain, baar-baar connectivity poochni hai).',
        '- Components ginna, accounts merge, number of provinces, Kruskal.',
        '- Agar graph static ho aur ek hi baar components chahiye, to DFS/BFS bhi kaafi hai.',
      ],
      quiz: [
        ['Union-Find ke do main operations?', 'find aur union', 'push aur pop', 'insert aur delete', 'enqueue aur dequeue', 'Kaun sa set aur do sets ko jodna.'],
        ['Path compression kya karta hai?', 'find ke dauran nodes ko seedha root se jodta hai', 'Tree ko sort karta hai', 'Nodes delete karta hai', 'Heap banata hai', 'Isse aage ki find tez ho jati hain.'],
        ['`union` False return kare to?', 'Dono pehle se ek hi group me hain (cycle)', 'Error', 'Group hat gaya', 'Size 0', 'Redundant edge ka sanket.'],
        ['Kruskal me union-find kyu?', 'Cycle check ke liye', 'Sorting ke liye', 'Heap ke liye', 'Shortest path ke liye', 'Edge cycle banayegi ya nahi, uske liye.'],
      ],
    },
    {
      id: 'm14l3', title: 'Fenwick tree aur segment tree: range queries', mins: 12,
      def: 'Fenwick and segment trees answer range-sum (or min/max) queries and point updates in O(log n), improving on the O(n) update of prefix sums or O(n) query of a plain array.',
      lines: [
        '## Problem: queries + updates',
        'Prefix sum array se range sum O(1) milta hai, par ek element badalne par poora prefix array dobara banana O(n). Plain array me update O(1) par range sum O(n). Dono ek saath tez chahiye to **Fenwick (BIT)** ya **segment tree**: dono **O(log n)**.',
        '## Fenwick tree (Binary Indexed Tree)',
        'Ek chhota array jisme har index kuch range ka partial sum rakhta hai. Trick: index ka **lowest set bit** (`i & -i`) batata hai ki wo kitne elements cover karta hai. Update me `i += i & -i` aur query me `i -= i & -i` chalte hain. Code bahut chhota hai, isliye interview me favourite.',
        c(`
class Fenwick:
    def __init__(self, n): self.t = [0] * (n + 1)
    def add(self, i, d):                      # 1-indexed
        while i < len(self.t):
            self.t[i] += d; i += i & -i
    def sum(self, i):                         # 1..i ka sum
        s = 0
        while i > 0:
            s += self.t[i]; i -= i & -i
        return s

f = Fenwick(5)
for i, v in enumerate([3, 2, -1, 6, 5], 1): f.add(i, v)
print(f.sum(3), f.sum(5))
f.add(2, 5)                                   # a[2] me +5
print(f.sum(3), f.sum(5) - f.sum(1))`),
        o('4 15\n9 17'),
        'Range [l, r] = `sum(r) - sum(l - 1)`. Build O(n log n), update/query **O(log n)**, space O(n).',
        '## Segment tree',
        'Ek tree jisme har node array ke ek range ka answer (sum, min, max, gcd) rakhta hai; root poora array, children uske do aadhe. Query aur point update **O(log n)**. Fenwick sirf invertible cheezon (sum) ke liye aasaan hai; **min/max** jaisi queries ke liye segment tree chahiye. **Lazy propagation** se range update bhi O(log n).',
        g({ title: 'Segment tree (sum) for [3, 2, -1, 6]', n: [['r', '[0..3]|sum 10', 1, 0, 'hl'], ['a', '[0..1]|sum 5', 0, 1, 'svc'], ['b', '[2..3]|sum 5', 2, 1, 'svc'], ['c', '3', 0, 2, 'cache'], ['d', '2', 1, 2, 'cache'], ['e', '-1', 2, 2, 'cache'], ['f', '6', 3, 2, 'cache']], e: [['r', 'a', ''], ['r', 'b', ''], ['a', 'c', ''], ['a', 'd', ''], ['b', 'e', ''], ['b', 'f', '']] }),
        '## Kab kya',
        '- Sirf prefix/range sum + point update: **Fenwick**.',
        '- Range min/max, ya range update: **segment tree**.',
        '- Updates nahi hain: plain **prefix sum** / sparse table.',
      ],
      quiz: [
        ['Fenwick tree ki query/update complexity?', 'O(log n)', 'O(1)', 'O(n)', 'O(n log n)', 'Har step index ka lowest bit add/subtract hota hai.'],
        ['Prefix sum array ka downside?', 'Update par O(n) rebuild', 'Query slow', 'Sorted chahiye', 'Extra heap', 'Ek element badalne par aage ke saare prefixes badalte hain.'],
        ['Range min query + update ke liye?', 'Segment tree', 'Fenwick (sum)', 'Stack', 'Queue', 'Min invertible nahi hota, segment tree chalta hai.'],
        ['`i & -i` kya deta hai?', 'Lowest set bit', 'Highest bit', 'Parity', 'Negation', 'Fenwick me ye jump size batata hai.'],
      ],
    },
    {
      id: 'm14l4', title: 'Interview ki taiyari: 8-week plan aur aadatein', mins: 10,
      def: 'Interview readiness comes from pattern practice, not volume: learn each pattern, solve a few problems per pattern, review mistakes, and rehearse explaining your approach and complexity aloud.',
      lines: [
        '## Course khatam, ab practice',
        'Tumne har major data structure aur pattern dekh liya. Ab asli seekhna **khud problems solve karne** se hoga. Quantity se zyada **pattern** par dhyan do: har pattern ke 5-8 problems, har galti ka note.',
        '## 8 hafte ka plan (roz 1-2 ghante)',
        '- **Week 1:** arrays, strings, hash map (two sum, group anagrams, longest unique substring).',
        '- **Week 2:** two pointers, sliding window, prefix sum (3Sum, container, subarray sum k).',
        '- **Week 3:** linked list, stack, queue (reverse, cycle, valid parentheses, daily temperatures).',
        '- **Week 4:** recursion, backtracking, binary search (subsets, permutations, search rotated, koko).',
        '- **Week 5:** trees (traversals, LCA, validate BST, level order, diameter).',
        '- **Week 6:** graphs (islands, BFS shortest path, course schedule, Dijkstra).',
        '- **Week 7:** DP (stairs, robber, coin change, LCS, knapsack, LIS), heap (top K, median).',
        '- **Week 8:** mock interviews (is app ke DSA mock rounds), revision, weak topics.',
        '## Har problem par ye routine',
        '1. 15-20 minute khud try karo (kagaz par examples, brute force).',
        '2. Atak jao to **hint** dekho, solution nahi. Phir 10 min aur try.',
        '3. Solve hone ke baad complexity likho aur **doosra tareeka** dekho.',
        '4. Wahi problem **3 din baad dobara** bina dekhe solve karo (spaced repetition; is app ke Revise today se).',
        '## Interview me kaise bolo',
        '- Clarify: input, constraints, edge cases. Examples dohrao.',
        '- Brute force + complexity batao, phir optimise ka idea (kaun sa pattern).',
        '- Code likhte hue bolte raho. Naming saaf, helper functions.',
        '- Dry run ek chhote example par, edge cases test karo, final complexity batao.',
        '## Common galtiyan',
        '- Seedha code, bina soche. Edge cases bhoolna (khali, ek element, duplicates).',
        '- Off-by-one (range, mid), mutable default arguments, list copy bhoolna.',
        '- Sirf solutions padhna, khud na likhna. Seekhna tab hota hai jab tum atakte ho.',
        '## Ab kya kare',
        'Final exam do, phir app ke **DSA mock rounds** (timed) try karo, aur chapters ke practice problems solve karke "solved" mark karo. Interview section ke 19 categories se concepts ki revision karo.',
        '> Consistency > intensity. Roz 1 problem, 100 din = 100 problems aur pakke patterns.',
      ],
      quiz: [
        ['Interview prep me sabse zyada kya kaam aata hai?', 'Pattern-wise practice aur galtiyon ka review', 'Sirf bahut saare solutions padhna', 'Sirf hard problems', 'Ratta lagana', 'Patterns naye sawalon par bhi lagte hain.'],
        ['Atak jaane par pehle kya karna chahiye?', 'Hint dekhna, seedha solution nahi', 'Seedha solution padhna', 'Problem chhod dena', 'Code copy karna', 'Dimag ko kaam par rakhta hai aur seekhna gehra hota hai.'],
        ['Same problem dobara kab solve karni chahiye?', '2-3 din baad bina dekhe', 'Kabhi nahi', 'Usi minute', 'Ek saal baad', 'Spaced repetition yaad ko pakka karta hai.'],
        ['Interview me code se pehle kya bolna chahiye?', 'Approach aur complexity', 'Kuch nahi', 'Sirf code ki language', 'Apni salary', 'Interviewer soch dekhna chahta hai.'],
      ],
    },
  ],
};
