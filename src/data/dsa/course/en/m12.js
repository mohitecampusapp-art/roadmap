import { c, d, g } from '../../../deep/h.js';

// English version of module m12. Positional: order = tools/en-dump.mjs m12. null = keep original.
export default [
  /* 0 */ 'The DP framework, 1D and 2D DP, knapsack, LIS, edit distance. From memoization to tabulation.',
  /* 1 */ 'What DP is: overlapping subproblems',
  /* 2 */ '## Precise definition',
  /* 3 */ '- **Dynamic Programming:** break a big problem into **small overlapping subproblems**, and compute and store the answer of each subproblem **only once**.',
  /* 4 */ '- **Two conditions:** (1) **optimal substructure** (the best of the big one is built from the best of the small ones), (2) **overlapping subproblems** (the same subproblem again and again).',
  /* 5 */ '- **Two ways:** **top-down** (recursion + memo) and **bottom-up** (fill a table from the small ones). **Recipe:** what is the state -> what is the transition -> base case -> where is the answer.',
  /* 6 */ '## When DP applies',
  /* 7 */ 'DP when two things hold: (1) **overlapping subproblems:** the same small question comes again and again (how many times fib(2) is computed). (2) **optimal substructure:** the best answer of the big question is built from the best answers of the small ones. DP = recursion + **memory** (saved answers).',
  /* 8 */ 'There are n stairs; you can climb 1 or 2 at a time. In how many ways can you reach n? `ways(n) = ways(n-1) + ways(n-2)` (the last step was 1 or 2).',
  /* 9 */ 'Naive recursion was O(2^n); with memo it is **O(n)** time. Bottom-up needs only the previous 2 values, so space is O(1) too.',
  /* 10 */ '## The 5 steps of DP (apply them to every problem)',
  /* 11 */ '1. **State:** what does `dp[i]` mean? (e.g. the number of ways to reach i stairs)',
  /* 12 */ '2. **Transition:** how do you build dp[i] from smaller states?',
  /* 13 */ '3. **Base case:** the answer for the smallest states.',
  /* 14 */ '5. **Answer:** which state is the final answer.',
  /* 15 */ g({ title: 'Top-down vs bottom-up', n: [['t', 'Top-down|recursion + memo', 0, 0, 'svc'], ['b', 'Bottom-up|table / loop', 1, 0, 'db'], ['r', 'Same answer,|same complexity', 2, 0, 'hl']], e: [['t', 'r', ''], ['b', 'r', '']], note: 'Top-down is easier to write; bottom-up has no recursion overhead.' }),
  /* 16 */ '## How to write memoization',
  /* 17 */ 'Write the recursive function (state = arguments), then add `@lru_cache` or store results in a dict. The arguments must be **hashable** (not a list; a tuple/int).',
  /* 18 */ '> The real DP skill is **defining the state**. The code after that is 5-10 lines.',
  /* 19 */ d(`
dp[0]=0, dp[1]=1
dp[2] = dp[1] + dp[0] = 1
dp[3] = dp[2] + dp[1] = 2
dp[4] = dp[3] + dp[2] = 3
dp[5] = dp[4] + dp[3] = 5
dp[6] = dp[5] + dp[4] = 8
Only the previous 2 are needed => space O(1) (two variables).
`),
  /* 20 */ g({ title: 'How to think in DP', n: [['s', '1. State|write what dp[i] means', 0, 0, 'client'], ['t', '2. Transition|what dp[i] is built from', 1, 0, 'hl'], ['b', '3. Base case', 2, 0, 'svc'], ['a', '4. Answer|dp[n] or max(dp)', 1, 1, 'db']], e: [['s', 't', ''], ['t', 'b', ''], ['b', 'a', '']] }),
  /* 21 */ '## Common mistakes',
  /* 22 */ '- If you pick the wrong state the transition will not form. First write in one line: "dp[i] = the answer of ...".',
  /* 23 */ '- Confusing greedy and DP: greedy makes one choice, DP takes the best over all choices.',
  /* 24 */ 'When does DP apply?',
  /* 25 */ 'When there are overlapping subproblems and optimal substructure',
  /* 26 */ 'When the input is sorted',
  /* 27 */ 'When there is a graph',
  /* 28 */ 'When there are no loops',
  /* 29 */ 'When both properties hold, saved answers help.',
  /* 30 */ 'What is memoization?',
  /* 31 */ 'Storing computed answers and reusing them',
  /* 32 */ 'Turning a loop into recursion',
  /* 33 */ 'The top-down way of DP.',
  /* 34 */ 'The last step can be 1 or 2.',
  /* 35 */ 'No difference',
  /* 36 */ 'Each subproblem is computed once.',
  /* 37 */ '## Precise definition',
  /* 38 */ '- **1D DP:** the state is one index `i` (or an amount). `dp[i]` is built from just a few previous `dp` values.',
  /* 39 */ '- **House Robber:** `dp[i] = max(dp[i-1], dp[i-2] + a[i])` (rob this house or skip it).',
  /* 40 */ 'Money is kept in a line of houses, but you **cannot rob two adjacent** houses. What is the maximum? State: `dp[i]` = the best up to the first i houses. If you rob house i it is `dp[i-2] + a[i]`, if not it is `dp[i-1]`.',
  /* 41 */ '`[2,7,9,3,1]`: 2 + 9 + 1 = 12. Just two variables, **O(n) time, O(1) space**.',
  /* 42 */ '**Problem:** coins `[1,2,5]`, amount 11. What is the minimum number of coins? State: `dp[a]` = the min coins to make amount a. Transition: for each coin c, `dp[a] = min(dp[a], dp[a - c] + 1)`. Base: `dp[0] = 0`. Greedy can fail here (coins 1,3,4 for 6: greedy 4+1+1 = 3 coins, correct 3+3 = 2).',
  /* 43 */ '## Coin Change II: how many ways (combinations)',
  /* 44 */ 'Here order does not matter (1+2 and 2+1 are the same). Put the coin in the **outer loop** so that each combination is counted once.',
  /* 45 */ '5 = 5, 2+2+1, 2+1+1+1, 1+1+1+1+1 (4 ways). If the loops were reversed (amount outside) permutations would be counted (order matters).',
  /* 46 */ 'If there is a decision on a linear sequence (take/skip, how many to make it from) and dp[i] depends only on the last few states, use 1D DP. You can often cut the space to O(1) with rolling variables.',
  /* 47 */ '> Pattern: first write the brute-force recursion (the choices at every step), spot the repeats, then build the table.',
  /* 48 */ '## Common mistakes',
  /* 49 */ '- In coin change fill `dp` with `inf`, not `0` (0 means "made with 0 coins").',
  /* 50 */ '- Greedy (the biggest coin) can be wrong in coin change (coins [1,3,4], amount 6: greedy 4+1+1 = 3 coins, correct 3+3 = 2).',
  /* 51 */ 'Rob the house or skip it.',
  /* 52 */ '0 coins for amount 0.',
  /* 53 */ 'When does greedy fail in coin change?',
  /* 54 */ 'Never',
  /* 55 */ 'Greedy gives 4+1+1 (3), correct is 3+3 (2).',
  /* 56 */ 'Why is the coin in the outer loop in Coin Change II?',
  /* 57 */ 'To count each combination once',
  /* 58 */ 'For speed',
  /* 59 */ 'For memory',
  /* 60 */ 'No reason',
  /* 61 */ 'With the amount outside, permutations would be counted.',
  /* 62 */ '2D DP: grid paths and LCS',
  /* 63 */ '## Precise definition',
  /* 64 */ 'In an m x n grid go from top-left to bottom-right, moving only right or down. State `dp[i][j]` = the number of ways to reach (i,j). Transition: arrive from above or from the left: `dp[i][j] = dp[i-1][j] + dp[i][j-1]`. The first row/column has only 1 way.',
  /* 65 */ 'The path 1 -> 3 -> 1 -> 1 -> 1 = 7. Time O(R*C). If only the previous row is needed, space can be O(C).',
  /* 66 */ 'The longest common **subsequence** of two strings (same character order, but not necessarily contiguous). `"abcde"` and `"ace"` -> 3 (`ace`). State: `dp[i][j]` = the LCS of the first i characters of a and the first j of b. If the last characters match: `dp[i-1][j-1] + 1`. Otherwise `max(dp[i-1][j], dp[i][j-1])`.',
  /* 67 */ 'Time/space O(m*n). This is the base of edit distance, longest palindromic subsequence (LCS of a string and its reverse) and diff tools.',
  /* 68 */ '## How to think about 2D DP',
  /* 69 */ '- Adding one extra row/column (0 base) in front of the table makes edge cases easy.',
  /* 70 */ '- Fill order: top to bottom, left to right, so that dependencies are ready first.',
  /* 71 */ d(`
1  1  1       only 1 way in the first row and column
1  2  3       2 = 1 (above) + 1 (left),  3 = 1 + 2
1  3  6       3 = 2 + 1,  6 = 3 + 3
Answer dp[2][2] = 6
`),
  /* 72 */ '## Dry run: LCS "ABC" and "AC"',
  /* 73 */ '## Common mistakes',
  /* 74 */ '- Subsequence (gaps allowed) and substring (contiguous) are different; in a substring a mismatch resets to 0.',
  /* 75 */ 'The last character of both gets added to the common subsequence.',
  /* 76 */ 'What is the difference between a subsequence and a substring?',
  /* 77 */ 'In a subsequence the characters need not be contiguous',
  /* 78 */ 'A subsequence is only for numbers',
  /* 79 */ 'The order is the same, but things can be skipped in between.',
  /* 80 */ 'Knapsack and subset sum',
  /* 81 */ '## Precise definition',
  /* 82 */ '- **0/1 Knapsack:** each item is either taken **once** or skipped; the max value within capacity `W`. `dp[c] = max(dp[c], dp[c - w] + v)`.',
  /* 83 */ '- **Loop the capacity backwards (large to small)** so an item is not counted twice.',
  /* 84 */ 'Items have a weight and a value, and the bag has capacity W. Each item is either taken (once) or not. What is the max value? State: `dp[w]` = the best value at capacity w. **Loop the capacity in reverse order (W down to 0)** so each item is used only once.',
  /* 85 */ c(`
def knapsack(wt, val, W):
    dp = [0] * (W + 1)
    for i in range(len(wt)):
        for w in range(W, wt[i] - 1, -1):          # reversed: so the item is not reused
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i])
    return dp[W]
print(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))
`),
  /* 86 */ 'Best: weight 3 (value 4) + weight 4 (value 5) = 9. Time **O(n * W)** (pseudo-polynomial: it depends on the value of W).',
  /* 87 */ '## Why reverse or forward loop',
  /* 88 */ '- **0/1 (each item once):** loop w **backwards** (downward from W).',
  /* 89 */ '- **Unbounded (any number of times):** loop w **forwards** (from the start). Coin change II was of this type.',
  /* 90 */ 'Can the array be split into two parts with equal sums? Half of the total is the target; does some subset sum to the target? (If the total is odd it is instantly False.)',
  /* 91 */ '`[1,5,11,5]`: total 22, target 11 = 5 + 5 + 1. This is the boolean form of knapsack.',
  /* 92 */ 'Keep a **count** instead of a boolean: `dp[s] += dp[s - x]`. This gives "how many subsets have sum k".',
  /* 93 */ 'Subsets with sum 6: `{1,2,3}` (first 3), `{1,2,3}` (second 3), `{3,3}` = 3 ways.',
  /* 94 */ '> The knapsack family: subset sum, partition, target sum, last stone weight II, coin change. When you see "take or not + capacity", think of this.',
  /* 95 */ d(`
capacity c:      0  1  2  3  4  5  6  7
start            0  0  0  0  0  0  0  0
item (1,1)       0  1  1  1  1  1  1  1
item (3,4)       0  1  1  4  5  5  5  5     (c=7: dp[4]+4 = 5, c=3: dp[0]+4 = 4)
item (4,5)       0  1  1  4  5  6  6  9     (c=7: dp[3]+5 = 9)
item (5,7)       0  1  1  4  5  7  8  9     (c=7: dp[2]+7 = 8 < 9 so stays 9)
Answer dp[7] = 9   (items 3 and 4: weight 3+4 = 7, value 4+5)
`),
  /* 96 */ '## Common mistakes',
  /* 97 */ '- If you run the capacity forward (small to large), an item is picked again and again: it becomes **unbounded knapsack**.',
  /* 98 */ '- "Exactly W" vs "at most W": the base case is `dp[0]=0` and the rest `-inf`, versus all `0`.',
  /* 99 */ 'Why loop the capacity in reverse in 0/1 knapsack?',
  /* 100 */ 'So that an item is used only once',
  /* 101 */ 'For speed',
  /* 102 */ 'For memory',
  /* 103 */ 'For sorting',
  /* 104 */ 'A forward loop would use the item again and again.',
  /* 105 */ 'What do you check first for partition equal subset?',
  /* 106 */ 'Whether the total sum is even',
  /* 107 */ 'Whether the array is sorted',
  /* 108 */ 'Whether the array has negatives',
  /* 109 */ 'An odd total cannot be split into two equal parts.',
  /* 110 */ 'Forward (small to large)',
  /* 111 */ 'Reverse',
  /* 112 */ 'No loop',
  /* 113 */ 'A forward loop lets the item be used again.',
  /* 114 */ 'LIS, edit distance and word break',
  /* 115 */ '## Precise definition',
  /* 116 */ '- **LIS:** the longest **strictly increasing subsequence**. `dp[i]` = the length of the LIS ending at `i`; `dp[i] = 1 + max(dp[j])` where `j < i` and `a[j] < a[i]`. O(n^2) (O(n log n) with binary search).',
  /* 117 */ '- **Word break:** can the first `i` characters of `dp[i]` be split into dictionary words?',
  /* 118 */ '`[10,9,2,5,3,7,101,18]` -> 4 (`2,3,7,18`). State: `dp[i]` = the length of the LIS ending at i. `dp[i] = 1 + max(dp[j])` where j < i and a[j] < a[i]. **O(n^2)**.',
  /* 119 */ '**O(n log n) version:** `tails[k]` = the smallest possible end of an increasing subsequence of length k+1. For every element find its place with `bisect_left`: if it can extend, append; otherwise replace that position with the smaller value.',
  /* 120 */ '`tails` itself is not the LIS, it only gives the correct length.',
  /* 121 */ 'The minimum operations (insert, delete, replace) to turn string a into b. State `dp[i][j]` = the ops to match the first i characters of a with the first j of b. If the last chars are equal: `dp[i-1][j-1]`. Otherwise `1 + min(delete = dp[i-1][j], insert = dp[i][j-1], replace = dp[i-1][j-1])`.',
  /* 122 */ c(`
def edit_distance(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1): dp[i][0] = i          # turn a into empty
    for j in range(n + 1): dp[0][j] = j          # build b from empty
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]
print(edit_distance("horse", "ros"), edit_distance("intention", "execution"))
`),
  /* 123 */ '`horse -> rorse -> rose -> ros` (replace, delete, delete). Time/space O(m*n). Used in spell checkers and DNA matching.',
  /* 124 */ 'Can the string be built by joining dictionary words? `dp[i]` = the first i characters can be formed. `dp[i] = True` if there is a j < i with dp[j] True and `s[j:i]` in the dictionary.',
  /* 125 */ '- If you cannot see the state: write the brute-force recursion and look at "which arguments change"; that is the state.',
  /* 126 */ '> The way to learn DP: write 3-4 problems of each pattern yourself; the pattern gets solid, not memorized.',
  /* 127 */ d(`
i   a[i]   which j are smaller         dp[i]
0   10     -                           1
1   9      -                           1
2   2      -                           1
3   5      2                           2
4   3      2                           2
5   7      2,5,3  (dp 1,2,2)           3
6   101    all  (max dp 3)             4
7   18     10,2,5,3,7  (max dp 3)      4
Answer max(dp) = 4   (2, 3, 7, 18)
`),
  /* 128 */ d(`
c == c (nothing), a != u -> REPLACE a with u (1), t == t
Answer 1
Transition: match -> dp[i-1][j-1]; otherwise 1 + min(replace dp[i-1][j-1], delete dp[i-1][j], insert dp[i][j-1])
`),
  /* 129 */ '## Common mistakes',
  /* 130 */ '- LIS is a subsequence (gaps allowed), not a subarray.',
  /* 131 */ '- In edit distance keep the direction of delete/insert/replace (which string you are changing) consistent.',
  /* 132 */ 'What does the O(n log n) way of LIS use?',
  /* 133 */ 'A tails array and binary search',
  /* 134 */ 'bisect_left gives the right place for every element.',
  /* 135 */ 'Which operations are in edit distance?',
  /* 136 */ 'Only swap',
  /* 137 */ 'When is dp[i] True in word break?',
  /* 138 */ 'dp[j] is True and s[j:i] is in the dictionary',
  /* 139 */ 'When s[i] is a vowel',
  /* 140 */ 'When i is even',
  /* 141 */ 'Always',
  /* 142 */ 'The prefix up to j can be formed and the rest is a dictionary word.',
  /* 143 */ 'In LIS O(n^2) what does dp[i] mean?',
  /* 144 */ 'The length of the LIS ending at i',
  /* 145 */ 'The best length taking each i as the end.',
];
