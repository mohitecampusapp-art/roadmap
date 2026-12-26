import { d, g } from '../../../deep/h.js';

// Module 12-14: DP, greedy/intervals/bits, advanced structures
export default {
  m12l1: {
    top: [
      '## Pakki definition',
      '- **Dynamic Programming:** bade problem ko **chhote overlapping subproblems** me todkar har subproblem ka jawab **ek baar** nikalna aur store karna.',
      '- **Do shartein:** (1) **optimal substructure** (bade ka best, chhote ke best se banta hai), (2) **overlapping subproblems** (wahi subproblem baar-baar).',
      '- **Do tareeke:** **top-down** (recursion + memo) aur **bottom-up** (table chhote se bhar ke). **Recipe:** state kya hai -> transition kya hai -> base case -> answer kahan.',
    ],
    add: [
      '## Dry run: bottom-up fib',
      d(`
dp[0]=0, dp[1]=1
dp[2] = dp[1] + dp[0] = 1
dp[3] = dp[2] + dp[1] = 2
dp[4] = dp[3] + dp[2] = 3
dp[5] = dp[4] + dp[3] = 5
dp[6] = dp[5] + dp[4] = 8
Sirf pichhle 2 chahiye => space O(1) (do variables).
`),
      g({ title: 'DP ka sochne ka tareeka', n: [['s', '1. State|dp[i] ka matlab likho', 0, 0, 'client'], ['t', '2. Transition|dp[i] kis se banta hai', 1, 0, 'hl'], ['b', '3. Base case', 2, 0, 'svc'], ['a', '4. Answer|dp[n] ya max(dp)', 1, 1, 'db']], e: [['s', 't', ''], ['t', 'b', ''], ['b', 'a', '']] }),
      '## Common galtiyan',
      '- State galat chuni to transition nahi banta. Pehle ek line me likho: "dp[i] = ... ka answer".',
      '- Greedy aur DP me confuse: greedy me ek hi choice, DP me saare choices ka best.',
    ],
  },
  m12l2: {
    top: [
      '## Pakki definition',
      '- **1D DP:** state ek index `i` (ya amount) par. `dp[i]` sirf kuch pichhle `dp` se banta hai.',
      '- **House Robber:** `dp[i] = max(dp[i-1], dp[i-2] + a[i])` (is ghar ko loot lo ya chhodo).',
      '- **Coin Change (min coins):** `dp[x] = 1 + min(dp[x - coin])`.',
    ],
    add: [
      '## Dry run: House Robber a = [2, 7, 9, 3, 1]',
      d(`
dp[0] = 2
dp[1] = max(2, 7)            = 7
dp[2] = max(7, 2 + 9)        = 11
dp[3] = max(11, 7 + 3)       = 11
dp[4] = max(11, 11 + 1)      = 12
Jawab 12   (2 + 9 + 1)
`),
      '## Dry run: Coin Change coins = [1, 2, 5], amount = 11',
      d(`
x:    0  1  2  3  4  5  6  7  8  9  10  11
dp:   0  1  1  2  2  1  2  2  3  3  2   3

dp[11] = 1 + min(dp[10], dp[9], dp[6]) = 1 + min(2, 3, 2) = 3    (5 + 5 + 1)
Impossible x par dp inf rehta; end me inf to -1.
`),
      '## Common galtiyan',
      '- Coin change me `dp` ko `inf` se bharo, `0` se nahi (0 ka matlab "0 coins me ban gaya").',
      '- Greedy (sabse bada coin) coin change me galat ho sakta hai (coins [1,3,4], amount 6: greedy 4+1+1 = 3 coins, sahi 3+3 = 2).',
    ],
  },
  m12l3: {
    top: [
      '## Pakki definition',
      '- **2D DP:** state do cheezein par (`dp[i][j]`): grid ka cell, ya do strings ke prefixes.',
      '- **Grid paths:** `dp[i][j] = dp[i-1][j] + dp[i][j-1]` (upar se ya baayein se aane ke tareeke).',
      '- **LCS (Longest Common Subsequence):** match ho to `1 + dp[i-1][j-1]`, warna `max(dp[i-1][j], dp[i][j-1])`.',
    ],
    add: [
      '## Dry run: Unique paths 3 x 3',
      d(`
1  1  1       pehli row aur column me sirf 1 tarika
1  2  3       2 = 1 (upar) + 1 (baayein),  3 = 1 + 2
1  3  6       3 = 2 + 1,  6 = 3 + 3
Jawab dp[2][2] = 6
`),
      '## Dry run: LCS "ABC" aur "AC"',
      d(`
          ""   A   C
     ""    0   0   0
     A     0   1   1       A == A -> 1 + dp[0][0] = 1;  A vs C -> max(0, 1) = 1
     B     0   1   1       B vs A, B vs C -> upar/baayein ka max = 1
     C     0   1   2       C == C -> 1 + dp[2][1] = 2
LCS length 2 ("AC")
`),
      '## Common galtiyan',
      '- Table me extra row/column (empty prefix) rakhne se base cases aasaan.',
      '- Subsequence (gap allowed) aur substring (contiguous) alag; substring me mismatch par 0.',
    ],
  },
  m12l4: {
    top: [
      '## Pakki definition',
      '- **0/1 Knapsack:** har item ya to **ek baar** lo ya chhodo; capacity `W` me max value. `dp[c] = max(dp[c], dp[c - w] + v)`.',
      '- **Capacity ko peeche se (bade se chhote) loop karo**, taaki ek item do baar na gine.',
      '- **Subset sum** isi ka boolean version. Time O(n * W).',
    ],
    add: [
      '## Dry run: items (w,v) = (1,1), (3,4), (4,5), (5,7), capacity 7',
      d(`
capacity c:      0  1  2  3  4  5  6  7
shuru            0  0  0  0  0  0  0  0
item (1,1)       0  1  1  1  1  1  1  1
item (3,4)       0  1  1  4  5  5  5  5     (c=7: dp[4]+4 = 5, c=3: dp[0]+4 = 4)
item (4,5)       0  1  1  4  5  6  6  9     (c=7: dp[3]+5 = 9)
item (5,7)       0  1  1  4  5  7  8  9     (c=7: dp[2]+7 = 8 < 9 rehta 9)
Jawab dp[7] = 9   (items 3 aur 4: weight 3+4 = 7, value 4+5)
`),
      '## Common galtiyan',
      '- Capacity ko aage se (chhote se bade) chalane par item baar-baar milta hai: yeh **unbounded knapsack** ban jata hai.',
      '- "Exactly W" vs "at most W": base case `dp[0]=0` aur baaki `-inf` bnam sab `0`.',
    ],
  },
  m12l5: {
    top: [
      '## Pakki definition',
      '- **LIS:** sabse lambi **strictly increasing subsequence**. `dp[i]` = `i` par khatam hone wali LIS ki lambai; `dp[i] = 1 + max(dp[j])` jahan `j < i` aur `a[j] < a[i]`. O(n^2) (O(n log n) binary search se).',
      '- **Edit distance:** ek string ko doosri banane ke min operations (insert, delete, replace).',
      '- **Word break:** `dp[i]` = pehle `i` characters dictionary ke shabdon me toot sakte hain?',
    ],
    add: [
      '## Dry run: LIS a = [10, 9, 2, 5, 3, 7, 101, 18]',
      d(`
i   a[i]   kaun se j chhote hain       dp[i]
0   10     -                           1
1   9      -                           1
2   2      -                           1
3   5      2                           2
4   3      2                           2
5   7      2,5,3  (dp 1,2,2)           3
6   101    sab  (max dp 3)             4
7   18     10,2,5,3,7  (max dp 3)      4
Jawab max(dp) = 4   (2, 3, 7, 18)
`),
      '## Dry run: Word break  "leetcode", dict = {leet, code}',
      d(`
dp[0] = True (khali string)
dp[4]: s[0:4] = "leet" dict me, dp[0] True   -> True
dp[8]: s[4:8] = "code" dict me, dp[4] True   -> True
Jawab dp[8] = True
`),
      '## Dry run: Edit distance "cat" -> "cut"',
      d(`
c == c (kuch nahi), a != u -> REPLACE a with u (1), t == t
Jawab 1
Transition: match -> dp[i-1][j-1]; warna 1 + min(replace dp[i-1][j-1], delete dp[i-1][j], insert dp[i][j-1])
`),
      '## Common galtiyan',
      '- LIS subsequence hai (gap allowed), subarray nahi.',
      '- Edit distance me delete/insert/replace ka direction (kaun si string badal rahe ho) consistent rakho.',
    ],
  },
  m13l1: {
    top: [
      '## Pakki definition',
      '- **Greedy:** har step par **local best choice** lena, bina peeche dekhe. Tabhi sahi jab **greedy-choice property** (local best se global best banta hai) aur **optimal substructure** ho.',
      '- Sabut ka tareeka: **exchange argument** (kisi optimal answer ko greedy choice se badlo to wo kharaab nahi hota).',
    ],
    add: [
      '## Dry run: Activity selection (end time se sort)',
      d(`
intervals: (1,4) (3,5) (0,6) (5,7) (8,9) (5,9)
end se sort: (1,4) (3,5) (0,6) (5,7) (8,9) (5,9)

pick (1,4)           last_end = 4
(3,5): start 3 < 4   skip
(0,6): start 0 < 4   skip
(5,7): start 5 >= 4  pick      last_end = 7
(8,9): start 8 >= 7  pick      last_end = 9
(5,9): start 5 < 9   skip
Jawab 3 activities
`),
      '## Dry run: Jump game [2, 3, 1, 1, 4]',
      d(`
reach = 0
i=0: reach = max(0, 0+2) = 2
i=1: reach = max(2, 1+3) = 4   (4 >= last index 4) => True
Agar kabhi i > reach ho to aage nahi ja sakte => False  ([3,2,1,0,4] me i=4 > reach=3)
`),
      '## Common galtiyan',
      '- Greedy ka sahi sort key chuno (end time, ratio, ...). Galat key = galat answer.',
      '- Har problem greedy nahi: coin change [1,3,4] me greedy fail; pehle counter-example socho.',
    ],
  },
  m13l2: {
    top: [
      '## Pakki definition',
      '- **Interval:** `[start, end]`. Do overlap karte hain agar `a.start <= b.end` aur `b.start <= a.end`.',
      '- **Merge intervals:** start se sort karo; agle ka start <= current end to end ko `max` se badhao, warna naya interval. O(n log n).',
      '- **Meeting rooms II:** kitne meetings ek saath = min rooms. Starts aur ends alag sort karke sweep, ya min-heap of end times.',
    ],
    add: [
      '## Dry run: merge [[1,3],[2,6],[8,10],[15,18]]',
      d(`
sorted by start (pehle se sorted)
cur = [1,3]
[2,6]:  2 <= 3 overlap -> cur = [1, max(3,6)] = [1,6]
[8,10]: 8 >  6 alag    -> out=[[1,6]], cur=[8,10]
[15,18]: 15 > 10 alag  -> out=[[1,6],[8,10]], cur=[15,18]
end: out = [[1,6],[8,10],[15,18]]
`),
      '## Dry run: min meeting rooms [[0,30],[5,10],[15,20]]',
      d(`
starts sorted = [0, 5, 15]      ends sorted = [10, 20, 30]
s=0   pehla meeting          rooms = 1,  end pointer e=0 (10)
s=5   5 < 10 (koi khali nahi) rooms = 2
s=15  15 >= 10 (ek khali)    room reuse, e -> 1     rooms = 2
Jawab 2
`),
      '## Common galtiyan',
      '- Touching intervals (`[1,2]` aur `[2,3]`) overlap hain ya nahi: problem dekho (`<=` vs `<`).',
      '- Sort karna bhoolna: merge sirf sorted par chalta hai.',
    ],
  },
  m13l3: {
    top: [
      '## Pakki definition',
      '- **Bit manipulation:** integers ko bits ke roop me `&` (AND), `|` (OR), `^` (XOR), `~` (NOT), `<<`, `>>` se handle karna.',
      '- **XOR ke gun:** `a ^ a = 0`, `a ^ 0 = a`, commutative. Isliye jodon ko cancel karke akela number milta hai.',
      '- **Tricks:** `n & (n-1)` sabse neeche ka set bit hata deta hai; `n & -n` sabse neeche ka set bit; `(n >> i) & 1` i-th bit.',
    ],
    add: [
      '## Dry run: Single number [4, 1, 2, 1, 2] (XOR)',
      d(`
0 ^ 4 = 4
4 ^ 1 = 5
5 ^ 2 = 7
7 ^ 1 = 6
6 ^ 2 = 4        Jawab 4 (jode wale 1,1 aur 2,2 cancel ho gaye)
`),
      '## Dry run: set bits ginna n = 12  (Brian Kernighan)',
      d(`
12 = 1100
12 & 11 = 1100 & 1011 = 1000 (8)    count 1
 8 &  7 = 1000 & 0111 = 0000 (0)    count 2
Jawab 2 bits   (loop utni baar jitne set bits)
Power of two check: n > 0 and n & (n-1) == 0
`),
      '## Common galtiyan',
      '- Python me integers unbounded hain; negative numbers par `>>`/`~` ka dhyan (32-bit mask `& 0xFFFFFFFF`).',
      '- Operator precedence: `n & 1 == 0` ko Python `n & (1 == 0)` padhta hai; bracket lagao `(n & 1) == 0`.',
    ],
  },
  m14l1: {
    top: [
      '## Pakki definition',
      '- **Trie (prefix tree):** tree jisme **har edge ek character** hai; root se kisi node tak ka raasta ek prefix. Node par `is_end` flag batata hai ki yahan koi poora shabd khatam hota hai.',
      '- insert/search/startsWith: **O(L)** (L = word ki lambai), shabdon ki ginti se independent.',
      '- Autocomplete, spell check, prefix matching me hash map se behtar.',
    ],
    add: [
      '## Dry run: insert "cat", "car" aur queries',
      g({ title: 'Trie: cat aur car', n: [['r', 'root', 0, 1, 'client'], ['c', 'c', 1, 1, 'svc'], ['a', 'a', 2, 1, 'svc'], ['t', 't (end)', 3, 0, 'db'], ['r2', 'r (end)', 3, 2, 'db']], e: [['r', 'c', ''], ['c', 'a', ''], ['a', 't', ''], ['a', 'r2', '']] }),
      d(`
insert "cat": c, a, t node banaye, t par is_end = True
insert "car": c, a purane mile; r naya, r par is_end = True

search("car")     c a r tak pahunche, is_end True  -> True
search("ca")      c a tak pahunche, is_end False   -> False (shabd nahi, prefix hai)
startsWith("ca")  c a tak pahunche                 -> True
search("cap")     'p' ka child nahi                -> False
`),
      '## Common galtiyan',
      '- `search` aur `startsWith` me farak: search me `is_end` check.',
      '- Memory: har node me 26-size array vs dict. Chhote alphabet ke liye dict kam jagah leta hai.',
    ],
  },
  m14l2: {
    top: [
      '## Pakki definition',
      '- **Union-Find (DSU):** elements ke **disjoint sets** ko track karta hai. `find(x)` = set ka representative (root), `union(a, b)` = do sets jodna.',
      '- **Path compression** (find ke dauraan nodes ko seedha root se jodo) aur **union by rank/size** ke saath amortized **~O(1)** (inverse Ackermann).',
      '- Use: connected components, cycle detection (undirected), Kruskal MST, "kya a aur b connected hain".',
    ],
    add: [
      '## Dry run: n=5, union(0,1) union(1,2) union(3,4)',
      d(`
shuru: parent = [0, 1, 2, 3, 4]      components = 5
union(0,1): find(0)=0, find(1)=1 alag -> parent[1] = 0        parent=[0,0,2,3,4]   comps=4
union(1,2): find(1)=0, find(2)=2 alag -> parent[2] = 0        parent=[0,0,0,3,4]   comps=3
union(3,4): find(3)=3, find(4)=4 alag -> parent[4] = 3        parent=[0,0,0,3,3]   comps=2
find(2) = 0 ,  connected(2, 4)?  0 != 3  -> False
union(2,4): find 0 aur 3 -> parent[3] = 0                     comps=1
Agar find(a) == find(b) ho to union me edge cycle banata hai.
`),
      '## Common galtiyan',
      '- `find` me path compression na lagana: worst case chain, O(n).',
      '- Union se pehle dono ke roots compare (nodes nahi).',
    ],
  },
  m14l3: {
    top: [
      '## Pakki definition',
      '- **Range query problem:** array par baar-baar "l..r ka sum/min" aur "i ko update". Prefix sum update par tut jata hai.',
      '- **Fenwick tree (BIT):** prefix sum aur point update dono **O(log n)**, array me chhota code. **Segment tree:** kisi bhi associative operation (sum, min, max, gcd) ke range query/update O(log n).',
      '- Fenwick me index **1-based**; `i & -i` sabse neeche ka set bit batata hai (us node ki range ki lambai).',
    ],
    add: [
      '## Dry run: Fenwick a = [1, 2, 3, 4, 5]',
      d(`
tree[1] = a1             = 1
tree[2] = a1 + a2        = 3
tree[3] = a3             = 3
tree[4] = a1+a2+a3+a4    = 10
tree[5] = a5             = 5

prefix(5): i=5 (101b) -> tree[5]=5, i -= i&-i -> 4 -> tree[4]=10, i -> 0     = 15
prefix(3): i=3 (011b) -> tree[3]=3, i -> 2 -> tree[2]=3, i -> 0              = 6
sum(2..4) = prefix(4) - prefix(1) = 10 - 1 = 9   (2+3+4)

update(i, +delta): i = 3: tree[3], phir i += i&-i -> 4: tree[4], phir 8 (n se bahar) ruk
`),
      '## Common galtiyan',
      '- Fenwick 1-based hai; 0-based array se jodte waqt `+1`.',
      '- Range min/max ya lazy range-update chahiye to segment tree; Fenwick sirf invertible ops (sum) ke liye natural hai.',
    ],
  },
  m14l4: {
    top: [
      '## Pakki definition',
      '- **Interview me jawab ka dhaancha:** (1) sawal dohrao aur edge cases poochho, (2) brute force bolo aur uski complexity, (3) optimize (pattern pehchano), (4) code, (5) apne example par **dry run**, (6) complexity batao.',
      '- **Pattern pehchan:** sorted + pair = two pointers; subarray/substring = sliding window ya prefix sum + hash; "k-th / top k" = heap; "shortest / level" = BFS; "sab combinations" = backtracking; "min/max over choices with repeats" = DP; "dependencies" = topological sort; "connected" = DFS/BFS/Union-Find.',
    ],
  },
};
