import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

export default {
  id: 'm7',
  title: 'Recursion aur backtracking',
  blurb: 'Recursive soch, call stack, recursion tree, subsets, permutations, combination sum, N-Queens aur grid search.',
  lessons: [
    {
      id: 'm7l1', title: 'Recursion: base case, recursive case aur bharosa', mins: 13,
      def: 'Recursion solves a problem by calling itself on a smaller input until it reaches a base case that is answered directly; each call gets its own stack frame.',
      lines: [
        '## Recursion kya hai',
        'Function jab khud ko ek **chhote** input par call kare aur ek jagah rukkar seedha answer de, use recursion kehte hain. Do cheezein zaroori: **base case** (kahan rukna hai) aur **recursive case** (problem ko chhota kaise karna hai). Base case bhoole to function kabhi nahi rukta aur stack overflow hota hai.',
        '## Soch ka tareeka: "bharosa rakho"',
        'Beginners recursion ko poora trace karne ki koshish karte hain aur ghoom jate hain. Behtar: maan lo **chhota problem koi aur solve kar dega**; tum sirf ye socho ki us answer ko use karke bade problem ka answer kaise banta hai. Jaise `fact(n) = n * fact(n-1)`: bharosa rakho `fact(n-1)` sahi aayega.',
        c(`
def fact(n):
    if n <= 1:                 # base case
        return 1
    return n * fact(n - 1)     # recursive case
print(fact(5))

def sum_digits(n):
    if n < 10: return n
    return n % 10 + sum_digits(n // 10)
print(sum_digits(1234))

def reverse(s):
    if len(s) <= 1: return s
    return reverse(s[1:]) + s[0]
print(reverse("abcd"))`),
        o('120\n10\ndcba'),
        '## Call stack me kya hota hai',
        'Har call ka apna frame stack par push hota hai. Base case par pahunchkar answer wapas aata hai aur frames ek-ek karke pop hote hain.',
        g({ title: 'fact(3): andar jaate hue calls, bahar aate hue answers', n: [['a', 'fact(3)', 0, 0, 'svc'], ['b', 'fact(2)', 1, 0, 'svc'], ['d', 'fact(1)|returns 1', 2, 0, 'hl']], e: [['a', 'b', 'call'], ['b', 'd', 'call'], ['d', 'b', 'return 1', 'c'], ['b', 'a', 'return 2', 'c']], note: 'fact(2) = 2*1 = 2, fact(3) = 3*2 = 6.' }),
        '## Fast power: recursion se O(log n)',
        'x^n ko n baar multiply karne ki jagah aadha karo: `x^n = (x^(n/2))^2` (aur n odd ho to ek x aur). Har call me n aadha hota hai, isliye O(log n).',
        c(`
def power(x, n):
    if n == 0: return 1
    h = power(x, n // 2)
    return h * h if n % 2 == 0 else h * h * x
print(power(2, 10), power(3, 5))`),
        o('1024 243'),
        '## Common galtiyan',
        '- Base case bhool jana ya galat likhna (infinite recursion).',
        '- Input chhota na hona (jaise `f(n)` ko `f(n)` hi call karna).',
        '- Ek hi kaam baar-baar karna (fib) -> memoization (module 12).',
        '- Bahut gehri recursion (n = 10^5) -> iterative ya stack se.',
        '> Recursion ko dekhne ka formula: **answer = (kuch kaam) + (chhote input ka answer)**.',
      ],
      quiz: [
        ['Recursion me base case kyu zaroori hai?', 'Warna function kabhi nahi rukta (stack overflow)', 'Speed badhane ke liye', 'Memory bachane ke liye', 'Syntax ke liye', 'Base case recursion ka stopping point hai.'],
        ['`sum_digits(1234)`?', '10', '1234', '4', '24', '4 + 3 + 2 + 1 = 10.'],
        ['`power(x, n)` ki complexity aadha karke?', 'O(log n)', 'O(n)', 'O(n^2)', 'O(1)', 'Har recursion me n aadha ho jata hai.'],
        ['Har recursive call kahan rakhi jati hai?', 'Call stack ke frame me', 'Heap me', 'Disk me', 'Hash table me', 'Call stack har call ke local variables rakhta hai.'],
      ],
    },
    {
      id: 'm7l2', title: 'Recursion tree aur complexity', mins: 11,
      def: 'A recursion tree draws every call as a node; total time is the number of nodes times the work per node, and branching factor raised to depth gives exponential growth.',
      lines: [
        '## Tree banao, ginti karo',
        'Har recursive call ko ek node socho aur uske andar ke calls ko children. Complexity = **kul nodes x har node ka kaam**. Do cheezein dekho: **branching factor** (ek call kitne calls banata hai) aur **depth** (kitni gehrai tak jaata hai).',
        '- Ek call (factorial, linear recursion): depth n, branching 1 -> **O(n)**.',
        '- Do calls (naive fib, subsets): branching 2, depth n -> **O(2^n)**.',
        '- Har level par aadha input, do calls, merge kaam n: **O(n log n)** (merge sort).',
        g({ title: 'Branching 2, depth 3: 8 leaves (2^3)', n: [['r', 'f(3)', 1, 0, 'svc'], ['a', 'f(2)', 0, 1, 'svc'], ['b', 'f(2)', 2, 1, 'svc'], ['c', 'f(1)', 0, 2, 'cache'], ['d', 'f(1)', 1, 2, 'cache'], ['e', 'f(1)', 2, 2, 'cache'], ['f', 'f(1)', 3, 2, 'cache']], e: [['r', 'a', ''], ['r', 'b', ''], ['a', 'c', ''], ['a', 'd', ''], ['b', 'e', ''], ['b', 'f', '']] }),
        '## Divide and conquer ki recurrence',
        'Merge sort: `T(n) = 2 T(n/2) + O(n)`. Tree me log n levels hain aur har level par kul kaam n, isliye **O(n log n)**. Binary search: `T(n) = T(n/2) + O(1)` -> **O(log n)**. Naive fib: `T(n) = T(n-1) + T(n-2)` -> lagbhag 1.6^n (O(2^n) ka upper bound).',
        '## Subsets ki ginti',
        'n elements ke 2^n subsets hote hain (har element: lo ya mat lo). Permutations n! hote hain. Isliye backtracking sirf chhote n (<= 20 / <= 10) par chalti hai.',
        c(`
from itertools import combinations, permutations
a = [1, 2, 3]
print(sum(1 for r in range(len(a) + 1) for _ in combinations(a, r)))
print(len(list(permutations(a))))`),
        o('8\n6'),
        '## Space: recursion ki depth',
        'Space = **sabse gehri chain ki lambai** x har frame ki size. Subsets me depth n, to extra stack O(n) (answer store karne ki space alag).',
        '## Memoization ki jhalak',
        'Naive fib me wahi subproblem baar-baar aate hain. Result dict me save karo to calls O(n) ho jate hain.',
        c(`
memo = {}
def fib(n):
    if n < 2: return n
    if n not in memo:
        memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]
print(fib(10), fib(50))`),
        o('55 12586269025'),
        '> Jab recursion tree me **same node baar-baar** dikhe to memoization (DP) lagao; jab har node **alag** ho (subsets) to backtracking hi sahi hai.',
      ],
      quiz: [
        ['Merge sort ki recurrence?', 'T(n) = 2T(n/2) + O(n)', 'T(n) = T(n-1) + O(1)', 'T(n) = T(n/2) + O(1)', 'T(n) = 2T(n-1)', 'Do aadhe halves aur merge ka O(n) kaam.'],
        ['3 elements ke subsets kitne?', '8', '6', '9', '3', '2^3 = 8.'],
        ['3 elements ki permutations?', '6', '8', '9', '3', '3! = 6.'],
        ['Memoization kab kaam aata hai?', 'Jab same subproblem baar-baar aaye', 'Jab sab subproblem alag hon', 'Jab input bahut chhota ho', 'Jab loop use karna ho', 'Overlap hone par saved result reuse hota hai.'],
      ],
    },
    {
      id: 'm7l3', title: 'Backtracking: choose, explore, unchoose', mins: 14,
      def: 'Backtracking builds a solution step by step, explores each choice recursively, and undoes (backtracks) a choice when it leads to a dead end or after recording a solution.',
      lines: [
        '## Template',
        'Backtracking ek tarah ki **smart brute force** hai: saare options try karo, par jaise hi pata chale ki ye raasta kaam nahi karega to turant wapas lauto (pruning). Teen step: **choose** (ek option lo), **explore** (recursion se aage badho), **unchoose** (option wapas hatao taaki doosra try ho sake).',
        g({ title: 'Subsets of [1,2]: har element lo ya chhodo', n: [['r', 'start []', 1, 0, 'client'], ['a', '[1]', 0, 1, 'svc'], ['b', '[]', 2, 1, 'svc'], ['c', '[1,2]', 0, 2, 'hl'], ['d', '[1]', 1, 2, 'hl'], ['e', '[2]', 2, 2, 'hl'], ['f', '[]', 3, 2, 'hl']], e: [['r', 'a', 'lo 1'], ['r', 'b', 'chhodo 1'], ['a', 'c', 'lo 2'], ['a', 'd', 'chhodo 2'], ['b', 'e', 'lo 2'], ['b', 'f', 'chhodo 2']] }),
        '## Subsets',
        c(`
def subsets(a):
    out = []
    def go(i, cur):
        if i == len(a):
            out.append(cur[:])        # copy rakho, cur badalta rahega
            return
        go(i + 1, cur)                # a[i] mat lo
        cur.append(a[i])              # choose
        go(i + 1, cur)                # explore
        cur.pop()                     # unchoose
    go(0, [])
    return out
print(subsets([1, 2, 3]))`),
        o('[[], [3], [2], [2, 3], [1], [1, 3], [1, 2], [1, 2, 3]]'),
        '`out.append(cur[:])` me **copy** zaroori hai, nahi to saare answers ek hi list ko point karenge aur end me sab khali dikhenge. Ye backtracking ki sabse common galti hai.',
        '## Combination Sum',
        '**Sawal:** candidates (distinct) se jodkar target banao, har number kitni bhi baar le sakte ho. `[2,3,6,7]`, target 7 -> `[[2,2,3],[7]]`.',
        c(`
def combo_sum(c, target):
    out = []
    def go(i, rem, cur):
        if rem == 0:
            out.append(cur[:]); return
        if rem < 0 or i == len(c):    # pruning: bahut zyada ya options khatam
            return
        cur.append(c[i])
        go(i, rem - c[i], cur)        # wahi number dobara le sakte hain
        cur.pop()
        go(i + 1, rem, cur)           # is number ko chhodkar aage
    go(0, target, [])
    return out
print(combo_sum([2, 3, 6, 7], 7))`),
        o('[[2, 2, 3], [7]]'),
        '**Pruning:** `rem < 0` par turant wapas aana poori subtree bacha leta hai. Candidates ko sort karke `c[i] > rem` par break karne se aur bachat hoti hai.',
        '## Backtracking kab',
        'Jab "saare possible combinations/arrangements batao" ya "koi valid arrangement dhoondo" jaisa sawal ho aur n chhota ho. Output me hi exponential cheezein hoti hain, isliye time O(2^n) ya O(n!) normal hai.',
        '> Template yaad: `def go(state): if complete: save; return; for option in choices: if valid: choose; go(next); unchoose`.',
      ],
      quiz: [
        ['Backtracking ke teen step?', 'Choose, explore, unchoose', 'Sort, search, merge', 'Push, pop, peek', 'Read, write, delete', 'Option lo, aage badho, wapas hatao.'],
        ['`out.append(cur[:])` me `[:]` kyu?', 'Copy banane ke liye, warna cur badalne se saare answers badal jayenge', 'Sort karne ke liye', 'Speed ke liye', 'Syntax rule', 'List reference hai; copy na karo to sab entries ek hi list hoti hain.'],
        ['Pruning kya hai?', 'Aise raaste ko turant chhod dena jo valid nahi ho sakta', 'Array sort karna', 'Memory free karna', 'Recursion ko loop banana', 'Jaise rem < 0 par wapas aana.'],
        ['Subsets me time complexity?', 'O(2^n)', 'O(n)', 'O(n^2)', 'O(log n)', 'Har element ke do choices.'],
      ],
    },
    {
      id: 'm7l4', title: 'Permutations, N-Queens aur Word Search', mins: 15,
      def: 'Permutations, N-Queens and grid word search are classic backtracking problems: track used items or attacked lines, recurse, and undo the choice so the next branch starts clean.',
      lines: [
        '## Permutations',
        'Har position par woh elements try karo jo abhi use nahi hue. `used` array se track karo.',
        c(`
def permute(a):
    out, used, cur = [], [False] * len(a), []
    def go():
        if len(cur) == len(a):
            out.append(cur[:]); return
        for i in range(len(a)):
            if used[i]: continue
            used[i] = True; cur.append(a[i])      # choose
            go()                                  # explore
            cur.pop(); used[i] = False            # unchoose
    go()
    return out
print(permute([1, 2, 3]))`),
        o('[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]'),
        'Time O(n * n!) (n! permutations, har ek copy karne me n).',
        '## N-Queens',
        'n x n board par n queens aise rakho ki koi ek doosre ko attack na kare (same row/column/diagonal). Row-by-row queen rakho. Column, aur dono diagonals ko sets me track karo: `r - c` ek diagonal ke liye constant hai, `r + c` doosre ke liye.',
        '~ 4-Queens ka ek solution (Q = queen):\n. Q . .\n. . . Q\nQ . . .\n. . Q .',
        c(`
def n_queens(n):
    cols, d1, d2 = set(), set(), set()
    def go(r):
        if r == n: return 1
        total = 0
        for c in range(n):
            if c in cols or (r - c) in d1 or (r + c) in d2:
                continue                       # pruning
            cols.add(c); d1.add(r - c); d2.add(r + c)
            total += go(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c)
        return total
    return go(0)
print(n_queens(4), n_queens(6), n_queens(8))`),
        o('2 4 92'),
        'Pruning ki wajah se 8-queens ke 16 million possibilities nahi, sirf kuch hazaar nodes dekhne padte hain.',
        '## Word Search (grid me backtracking)',
        'Grid me kisi bhi cell se shuru karke 4 directions me chalo aur word ke letters match karo. Ek cell ek hi path me ek baar use hota hai, to visit karte waqt us cell ko mark karo aur wapas aate waqt hatao.',
        c(`
def exist(board, word):
    R, C = len(board), len(board[0])
    def go(r, c, i):
        if i == len(word): return True
        if r < 0 or c < 0 or r >= R or c >= C or board[r][c] != word[i]:
            return False
        keep, board[r][c] = board[r][c], "#"          # choose (mark)
        ok = (go(r + 1, c, i + 1) or go(r - 1, c, i + 1) or
              go(r, c + 1, i + 1) or go(r, c - 1, i + 1))
        board[r][c] = keep                              # unchoose
        return ok
    return any(go(r, c, 0) for r in range(R) for c in range(C))

b = [list("ABCE"), list("SFCS"), list("ADEE")]
print(exist(b, "ABCCED"), exist(b, "SEE"), exist(b, "ABCB"))`),
        o('True True False'),
        '`"ABCB"` False hai kyunki last B ke liye wahi pehla B dobara use karna padega, jo allowed nahi. Time O(R*C*4^L) worst case (L = word length).',
        '## Backtracking vs DP',
        'Dono recursion hain. Backtracking **saare solutions** dhoondhta/ginata hai (tree ke har raaste). DP tab aata hai jab sirf **count ya best value** chahiye aur subproblems repeat hote hain. Pehle backtracking likho, repeat dikhe to memoize karo.',
      ],
      quiz: [
        ['4 queens ke kitne distinct solutions hain?', '2', '4', '1', '8', 'n=4 ke exactly 2 solutions hain.'],
        ['N-Queens me ek hi diagonal par `r - c` kaisa rehta hai?', 'Constant', 'Badalta rehta hai', 'Hamesha 0', 'Hamesha n', 'Ek diagonal ke saare cells ka r-c same hota hai.'],
        ['Word search me cell ko "#" kyu mark karte hain?', 'Same path me cell dobara use na ho', 'Cell delete karne ke liye', 'Sort karne ke liye', 'Speed badhane ke liye', 'Visited mark se loop me wapas wahi cell nahi lete.'],
        ['3 elements ki permutations banane ki time?', 'O(n * n!)', 'O(n)', 'O(2^n)', 'O(n^2)', 'n! results, har ek ko copy karne me n.'],
        ['Backtracking aur DP me farak?', 'Backtracking saare solutions explore karti hai; DP overlapping subproblems reuse karta hai', 'Dono bilkul same', 'DP sirf loops se hota hai', 'Backtracking me recursion nahi hota', 'Alag goals: enumerate vs optimise/count.'],
      ],
    },
  ],
};
