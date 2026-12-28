import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm22',
  title: 'State machine, interval aur partition DP',
  blurb: 'Stock problems ke states, range [i..j] par DP aur sequence ko hisson me baantne wale DP.',
  lessons: [
    {
      id: 'm22l1', title: 'State Machine DP: har step par state badalna', mins: 16,
      def: 'State machine DP models a problem as a small set of states (such as holding a stock, free, or in cooldown) with allowed transitions between them, and keeps the best value for each state while scanning the input once, usually in O(n) time and O(1) space.',
      lines: [
        '## Idea: state aur transitions',
        'Kuch sawalon me har step par aap kisi **ek state** me hote ho, aur agla step batata hai ki kis state se kis state me ja sakte ho. Ye ek chhoti **state machine** hai. DP me har state ke liye "ab tak ka best value" rakhte hain. Classic example: **share kharidna-bechna.**',
        d(`
Har din aap ya to:
  HOLD  = share haath me hai
  FREE  = share nahi hai (aur kharid sakte ho)

Transitions (ek din ke andar):
  FREE -> HOLD   share khareedo   (profit - price)
  HOLD -> FREE   share becho      (profit + price)
  HOLD -> HOLD   kuch mat karo
  FREE -> FREE   kuch mat karo
`),
        g({ title: 'Do state ki machine', n: [['f', 'FREE|share nahi hai', 0, 0, 'svc'], ['h', 'HOLD|share hai', 2, 0, 'hl']], e: [['f', 'h', 'buy: -price | sell: +price (aur rest: wahi state)']], note: 'FREE se HOLD: share khareedo. HOLD se FREE: share becho. Kuch na karo to apni hi state me rehte ho.' }),
        '## Problem 1: unlimited transactions (Stock II)',
        'Jitni baar chaho khareedo-becho, par ek time par ek hi share. Max profit?',
        c(`
def max_profit_unlimited(prices):
    free, hold = 0, float("-inf")
    for p in prices:
        free, hold = max(free, hold + p), max(hold, free - p)
    return free
print(max_profit_unlimited([7, 1, 5, 3, 6, 4]), max_profit_unlimited([7, 6, 4, 3, 1]))`),
        o('7 0'),
        d(`
prices = [7, 1, 5, 3, 6, 4]
din  p   free(naya)             hold(naya)
 0   7   max(0, -inf+7) = 0     max(-inf, 0-7) = -7
 1   1   max(0, -7+1)   = 0     max(-7, 0-1)   = -1
 2   5   max(0, -1+5)   = 4     max(-1, 0-5)   = -1
 3   3   max(4, -1+3)   = 4     max(-1, 4-3)   = 1
 4   6   max(4, 1+6)    = 7     max(1, 4-6)    = 1
 5   4   max(7, 1+4)    = 7     max(1, 7-4)    = 3
Jawab free = 7  (1 par kharid 5 par becha = 4, 3 par kharid 6 par becha = 3)
`),
        'Ek zaroori baat: `free, hold = max(...), max(...)` me **dono naye values purani values se** nikalte hain (Python ka tuple assign pehle poora RHS nikalta hai). Isse ek hi din me becho aur dobara kharido wala bug nahi hota.',
        '## Problem 2: cooldown ke saath (3 state)',
        'Becha to **agla din kharid nahi sakte** (cooldown). Ab 3 state: **hold** (share hai), **sold** (aaj becha), **rest** (share nahi hai aur kharid sakte hain). Cooldown se pehle aaj ka "sold" agle din sirf "rest" me ja sakta hai.',
        d(`
hold -> sold   aaj becha            sold = hold + p
hold -> hold   rakha                hold = max(hold, ...)
rest -> hold   khareeda             hold = rest - p
sold -> rest   cooldown ke baad     rest = max(rest, prev_sold)
rest -> rest   kuch nahi
`),
        c(`
def max_profit_cooldown(prices):
    hold, sold, rest = float("-inf"), 0, 0
    for p in prices:
        prev_sold = sold
        sold = hold + p
        hold = max(hold, rest - p)
        rest = max(rest, prev_sold)
    return max(sold, rest)
print(max_profit_cooldown([1, 2, 3, 0, 2]))`),
        o('3'),
        d(`
prices = [1, 2, 3, 0, 2]     start hold=-inf, sold=0, rest=0
p=1: sold=-inf  hold=max(-inf, 0-1)=-1   rest=max(0, 0)=0
p=2: sold=-1+2=1   hold=max(-1, 0-2)=-1  rest=max(0, -inf)=0
p=3: sold=-1+3=2   hold=max(-1, 0-3)=-1  rest=max(0, 1)=1
p=0: sold=-1+0=-1  hold=max(-1, 1-0)=1   rest=max(1, 2)=2
p=2: sold=1+2=3    hold=max(1, 2-2)=1    rest=max(2, -1)=2
Answer = max(sold, rest) = max(3, 2) = 3
Raasta: 1 kharid, 2 becha, (cooldown), 0 kharid, 2 becha = 1 + 2 = 3
`),
        '## Problem 3: transaction fee',
        'Har baar bechne par fee lagti hai. Bas "becho" wale transition me `- fee` kar do. Baaki sab same.',
        c(`
def max_profit_fee(prices, fee):
    free, hold = 0, float("-inf")
    for p in prices:
        free, hold = max(free, hold + p - fee), max(hold, free - p)
    return free
print(max_profit_fee([1, 3, 2, 8, 4, 9], 2))`),
        o('8'),
        '## Problem 4: at most k transactions',
        'Ab state me **kitne transactions ho chuke** bhi judta hai. Har `j` (1 se k) ke liye do state: `buy[j]` (j-th transaction ka share haath me) aur `sell[j]` (j-th transaction pura ho gaya).',
        c(`
def max_profit_k(k, prices):
    buy = [float("-inf")] * (k + 1)
    sell = [0] * (k + 1)
    for p in prices:
        for j in range(1, k + 1):
            buy[j] = max(buy[j], sell[j - 1] - p)
            sell[j] = max(sell[j], buy[j] + p)
    return sell[k]
prices = [3, 3, 5, 0, 0, 3, 1, 4]
print(max_profit_k(2, prices), max_profit_k(1, prices))`),
        o('6 4'),
        'k = 2 me 6 (0 par kharid 3 par becha = 3, phir 1 par kharid 4 par becha = 3) aur k = 1 me sirf 4 (0 se 4). Time O(n x k), space O(k).',
        '## State machine DP kaise pehchanein',
        '- Sawal me **"ek time par ek hi cheez ho sakti hai"** (ek share, ek rule) jaisa constraint.',
        '- Har step par alag **mode** (hold/free, cooldown, kitne transactions baaki).',
        '- **Transition table** ban sake: kis state se kisme jaana allowed hai.',
        '## Recipe (har state machine sawal ke liye)',
        '1. States likho (chhote naam: `hold`, `free`, `cooldown`).',
        '2. Har state ke liye likho ki wo **kis kis se aa sakta hai** (transitions).',
        '3. Starting values sahi rakho (`hold = -inf`, `free = 0`).',
        '4. Har step par **purani values se hi naye values** nikalo.',
        '5. Answer wo state jahan end me share nahi hai (`free`/`sold`/`rest`).',
        '## Isi tarah ke aur sawal',
        '- **House Robber:** 2 state: `take` (is ghar ko loota), `skip`. `take = skip_prev + a[i]`, `skip = max(take_prev, skip_prev)`.',
        '- **Paint House:** har ghar ke 3 colour state, pichhle ghar ke alag colour se aana hai.',
        '- **Longest valid/turbulent subarray:** up/down state.',
        '## Common galtiyan',
        '- Dono state ko ek hi din me **naye** values se update karna (jaise `hold` ke baad naya `free` use karna).',
        '- `hold = 0` se shuru karna. Shuru me share nahi hai, to hold `-inf` hona chahiye (ya "abhi nahi" jaisa impossible).',
        '- Cooldown me `prev_sold` ki jagah naya `sold` use karna.',
        '- Answer me `hold` return karna (share haath me ho to wo profit realize nahi hua).',
        '- k bahut bada ho (k >= n/2) to k-wala solution slow; tab "unlimited" wala use karo.',
      ],
      quiz: [
        ['State machine DP me "state" kya hota hai?', 'Har step par aapki sthiti (jaise HOLD ya FREE)', 'Array ka index', 'Recursion depth', 'Hash key', 'States ke beech transitions DP ka structure banate hain.'],
        ['Stock II me initial hold kya hona chahiye?', '-infinity', '0', 'prices[0]', '1', 'Shuru me share nahi hai, hold impossible state hai.'],
        ['`free, hold = max(free, hold + p), max(hold, free - p)` me dono naye values kis se nikalte hain?', 'Purani values se', 'Naye free se', 'Naye hold se', 'Random', 'Ek hi din me becho aur kharido ki galti se bachne ke liye.'],
        ['Cooldown wale sawal me kitne state chahiye?', '3 (hold, sold, rest)', '1', '2', '10', 'Becha hua din aur rest alag chahiye taaki agle din khareed na sakein.'],
        ['Stock IV (at most k transactions) ki space?', 'O(k)', 'O(n x k)', 'O(n)', 'O(1) hamesha', 'buy aur sell arrays ki size k + 1.'],
        ['Transaction fee kahan judti hai?', 'Becha wale transition me (ya kharide me)', 'Har din', 'Sirf end me', 'Kahin nahi', 'Fee har transaction par ek hi baar lagti hai.'],
        ['House Robber kis tarah ka state machine hai?', '2 state: take aur skip', '3 state', 'State machine nahi', 'Graph', 'take = skip_prev + a[i], skip = max(take_prev, skip_prev).'],
      ],
    },
    {
      id: 'm22l2', title: 'Interval DP: range [i..j] par DP', mins: 16,
      def: 'Interval DP defines dp[i][j] as the answer for the contiguous segment from i to j and fills the table in increasing segment length, combining smaller segments by trying every split or every "last" element, typically in O(n^3) time and O(n^2) space.',
      lines: [
        '## Pehchaan: sawal ek range ke baare me ho',
        'Jab sawal ek **sequence ke continuous hisse `[i..j]`** par ho aur bade hisse ka jawab **chhote hisson ke jawab se** banta ho, to interval DP lagta hai. `dp[i][j]` = segment `i` se `j` ka answer.',
        d(`
dp[i][j] kise chahiye?   dp[i+1][j-1]  (andar ka hissa)
                         dp[i][k], dp[k+1][j]  (do tukde)
Isliye table ko CHHOTI length se BADI length ki taraf bharte hain
(ya i ko peeche se aage: i = n-1 .. 0, aur j = i .. n-1).
`),
        g({ title: 'Interval DP ka tareeka', n: [['d', 'dp[i][j] ka matlab likho', 0, 0, 'client'], ['b', 'Base: length 1 (aur 0)', 1, 0, 'svc'], ['l', 'length 2, 3, ... n', 2, 0, 'hl'], ['s', 'Har (i, j) par split k', 3, 0, 'db'], ['a', 'Jawab dp[0][n-1]', 4, 0, 'ext']], e: [['d', 'b', ''], ['b', 'l', ''], ['l', 's', ''], ['s', 'a', '']] }),
        '## Example 1: Longest Palindromic Subsequence',
        'String ka sabse lamba palindromic **subsequence** (characters ka order wahi, par beech ke chhod sakte hain). `dp[i][j]` = `s[i..j]` me iski length.',
        d(`
s[i] == s[j]  ->  dp[i][j] = dp[i+1][j-1] + 2     (dono kinaare jod do)
varna         ->  dp[i][j] = max(dp[i+1][j], dp[i][j-1])   (ek kinara chhodo)
Base: dp[i][i] = 1
`),
        c(`
def lps(s):
    n = len(s)
    dp = [[0] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        dp[i][i] = 1
        for j in range(i + 1, n):
            if s[i] == s[j]:
                dp[i][j] = dp[i + 1][j - 1] + 2
            else:
                dp[i][j] = max(dp[i + 1][j], dp[i][j - 1])
    return dp[0][n - 1]
print(lps("bbbab"), lps("cbbd"))`),
        o('4 2'),
        d(`
s = "cbbd"      dp[i][j] (i = row, j = column)
        c  b  b  d
   c    1  1  2  2
   b       1  2  2
   b          1  1
   d             1
dp[1][2]: b == b -> dp[2][1] (0, khali) + 2 = 2
dp[0][3]: c != d -> max(dp[1][3]=2, dp[0][2]=2) = 2   -> jawab 2 ("bb")
`),
        'Yaad rakho: `i` ko **peeche se** (`n-1` se 0) chalaya, taaki `dp[i+1][...]` pehle se bhara ho. Time O(n^2), space O(n^2).',
        '## Example 2: Matrix Chain Multiplication (textbook)',
        'Matrices `A1, A2, ...` ko multiply karna hai. Multiplication ka order badalne se **cost badal jati hai** (answer same). Min cost kya? Dimensions array `d`: matrix `Ai` ka size `d[i-1] x d[i]`. `dp[i][j]` = `Ai..Aj` ko multiply karne ki min cost, **last split `k`** try karo.',
        c(`
def matrix_chain(d):
    n = len(d) - 1                       # matrices ki ginti
    dp = [[0] * (n + 1) for _ in range(n + 1)]
    for length in range(2, n + 1):
        for i in range(1, n - length + 2):
            j = i + length - 1
            dp[i][j] = float("inf")
            for k in range(i, j):
                cost = dp[i][k] + dp[k + 1][j] + d[i - 1] * d[k] * d[j]
                dp[i][j] = min(dp[i][j], cost)
    return dp[1][n]
print(matrix_chain([10, 30, 5, 60]))`),
        o('4500'),
        d(`
d = [10, 30, 5, 60]   A1 = 10x30, A2 = 30x5, A3 = 5x60
dp[1][2] = 10*30*5  = 1500
dp[2][3] = 30*5*60  = 9000
dp[1][3] = min( k=1: dp[1][1] + dp[2][3] + 10*30*60 = 0 + 9000 + 18000 = 27000,
                k=2: dp[1][2] + dp[3][3] + 10*5*60  = 1500 + 0 + 3000  = 4500 )
Jawab 4500  -> order (A1 x A2) x A3
`),
        '## Example 3: Burst Balloons (hard, famous)',
        '`nums[i]` balloon phodne par `nums[left] x nums[i] x nums[right]` coins milte hain (left/right abhi bache hue padosi). Max coins? Seedha "pehle konsa phodein" sochna uljha deta hai kyunki padosi badalte hain. **Ulta socho:** `dp[l][r]` me `k` ko **sabse aakhir me** phodo. Tab uske left aur right ke tukde ek doosre par **asar nahi** daalte (aakhir tak `l-1` aur `r+1` bache hain).',
        c(`
def burst(nums):
    a = [1] + nums + [1]
    n = len(a)
    dp = [[0] * n for _ in range(n)]
    for length in range(1, n - 1):
        for l in range(1, n - length):
            r = l + length - 1
            for k in range(l, r + 1):
                dp[l][r] = max(dp[l][r], dp[l][k - 1] + a[l - 1] * a[k] * a[r + 1] + dp[k + 1][r])
    return dp[1][n - 2]
print(burst([3, 1, 5, 8]), burst([1, 5]))`),
        o('167 10'),
        '`[1, 5]` me: pehle 1 phodo (1 x 1 x 5 = 5), phir 5 (1 x 5 x 1 = 5), total 10. `[3, 1, 5, 8]` ka 167 table se aata hai (3 x 1 x 5 + 3 x 5 x 8 + 1 x 3 x 8 + 1 x 8 x 1 = 15 + 120 + 24 + 8 = 167).',
        '## Interval DP ka template',
        d(`
for length in range(1, n + 1):          # chhoti se badi range
    for i in range(0, n - length + 1):
        j = i + length - 1
        dp[i][j] = base
        for k in range(i, j):            # split ya "last" choice
            dp[i][j] = better(dp[i][j], dp[i][k], dp[k+1][j], cost(i, k, j))
Time O(n^3), space O(n^2).
`),
        '## Complexity ka hisaab',
        '- **States:** `n^2` (har `i, j`). **Transition:** `n` (split `k`). Total **O(n^3)**.',
        '- Jab transition O(1) ho (jaise LPS) to total **O(n^2)**.',
        '- `n` 500 tak ho sakti hai (n^3 = 12.5 crore). `n` 10^5 ho to interval DP nahi chalega.',
        '## Aur famous sawal',
        '- **Palindromic Substrings, Longest Palindromic Substring:** `dp[i][j]` palindrome hai ya nahi.',
        '- **Minimum Score Triangulation of Polygon:** matrix chain jaisa.',
        '- **Strange Printer, Remove Boxes, Minimum Cost to Merge Stones:** interval + extra state.',
        '## Common galtiyan',
        '- Loop order galat (pehle badi range) jisse `dp[i+1][j-1]` khali milta hai.',
        '- Burst Balloons me "pehle phodo" sochna. "Last phodo" sochna hai.',
        '- Padding `[1] + nums + [1]` bhoolna.',
        '- `dp[i+1][j-1]` jab `j = i + 1` ho (khali range) uski value 0 maanna.',
        '- Base case me length 1 ya 0 chhoot jana.',
      ],
      quiz: [
        ['`dp[i][j]` interval DP me kya hota hai?', 'Segment i se j ka answer', 'i aur j ka sum', 'Graph ka edge', 'Do array ka match', 'Continuous range par sawal ka jawab.'],
        ['Table kis order me bharte hain?', 'Chhoti range se badi range', 'Badi range se chhoti', 'Random', 'Sirf diagonal', 'Badi range chhoti ke jawab par tiki hoti hai.'],
        ['Longest Palindromic Subsequence me s[i] == s[j] par?', 'dp[i+1][j-1] + 2', 'dp[i][j-1]', 'dp[i+1][j]', 'max of both', 'Dono kinaare palindrome ke andar aa gaye.'],
        ['Burst Balloons me kis par split karte hain?', 'Jo balloon sabse AAKHIR me phoda jaye', 'Jo sabse pehle phoda jaye', 'Sabse bada', 'Sabse chhota', 'Aakhri balloon ke left-right independent ho jate hain.'],
        ['Interval DP ki typical complexity?', 'O(n^3)', 'O(n)', 'O(log n)', 'O(2^n)', 'n^2 states aur n split choices.'],
        ['Matrix chain me cost kaise judti hai?', 'dp[i][k] + dp[k+1][j] + d[i-1]*d[k]*d[j]', 'Sirf d[i] * d[j]', 'dp[i][j-1] + 1', 'Sum of d', 'Do tukde plus un do result matrices ko multiply karne ki cost.'],
        ['n = 10^5 par interval DP chalega?', 'Nahi, n^2 memory/n^3 time bahut zyada', 'Haan', 'Sirf Python me', 'Sirf sorted par', 'Interval DP 500-1000 tak ke n ke liye hai.'],
      ],
    },
    {
      id: 'm22l3', title: 'Partition DP: sequence ko hisson me baantna', mins: 15,
      def: 'Partition DP splits a sequence into consecutive parts and defines dp[k][i] or dp[i] as the best cost of partitioning the first i elements, trying every position j for the last cut, giving O(n^2) time for one dimension or O(k x n^2) when the number of parts is limited.',
      lines: [
        '## Partition DP kya hai',
        'Sequence ko **continuous tukdon me kaatna** hai aur har tukde ki kuch cost/value hai. Sawal: sabse achha tareeke se kaise kaato? Idea: **pehle `i` elements ko kaatne ka best** nikalo, aur **aakhri tukda `j+1..i` kahan se shuru hota hai** wo sab options try karo.',
        d(`
dp[i] = pehle i elements ka best partition
dp[i] = best over j < i of ( dp[j]  +  cost(j+1 .. i) )
                           pehle j  ka best      aakhri tukda

Agar parts ki ginti k tay hai:
dp[k][i] = best over j of ( dp[k-1][j] + cost(j+1 .. i) )
`),
        g({ title: 'Partition DP: aakhri cut dhundo', n: [['p', 'Pehle j elements|dp[j]', 0, 0, 'client'], ['c', 'Aakhri tukda j+1..i|cost(j+1, i)', 1, 0, 'hl'], ['d', 'dp[i]', 2, 0, 'db']], e: [['p', 'c', ''], ['c', 'd', 'sab j me best']] }),
        '## Interval DP se farak',
        'Interval DP me `dp[i][j]` **kisi bhi beech ki range** ke liye hota hai. Partition DP me hum hamesha **shuru se `i` tak ka prefix** dekhte hain, isliye table chhota (1D ya `k x n`) aur aksar time bhi kam.',
        '## Example 1: Palindrome Partitioning II (min cuts)',
        'String ko aise tukdon me kaato ki **har tukda palindrome ho**, aur kam se kam cuts lagein. Pehle ek table `pal[i][j]` (kya `s[i..j]` palindrome hai) banao, phir `cut[j]` = `s[0..j]` ke liye min cuts.',
        c(`
def min_cut(s):
    n = len(s)
    pal = [[False] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i < 2 or pal[i + 1][j - 1]):
                pal[i][j] = True
    cut = [0] * n
    for j in range(n):
        if pal[0][j]:
            cut[j] = 0
        else:
            cut[j] = min(cut[i - 1] + 1 for i in range(1, j + 1) if pal[i][j])
    return cut[n - 1]
print(min_cut("aab"), min_cut("abccba"), min_cut("abc"))`),
        o('1 0 2'),
        d(`
s = "aab"
cut[0]: "a" palindrome -> 0
cut[1]: "aa" palindrome (poora) -> 0
cut[2]: "aab" palindrome nahi. Aakhri tukda s[i..2]:
          i=1 "ab" palindrome nahi
          i=2 "b"  palindrome -> cut[1] + 1 = 1
        -> cut[2] = 1   ("aa" | "b")
"abc": har akshar alag tukda -> 2 cuts.
`),
        'Time O(n^2) (pal table aur cuts dono), space O(n^2). **Do kaam alag**: ek table "kya palindrome hai" aur doosri DP "min cuts".',
        '## Example 2: Split Array Largest Sum (k parts)',
        'Array ko **exactly `m` continuous hisson** me baanto taaki sabse bade hisse ka sum **kam se kam** ho. `dp[k][i]` = pehle `i` elements ko `k` hisson me baantne par mil sakne wala sabse chhota "bada sum". Aakhri hissa `j..i-1`, uska sum prefix sums se O(1) me.',
        c(`
def split_array(nums, m):
    n = len(nums)
    pre = [0]
    for x in nums:
        pre.append(pre[-1] + x)
    INF = float("inf")
    dp = [[INF] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = 0
    for k in range(1, m + 1):
        for i in range(k, n + 1):
            for j in range(k - 1, i):
                dp[k][i] = min(dp[k][i], max(dp[k - 1][j], pre[i] - pre[j]))
    return dp[m][n]
print(split_array([7, 2, 5, 10, 8], 2), split_array([1, 2, 3, 4, 5], 2))`),
        o('18 9'),
        d(`
nums = [7, 2, 5, 10, 8], m = 2      pre = [0, 7, 9, 14, 24, 32]
dp[1][i] = prefix sums: 7, 9, 14, 24, 32
dp[2][5] = min over j = 1..4 of max(dp[1][j], pre[5] - pre[j]):
  j=1: max(7, 25) = 25     j=2: max(9, 23) = 23
  j=3: max(14, 18) = 18    j=4: max(24, 8) = 24
Jawab 18   ([7,2,5] | [10,8])
`),
        'Time **O(m x n^2)**, space O(m x n). Ye sawal **binary search on answer** se O(n log S) me bhi hota hai (DP simple aur sahi, binary search tez).',
        '## Example 3: Partition Array for Maximum Sum',
        'Array ko max length `k` ke tukdon me baanto, har tukde ko uske max value se bhar do. Total sum max karo. Wahi pattern: `dp[i] = max over len = 1..k of dp[i-len] + len x max(arr[i-len..i-1])`. Yahan `j` sirf `k` tak peeche jata hai, isliye time **O(n x k)**.',
        c(`
def max_sum_after_partition(arr, k):
    n = len(arr)
    dp = [0] * (n + 1)
    for i in range(1, n + 1):
        cur_max = 0
        for length in range(1, min(k, i) + 1):
            cur_max = max(cur_max, arr[i - length])
            dp[i] = max(dp[i], dp[i - length] + cur_max * length)
    return dp[n]
print(max_sum_after_partition([1, 15, 7, 9, 2, 5, 10], 3))`),
        o('84'),
        d(`
[1,15,7,9,2,5,10], k = 3
tukde: [1,15,7] | [9] | [2,5,10]
harek ko apne max se bharo: [15,15,15] | [9] | [10,10,10]
sum = 45 + 9 + 30 = 84
`),
        '## Interval, partition aur prefix DP me kaise chhantein',
        d(`
Sawal ka form                              DP
-----------------------------------------  --------------------------------
Range [i..j] ke andar split/last choice    Interval DP, dp[i][j]
Prefix ko aakhri cut se jodna              Partition DP, dp[i] ya dp[k][i]
Do sequence ka match                       String/Grid DP, dp[i][j] (alag)
Subsets, items choose karna                Knapsack
`),
        '## Common galtiyan',
        '- `j` ki range galat: `k` parts me pehle `k - 1` elements to kam se kam `k - 1` parts me hi aate hain.',
        '- Prefix sums ki jagah har baar sum nikalna (time `O(n)` extra, `O(n^3)` ban jata).',
        '- `dp[0][0] = 0` aur baaki `INF` ka base bhoolna.',
        '- Palindrome table aur cuts ek hi loop me mix kar dena.',
        '- Bade `n` par `O(k x n^2)` ki jagah binary search / greedy tarika dekhna.',
      ],
      quiz: [
        ['Partition DP me `dp[i]` ka matlab?', 'Pehle i elements ko baantne ka best', 'i-th element ki value', 'Range [0..i] ka sum', 'Graph ka i-th node', 'Prefix ka best partition.'],
        ['Partition DP kya try karta hai?', 'Aakhri tukda kahan se shuru ho (j)', 'Sirf pehla tukda', 'Random cut', 'Sab permutations', 'Har j ke liye dp[j] + cost(j+1..i).'],
        ['Palindrome Partitioning II me pehle kya banate hain?', 'pal[i][j] table', 'Heap', 'Stack', 'Trie', 'Taaki O(1) me pata chale ki tukda palindrome hai.'],
        ['"abc" ke min palindrome cuts?', '2', '0', '1', '3', 'Har akshar alag tukda: a | b | c = 2 cuts.'],
        ['Split Array Largest Sum DP ki complexity?', 'O(m x n^2)', 'O(n)', 'O(log n)', 'O(2^n)', 'm parts, n positions, n choices for j.'],
        ['Prefix sums kyun use karte hain?', 'Kisi bhi tukde ka sum O(1) me nikalne ke liye', 'Memory bachane ke liye', 'Sorting ke liye', 'Recursion ke liye', 'Warna har baar sum nikalna O(n) lagta.'],
        ['Interval DP aur Partition DP me kya farak?', 'Partition prefix par dekhta hai, interval beech ki range par', 'Koi farak nahi', 'Interval prefix par chalta hai', 'Partition graph par', 'Isliye partition ka table chhota hota hai.'],
      ],
    },
  ],
};
