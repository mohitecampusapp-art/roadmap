import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm23',
  title: 'Advanced DP: tree, bitmask, digit aur probability',
  blurb: 'Tree par DP, subsets ko bitmask me rakhna, digit by digit counting aur probability/expected value.',
  lessons: [
    {
      id: 'm23l1', title: 'Tree DP: subtree ke jawab se parent ka jawab', mins: 16,
      def: 'Tree DP computes, for every node, the best result for its subtree from the results of its children (usually via a post-order DFS that returns a small tuple such as take/skip), then combines them at the parent, in O(n) time with recursion-depth space.',
      lines: [
        '## Idea: bachhon ka jawab, phir parent ka',
        'Tree me har node ke neeche ek **subtree** hota hai. Tree DP me hum har node ke liye us **subtree ka answer** nikalte hain, aur wo answer **uske bachhon ke answers se** banta hai. Isliye DFS **postorder** me chalta hai: pehle bachhe, phir parent. Ye DP ka wahi sochne ka tareeka hai, bas "array ke index" ki jagah "tree ke node" par.',
        d(`
        node
       /    \\
   left     right        pehle left aur right ke jawab aate hain
   (subtree) (subtree)   phir node unhe mila kar apna jawab banata hai
dfs(node) -> (jawab agar node ko LE, jawab agar node ko CHHODO)
`),
        g({ title: 'Tree DP ka flow', n: [['a', 'dfs(left)|(take, skip)', 0, 0, 'svc'], ['b', 'dfs(right)|(take, skip)', 0, 1, 'svc'], ['c', 'Parent par combine|take/skip nikalo', 1, 0, 'hl'], ['d', 'return tuple parent ko', 2, 0, 'db']], e: [['a', 'c', ''], ['b', 'c', ''], ['c', 'd', '']] }),
        '## Example 1: House Robber III',
        'Ghar ek binary tree me hain. **Agar kisi ghar ko looto to uske seedhe bachhon ko nahi loot sakte.** Max paisa? Har node ke liye do answer return karo: **(take, skip)**.',
        d(`
take = node.val + left_skip + right_skip        (is ghar ko loota, bachhe nahi)
skip = max(left_take, left_skip)
     + max(right_take, right_skip)               (is ghar ko chhoda, bachhe jo chahe)
`),
        c(`
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def rob(root):
    def dfs(node):
        if not node:
            return 0, 0
        l_take, l_skip = dfs(node.left)
        r_take, r_skip = dfs(node.right)
        take = node.val + l_skip + r_skip
        skip = max(l_take, l_skip) + max(r_take, r_skip)
        return take, skip
    return max(dfs(root))

t = TreeNode(3, TreeNode(2, None, TreeNode(3)), TreeNode(3, None, TreeNode(1)))
print(rob(t))`),
        o('7'),
        d(`
tree:      3
          / \\
         2   3
          \\   \\
           3   1

Neeche se upar (har node: (take, skip)):
 leaf 3 (2 ka bachha)    : (3, 0)
 node 2 (right = leaf 3) : take = 2 + 0 = 2 ; skip = max(3, 0) = 3   -> (2, 3)
 leaf 1                  : (1, 0)
 node 3 (right = leaf 1) : take = 3 + 0 = 3 ; skip = max(1, 0) = 1   -> (3, 1)
 root 3: take = 3 + left_skip(3) + right_skip(1) = 7
         skip = max(2, 3) + max(3, 1) = 3 + 3 = 6
Jawab max(7, 6) = 7   (root 3 + left-child ke child 3 + right-child ke child 1)
`),
        'Wahi do-state wala idea State Machine DP jaisa hai, bas "agla step" ki jagah "bachhe".',
        '## Example 2: Binary Tree Maximum Path Sum',
        'Path kisi bhi node se shuru aur kisi bhi par khatam, par **ek hi raasta** (kisi node par kinara mod sakta hai, shaakha nahi). Har node par do alag cheezein:',
        d(`
1) node ko TOP maan ke bana sakne wala best path = val + best_left_down + best_right_down
   (isse GLOBAL answer update karo)
2) parent ko dene wala sirf EK taraf ka gain = val + max(best_left_down, best_right_down)
   (parent ke liye ek hi shaakha chal sakti hai, isliye return ye)
Negative gain ko 0 kar do (kharab hissa chhod do).
`),
        c(`
def max_path_sum(root):
    best = float("-inf")
    def gain(node):
        nonlocal best
        if not node:
            return 0
        l = max(gain(node.left), 0)
        r = max(gain(node.right), 0)
        best = max(best, node.val + l + r)       # is node ko top maanke
        return node.val + max(l, r)              # parent ko ek taraf ka
    gain(root)
    return best
t2 = TreeNode(-10, TreeNode(9), TreeNode(20, TreeNode(15), TreeNode(7)))
print(max_path_sum(t2))`),
        o('42'),
        'Jawab 42 = `15 + 20 + 7` (node 20 top par). Root `-10` kabhi use nahi hua, kyunki wo negative hai. Ye **global answer + return value alag** wala pattern bahut sawalon me aata hai (diameter, longest path, longest univalue path).',
        '## Example 3: General tree (adjacency list) par subtree size',
        'Tree kabhi edge list me milta hai, binary nahi. Wahi DP chalta hai, bas **parent track** karo, wapas wahi na chala jaye.',
        c(`
def subtree_sizes(n, edges, root=0):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    size = [1] * n
    def dfs(u, parent):
        for v in adj[u]:
            if v != parent:
                dfs(v, u)
                size[u] += size[v]
    dfs(root, -1)
    return size
print(subtree_sizes(5, [(0, 1), (0, 2), (1, 3), (1, 4)]))`),
        o('[5, 3, 1, 1, 1]'),
        'Isi tarah **tree diameter**, **max independent set**, **min vertex cover**, **sum of distances** (rerooting) hote hain.',
        '## Tree DP recipe',
        '1. **Har node ke liye kya store karna hai** (ek value ya (take, skip) jaisa tuple) likho.',
        '2. **Base:** `None`/leaf par kya return hoga.',
        '3. **Combine:** bachhon ke results se parent ka result.',
        '4. **Global answer** alag chahiye (path wale sawalon me) to `nonlocal`/list me rakho.',
        '5. Answer root ka value (ya global).',
        '## Complexity',
        '- **Time O(n):** har node ek baar.',
        '- **Space O(h):** recursion ki gehrai (skewed tree me O(n)). Bahut gehre tree me Python recursion limit ka dhyan rakho.',
        '## Common galtiyan',
        '- Bachhon ke result ko **dobara compute** karna (har baar naya DFS). Result return karo, dobara mat nikalo.',
        '- Path sum me negative gain ko 0 na karna.',
        '- Return value aur global answer ko mix kar dena (parent ko ek hi shaakha chahiye, global me dono).',
        '- General tree me parent ka dhyan na rakhna (cycle jaisa loop).',
        '- Skip case me `max(left_take, left_skip)` ki jagah sirf `left_skip` lena.',
      ],
      quiz: [
        ['Tree DP me DFS kis order me chalta hai?', 'Postorder (bachhe pehle, phir parent)', 'Preorder', 'Level order', 'Random', 'Parent ka jawab bachhon ke jawab par tika hai.'],
        ['House Robber III me har node kya return karta hai?', '(take, skip)', 'Sirf sum', 'Depth', 'Parent', 'Do state: is ghar ko looto ya chhodo.'],
        ['`take` ki value kya hoti hai?', 'node.val + left_skip + right_skip', 'node.val + left_take + right_take', 'max(left, right)', 'node.val', 'Loote hue ghar ke seedhe bachhe nahi loot sakte.'],
        ['Max Path Sum me parent ko kitni shaakha ka gain milta hai?', 'Sirf ek taraf ka (max of left, right)', 'Dono', 'Koi nahi', 'Teeno', 'Path ek hi raasta hona chahiye, shaakha nahi.'],
        ['Negative gain ka kya karte hain?', '0 kar dete hain (chhod dete hain)', 'Jodte hain', 'Square karte hain', 'Error', 'Kharab hissa path me jodna nuksaan hai.'],
        ['Tree DP ki time complexity?', 'O(n)', 'O(n^2)', 'O(log n)', 'O(2^n)', 'Har node ek baar.'],
        ['General tree (edge list) me kya extra chahiye?', 'Parent track karna', 'Heap', 'Sorting', 'Matrix', 'Warna DFS wapas wahi node par chala jayega.'],
      ],
    },
    {
      id: 'm23l2', title: 'Bitmask DP: subset ko ek number me rakhna', mins: 17,
      def: 'Bitmask DP encodes a subset of up to about 20 items as the bits of an integer and uses that mask as the DP state, such as dp[mask][last] for the travelling salesman problem, giving O(2^n x n^2) or O(2^n x n) time depending on the transitions.',
      lines: [
        '## Bitmask kya hai',
        'Agar `n` items hain aur har item **chuna gaya ya nahi** (0/1), to poora chunaav ek **n-bit number (mask)** me aa jata hai. Bit `i` = 1 matlab item `i` chuna hua. Is mask ko DP ka **state** bana dete hain. Ye tab kaam aata hai jab `n` chhota ho (**lagbhag 20 tak**), kyunki masks ki ginti `2^n` hoti hai.',
        d(`
n = 4 items (0,1,2,3)
mask = 0b0101 = 5  -> items 0 aur 2 chune hain
2^4 = 16 alag masks: 0000 se 1111 tak
n = 20  ->  2^20 ~ 10 lakh masks  (theek)
n = 30  ->  2^30 ~ 100 crore      (bahut zyada)
`),
        '## Bit ke zaroori operations',
        d(`
item i chuna hai?      (mask >> i) & 1        ya  mask & (1 << i)
item i jodo            mask | (1 << i)
item i hatao           mask & ~(1 << i)
item i ulta karo       mask ^ (1 << i)
saare n items          full = (1 << n) - 1
kitne items chune      bin(mask).count("1")   (popcount)
mask ke saare submasks sub = mask; while sub: ...; sub = (sub - 1) & mask
`),
        '## Example 1: Assignment problem (n kaam, n log)',
        '`n` workers aur `n` tasks, `cost[w][t]`. Har worker ko **ek alag task** do aur total cost kam se kam rakho. State: `dp[mask]` = jin tasks ka `mask` hai unhe **pehle `popcount(mask)` workers** ko dene ki min cost. Agla worker (`w = popcount`) kaun sa naya task le, wo try karo.',
        c(`
def assign(cost):
    n = len(cost)
    INF = float("inf")
    dp = [INF] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] == INF:
            continue
        w = bin(mask).count("1")          # ab worker w ki baari
        if w == n:
            continue
        for t in range(n):
            if not ((mask >> t) & 1):     # task t abhi khaali hai
                nm = mask | (1 << t)
                dp[nm] = min(dp[nm], dp[mask] + cost[w][t])
    return dp[(1 << n) - 1]
print(assign([[9, 2, 7, 8], [6, 4, 3, 7], [5, 8, 1, 8], [7, 6, 9, 4]]), assign([[1, 2], [3, 1]]))`),
        o('13 2'),
        d(`
Chhota example cost = [[1, 2],
                       [3, 1]]
dp[00] = 0
 mask 00 (worker 0): task0 -> dp[01] = 0+1 = 1 ;  task1 -> dp[10] = 0+2 = 2
 mask 01 (worker 1): task1 -> dp[11] = 1 + cost[1][1] = 1 + 1 = 2
 mask 10 (worker 1): task0 -> dp[11] = min(2, 2 + cost[1][0]=3) = 2
Jawab dp[11] = 2    (worker0->task0, worker1->task1)
`),
        'Time **O(2^n x n)**. Seedha permutations (`n!`) se bahut tez: n = 15 par `n!` ~ 1.3 lakh crore, `2^n x n` ~ 5 lakh.',
        '## Example 2: Travelling Salesman (TSP)',
        'Saare shehron ko **ek baar** dekhkar wapas start par aana hai, kam se kam doori. State: `dp[mask][last]` = `mask` shehron ko dekhne ke baad abhi `last` par hone ki min doori. Shehar 0 se start.',
        c(`
def tsp(dist):
    n = len(dist)
    INF = float("inf")
    dp = [[INF] * n for _ in range(1 << n)]
    dp[1][0] = 0                                   # sirf shehar 0 dekha, wahin hain
    for mask in range(1 << n):
        for last in range(n):
            if dp[mask][last] == INF or not ((mask >> last) & 1):
                continue
            for nxt in range(n):
                if (mask >> nxt) & 1:
                    continue
                nm = mask | (1 << nxt)
                dp[nm][nxt] = min(dp[nm][nxt], dp[mask][last] + dist[last][nxt])
    full = (1 << n) - 1
    return min(dp[full][last] + dist[last][0] for last in range(n))
dist = [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]
print(tsp(dist))`),
        o('80'),
        d(`
4 shehar. Sabse chhota tour: 0 -> 1 -> 3 -> 2 -> 0
   10        25        30        15   = 80
dp[mask][last] ki cheezein:
  dp[0001][0] = 0
  dp[0011][1] = 10        (0 se 1)
  dp[1011][3] = 10 + 25 = 35   (0,1,3 dekhe, abhi 3 par)
  dp[1111][2] = 35 + 30 = 65   (sab dekhe, abhi 2 par)
  wapas 0 tak: 65 + dist[2][0]=15 = 80
`),
        'Time **O(2^n x n^2)**, space O(2^n x n). `n <= 20` tak (2^20 x 400 ~ 40 crore) mushkil se chalta hai, 15-16 tak aaram se. Brute force `n!` se bahut kam.',
        g({ title: 'Bitmask DP ki soch', n: [['q', 'Subset/permutation ka sawal', 0, 1, 'client'], ['n', 'n <= ~20 ?', 1, 1, 'hl'], ['m', 'mask = chuna hua set', 2, 0, 'svc'], ['t', 'Transition: ek naya item jodo', 3, 0, 'db'], ['x', 'n bada hai|greedy/alag DP', 2, 2, 'ext']], e: [['q', 'n', ''], ['n', 'm', 'haan'], ['m', 't', ''], ['n', 'x', 'nahi']] }),
        '## Kab bitmask DP lagayein',
        '- `n <= 20` ke aas-paas (constraint dekho, ye sabse bada signal).',
        '- "Har item ek baar use ho" ya "kaunse items le chuke" ka track chahiye.',
        '- Brute force `n!` ya `2^n` hai, par subproblems repeat ho rahe hain (same chuna hua set, alag order).',
        '## Aur famous sawal',
        '- **Partition to K Equal Sum Subsets, Fair Distribution of Cookies:** mask me kaunse items lag chuke.',
        '- **Shortest Path Visiting All Nodes:** BFS/DP me state (node, mask).',
        '- **Number of Ways to Wear Different Hats:** mask me kaun se log ko hat mil chuki.',
        '- **Minimum Work Sessions:** subsets ka sum capacity me aata hai ya nahi.',
        '## Common galtiyan',
        '- `n` bada hone par bhi bitmask lagana (2^n bahut zyada).',
        '- Operator precedence: `not (mask >> t) & 1` me bracket lagao: `not ((mask >> t) & 1)`.',
        '- `1 << n` ki jagah `n` se loop chalana (masks ki range galat).',
        '- Base state (`dp[1][0] = 0` ya `dp[0] = 0`) bhoolna.',
        '- TSP me wapas start tak ki doori ko answer me jodna bhoolna.',
      ],
      quiz: [
        ['Bitmask me bit i = 1 ka matlab?', 'Item i chuna hua hai', 'Item i hata diya', 'Index i badha', 'Error', 'Mask subset ko bits me rakhta hai.'],
        ['n items ke kitne masks hote hain?', '2^n', 'n^2', 'n!', '2n', 'Har item chuna ya nahi chuna.'],
        ['Item i jodne ka operation?', 'mask | (1 << i)', 'mask & (1 << i)', 'mask ^ i', 'mask >> i', 'OR se bit 1 ho jata hai.'],
        ['Bitmask DP kab practical hai?', 'n lagbhag 20 tak', 'n = 10^5', 'n = 40', 'Kisi bhi n par', '2^n ginti bade n par bahut badi ho jati hai.'],
        ['TSP bitmask DP ki time complexity?', 'O(2^n x n^2)', 'O(n!)', 'O(n^2)', 'O(2^n)', 'Har (mask, last) par n naye shehar try karte hain.'],
        ['Assignment DP me worker ka index kaise milta hai?', 'popcount(mask)', 'mask', 'n - mask', 'Random', 'Jitne tasks de chuke utne workers nipte.'],
        ['Brute force n! ki jagah bitmask kyun tez hai?', 'Same chune hue set ke repeat subproblems ek baar nikalte hain', 'Wo sort karta hai', 'Wo greedy hai', 'Wo parallel hai', 'Order alag par set same ho to state same hai.'],
      ],
    },
    {
      id: 'm23l3', title: 'Digit DP: numbers ko digit by digit ginna', mins: 16,
      def: 'Digit DP counts numbers up to N (or in a range) that satisfy a digit-based property by building the number one digit at a time with the state (position, tight flag, extra state such as remaining sum or used-digit mask), memoizing so the cost is about digits x states x 10 instead of N.',
      lines: [
        '## Problem jo digit DP se hoti hai',
        '"1 se `N` tak ke kitne numbers me **digits ka sum S hai**" ya "kitne numbers me **koi digit repeat nahi** hota" aur `N` bahut bada hai (jaise 10^18). Har number check karna impossible, par number me sirf **kam digits** hote hain (18-19). Isliye hum number ko **digit by digit banate hain** aur states memoize karte hain.',
        d(`
N = 25 ke numbers ko "digit by digit" banana:
   pehla digit 0, 1, 2   ->   doosra digit ...
Agar pehla digit 2 (N ke barabar) liya to doosra digit sirf 0..5 tak
Agar pehla digit 0 ya 1 (N se chhota) liya to doosra 0..9 koi bhi
`),
        '## Tight flag: sabse zaroori idea',
        '**tight = True** matlab ab tak ke digits bilkul `N` ke digits jaise hain, isliye agla digit `N` ke agle digit se **bada nahi** ho sakta. **tight = False** matlab hum already `N` se chhote ho chuke hain, agla digit 0 se 9 koi bhi. Ye flag `N` se upar nikalne se rokta hai.',
        g({ title: 'Digit DP ke state', n: [['p', 'pos|kaunsa digit bana rahe', 0, 0, 'client'], ['t', 'tight|N ke barabar chal rahe?', 1, 0, 'hl'], ['s', 'extra state|sum / used digits / ...', 2, 0, 'svc'], ['r', 'result: ginti', 3, 0, 'db']], e: [['p', 't', ''], ['t', 's', ''], ['s', 'r', '']] }),
        '## Example 1: Digit sum S wale numbers (0 se N)',
        '`go(pos, rem, tight)` = `pos` se aage ke digits aise bharne ke tareeke ki ginti ki **bachi hui sum `rem`** poori ho.',
        c(`
from functools import lru_cache

def count_digit_sum(N, S):
    digits = list(map(int, str(N)))
    @lru_cache(None)
    def go(pos, rem, tight):
        if rem < 0:
            return 0
        if pos == len(digits):
            return 1 if rem == 0 else 0
        limit = digits[pos] if tight else 9
        total = 0
        for dg in range(limit + 1):
            total += go(pos + 1, rem - dg, tight and dg == limit)
        return total
    return go(0, S, True)
print(count_digit_sum(100, 5), count_digit_sum(25, 5), count_digit_sum(99, 10))`),
        o('6 3 9'),
        d(`
N = 25, S = 5  ->  digits = [2, 5]
pos 0 (tight): pehla digit 0, 1, 2 (limit 2)
  d=0 (tight False): rem 5 -> doosra digit koi bhi 0..9, sum 5 chahiye -> 5      => "05" = 5      (1)
  d=1 (tight False): rem 4 -> doosra digit 4                                     => 14           (1)
  d=2 (tight True) : rem 3 -> doosra digit 0..5, sum 3 chahiye -> 3              => 23           (1)
Total 3  (5, 14, 23)
Leading zero ("05") ko 5 hi maana, kyunki 0 sum me kuch nahi jodta.
`),
        '`lru_cache` isliye lagaya ki `(pos, rem, tight)` repeat hote hain. States: `digits x S x 2`, har state par 10 choices, to `O(digits x S x 10)`, `N` se koi lena-dena nahi.',
        '## Example 2: Sab alag digits wale numbers (1 se N)',
        'Ab state me **kaunse digits use ho chuke** ka mask, aur **`started`** flag chahiye. `started` isliye ki leading zeros (jaise "007") digits me ginte nahi, warna 0 baar-baar repeat ho jayega.',
        c(`
from functools import lru_cache

def count_distinct(N):
    digits = list(map(int, str(N)))
    @lru_cache(None)
    def go(pos, mask, tight, started):
        if pos == len(digits):
            return 1 if started else 0         # 0 (kuch bhi nahi) ko mat ginna
        limit = digits[pos] if tight else 9
        total = 0
        for dg in range(limit + 1):
            nt = tight and dg == limit
            if not started and dg == 0:
                total += go(pos + 1, mask, nt, False)      # abhi bhi leading zero
            elif (mask >> dg) & 1:
                continue                                   # digit pehle aa chuka
            else:
                total += go(pos + 1, mask | (1 << dg), nt, True)
        return total
    return go(0, 0, True, False)
print(count_distinct(100), count_distinct(20), count_distinct(9))`),
        o('90 19 9'),
        d(`
N = 100 -> 1..100 me kitne numbers ke saare digits alag hain?
  1 digit  : 1..9           = 9
  2 digit  : 10..99         = 90 - 9 (11,22,...,99 repeat) = 81
  3 digit  : sirf 100, usme 0 do baar -> 0
Total 9 + 81 = 90

N = 20: 1..9 (9) + 10, 12, 13, ..., 19 (9) + 20 (1) = 19
`),
        'Isse hi **Numbers With Repeated Digits** ka jawab nikalta hai: `N - count_distinct(N)`.',
        '## Range [L, R] ke liye',
        '`f(N)` = 0..N me ginti. Range ka answer `f(R) - f(L - 1)`. Isliye bas ek hi function chahiye.',
        '## Digit DP ka template',
        d(`
digits = list(map(int, str(N)))
@lru_cache(None)
def go(pos, state..., tight, started):
    if pos == len(digits):  return 1 if (condition) else 0
    limit = digits[pos] if tight else 9
    total = 0
    for dg in range(limit + 1):
        total += go(pos + 1, new_state, tight and dg == limit, started or dg != 0)
    return total
answer = go(0, init_state, True, False)
`),
        '## Complexity',
        '- **Time O(L x states x 10)**, `L` = digits ki ginti (log10 N). N = 10^18 par bhi turant.',
        '- **Space** memo ka size: `L x states x 2 (tight) x 2 (started)`.',
        '## Aur famous sawal',
        '- **Count Numbers with Unique Digits, Numbers At Most N Given Digit Set**',
        '- **Non-negative Integers without Consecutive Ones:** state me pichhla digit.',
        '- **Digit Count in Range (digit 1 kitni baar):** state me ab tak ki ginti.',
        '## Common galtiyan',
        '- tight ko `False` hamesha chhod dena. `N` se bade numbers bhi ginne lagte hain.',
        '- Leading zero ko digit gin lena (jaise distinct digits me "007").',
        '- Memo me `tight` ko key me na rakhna: wahi (pos, state) alag limit ke saath alag answer deta hai.',
        '- Base case me `started` na dekhna, "0" ko number ginna (jab sawal 1 se N ka ho).',
        '- Range me `f(L - 1)` ki jagah `f(L)` ghatana.',
      ],
      quiz: [
        ['Digit DP me `tight` kya batata hai?', 'Ab tak ke digits N ke barabar hain, isliye agla digit limited hai', 'Number chhota hai', 'Number even hai', 'Digit repeat hua', 'Tight True par agla digit N ke us position ke digit se bada nahi ho sakta.'],
        ['Digit DP ki complexity N par nirbhar karti hai?', 'Nahi, sirf digits ki ginti par', 'Haan, O(N)', 'Haan, O(N log N)', 'Haan, O(sqrt N)', 'Number ko digits me tod kar hi sochte hain.'],
        ['`started` flag kyun?', 'Leading zeros ko digits me na ginne ke liye', 'Speed ke liye', 'Number even rakhne ke liye', 'Negative ke liye', 'Warna 007 jaise numbers me 0 repeat gina jaata.'],
        ['Range [L, R] ka answer?', 'f(R) - f(L - 1)', 'f(R) + f(L)', 'f(R - L)', 'f(L) - f(R)', 'f(N) = 0..N ki ginti, prefix difference.'],
        ['Digit sum S wale numbers me state kya hai?', '(pos, rem, tight)', '(pos, mask)', '(N, S)', '(i, j)', 'Bachi hui sum aur tight flag.'],
        ['Memoization me tight ko key me kyun rakhte hain?', 'Alag limit se alag ginti aati hai', 'Python ka rule hai', 'Speed ke liye', 'Zaroori nahi', 'Tight True aur False ke subproblems alag hain.'],
        ['Numbers With Repeated Digits ka jawab kaise nikalte hain?', 'N - (alag digits wale numbers)', 'Seedha gin kar', 'N / 2', 'Sort karke', 'Complement ginna aasan hota hai.'],
      ],
    },
    {
      id: 'm23l4', title: 'Probability DP: sambhavna aur expected value', mins: 15,
      def: 'Probability DP stores for each state the probability of being in it (or the expected value from it) and moves probability mass along transitions, so that dp[next] accumulates dp[current] times the transition probability, in time proportional to states times transitions.',
      lines: [
        '## Idea: probability ko states me bahana',
        'Kuch sawalon me randomness hota hai (dice, sikka, random chaal) aur poochha jata hai **"kisi state par pahunchne ki probability"** ya **"expected (average) value"**. DP me har state par **probability** rakhte hain aur har transition par **us probability ko aage bhejte hain**: `dp[next] += dp[cur] x p(cur -> next)`.',
        d(`
dp[s]       = state s par hone ki probability (abhi tak)
transition  : cur --(p)--> next
update      : dp_next[next] += dp[cur] * p
Sab states ki probability ka sum hamesha 1 rehta hai (ya kam, agar kuch "bahar" nikal jaye)
`),
        '## Example 1: n dice ka sum target ho',
        '`n` dice (6 face), sum exactly `target` aane ki probability? State = ab tak ka sum. Har dice par 6 faces, har ek ki probability `1/6`.',
        c(`
def dice_prob(n, target, faces=6):
    dp = [0.0] * (target + 1)
    dp[0] = 1.0                           # shuru me sum 0 pakka
    for _ in range(n):
        nd = [0.0] * (target + 1)
        for s in range(target + 1):
            if dp[s]:
                for f in range(1, faces + 1):
                    if s + f <= target:
                        nd[s + f] += dp[s] / faces
        dp = nd
    return dp[target]
print(round(dice_prob(2, 7), 4), round(dice_prob(1, 7), 4), round(dice_prob(2, 2), 4))`),
        o('0.1667 0.0 0.0278'),
        d(`
2 dice, sum 7:  (1,6)(2,5)(3,4)(4,3)(5,2)(6,1)  = 6 tareeke / 36 = 0.1667
1 dice, sum 7:  ek dice max 6 deta hai -> 0.0
2 dice, sum 2:  sirf (1,1) = 1/36 = 0.0278
dp ka ek round:  [1.0 at 0]  --1 dice-->  sum 1..6 par 1/6 har ek
                 --2nd dice-->  sum 7 par 6 raaston se (1/6)*(1/6) x 6
`),
        '## Example 2: Knight Probability in Chessboard',
        '`n x n` board, knight `(r, c)` se shuru, har chaal **8 me se koi bhi barabar probability se** (`1/8`) chalta hai, board ke bahar jaaye to nikal gaya. `k` chaalon ke baad **board par bache rehne** ki probability?',
        c(`
def knight_prob(n, k, r, c):
    moves = [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]
    dp = [[0.0] * n for _ in range(n)]
    dp[r][c] = 1.0
    for _ in range(k):
        nd = [[0.0] * n for _ in range(n)]
        for i in range(n):
            for j in range(n):
                if dp[i][j]:
                    for di, dj in moves:
                        ni, nj = i + di, j + dj
                        if 0 <= ni < n and 0 <= nj < n:
                            nd[ni][nj] += dp[i][j] / 8
        dp = nd
    return sum(map(sum, dp))
print(round(knight_prob(3, 2, 0, 0), 5))`),
        o('0.0625'),
        d(`
3x3 board, (0,0) se, 2 chaal
Chaal 1: (0,0) se sirf 2 chaal board ke andar -> (1,2) aur (2,1), har ek 1/8
Chaal 2: (1,2) se andar jaane wali chaalein 2, (2,1) se bhi 2
   (1/8)*(1/8)*2 + (1/8)*(1/8)*2 = 4/64 = 0.0625
Jo chaal bahar gayi, uski probability dp me kahin jodi hi nahi (wo nikal gayi).
`),
        '**Jo mass board ke bahar gaya wo dp me add nahi karte**, isliye end me `sum(dp)` hi bache rehne ki probability hai. Time `O(k x n^2 x 8)`.',
        '## Expected value: "average kitne steps"',
        'Expected value ka matlab average. Idea: **`E[state] = 1 + sum(p x E[next])`** (ek step laga + aage ka expected). Jahan khatam, wahan `E = 0`. Classic example: **kitne sikke ucchalne par lagataar 2 heads aayenge?**',
        d(`
E0 = abhi koi head nahi (lagataar 0)
E1 = pichhla sikka head tha (lagataar 1)

E0 = 1 + 0.5 * E1 + 0.5 * E0          (head: E1 me, tails: wapas E0)
E1 = 1 + 0.5 * 0   + 0.5 * E0         (head: khatam, tails: E0)
E1 = 1 + 0.5*E0
E0 = 1 + 0.5*(1 + 0.5*E0) + 0.5*E0 = 1.5 + 0.75*E0
0.25 * E0 = 1.5   ->   E0 = 6
Average 6 sikke.
`),
        'Ye equations ka system hai. Jab states ek line me aage badhte hain (cycle nahi) to seedha peeche se DP me bhar sakte ho. Cycle ho (jaise upar, tails par wapas E0) to equations solve karni padti hain.',
        '## Probability DP kab, counting DP se farak',
        d(`
Counting DP     dp[s] = kitne tareeke        transition par jodte hain
Probability DP  dp[s] = kitni probability    transition par x p karke jodte hain
Expected DP     dp[s] = average cost         1 + sum(p * dp[next])
`),
        '## Precision ka dhyan',
        'Probability **float** me hoti hai, isliye answer aksar `1e-5` tolerance ke saath check hota hai. Bahut chhoti probabilities (`0.5^1000`) underflow ho sakti hain, aur bahut chhote farq ko barabar mat samjho. Round karke print karo.',
        '## Aur famous sawal',
        '- **New 21 Game:** score `K` se kam tak kheelte ho, `W` face ka dice. Sliding window se optimize.',
        '- **Soup Servings:** do soup, 4 tarah ke serving, probability ki limit. Bade N par answer lagbhag 1.',
        '- **Toss Strange Coins:** har sikke ki alag head probability, exactly `target` heads.',
        '## Common galtiyan',
        '- Probability ko `/ faces` ke bajay `* faces` se jodna.',
        '- Board se bahar gayi probability ko dp me wapas jod dena.',
        '- Float ko `==` se compare karna.',
        '- Expected value me "1 step" jodna bhool jana ya khatam hone wale state ka `E = 0` na rakhna.',
        '- Counting aur probability ko mix kar dena (ginti ko total outcomes se bhaag kar hi probability banti hai).',
      ],
      quiz: [
        ['Probability DP me update kaise hota hai?', 'dp[next] += dp[cur] x p', 'dp[next] = dp[cur] + p', 'dp[next] = p', 'dp[cur] x= p', 'Cur par probability ko transition ki probability se guna karke aage bhejte hain.'],
        ['2 dice ke sum 7 ki probability?', '6/36', '1/6 + 1/6', '7/36', '1/36', '6 tareeke (1,6) se (6,1) tak, kul 36 outcomes.'],
        ['Knight Probability me jo chaal board ke bahar jaaye uska kya?', 'dp me jodte nahi (wo nikal gayi)', 'dp me wapas jodte hain', 'Error', 'Probability 1 kar dete hain', 'End me sum(dp) bache rehne ki probability hai.'],
        ['Expected value ka recurrence?', 'E[s] = 1 + sum(p x E[next])', 'E[s] = sum(p)', 'E[s] = p', 'E[s] = E[next]', 'Ek step ki cost plus aage ka average.'],
        ['Lagataar 2 heads ke liye expected sikke?', '6', '4', '2', '8', 'Equations solve karne par E0 = 6 aata hai.'],
        ['Probability float ko kaise compare karte hain?', 'Tolerance (jaise 1e-5) ke saath', '== se', 'Integer cast karke', 'String banake', 'Floating point me chhoti galtiyan hoti hain.'],
        ['Counting DP aur probability DP me farak?', 'Probability me transition ki probability se guna karte hain', 'Koi farak nahi', 'Probability me sort karte hain', 'Counting me float', 'Counting me bas jodte hain.'],
      ],
    },
  ],
};
