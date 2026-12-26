import { c, d, g } from '../../../deep/h.js';

// Module 5-8: stacks/queues, hashing, recursion, sorting/searching
export default {
  m5l1: {
    top: [
      '## Pakki definition',
      '- **Stack:** abstract data type jisme insert aur remove **sirf ek sire (top)** se hote hain. Order **LIFO** (Last In, First Out).',
      '- **Operations:** `push`, `pop`, `peek`, `is_empty`, sab **O(1)**. Python me list ka `append/pop` stack hai.',
      '- **Kab:** jab "sabse recent cheez pehle" chahiye: undo, matching, nested structure, DFS, expression evaluation.',
    ],
    add: [
      '## Dry run: postfix  "2 3 4 * +"',
      d(`
token   action                        stack (neeche -> top)
2       push                          [2]
3       push                          [2, 3]
4       push                          [2, 3, 4]
*       b=4 pop, a=3 pop, 3*4=12 push [2, 12]
+       b=12 pop, a=2 pop, 2+12=14    [14]
Jawab 14
`),
      '## Dry run: Min Stack',
      d(`
push 5   st=[(5,5)]                    min=5
push 3   st=[(5,5),(3,3)]              min=3
push 7   st=[(5,5),(3,3),(7,3)]        min=3
push 2   st=[(5,5),(3,3),(7,3),(2,2)]  min=2
pop      2 nikla -> top (7,3)          min=3
(har entry me "ab tak ka min" saath hai, isliye min hamesha O(1))
`),
      '## Common galtiyan',
      '- Khali stack par `pop()`/`st[-1]`: pehle `if st` check.',
      '- Bracket matching me end par stack khali hone ki shart bhoolna (`"(("` galat sahi nikal jata hai).',
    ],
  },
  m5l2: {
    top: [
      '## Pakki definition',
      '- **Monotonic stack:** aisa stack jisme elements hamesha **increasing ya decreasing** rehte hain. Naya element aane par jo order tod de unhe pop kar dete hain.',
      '- **Next Greater Element:** har element ke daayein taraf pehla bada element. Brute force O(n^2); monotonic stack se **O(n)** (har index ek baar push, ek baar pop).',
    ],
    add: [
      '## Dry run: next greater  a = [2, 1, 2, 4, 3]  (stack me indices, values decreasing)',
      d(`
i  a[i]  pop karne wale (a[top] < a[i])   push    stack      res
0  2     -                                0       [0]        [-1,-1,-1,-1,-1]
1  1     -  (2 > 1)                       1       [0,1]
2  2     idx1 (1<2) -> res[1]=2           2       [0,2]      [-1, 2,-1,-1,-1]
3  4     idx2 (2<4) -> res[2]=4
         idx0 (2<4) -> res[0]=4           3       [3]        [ 4, 2, 4,-1,-1]
4  3     -  (4 > 3)                       4       [3,4]
end: bache indices (3, 4) ka koi bada nahi -> -1 hi rehta hai
Jawab [4, 2, 4, -1, -1]
`),
      g({ title: 'Monotonic stack ka naya element', n: [['n', 'naya x aaya', 0, 0, 'client'], ['q', 'top < x ?', 1, 0, 'hl'], ['p', 'pop karo|top ka jawab = x', 2, 0, 'svc'], ['u', 'x ko push karo', 1, 1, 'db']], e: [['n', 'q', ''], ['q', 'p', 'haan', ''], ['p', 'q', 'dobara', ''], ['q', 'u', 'nahi', '']] }),
      '## Common galtiyan',
      '- Stack me **value** ya **index** kya rakhna hai pehle tay karo; distance/width ke liye index chahiye.',
      '- Circular array ke liye array do baar chalao (`i % n`).',
    ],
  },
  m5l3: {
    top: [
      '## Pakki definition',
      '- **Queue:** insert ek sire (rear) se, remove doosre (front) se. Order **FIFO** (First In, First Out). BFS, scheduling, buffers.',
      '- **Deque:** dono sire se O(1) insert/remove (`collections.deque`). List ka `pop(0)` O(n) hai, isliye queue ke liye deque.',
      '- **Monotonic deque:** deque me indices aise rakhte hain ki unki values decreasing rahein; **front** hamesha window ka maximum.',
    ],
    add: [
      '## Dry run: sliding window maximum  a = [1,3,-1,-3,5,3,6,7], k = 3',
      d(`
i  a[i]  kya hua                                        deque (indices)   output
0  1     push                                           [0]
1  3     1 < 3 pop(0), push                             [1]
2  -1    push; window poora (i>=2)                      [1,2]             3
3  -3    push; front 1 abhi window (1..3) me            [1,2,3]           3
4  5     front 1 bahar (window 2..4) pop; 5 ne -3,-1    [4]               5
         ko pop kiya, push
5  3     push                                           [4,5]             5
6  6     6 ne 3 aur 5 ko pop kiya, push                 [6]               6
7  7     7 ne 6 ko pop kiya, push                       [7]               7
Output [3, 3, 5, 5, 6, 7]   (har element ek baar push, ek baar pop => O(n))
`),
      '## Common galtiyan',
      '- Do cheezein check karo har step: (1) front window se bahar to pop left, (2) back chhote elements pop.',
      '- Deque me value nahi, **index** rakho taaki window se bahar ka pata chale.',
    ],
  },
  m5l4: {
    top: [
      '## Pakki definition',
      '- **Design problem:** data structure banao jo diye operations tay complexity me de (Min Stack O(1), Queue using stacks amortized O(1)).',
      '- **Decode string pattern:** nested `k[...]` ko stack se solve karte hain: `[` par (abhi tak ka string, k) push, `]` par pop karke repeat.',
    ],
    add: [
      '## Dry run: decode "3[a2[c]]"',
      d(`
ch   num   cur      stack            kya hua
3    3     ""       []               number mila
[    0     ""       [("",3)]         (cur, num) push, reset
a    0     "a"      [("",3)]
2    2     "a"      [("",3)]
[    0     ""       [("",3),("a",2)] push, reset
c    0     "c"      [...]
]    0     "a"+"c"*2 = "acc"   [("",3)]   pop: prev+"c"*2
]    0     ""+"acc"*3 = "accaccacc" []    pop: prev+"acc"*3
Jawab "accaccacc"
`),
      '## Common galtiyan',
      '- Multi-digit number (`12[ab]`): `num = num * 10 + digit`.',
      '- Queue using two stacks: pop tab hi transfer karo jab out-stack khali ho; har baar transfer karoge to O(n) per op.',
    ],
  },
  m6l1: {
    top: [
      '## Pakki definition',
      '- **Hash function:** key ko integer index me badalta hai: `index = hash(key) % size`.',
      '- **Hash table:** us index par value rakhna. Insert/lookup/delete **average O(1)**, worst O(n) (sab ek hi bucket me).',
      '- **Collision:** do keys ka same index. **Chaining** (bucket me list) ya **open addressing** (agla khali slot).',
      '- **Load factor** = items / buckets. Zyada ho to table bada karke **rehash** karte hain (amortized O(1)).',
    ],
    add: [
      '## Dry run: chaining, size 5, hash = key % 5',
      d(`
insert 12  ->  12 % 5 = 2     bucket2: [12]
insert 7   ->   7 % 5 = 2     COLLISION  bucket2: [12, 7]
insert 22  ->  22 % 5 = 2     bucket2: [12, 7, 22]
insert 3   ->   3 % 5 = 3     bucket3: [3]

bucket0: []   bucket1: []   bucket2: [12,7,22]   bucket3: [3]   bucket4: []
find 22: index 2, bucket me chalo: 12? 7? 22! mil gaya (3 comparisons)
Isliye achhi hash function keys ko barabar failati hai.
`),
      '## Common galtiyan',
      '- Mutable (list) ko dict key banana: unhashable. Tuple/string/int theek.',
      '- Dict ke order par bharosa karna (Python 3.7+ me insertion order hota hai, par logic uspar mat banao).',
    ],
  },
  m6l2: {
    top: [
      '## Pakki definition',
      '- **Frequency map:** `value -> kitni baar` (`Counter` ya dict). Ek pass O(n).',
      '- **Grouping:** ek **canonical key** nikalo jo equal items ke liye same ho (anagram ke liye sorted letters), aur uspar group karo.',
    ],
    add: [
      g({ title: 'Anagram grouping: sorted letters = key', n: [['w', 'words|eat tea tan ate nat bat', 0, 0, 'client'], ['k', 'key = sorted(word)', 1, 0, 'hl'], ['m', 'dict|key -> list', 2, 0, 'db']], e: [['w', 'k', ''], ['k', 'm', '']] }),
      '## Dry run: group anagrams  ["eat","tea","tan","ate","nat","bat"]',
      d(`
word   key(sorted)   dict
eat    aet           {aet:[eat]}
tea    aet           {aet:[eat,tea]}
tan    ant           {aet:[eat,tea], ant:[tan]}
ate    aet           {aet:[eat,tea,ate], ant:[tan]}
nat    ant           {aet:[...], ant:[tan,nat]}
bat    abt           {aet:[eat,tea,ate], ant:[tan,nat], abt:[bat]}
Jawab: [[eat,tea,ate],[tan,nat],[bat]]    Time O(n * k log k)
`),
      '## Common galtiyan',
      '- Key list nahi ho sakti: `tuple(sorted(w))` ya `"".join(sorted(w))`.',
      '- `Counter` ko dict ki tarah compare karte waqt zero-count keys ka dhyan.',
    ],
  },
  m6l3: {
    top: [
      '## Pakki definition',
      '- **Subarray sum = k trick:** `prefix[j] - prefix[i] = k` matlab `prefix[i] = prefix[j] - k`. Chalte hue prefix ko dict me ginte jao aur har step par dekho `prefix - k` pehle kitni baar aaya.',
      '- Isse negative numbers ke saath bhi **O(n)** (sliding window negative par fail hota hai).',
    ],
    add: [
      '## Dry run: a = [3,4,7,2,-3,1,4,2], k = 7  (seen = {0:1} se shuru)',
      d(`
x    prefix   need = prefix-7   seen me?   count   seen update
3    3        -4                nahi       0       {0:1, 3:1}
4    7        0                 haan (1)   1       {.., 7:1}
7    14       7                 haan (1)   2       {.., 14:1}
2    16       9                 nahi       2       {.., 16:1}
-3   13       6                 nahi       2       {.., 13:1}
1    14       7                 haan (1)   3       {.., 14:2}
4    18       11                nahi       3       {.., 18:1}
2    20       13                haan (1)   4       {.., 20:1}
Jawab 4   ([3,4], [7], [7,2,-3,1], [1,4,2])
`),
      '## Common galtiyan',
      '- `seen = {0: 1}` se shuru karna zaroori: prefix hi k ke barabar ho (subarray shuru se).',
      '- Pehle count update, **phir** current prefix ko dict me daalo (warna k=0 par khud ko ginta hai).',
    ],
  },
  m6l4: {
    top: [
      '## Pakki definition',
      '- **Set:** unique elements, `in`/`add`/`remove` average O(1). Duplicate hatana, membership, union/intersection ke liye.',
      '- **Longest consecutive sequence:** set me sirf wahi number se ginti shuru karo jiska `x-1` set me nahi (sequence ka asli start) => O(n).',
    ],
    add: [
      '## Dry run: [100, 4, 200, 1, 3, 2]',
      d(`
set = {100, 4, 200, 1, 3, 2}
100: 99 nahi hai -> start. 101 nahi -> length 1
4  : 3 hai       -> start nahi, skip
200: 199 nahi    -> start. length 1
1  : 0 nahi      -> start. 1,2,3,4 -> length 4
3  : 2 hai skip      2: 1 hai skip
Jawab 4
`),
      '## Dry run: Happy number 19 (digit squares ka sum 1 tak?)',
      d(`
19 -> 1 + 81 = 82
82 -> 64 + 4 = 68
68 -> 36 + 64 = 100
100 -> 1 + 0 + 0 = 1   => Happy (True)

Agar koi number dobara aa jaye (seen set me) to cycle => False.
`),
      '## Common galtiyan',
      '- Har number se ginti shuru karna: O(n^2). Start-check (`x-1 not in s`) zaroori.',
      '- Set me order nahi hota; sorted result chahiye to sorted() karo.',
    ],
  },
  m7l1: {
    top: [
      '## Pakki definition',
      '- **Recursion:** function ka **khud ko chhote input par** bulana, jab tak **base case** na aa jaye.',
      '- **Teen cheezein:** (1) base case (rukne ki shart), (2) recursive case (chhota subproblem), (3) kaam ka combine/return.',
      '- Har call ka ek **stack frame**; depth `d` => space O(d).',
    ],
    add: [
      '## Dry run: factorial(4)',
      c(`
def fact(n):
    if n <= 1: return 1
    return n * fact(n - 1)`),
      d(`
CHADHTE hue (calls):                UTARTE hue (returns):
fact(4) -> 4 * fact(3)              fact(1) = 1
  fact(3) -> 3 * fact(2)            fact(2) = 2 * 1 = 2
    fact(2) -> 2 * fact(1)          fact(3) = 3 * 2 = 6
      fact(1) -> 1 (base)           fact(4) = 4 * 6 = 24
`),
      '## Common galtiyan',
      '- Base case bhool jana: infinite recursion (RecursionError).',
      '- Recursive call chhota input par na ho: `fact(n)` ko `fact(n)` bulana.',
    ],
  },
  m7l2: {
    top: [
      '## Pakki definition',
      '- **Recursion tree:** har call ek node, uske recursive calls bachche. Nodes ki ginti = time, tree ki oonchai = stack space.',
      '- **Overlapping subproblems:** ek hi call baar-baar (fib(2) kai baar). Isse exponential time; **memoization** ya DP se theek.',
    ],
    add: [
      '## Dry run: fib(4) ka tree',
      d(`
                fib(4)
              /        \\
         fib(3)         fib(2)
         /     \\        /    \\
     fib(2)   fib(1) fib(1)  fib(0)
     /    \\
 fib(1)  fib(0)

Total calls = 9.  fib(2) do baar compute hua, fib(1) teen baar.
n = 30 par ~ 2.7 million calls (O(2^n));  memo ke saath sirf 31 calls (O(n)).
`),
      '## Common galtiyan',
      '- "Do recursive calls = O(2^n)" hamesha nahi: agar har call input aadha kare (merge sort) to O(n log n).',
    ],
  },
  m7l3: {
    top: [
      '## Pakki definition',
      '- **Backtracking:** saare possibilities ko DFS se explore karna: **choose -> explore -> un-choose**. Galat raasta dikhte hi wahin se wapas (pruning).',
      '- Output ya state-space exponential ho sakta hai (subsets 2^n, permutations n!), par pruning se kaam kam hota hai.',
    ],
    add: [
      g({ title: 'Subsets of [1, 2]: har element lo ya chhodo', n: [['r', '[]|start', 0, 1, 'client'], ['a', '[1]', 1, 0, 'svc'], ['b', '[]', 1, 2, 'svc'], ['a1', '[1,2]|jawab', 2, 0, 'db'], ['a2', '[1]|jawab', 2, 1, 'db'], ['b1', '[2]|jawab', 2, 2, 'db'], ['b2', '[]|jawab', 2, 3, 'db']], e: [['r', 'a', '1 lo', ''], ['r', 'b', '1 chhodo', ''], ['a', 'a1', '2 lo', ''], ['a', 'a2', '2 chhodo', ''], ['b', 'b1', '2 lo', ''], ['b', 'b2', '2 chhodo', '']] }),
      '## Dry run: subsets  [1, 2]',
      d(`
go(i=0, path=[])
  choose 1 -> path=[1]
    go(i=1)
      choose 2 -> path=[1,2]  i==n -> jawab me [1,2]
      un-choose 2 -> path=[1]  (2 chhodo) i==n -> jawab me [1]
  un-choose 1 -> path=[]
    go(i=1)
      choose 2 -> [2]   -> jawab [2]
      un-choose -> []   -> jawab []
Jawab: [1,2] [1] [2] []   (2^2 = 4)
`),
      '## Common galtiyan',
      '- Result me `path` ki **copy** (`path[:]`) daalo, warna aage badalne par purane answers bhi badal jate hain.',
      '- Un-choose (`path.pop()`) bhool jana.',
    ],
  },
  m7l4: {
    top: [
      '## Pakki definition',
      '- **Permutation:** sab elements ka koi bhi order (n! tarike). **Combination:** order ki parwah nahi (subset of size k).',
      '- **N-Queens:** n x n board par n queens aise ki koi doosre ko na maare (same row, column ya diagonal nahi).',
      '- **Pruning:** partial choice hi invalid ho to us shakha ko turant kaat do.',
    ],
    add: [
      '## Dry run: N-Queens n = 4 (row by row, columns try)',
      d(`
row0 col0  ok
  row1: col0 same col X, col1 diag X, col2 ok -> (1,2)
    row2: col0 col X, col1 diag X, col2 col X, col3 diag X  -> koi nahi, BACKTRACK
  row1: col3 ok -> (1,3)
    row2: col0 col X, col1 ok -> (2,1)
      row3: col0 X, col1 X, col2 diag X, col3 X -> BACKTRACK
    row2: col2 diag X, col3 col X -> BACKTRACK
  row1 khatam -> BACKTRACK to row0
row0 col1  ok
  row1: col3 ok            -> (1,3)
    row2: col0 ok          -> (2,0)
      row3: col2 ok        -> (3,2)   SAARI ROWS BHAR GAYI -> solution
Solution columns = [1, 3, 0, 2]    (n=4 ke 2 solutions hain, doosra [2, 0, 3, 1])
`),
      d(`
. Q . .      row0 col1
. . . Q      row1 col3
Q . . .      row2 col0
. . Q .      row3 col2
`),
      '## Common galtiyan',
      '- Diagonal check: `abs(r1 - r2) == abs(c1 - c2)`; ya sets (`cols`, `r-c`, `r+c`) se O(1).',
      '- Permutation me "used" array ya swap-based approach me swap wapas karna.',
    ],
  },
  m8l1: {
    top: [
      '## Pakki definition',
      '- **Sorting:** elements ko ek order (chhote se bade) me lagana. **Stable:** barabar elements ka relative order nahi badalta. **In-place:** O(1) extra memory.',
      '- **Bubble / Selection / Insertion:** simple, **O(n^2)** worst. Insertion sort chhote ya lagbhag sorted data par O(n) tak tez hai.',
    ],
    add: [
      '## Dry run: bubble sort [5, 1, 4, 2]  (adjacent swap)',
      d(`
pass 1:  5,1 swap -> 1 5 4 2 | 5,4 swap -> 1 4 5 2 | 5,2 swap -> 1 4 2 5   (sabse bada 5 end par)
pass 2:  1,4 ok   -> 1 4 2 5 | 4,2 swap -> 1 2 4 5
pass 3:  koi swap nahi -> sorted [1, 2, 4, 5]    (swap nahi hua to early stop)
`),
      '## Dry run: selection sort [64, 25, 12, 22, 11]  (har baar minimum chuno)',
      d(`
i=0: min = 11  swap(0,4) -> 11 25 12 22 64
i=1: min = 12  swap(1,2) -> 11 12 25 22 64
i=2: min = 22  swap(2,3) -> 11 12 22 25 64
i=3: min = 25  (pehle se jagah par) -> sorted
`),
      '## Dry run: insertion sort [5, 2, 4, 1]  (card sorting)',
      d(`
key=2: 5 ko aage khiskao       -> 2 5 4 1
key=4: 5 ko khiskao            -> 2 4 5 1
key=1: 5, 4, 2 khiskao         -> 1 2 4 5
`),
      '## Common galtiyan',
      '- Selection sort stable nahi hota (swap se barabar elements ka order badal sakta hai).',
      '- Production me khud sort mat likho: `sorted()` / `list.sort()` Timsort (O(n log n), stable).',
    ],
  },
  m8l2: {
    top: [
      '## Pakki definition',
      '- **Merge sort:** divide (aadha-aadha todo) -> conquer (dono ko sort) -> **merge** (do sorted ko jodo). **O(n log n)** hamesha, **O(n)** extra space, **stable**.',
      '- Recurrence: `T(n) = 2T(n/2) + O(n)` => O(n log n) (log n levels x n kaam per level).',
    ],
    add: [
      '## Dry run: [38, 27, 43, 3]',
      d(`
DIVIDE:   [38,27,43,3]
          [38,27]   [43,3]
          [38] [27] [43] [3]            (size 1 = already sorted)

MERGE:    [38]+[27] -> [27,38]
          [43]+[3]  -> [3,43]
          [27,38]+[3,43]:  3 < 27 -> 3 | 27 < 43 -> 27 | 38 < 43 -> 38 | bacha 43
                    -> [3, 27, 38, 43]
`),
      '## Common galtiyan',
      '- Merge me `<=` (na ki `<`) lo to stable rahega.',
      '- Har recursion me slicing (`a[:mid]`) extra memory/time leti hai; indices se bhi kar sakte ho.',
    ],
  },
  m8l3: {
    top: [
      '## Pakki definition',
      '- **Quick sort:** ek **pivot** chuno, **partition** (chhote ek taraf, bade doosri taraf), dono hisson par recursion. Average **O(n log n)**, worst **O(n^2)** (sorted data + bura pivot), in-place, stable nahi.',
      '- **Quickselect:** k-th smallest/largest ke liye sirf ek hissa chhodta hai: average **O(n)**.',
    ],
    add: [
      '## Dry run: Lomuto partition  [4, 2, 7, 1, 5], pivot = last = 5',
      d(`
i = -1 (chhoton ki seema)
j=0  4 <= 5  i=0  swap(0,0)  [4,2,7,1,5]
j=1  2 <= 5  i=1  swap(1,1)  [4,2,7,1,5]
j=2  7 >  5  skip
j=3  1 <= 5  i=2  swap(2,3)  [4,2,1,7,5]
end: pivot ko i+1=3 par rakho: swap(3,4) -> [4,2,1,5,7]
pivot 5 ab apni sahi jagah (index 3). Left [4,2,1], right [7] par recursion.
`),
      '## Common galtiyan',
      '- Sorted array par pehla/aakhri pivot O(n^2) deta hai: **random pivot** ya median-of-three.',
      '- Bahut duplicates par 3-way partition.',
    ],
  },
  m8l4: {
    top: [
      '## Pakki definition',
      '- **Binary search:** **sorted** (ya monotonic) data me search space ko har step aadha karna. **O(log n)**.',
      '- **Invariant:** answer hamesha `[lo, hi]` ke andar hai. Jab `lo > hi` ho to search space khali.',
    ],
    add: [
      '## Dry run: a = [1,3,5,7,9,11], target 7',
      d(`
lo=0 hi=5  mid=2  a[2]=5  < 7  -> lo = 3
lo=3 hi=5  mid=4  a[4]=9  > 7  -> hi = 3
lo=3 hi=3  mid=3  a[3]=7  == 7 -> mil gaya, index 3     (3 comparisons, n=6)
`),
      '## Dry run: nahi mila, a = [1,3,5,7], target 4',
      d(`
lo=0 hi=3  mid=1  3 < 4 -> lo = 2
lo=2 hi=3  mid=2  5 > 4 -> hi = 1
lo=2 > hi=1  ruk -> -1
Insert position = lo = 2   (4 ko index 2 par rakhna sorted rakhega)
`),
      '## Common galtiyan',
      '- `mid = (lo + hi) // 2` Python me safe hai; C/Java me `lo + (hi - lo) // 2` (overflow).',
      '- `lo <= hi` vs `lo < hi` aur `hi = mid` vs `mid - 1`: template ek rakho aur usi par tika raho.',
    ],
  },
  m8l5: {
    top: [
      '## Pakki definition',
      '- **Binary search on answer:** jab "answer x kaam karta hai?" ek **monotonic yes/no** ho (chhote x par no, ek point ke baad hamesha yes), to **x par hi** binary search karo.',
      '- Steps: range `[lo, hi]` tay karo, `can(x)` function likho, minimum x dhundho jiska `can(x)` True ho. Time = `O(log range * cost of can)`.',
    ],
    add: [
      '## Dry run: Koko eating bananas, piles = [3, 6, 7, 11], h = 8',
      d(`
can(speed) = sum(ceil(p / speed)) <= 8 ?

lo=1 hi=11  mid=6   hours = 1+1+2+2 = 6   <= 8  yes -> hi = 6
lo=1 hi=6   mid=3   hours = 1+2+3+4 = 10  >  8  no  -> lo = 4
lo=4 hi=6   mid=5   hours = 1+2+2+3 = 8   <= 8  yes -> hi = 5
lo=4 hi=5   mid=4   hours = 1+2+2+3 = 8   <= 8  yes -> hi = 4
lo == hi == 4  => minimum speed 4
`),
      '## Common galtiyan',
      '- `can()` monotonic nahi hai to binary search galat. Pehle sochke confirm karo.',
      '- "Minimum jo kaam kare" par `hi = mid`; "Maximum jo kaam kare" par `lo = mid + 1` aur `mid` ko upar round karo.',
    ],
  },
};
