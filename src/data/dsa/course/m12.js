import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

export default {
  id: 'm12',
  title: 'Dynamic Programming',
  blurb: 'DP ka framework, 1D aur 2D DP, knapsack, LIS, edit distance. Memoization se tabulation tak.',
  lessons: [
    {
      id: 'm12l1', title: 'DP kya hai: overlapping subproblems', mins: 14,
      def: 'Dynamic programming solves a problem by breaking it into overlapping subproblems with optimal substructure and storing each subproblem\'s answer so it is computed only once.',
      lines: [
        '## DP kab aati hai',
        'Do cheezein hon to DP: (1) **overlapping subproblems:** wahi chhota sawal baar-baar aata hai (fib(2) kitni baar). (2) **optimal substructure:** bade sawal ka best answer chhote sawalon ke best answers se ban jata hai. DP = recursion + **yaadasht** (saved answers).',
        '## Climbing Stairs',
        'n seedhiyan hain; ek baar me 1 ya 2 chadh sakte ho. n tak kitne tareeke? `ways(n) = ways(n-1) + ways(n-2)` (aakhri kadam 1 ka ya 2 ka).',
        c(`
from functools import lru_cache

@lru_cache(None)                 # top-down: recursion + memo
def ways(n):
    if n <= 2: return n
    return ways(n - 1) + ways(n - 2)
print(ways(5), ways(30))

def ways_bu(n):                   # bottom-up (tabulation)
    if n <= 2: return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b
print(ways_bu(5), ways_bu(30))`),
        o('8 1346269\n8 1346269'),
        'Naive recursion O(2^n) thi; memo ke saath **O(n)** time. Bottom-up me sirf pichhle 2 values chahiye to space bhi O(1).',
        '## DP ke 5 steps (har sawal par lagao)',
        '1. **State:** `dp[i]` ka matlab kya hai? (e.g. i seedhiyon tak pahunchne ke tareeke)',
        '2. **Transition:** dp[i] ko chhote states se kaise banayein?',
        '3. **Base case:** sabse chhote states ka answer.',
        '4. **Order:** kis order me fill karein (chhote se bade).',
        '5. **Answer:** kaun sa state final answer hai.',
        g({ title: 'Top-down vs bottom-up', n: [['t', 'Top-down|recursion + memo', 0, 0, 'svc'], ['b', 'Bottom-up|table / loop', 1, 0, 'db'], ['r', 'Same answer,|same complexity', 2, 0, 'hl']], e: [['t', 'r', ''], ['b', 'r', '']], note: 'Top-down likhna aasaan; bottom-up me recursion ka overhead nahi.' }),
        '## Memoization kaise likhein',
        'Recursive function likho (state = arguments), phir `@lru_cache` lagao ya dict me result store karo. Argument **hashable** hone chahiye (list nahi, tuple/int).',
        c(`
def fib(n, memo={}):
    if n < 2: return n
    if n not in memo:
        memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]
print(fib(40))`),
        o('102334155'),
        '> DP ka asli skill **state define karna** hai. Code to uske baad 5-10 line ka hota hai.',
      ],
      quiz: [
        ['DP kab lagti hai?', 'Overlapping subproblems aur optimal substructure ho', 'Jab input sorted ho', 'Jab graph ho', 'Jab loops na hon', 'Dono properties hone par saved answers kaam aate hain.'],
        ['Memoization kya hai?', 'Computed answers ko store karke reuse karna', 'Loop ko recursion banana', 'Sorting', 'Hash function', 'Top-down DP ka tareeka.'],
        ['Climbing stairs ka recurrence?', 'ways(n) = ways(n-1) + ways(n-2)', 'ways(n) = 2 * ways(n-1)', 'ways(n) = n', 'ways(n) = ways(n-1) * 2 - 1', 'Aakhri kadam 1 ya 2 ka ho sakta hai.'],
        ['Naive fib se memo fib ki complexity?', 'O(2^n) se O(n)', 'O(n) se O(1)', 'O(n^2) se O(n)', 'Koi farak nahi', 'Har subproblem ek baar compute hota hai.'],
      ],
    },
    {
      id: 'm12l2', title: '1D DP: house robber, coin change', mins: 14,
      def: '1D dynamic programming uses a single array where dp[i] depends on a few earlier entries, as in house robber (skip or take) and coin change (minimum coins or number of ways).',
      lines: [
        '## House Robber',
        'Ghar ki line me paise rakhe hain, par **do paas-paas** ke ghar nahi loot sakte. Max kitna? State: `dp[i]` = pehle i ghar tak ka best. Ghar i ko loot lo to `dp[i-2] + a[i]`, na loot to `dp[i-1]`.',
        c(`
def rob(a):
    prev2, prev1 = 0, 0
    for x in a:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1
print(rob([2, 7, 9, 3, 1]), rob([1, 2, 3, 1]))`),
        o('12 4'),
        '`[2,7,9,3,1]`: 2 + 9 + 1 = 12. Sirf do variables, **O(n) time, O(1) space**.',
        '## Coin Change: minimum coins',
        '**Sawal:** coins `[1,2,5]`, amount 11. Minimum kitne coins? State: `dp[a]` = amount a banane ke min coins. Transition: har coin c ke liye `dp[a] = min(dp[a], dp[a - c] + 1)`. Base: `dp[0] = 0`. Greedy yaha fail ho sakta hai (coins 1,3,4 se 6: greedy 4+1+1 = 3 coins, sahi 3+3 = 2).',
        c(`
def coin_change(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != INF else -1
print(coin_change([1, 2, 5], 11), coin_change([2], 3), coin_change([1, 3, 4], 6))`),
        o('3 -1 2'),
        'Time **O(amount * len(coins))**, space O(amount). `11 = 5 + 5 + 1` (3 coins).',
        '## Coin Change II: kitne tareeke (combinations)',
        'Yaha order matter nahi karta (1+2 aur 2+1 same). Coin ko **bahar wale loop** me rakho taaki har combination ek baar ginta jaye.',
        c(`
def ways(coins, amount):
    dp = [1] + [0] * amount
    for c in coins:                       # coin bahar
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]
print(ways([1, 2, 5], 5))`),
        o('4'),
        '5 = 5, 2+2+1, 2+1+1+1, 1+1+1+1+1 (4 tareeke). Agar loops ulte hote (amount bahar) to permutations gine jate (order matter).',
        '## Pehchan',
        'Linear sequence par decision (lo/chhodo, kitne se banao) aur dp[i] sirf pichhle kuch states par nirbhar ho to 1D DP. Space ko aksar rolling variables se O(1) kar sakte ho.',
        '> Pattern: pehle brute force recursion likho (har step par choices), repeat dekho, phir table.',
      ],
      quiz: [
        ['House robber me dp[i] ka transition?', 'max(dp[i-1], dp[i-2] + a[i])', 'dp[i-1] + a[i]', 'dp[i-2] + dp[i-1]', 'min(...)', 'Ghar loot lo ya chhodo.'],
        ['Coin change min coins me base case?', 'dp[0] = 0', 'dp[0] = 1', 'dp[1] = 0', 'dp[amount] = 0', 'Amount 0 ke liye 0 coins.'],
        ['Coin change me greedy kab fail hota hai?', 'Coins [1,3,4] se 6', 'Coins [1,2,5] se 11', 'Coins [1] se 5', 'Kabhi nahi', 'Greedy 4+1+1 deta hai (3), sahi 3+3 (2).'],
        ['Coin Change II me coin bahar wala loop kyu?', 'Combinations ek baar ginne ke liye', 'Speed ke liye', 'Memory ke liye', 'Koi reason nahi', 'Amount bahar hota to permutations gine jate.'],
      ],
    },
    {
      id: 'm12l3', title: '2D DP: grid paths aur LCS', mins: 15,
      def: '2D dynamic programming fills a table dp[i][j] where each cell depends on its top, left or diagonal neighbours, as in grid path counting, minimum path sum and longest common subsequence.',
      lines: [
        '## Unique Paths',
        'm x n grid me top-left se bottom-right, sirf right ya down. State `dp[i][j]` = (i,j) tak pahunchne ke tareeke. Transition: upar se aaye ya left se: `dp[i][j] = dp[i-1][j] + dp[i][j-1]`. Pehli row/column me sirf 1 tareeka.',
        c(`
def unique_paths(m, n):
    dp = [[1] * n for _ in range(m)]
    for i in range(1, m):
        for j in range(1, n):
            dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    return dp[m - 1][n - 1]
print(unique_paths(3, 7), unique_paths(3, 2))`),
        o('28 3'),
        '## Minimum Path Sum',
        'Grid ke numbers jodte hue top-left se bottom-right, minimum sum. `dp[i][j] = grid[i][j] + min(upar, left)`.',
        c(`
def min_path(grid):
    R, C = len(grid), len(grid[0])
    dp = [[0] * C for _ in range(R)]
    for i in range(R):
        for j in range(C):
            if i == 0 and j == 0: dp[i][j] = grid[0][0]
            elif i == 0: dp[i][j] = dp[i][j - 1] + grid[i][j]
            elif j == 0: dp[i][j] = dp[i - 1][j] + grid[i][j]
            else: dp[i][j] = grid[i][j] + min(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]
print(min_path([[1, 3, 1], [1, 5, 1], [4, 2, 1]]))`),
        o('7'),
        'Raasta 1 -> 3 -> 1 -> 1 -> 1 = 7. Time O(R*C). Sirf pichhli row chahiye to space O(C) bhi ho sakti hai.',
        '## Longest Common Subsequence (LCS)',
        'Do strings ka sabse lamba common **subsequence** (characters ka order same, par continuous hona zaroori nahi). `"abcde"` aur `"ace"` -> 3 (`ace`). State: `dp[i][j]` = a ke pehle i aur b ke pehle j characters ka LCS. Agar last characters match: `dp[i-1][j-1] + 1`. Nahi to `max(dp[i-1][j], dp[i][j-1])`.',
        g({ title: 'LCS table ka rule', n: [['d', 'dp[i-1][j-1]', 0, 0, 'svc'], ['u', 'dp[i-1][j]', 1, 0, 'svc'], ['l', 'dp[i][j-1]', 0, 1, 'svc'], ['x', 'dp[i][j]', 1, 1, 'hl']], e: [['d', 'x', 'match: +1'], ['u', 'x', 'max'], ['l', 'x', 'max']] }),
        c(`
def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]
print(lcs("abcde", "ace"), lcs("abc", "def"))`),
        o('3 0'),
        'Time/space O(m*n). Yahi base hai edit distance, longest palindromic subsequence (LCS of string aur uska reverse) aur diff tools ka.',
        '## 2D DP kaise socho',
        '- State me do indices (do strings ke prefix, ya grid ka cell).',
        '- Table ke aage ek extra row/column (0 base) lagane se edge cases aasaan hote hain.',
        '- Fill order: upar se neeche, left se right, taaki dependencies pehle ready hon.',
      ],
      quiz: [
        ['`unique_paths(3, 7)`?', '28', '21', '36', '10', 'C(8, 2) = 28.'],
        ['LCS me characters match hone par?', 'dp[i-1][j-1] + 1', 'max(upar, left)', 'dp[i-1][j]', '0', 'Dono ka last character common subsequence me jud jata hai.'],
        ['Subsequence aur substring me farak?', 'Subsequence me characters continuous hona zaroori nahi', 'Dono same', 'Substring me skip allowed', 'Subsequence sirf numbers ke liye', 'Order same, par beech me skip ho sakte hain.'],
        ['LCS ki time complexity?', 'O(m * n)', 'O(m + n)', 'O(2^n)', 'O(n)', 'm x n table.'],
      ],
    },
    {
      id: 'm12l4', title: 'Knapsack aur subset sum', mins: 14,
      def: '0/1 knapsack picks each item at most once to maximise value within a weight limit; dp over items and capacity gives O(n * W), and the same idea solves subset sum and partition problems.',
      lines: [
        '## 0/1 Knapsack',
        'Items ka weight aur value diya hai, bag ki capacity W. Har item ya to lo (ek baar) ya mat lo. Max value? State: `dp[w]` = capacity w me best value. **Capacity ko ulte order (W se 0)** me loop karo taaki ek item ek hi baar use ho.',
        c(`
def knapsack(wt, val, W):
    dp = [0] * (W + 1)
    for i in range(len(wt)):
        for w in range(W, wt[i] - 1, -1):          # ulta: item dobara use na ho
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i])
    return dp[W]
print(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))`),
        o('9'),
        'Best: weight 3 (value 4) + weight 4 (value 5) = 9. Time **O(n * W)** (pseudo-polynomial: W ki value par depend karta hai).',
        '## Ulta ya seedha loop kyu',
        '- **0/1 (ek item ek baar):** w ko **ulta** (W se neeche).',
        '- **Unbounded (item kitni bhi baar):** w ko **seedha** (aage se). Coin change II isi type ka tha.',
        '## Subset Sum / Partition Equal Subset',
        'Kya array ko do barabar sum wale hisson me baant sakte ho? Total ka aadha target hai; kya koi subset target ke barabar sum deta hai? (Total odd ho to turant False.)',
        c(`
def can_partition(a):
    total = sum(a)
    if total % 2: return False
    t = total // 2
    dp = [True] + [False] * t
    for x in a:
        for s in range(t, x - 1, -1):
            dp[s] = dp[s] or dp[s - x]
    return dp[t]
print(can_partition([1, 5, 11, 5]), can_partition([1, 2, 3, 5]))`),
        o('True False'),
        '`[1,5,11,5]`: total 22, target 11 = 5 + 5 + 1. Ye knapsack ka boolean roop hai.',
        '## Target Sum / count subsets',
        'Boolean ki jagah **ginti** rakho: `dp[s] += dp[s - x]`. Isse "kitne subsets ka sum k hai" nikalta hai.',
        c(`
def count_subsets(a, k):
    dp = [1] + [0] * k
    for x in a:
        for s in range(k, x - 1, -1):
            dp[s] += dp[s - x]
    return dp[k]
print(count_subsets([1, 2, 3, 3], 6))`),
        o('3'),
        'Subsets sum 6: `{1,2,3}` (pehla 3), `{1,2,3}` (doosra 3), `{3,3}` = 3 tareeke.',
        '> Knapsack family: subset sum, partition, target sum, last stone weight II, coin change. "Lo ya mat lo + capacity" dikhe to yahi socho.',
      ],
      quiz: [
        ['0/1 knapsack me capacity ko ulta loop kyu?', 'Taaki ek item sirf ek baar use ho', 'Speed ke liye', 'Memory ke liye', 'Sorting ke liye', 'Seedha loop item ko baar-baar use kar leta.'],
        ['Knapsack ki complexity?', 'O(n * W)', 'O(n)', 'O(2^n)', 'O(W)', 'Items x capacity.'],
        ['Partition equal subset ke liye pehle kya check?', 'Total sum even hai ya nahi', 'Array sorted hai', 'Array me negative hai', 'Length even', 'Odd total ko do barabar hisson me nahi baant sakte.'],
        ['Unbounded knapsack me w ka loop?', 'Seedha (chhote se bade)', 'Ulta', 'Random', 'Koi loop nahi', 'Seedha loop item ko dobara use karne deta hai.'],
      ],
    },
    {
      id: 'm12l5', title: 'LIS, edit distance aur word break', mins: 16,
      def: 'Longest increasing subsequence, edit distance and word break are classic DP problems: LIS uses dp[i] over end positions (or patience sorting in O(n log n)), edit distance uses a 2D table over prefixes of two strings.',
      lines: [
        '## Longest Increasing Subsequence (LIS)',
        '`[10,9,2,5,3,7,101,18]` -> 4 (`2,3,7,18`). State: `dp[i]` = i par khatam hone wale LIS ki lambai. `dp[i] = 1 + max(dp[j])` jahan j < i aur a[j] < a[i]. **O(n^2)**.',
        c(`
def lis_n2(a):
    dp = [1] * len(a)
    for i in range(len(a)):
        for j in range(i):
            if a[j] < a[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp) if a else 0
print(lis_n2([10, 9, 2, 5, 3, 7, 101, 18]))`),
        o('4'),
        '**O(n log n) version:** `tails[k]` = lambai k+1 wale increasing subsequence ka sabse chhota possible end. Har element ke liye `bisect_left` se uski jagah dhoondho: aage badha sakta hai to append, nahi to us jagah ko chhote value se badal do.',
        c(`
from bisect import bisect_left
def lis(a):
    tails = []
    for x in a:
        i = bisect_left(tails, x)
        if i == len(tails): tails.append(x)
        else: tails[i] = x
    return len(tails)
print(lis([10, 9, 2, 5, 3, 7, 101, 18]), lis([0, 1, 0, 3, 2, 3]))`),
        o('4 4'),
        '`tails` khud LIS nahi hota, sirf uski lambai sahi deta hai.',
        '## Edit Distance',
        'String a ko b me badalne ke minimum operations (insert, delete, replace). State `dp[i][j]` = a ke pehle i aur b ke pehle j characters ko match karne ke ops. Last chars barabar: `dp[i-1][j-1]`. Nahi to `1 + min(delete = dp[i-1][j], insert = dp[i][j-1], replace = dp[i-1][j-1])`.',
        c(`
def edit_distance(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1): dp[i][0] = i          # a ko khali banana
    for j in range(n + 1): dp[0][j] = j          # khali se b banana
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]
print(edit_distance("horse", "ros"), edit_distance("intention", "execution"))`),
        o('3 5'),
        '`horse -> rorse -> rose -> ros` (replace, delete, delete). Time/space O(m*n). Spell checkers aur DNA matching me use.',
        '## Word Break',
        'Kya string dictionary ke words se jodkar ban sakti hai? `dp[i]` = pehle i characters ban sakte hain. `dp[i] = True` agar koi j < i ho jahan dp[j] True ho aur `s[j:i]` dictionary me ho.',
        c(`
def word_break(s, words):
    ws = set(words)
    dp = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in ws:
                dp[i] = True; break
    return dp[-1]
print(word_break("leetcode", ["leet", "code"]), word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]))`),
        o('True False'),
        '## DP ki yatra: roadmap',
        '- 1D: stairs, robber, coin change. 2D: grid, LCS, edit distance. Knapsack family. String DP: LIS, word break, palindromes.',
        '- Agar state samajh nahi aa raha: brute force recursion likho aur dekho "kaun se arguments badalte hain" wahi state hai.',
        '> DP seekhne ka tareeka: har pattern ke 3-4 sawal khud likho; pattern pakka hota hai, ratta nahi.',
      ],
      quiz: [
        ['LIS ka O(n log n) tareeka kya use karta hai?', 'tails array aur binary search', 'Heap', 'Hash map', 'Stack', 'bisect_left se har element ki sahi jagah milti hai.'],
        ['Edit distance me operations kaun se?', 'Insert, delete, replace', 'Sirf swap', 'Sort, merge', 'Push, pop', 'Teeno ek-ek cost ke.'],
        ['`edit_distance("horse","ros")`?', '3', '2', '4', '5', 'replace h->r, delete r, delete e.'],
        ['Word break me dp[i] True kab hota hai?', 'dp[j] True ho aur s[j:i] dictionary me ho', 'Jab s[i] vowel ho', 'Jab i even ho', 'Hamesha', 'Prefix j tak ban sakta ho aur baaki word dictionary me ho.'],
        ['LIS O(n^2) me dp[i] ka matlab?', 'i par khatam hone wale LIS ki lambai', 'Poore array ka LIS', 'i tak ka sum', 'i ke baad ka count', 'Har i ko end maanke best lambai.'],
      ],
    },
  ],
};
