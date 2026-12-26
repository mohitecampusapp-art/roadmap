import { c, d, g, o } from '../../../deep/h.js';

// Module 1-4: pakki definition (top) + diagram / dry run / galtiyan (add)
export default {
  m1l1: {
    top: [
      '## Pakki definition',
      '- **Variable:** memory me kisi object ka **naam (label)**. Python me variable value nahi rakhta, object ko *point* karta hai.',
      '- **Data type:** batata hai object kis tarah ka hai aur us par kaun se operations ho sakte hain (`int`, `float`, `str`, `bool`, `list`, `dict`...).',
      '- **Mutable:** object badla ja sakta hai (list, dict, set). **Immutable:** nahi badal sakta (int, str, tuple); "badalne" par naya object banta hai.',
    ],
    add: [
      '## Dry run: reference aur immutability',
      d(`
Code            a        b        Memory me kya hua
a = 5           a -> 5            int object 5 banaya
b = a           a -> 5 <- b       b ne wahi object pakda
a = a + 1       a -> 6   b -> 5   naya int 6 bana, a use point karne laga (5 immutable tha)
`),
      d(`
Code               x            y            Nateeja
x = [1, 2]         x -> [1,2]
y = x              x,y -> [1,2]               ek hi list, do naam
y.append(3)        x,y -> [1,2,3]             list mutable thi: dono me dikhega
z = x.copy()       z -> [1,2,3] (alag object) z badlega to x nahi badlega
`),
      '## Common galtiyan',
      '- `b = a` ko copy samajhna: list/dict ke case me yeh sirf doosra naam hai. Copy ke liye `.copy()` ya `list(a)`.',
      '- `x = []` ko default argument banana (agle lessons me): ek hi list sab calls me share hoti hai.',
      '- `==` (value barabar) aur `is` (same object) ko mix karna.',
    ],
  },
  m1l2: {
    top: [
      '## Pakki definition',
      '- **Control flow:** program ke statements ka chalne ka order. Teen cheezein: **sequence** (ek ke baad ek), **selection** (`if/elif/else`), **iteration** (`for`, `while`).',
      '- **Loop invariant:** wo baat jo har iteration ke shuru me sach hoti hai. Isi se loop ka sahi hona sabit hota hai.',
    ],
    add: [
      g({ title: 'if / elif / else ka flow', n: [['s', 'marks', 0, 0, 'client'], ['a', 'marks >= 90 ?', 1, 0, 'hl'], ['ra', 'grade = A', 2, 0, 'db'], ['b', 'marks >= 60 ?', 1, 1, 'hl'], ['rb', 'grade = B', 2, 1, 'db'], ['rc', 'grade = C', 1, 2, 'db']], e: [['s', 'a', ''], ['a', 'ra', 'haan', ''], ['a', 'b', 'nahi', ''], ['b', 'rb', 'haan', ''], ['b', 'rc', 'nahi', '']] }),
      '## Dry run: for loop ka sum',
      c(`
total = 0
for i in range(1, 5):
    total += i
print(total)`),
      d(`
i    total (pehle)   total += i   total (baad)
1    0               0 + 1        1
2    1               1 + 2        3
3    3               3 + 3        6
4    6               6 + 4        10
loop khatam (range 5 tak nahi jaata) -> print: 10
`),
      '## Dry run: while loop (digits ginna)',
      c(`
n, count = 472, 0
while n > 0:
    n //= 10
    count += 1
print(count)`),
      d(`
n      n > 0 ?   n //= 10   count
472    haan      47         1
47     haan      4          2
4      haan      0          3
0      nahi -> loop band, print 3
`),
      o('10 aur 3'),
      '## Common galtiyan',
      '- `range(1, 5)` me **5 shaamil nahi**; end exclusive hota hai.',
      '- `while` me update bhool jana = infinite loop.',
      '- Loop ke andar usi list ko badalna jis par loop chal raha hai.',
    ],
  },
  m1l3: {
    top: [
      '## Pakki definition',
      '- **Function:** naam wala code ka block jo **parameters** (input) leta hai aur `return` se **output** deta hai. Ek baar likho, kai baar chalao.',
      '- **Scope:** variable kahan dikhta hai. Python **LEGB** order me dhundhta hai: Local, Enclosing, Global, Built-in.',
      '- **Call stack:** har function call ka ek frame bante hain jisme uske local variables hote hain; return par frame hat jata hai.',
    ],
    add: [
      '## Dry run: call stack',
      c(`
def square(x):
    return x * x

def sum_sq(a, b):
    return square(a) + square(b)

print(sum_sq(2, 3))`),
      d(`
Step 1: sum_sq(2,3) call      stack: [sum_sq a=2 b=3]
Step 2: square(2) call        stack: [sum_sq, square x=2]
Step 3: square return 4       stack: [sum_sq]            (frame hata)
Step 4: square(3) call        stack: [sum_sq, square x=3]
Step 5: square return 9       stack: [sum_sq]
Step 6: sum_sq return 4 + 9   stack: []                  -> 13
`),
      o('13'),
      '## Common galtiyan',
      '- `return` bhool jana: function `None` deta hai.',
      '- Function ke andar global variable ko badalne ke liye `global` likhna padta hai; warna naya local ban jata hai.',
      '- Print karna aur return karna alag cheezein hain: print screen par dikhata hai, return value deta hai.',
    ],
  },
  m1l4: {
    top: [
      '## Pakki definition',
      '- **List:** ordered, mutable sequence. Index se access O(1), end me append O(1), beech me insert/delete O(n).',
      '- **Dict:** key -> value mapping, **hash table** par bana. Lookup/insert/delete average O(1). Keys hashable honi chahiye.',
      '- **Set:** unique elements ka unordered collection. `in` check average O(1).',
      '- **String:** immutable sequence of characters.',
    ],
    add: [
      g({ title: 'Kaun sa structure kab', n: [['q', 'Kya chahiye?', 0, 1, 'client'], ['l', 'list|order + index', 1, 0, 'svc'], ['d', 'dict|key se value', 1, 1, 'svc'], ['s', 'set|unique + fast in', 1, 2, 'svc'], ['t', 'tuple|badalna nahi', 1, 3, 'svc']], e: [['q', 'l', ''], ['q', 'd', ''], ['q', 's', ''], ['q', 't', '']] }),
      '## Dry run: dict se ginti',
      c(`
words = ["a", "b", "a", "c", "a"]
cnt = {}
for w in words:
    cnt[w] = cnt.get(w, 0) + 1
print(cnt)`),
      d(`
w    cnt.get(w, 0)   cnt (baad me)
a    0               {a:1}
b    0               {a:1, b:1}
a    1               {a:2, b:1}
c    0               {a:2, b:1, c:1}
a    2               {a:3, b:1, c:1}
`),
      o("{'a': 3, 'b': 1, 'c': 1}"),
      '## Common galtiyan',
      '- List me `x in lst` O(n) hai, set me O(1). Baar-baar membership check ho to set banao.',
      '- Dict me missing key par `d[k]` KeyError deta hai; `d.get(k, default)` safe hai.',
      '- List ko dict key banana: TypeError (unhashable). Tuple use karo.',
    ],
  },
  m1l5: {
    top: [
      '## Pakki definition',
      '- **Algorithm:** kisi problem ko hal karne ke **finite, clear steps**. Input -> steps -> output.',
      '- **Dry run:** code ko computer ki tarah haath se chalana: har line par variables ki value likhna. Bug aur galat soch dono yahi pakadta hai.',
      '- **Edge case:** sabse ajeeb input (khali, ek element, sab same, negative, bahut bada).',
    ],
  },
  m2l1: {
    top: [
      '## Pakki definition',
      '- **Time complexity:** input size `n` badhne par operations ki ginti kaise badhti hai. Seconds nahi, **growth rate** naapte hain.',
      '- **Big-O (upper bound):** `f(n) = O(g(n))` agar koi constants `c > 0` aur `n0` hain jinke liye har `n >= n0` par `f(n) <= c * g(n)`.',
      '- Matlab: bade `n` par f(n), g(n) ke multiple se zyada tez nahi badhta. Constants aur chhote terms ignore: `3n^2 + 5n + 7 = O(n^2)`.',
      '- **Growth order (chhote se bade):** `O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n) < O(n!)`.',
    ],
    add: [
      '## Dry run: operations ginna',
      c(`
def f(n):
    c = 0
    for i in range(n):          # n baar
        for j in range(n):      # har i par n baar
            c += 1
    return c`),
      d(`
n = 3:
i=0: j=0,1,2   -> 3 operations
i=1: j=0,1,2   -> 3 operations
i=2: j=0,1,2   -> 3 operations
total = 9 = 3^2

n = 10 -> 100,  n = 100 -> 10000   (n badha 10x, kaam 100x) => O(n^2)
`),
      '## Common galtiyan',
      '- Big-O ko "exact time" samajhna. Yeh sirf growth ka andaza hai.',
      '- Do alag loops (ek ke baad ek) ko multiply karna. Peeche peeche = **add** (`O(n + m)`), andar andar = **multiply**.',
    ],
  },
  m2l2: {
    top: [
      '## Pakki definition',
      '- **Rule of thumb:** ek loop jo `n` baar = O(n); nested = guna; loop jo har baar aadha kare (`i //= 2` ya `i *= 2`) = **O(log n)**; recursion jo do branch me tode aur har me aadha = O(n log n) (merge sort).',
      '- **Dominant term:** sum me sabse tez badhta term bacha lo, baaki hata do.',
    ],
    add: [
      '## Dry run: O(log n) loop',
      c(`
i = 1
while i < n:
    i *= 2`),
      d(`
n = 16:
i = 1  -> 2  -> 4  -> 8  -> 16 (16 < 16 nahi, ruk gaya)
iterations = 4 = log2(16)

n = 1024 -> sirf 10 iterations.  n = 10^9 -> sirf ~30 iterations.
`),
      g({ title: 'Complexity kitne operations deti hai (n = 1000)', n: [['a', 'O(1)|1', 0, 0, 'db'], ['b', 'O(log n)|~10', 1, 0, 'db'], ['c', 'O(n)|1,000', 2, 0, 'hl'], ['d2', 'O(n log n)|~10,000', 0, 1, 'hl'], ['e2', 'O(n^2)|1,000,000', 1, 1, 'client'], ['f2', 'O(2^n)|10^301 (nahi chalega)', 2, 1, 'ext']], e: [] }),
      '## Common galtiyan',
      '- `for i in range(n): for j in range(i):` ka kaam `n(n-1)/2` hai, jo phir bhi **O(n^2)** hai.',
      '- Built-in calls ka bhi cost hota hai: `x in list`, `list.insert(0, x)`, `s1 + s2`, `sorted()` sab chhupa hua loop hain.',
    ],
  },
  m2l3: {
    top: [
      '## Pakki definition',
      '- **Space complexity:** algorithm ko input ke alawa **extra memory** kitni chahiye, `n` ke function me. Recursion ka **call stack bhi** ginte hain.',
      '- **In-place:** extra memory O(1) (sirf kuch variables). Input ko hi badalkar kaam.',
    ],
    add: [
      '## Constraints se algorithm chunna',
      d(`
n (input size)      Chalne layak complexity
n <= 10             O(n!), O(2^n)   (brute force, backtracking)
n <= 20             O(2^n)
n <= 500            O(n^3)
n <= 5,000          O(n^2)
n <= 10^5 / 10^6    O(n log n) ya O(n)
n <= 10^9 ya zyada  O(log n) ya O(1)  (binary search, math)

Thumb rule: ek second me lagbhag 10^7 se 10^8 simple operations.
`),
      '## Dry run: recursion ka space',
      c(`
def total(n):
    if n == 0: return 0
    return n + total(n - 1)`),
      d(`
total(3): stack me frames: total(3) -> total(2) -> total(1) -> total(0)
max depth = n + 1 frames  => extra space O(n), bhale hi koi list nahi banayi.
Loop version (s += i) me space O(1).
`),
      '## Common galtiyan',
      '- Recursion me space ko O(1) samajh lena. Depth `n` ho to stack O(n).',
      '- Python ki default recursion limit ~1000 hai; bade `n` par loop ya iterative approach.',
    ],
  },
  m2l4: {
    top: [
      '## Pakki definition',
      '- **Best case:** sabse achha input par kaam (linear search me pehla element: O(1)).',
      '- **Worst case:** sabse bura input (element nahi mila: O(n)). Interview me **default worst case** hi poochhte hain.',
      '- **Average case:** sab inputs par ausat. **Amortized:** ek lambe sequence ke operations ka ausat (dynamic array append amortized O(1)).',
      '- **Big-Omega** lower bound, **Big-Theta** tight bound (upper = lower).',
    ],
    add: [
      '## Dry run: linear search ke teen case',
      c(`
def find(a, x):
    for i, v in enumerate(a):
        if v == x: return i
    return -1`),
      d(`
a = [7, 3, 9, 1, 5]

find(a, 7): i=0 par mil gaya        -> 1 comparison   (best O(1))
find(a, 1): i=0,1,2,3 -> mila       -> 4 comparisons  (beech ka)
find(a, 8): i=0..4 sab dekhe, nahi  -> 5 comparisons  (worst O(n))
`),
      '## Dry run: dynamic array amortized O(1)',
      d(`
capacity 1 -> 2 -> 4 -> 8  (full hone par double, purane items copy)
append 1: cap1 ok            cost 1
append 2: full, grow to 2    cost 1 + copy 1
append 3: full, grow to 4    cost 1 + copy 2
append 4: ok                 cost 1
append 5: full, grow to 8    cost 1 + copy 4
...
8 appends ka total ~ 8 + (1+2+4) = 15 => har append ka ausat < 2 = O(1) amortized
`),
      '## Common galtiyan',
      '- Worst case ko hi "complexity" maan lena theek hai, par quicksort jaisi cheezon me average alag hota hai (O(n log n) vs worst O(n^2)).',
    ],
  },
  m3l1: {
    top: [
      '## Pakki definition',
      '- **Array:** **contiguous (lagatar) memory** me same-size elements. Element ka address = `base + i * size`, isliye index se access **O(1)**.',
      '- Python `list` ek **dynamic array** hai (andar pointers ki array, jo jaroorat par badi hoti hai).',
      '- **Cost:** access O(1), end me append amortized O(1), beech me insert/delete O(n) (elements khiskane padte hain), search O(n).',
    ],
    add: [
      '## Dry run: beech me insert (shifting)',
      c(`
a = [10, 20, 30, 40]
a.insert(1, 99)`),
      d(`
index:   0   1   2   3
start : [10, 20, 30, 40]
shift  : 40 ko idx4 par, 30 ko idx3, 20 ko idx2  (peeche se, 3 moves)
write  : idx1 = 99
end   : [10, 99, 20, 30, 40]
Worst case (idx 0 par insert) -> n moves => O(n)
`),
      '## Common galtiyan',
      '- Index out of range: valid index `0..n-1`; negative index peeche se (`a[-1]` last).',
      '- Loop me `a.pop(0)` ya `a.insert(0, x)`: har baar O(n); queue ke liye `deque`.',
    ],
  },
  m3l2: {
    top: [
      '## Pakki definition',
      '- **Prefix sum:** `pre[i] = a[0] + ... + a[i-1]`. Range sum `a[l..r] = pre[r+1] - pre[l]`, **O(1)** per query, build O(n).',
      '- **Kadane:** maximum sum **contiguous subarray**. Har element par faisla: purane subarray me jodo ya yahin se naya shuru karo.',
    ],
    add: [
      '## Dry run: prefix sum query',
      d(`
a   = [3, 1, 4, 1, 5]
pre = [0, 3, 4, 8, 9, 14]        (pre[0] = 0, pre[i+1] = pre[i] + a[i])

sum(a[1..3]) = pre[4] - pre[1] = 9 - 3 = 6      (1 + 4 + 1)
sum(a[0..4]) = pre[5] - pre[0] = 14
`),
      '## Dry run: Kadane  a = [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
      d(`
x     cur = max(x, cur + x)     best
-2    -2 (start)                -2
 1    max(1, -1)  = 1           1
-3    max(-3, -2) = -2          1
 4    max(4, 2)   = 4           4
-1    max(-1, 3)  = 3           4
 2    max(2, 5)   = 5           5
 1    max(1, 6)   = 6           6
-5    max(-5, 1)  = 1           6
 4    max(4, 5)   = 5           6
Jawab 6  (subarray [4, -1, 2, 1])
`),
      '## Common galtiyan',
      '- Prefix array ka size `n + 1` rakho (pehla 0), warna `l = 0` par alag case likhna padta hai.',
      '- Kadane me `best = 0` se shuru karna: sab negative array par galat (jawab negative hona chahiye).',
    ],
  },
  m3l3: {
    top: [
      '## Pakki definition',
      '- **Two pointers:** do index (`l`, `r`) jo array par chalte hain aur har step me ek ya dono ko surakshit tarike se aage/peeche karte hain, taaki O(n^2) ki jagah **O(n)** me kaam ho.',
      '- Do style: **opposite ends** (sorted array me `l` shuru se, `r` end se) aur **same direction** (slow/fast, read/write pointer).',
    ],
    add: [
      '## Dry run: sorted array me Two Sum (target 15)',
      d(`
a = [1, 2, 4, 7, 11, 15]    target = 15

l=0 r=5   1 + 15 = 16 > 15   -> r--     (sum bada, bada number chhodo)
l=0 r=4   1 + 11 = 12 < 15   -> l++     (sum chhota, chhota number chhodo)
l=1 r=4   2 + 11 = 13 < 15   -> l++
l=2 r=4   4 + 11 = 15 == 15  -> mil gaya: indices (2, 4)
`),
      g({ title: 'Two pointers: dono kinare se andar', n: [['l', 'l = 0', 0, 0, 'client'], ['a', 'array|[1 2 4 7 11 15]', 1, 0, 'db'], ['r', 'r = n-1', 2, 0, 'client']], e: [['l', 'a', 'aage'], ['r', 'a', 'peeche']] }),
      '## Dry run: duplicates hatana (read/write pointer)',
      d(`
a = [1, 1, 2, 2, 3]       w = 1 (agla likhne ki jagah)
r=1: a[1]=1 == a[0]       skip
r=2: a[2]=2 != a[1]       a[w=1] = 2, w=2   -> [1,2,2,2,3]
r=3: a[3]=2 == a[2]       skip
r=4: a[4]=3 != a[3]       a[w=2] = 3, w=3   -> [1,2,3,2,3]
unique length = w = 3  (pehle 3 elements [1,2,3])
`),
      '## Common galtiyan',
      '- Two pointers (opposite) sirf **sorted** array par chalte hain; unsorted ho to pehle sort ya hash map.',
      '- `while l < r` vs `l <= r`: do alag elements chahiye to `<`.',
    ],
  },
  m3l4: {
    top: [
      '## Pakki definition',
      '- **Sliding window:** array/string ka ek **contiguous hissa** `[l, r]` jise `r` badhakar bada aur `l` badhakar chhota karte hain. Har element **ek baar andar, ek baar bahar** => O(n).',
      '- **Fixed window:** size `k` tay. **Variable window:** shart (jaise "koi repeat nahi") tootte hi `l` badhao.',
    ],
    add: [
      '## Dry run: longest substring bina repeat ke  s = "abcabcbb"',
      d(`
r  ch  window (l..r)   action                          best
0  a   a               add                             1
1  b   ab              add                             2
2  c   abc             add                             3
3  a   a dup! l: 0->1  window ab c a -> "bca"          3
4  b   b dup! l: 1->2  "cab"                           3
5  c   c dup! l: 2->3  "abc"                           3
6  b   b dup! l: 3->5  "cb"                            3
7  b   b dup! l: 5->7  "b"                             3
Jawab 3 ("abc")
`),
      g({ title: 'Window ka vyavhar', n: [['g', 'r aage badhao|window bada', 0, 0, 'client'], ['c', 'Shart toot gayi?', 1, 0, 'hl'], ['s', 'l aage badhao|window chhota', 2, 0, 'svc'], ['u', 'best update', 1, 1, 'db']], e: [['g', 'c', ''], ['c', 's', 'haan', ''], ['s', 'c', 'dobara check', ''], ['c', 'u', 'nahi', ''], ['u', 'g', 'agla r', '']] }),
      '## Common galtiyan',
      '- Window ke andar counts/set ko `l` hatate waqt update karna bhool jana.',
      '- Fixed window me pehla window alag se banao, phir ek add + ek remove.',
    ],
  },
  m3l5: {
    top: [
      '## Pakki definition',
      '- **String:** characters ka **immutable** sequence. `s[i]` O(1), `s + t` O(n) (naya string), isliye loop me `+=` ki jagah `list` me jodkar `"".join()`.',
      '- **Palindrome:** seedha aur ulta same. **Anagram:** same letters, alag order. **Prefix/suffix:** shuru/end ka hissa.',
    ],
    add: [
      '## Dry run: palindrome (do pointers) "racecar"',
      d(`
l=0 r=6   r == r  ok
l=1 r=5   a == a  ok
l=2 r=4   c == c  ok
l=3 r=3   l >= r  ruk -> True
`),
      '## Dry run: Valid Palindrome II ("ek character hata sakte ho") s = "abca"',
      d(`
l=0 r=3   a == a ok
l=1 r=2   b != c  mismatch
  option 1: l ko skip -> s[2..2] = "c"   palindrome  -> True
Jawab True (ya to s[l] hatao ya s[r], dono me se ek palindrome bana de)
`),
      '## Dry run: anagram check (counts)',
      d(`
s = "listen"  t = "silent"
count(s): l1 i1 s1 t1 e1 n1
t padhte hue har char ka count ghatao: s,i,l,e,n,t -> sab 0
sab zero => anagram True      (sorting O(n log n), counting O(n))
`),
      '## Common galtiyan',
      '- Case/space/punctuation ka dhyan: pehle `ch.isalnum()` aur `lower()`.',
      '- Unicode / ASCII ke liye fixed 26-size array tabhi jab sirf `a-z` ho; warna dict/Counter.',
    ],
  },
  m4l1: {
    top: [
      '## Pakki definition',
      '- **Linked list:** nodes ki chain; har node me **data** aur **next pointer**. Memory me bikhre ho sakte hain (array ki tarah contiguous nahi).',
      '- **Cost:** head par insert/delete **O(1)**, index se access/search **O(n)** (chalna padta hai), pichhla node pata ho to beech me insert O(1).',
      '- Array se farak: random access nahi, par beech me insert/delete me elements khiskane nahi padte.',
    ],
    add: [
      '## Dry run: head par insert aur beech se delete',
      d(`
Shuru:   head -> [1] -> [2] -> [3] -> None

insert_head(0):
  new = [0];  new.next = head;  head = new
  head -> [0] -> [1] -> [2] -> [3] -> None

delete value 2:
  prev=[1], cur=[2]   (cur.val == 2)
  prev.next = cur.next      ([1] ab seedha [3] ko point karta hai)
  head -> [0] -> [1] -> [3] -> None
`),
      '## Common galtiyan',
      '- Head ko delete karna alag case hai: `dummy` node (`dummy.next = head`) se code saaf rehta hai.',
      '- Pointer todne se pehle `next` ko save karo, warna aage ki list kho jati hai.',
      '- `while cur.next` vs `while cur`: `None` par `.next` likhne se AttributeError.',
    ],
  },
  m4l3: {
    top: [
      '## Pakki definition',
      '- **Fast/slow pointers (Floyd):** do pointer ek hi list par; `slow` 1 step, `fast` 2 step. Isse **middle**, **cycle** aur **n-th from end** O(n) time, O(1) space me milte hain.',
      '- **Cycle ka proof:** cycle ke andar fast, slow ke relative 1 step se paas aata hai, isliye wo kabhi na kabhi mil jate hain.',
    ],
    add: [
      '## Dry run: middle  1 -> 2 -> 3 -> 4 -> 5',
      d(`
slow=1 fast=1
step 1: slow=2  fast=3
step 2: slow=3  fast=5
fast.next is None -> ruk. Middle = slow = 3

Even list 1->2->3->4: slow=1,fast=1 -> (2,3) -> (3, None) fast None, ruk. slow=3 (doosra middle)
`),
      '## Dry run: cycle  1 -> 2 -> 3 -> 4 -> (wapas 2)',
      d(`
slow=1 fast=1
step 1: slow=2  fast=3
step 2: slow=3  fast=2     (3 -> 4 -> 2)
step 3: slow=4  fast=4     (2 -> 3 -> 4)
slow == fast => cycle hai
Bina cycle ke fast None par pahunch jata hai.
`),
      g({ title: 'Cycle me fast, slow ko pakad leta hai', n: [['n1', '1', 0, 0, 'client'], ['n2', '2', 1, 0, 'svc'], ['n3', '3', 2, 0, 'svc'], ['n4', '4', 2, 1, 'svc']], e: [['n1', 'n2', ''], ['n2', 'n3', ''], ['n3', 'n4', ''], ['n4', 'n2', 'wapas', '']] }),
      '## Dry run: n-th node from end (n=2)  1->2->3->4->5',
      d(`
fast ko pehle n=2 step aage: slow=1, fast=3
dono ek ek step: (slow=2,fast=4) (3,5) (4,None) fast None -> ruk
slow=4 => end se 2nd node (4). Gap hamesha n rahta hai, isliye fast end par to slow end se n peeche.
Delete ke liye slow ko 'ek pehle' rokna padta hai (dummy node se aasaan).
`),
      '## Common galtiyan',
      '- Loop condition: `while fast and fast.next` (dono check, warna None error).',
      '- Cycle ka start dhundhne ke liye: meeting ke baad ek pointer head par laao, dono ek-ek step chalao; jahan milen wahi cycle ka start.',
    ],
  },
  m4l4: {
    top: [
      '## Pakki definition',
      '- **Merge two sorted lists:** do sorted lists ko pointer se compare karke ek sorted list banana. O(n + m) time.',
      '- **Doubly linked list:** har node me `prev` aur `next`. Kisi node ko pata ho to **O(1)** me delete kar sakte hain.',
      '- **LRU cache:** capacity bhar jaye to **sabse kam recently use** hua item nikalo. Hash map + doubly linked list se get/put dono **O(1)**.',
    ],
    add: [
      '## Dry run: merge  [1, 3, 5] aur [2, 4]',
      d(`
a=1 b=2   1 < 2  -> 1 lo       result: 1
a=3 b=2   2 < 3  -> 2 lo       result: 1 2
a=3 b=4   3 < 4  -> 3 lo       result: 1 2 3
a=5 b=4   4 < 5  -> 4 lo       result: 1 2 3 4
b khatam -> bacha hua a (5) seedha jodo   result: 1 2 3 4 5
`),
      '## Dry run: LRU (capacity 2)',
      d(`
put(1,A)      order (purana -> naya): 1
put(2,B)      1 2
get(1)        1 use hua -> 2 1
put(3,C)      full! sabse purana = 2 nikalo -> 1 3
get(2)        -1 (nikal chuka)
`),
      '## Common galtiyan',
      '- Merge me `dummy` node se head ka special case khatam.',
      '- LRU me **dono** structure sync rakho: dict se delete ho to list se bhi.',
    ],
  },
};
