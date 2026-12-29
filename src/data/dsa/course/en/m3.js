import { c, d, g } from '../../../deep/h.js';

// English version of module m3. Positional: order = tools/en-dump.mjs m3. null = keep original.
export default [
  /* 0 */ 'Arrays and strings: the most frequently asked questions',
  /* 1 */ 'Memory layout, prefix sum, Kadane, two pointers, sliding window and string problems.',
  /* 2 */ 'How an array works inside and its operations',
  /* 3 */ '## Precise definition',
  /* 4 */ '- **Array:** same-size elements in **contiguous memory**. Address of an element = `base + i * size`, so access by index is **O(1)**.',
  /* 5 */ '- Python `list` is a **dynamic array** (an array of pointers inside, which grows when needed).',
  /* 6 */ '- **Cost:** access O(1), append at the end amortized O(1), insert/delete in the middle O(n) (elements must shift), search O(n).',
  /* 7 */ '## What contiguous memory means',
  /* 8 */ 'All elements of an array are stored in memory **one after another, with no gaps**. If the first element is at address 1000 and each element is 4 bytes, the i-th element is at address `1000 + 4*i`. The computer finds it with one multiplication and one addition, so `a[i]` is **O(1)** for any array size. This is the biggest strength of arrays. The CPU cache also loads nearby data together, so arrays are very fast in practice.',
  /* 9 */ g({ title: 'Array = contiguous cells, direct address from the index', t: 'bar', i: [['a[0]', 10, '#10b981', '10 @1000'], ['a[1]', 20, '#10b981', '20 @1004'], ['a[2]', 30, '#10b981', '30 @1008'], ['a[3]', 40, '#10b981', '40 @1012']] }),
  /* 10 */ '- **Insert/delete in the middle:** O(n), because the other elements have to shift by one place.',
  /* 11 */ g({ title: 'Insert at index 1: everything else shifts right', n: [['b', 'before|[1, 2, 3, 4]', 0, 0, 'client'], ['s', 'shift 2,3,4|right', 1, 0, 'w'], ['a', 'after|[1, 9, 2, 3, 4]', 2, 0, 'svc']], e: [['b', 's', ''], ['s', 'a', 'a[1] = 9']] }),
  /* 12 */ '## In-place work: without extra space',
  /* 13 */ 'Interviews often say "do it in O(1) extra space". That means modify the input array itself. Two classic examples:',
  /* 14 */ c(`
def rotate(a, k):
    k %= len(a)
    a[:] = a[-k:] + a[:-k]     # using slicing; simple version
    return a
print(rotate([1, 2, 3, 4, 5], 2))

def dedupe(a):                  # remove duplicates from a sorted array, return the new length
    if not a: return 0
    w = 1                       # write pointer
    for r in range(1, len(a)):  # read pointer
        if a[r] != a[w - 1]:
            a[w] = a[r]
            w += 1
    return w
x = [1, 1, 2, 2, 3]
n = dedupe(x)
print(n, x[:n])`),
  /* 15 */ 'In `dedupe` the **read pointer** runs ahead and the **write pointer** moves only when a new unique value is found. You will see this two-pointer idea everywhere later.',
  /* 16 */ 'A grid is really a list of lists: `grid[row][col]`. A very common bug is writing `[[0]*3]*2`. With it, the 2 rows point to the same list, so changing one row changes both. The correct way: `[[0]*3 for _ in range(2)]`.',
  /* 17 */ '> 80% of array problems come from 4 ideas: prefix sum, two pointers, sliding window and hash map. All of them come in the next lessons.',
  /* 18 */ '## Common mistakes',
  /* 19 */ '- `a.pop(0)` or `a.insert(0, x)` in a loop: O(n) every time; use `deque` for a queue.',
  /* 20 */ 'Why is `a[i]` O(1)?',
  /* 21 */ 'Python caches it',
  /* 22 */ 'The array is sorted',
  /* 23 */ 'A hash function is used',
  /* 24 */ 'The address is calculated directly, no scan is needed.',
  /* 25 */ 'The other elements have to be shifted.',
  /* 26 */ 'What happens when you do `g[0][0] = 1` on `[[0]*3]*2`?',
  /* 27 */ 'The first element of both rows becomes 1',
  /* 28 */ 'Only the first row changes',
  /* 29 */ 'An error occurs',
  /* 30 */ 'Nothing changes',
  /* 31 */ 'Both rows point to the same list object.',
  /* 32 */ 'In in-place dedupe, when does the write pointer move?',
  /* 33 */ 'When a new unique value is found',
  /* 34 */ 'Every iteration',
  /* 35 */ 'When a duplicate is found',
  /* 36 */ 'Never',
  /* 37 */ 'The write pointer marks the next slot for a unique value.',
  /* 38 */ 'Prefix sum and Kadane: subarray problems',
  /* 39 */ '## Precise definition',
  /* 40 */ '- **Kadane:** maximum sum of a **contiguous subarray**. At each element decide: add it to the old subarray or start a new one here.',
  /* 41 */ '## Problem: range sum again and again',
  /* 42 */ 'Suppose you are asked 10,000 times "what is the sum from index l to r?". Running a loop each time costs O(n) x 10,000. The smart way: build a **prefix sum** array once, where `pre[i]` = sum of the first i elements. Then the sum of any range is the **difference of two values**.',
  /* 43 */ 'Preprocessing is O(n), each query is O(1). We keep an extra 0 at the front of `pre` so that the formula also works for `l = 0`. Sum of index 1 to 3 = 4+1+3 = 8 ✓.',
  /* 44 */ '## The power of prefix sum: calculate in advance',
  /* 45 */ 'This is the "precompute, then answer instantly" pattern. Prefix sums also exist for a 2D grid, and combined with a hash map, problems like "how many subarrays have sum k" are solved in O(n) (module 6).',
  /* 46 */ '**Problem:** find the continuous subarray with the largest sum. For `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` the answer is 6 (subarray `[4, -1, 2, 1]`).',
  /* 47 */ '**Brute force:** the sum of every (i, j), O(n^2) or O(n^3).',
  /* 48 */ '**Kadane\'s idea:** at every position there are only two options: extend the old subarray, or start a new one here. If the sum so far became negative it is a burden, drop it.',
  /* 49 */ c(`
def max_subarray(a):
    cur = best = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)      # start new or extend
        best = max(best, cur)
    return best
print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))
print(max_subarray([-3, -1, -2]))`),
  /* 50 */ '## Dry run (first 5 elements)',
  /* 51 */ 'Time O(n), space O(1). It works even when everything is negative (the answer is the smallest negative, here -1), because we did not start with `cur = 0`.',
  /* 52 */ '> Remember the pattern: "is the previous result helping or a burden?" This is the first taste of dynamic programming.',
  /* 53 */ '## Common mistakes',
  /* 54 */ '- Keep the prefix array size `n + 1` (a leading 0), otherwise you need a separate case for `l = 0`.',
  /* 55 */ '- Starting Kadane with `best = 0`: wrong for an all-negative array (the answer should be negative).',
  /* 56 */ 'It is a subtraction of two values.',
  /* 57 */ 'What does `cur = max(x, cur + x)` mean in Kadane?',
  /* 58 */ 'Start a new subarray at x or extend the old one',
  /* 59 */ 'Sort the array',
  /* 60 */ 'Reset the sum to 0',
  /* 61 */ 'Take the smallest element',
  /* 62 */ 'If the earlier sum is negative, it is better to drop it and start fresh.',
  /* 63 */ 'A single pass and only two variables.',
  /* 64 */ 'What is Kadane\'s answer when all elements are negative?',
  /* 65 */ 'The largest (least negative) element',
  /* 66 */ 'The sum of everything',
  /* 67 */ 'The subarray must be non-empty, so the single best element is the answer.',
  /* 68 */ 'Two pointers: the answer in one pass',
  /* 69 */ '## Precise definition',
  /* 70 */ '- **Two pointers:** two indices (`l`, `r`) that walk over the array and at each step safely move one or both forward/backward, so the work is **O(n)** instead of O(n^2).',
  /* 71 */ '- Two styles: **opposite ends** (in a sorted array `l` from the start, `r` from the end) and **same direction** (slow/fast, read/write pointer).',
  /* 72 */ 'Instead of a nested loop keep two pointers and decide at each step which one moves. This works when the data is **sorted** or the problem has a structure like "come inward from both ends".',
  /* 73 */ '**Problem:** in a sorted array find two numbers whose sum is the target. Keep left at the start and right at the end. If the sum is too big, reduce right (r-=1); if too small, increase left (l+=1).',
  /* 74 */ 'Why this is correct: if `a[l] + a[r]` is bigger than the target, then `a[r]` with any `a[l]` or larger will stay bigger than the target, so it is safe to drop r. One element is permanently eliminated at each step, total O(n).',
  /* 75 */ 'Heights `[1,8,6,2,5,4,8,3,7]`. Pick two lines so that the water is maximum: area = min(h[l], h[r]) x (r - l). Drop the shorter line, because the width is shrinking, so only changing the shorter line can increase the area.',
  /* 76 */ '**Move zeroes:** send all 0s to the end and keep the order of the rest. The write pointer `w` marks the place for the next non-zero.',
  /* 77 */ 'Sort the array, fix one number (i), and run pair_sum (target = -a[i]) for the other two. Total O(n^2), much better than brute force O(n^3). Remember to skip duplicates.',
  /* 78 */ '## When to think of two pointers',
  /* 79 */ '- A sorted array, or one that can be sorted (sorting does not break the order that matters).',
  /* 80 */ '> As soon as you see a brute force O(n^2), ask: "can this be done in one pass by sorting or using two pointers?"',
  /* 81 */ d(`
a = [1, 2, 4, 7, 11, 15]    target = 15

l=0 r=5   1 + 15 = 16 > 15   -> r--     (sum too big, drop the big number)
l=0 r=4   1 + 11 = 12 < 15   -> l++     (sum too small, drop the small number)
l=1 r=4   2 + 11 = 13 < 15   -> l++
l=2 r=4   4 + 11 = 15 == 15  -> found: indices (2, 4)
`),
  /* 82 */ d(`
a = [1, 1, 2, 2, 3]       w = 1 (next place to write)
r=1: a[1]=1 == a[0]       skip
r=2: a[2]=2 != a[1]       a[w=1] = 2, w=2   -> [1,2,2,2,3]
r=3: a[3]=2 == a[2]       skip
r=4: a[4]=3 != a[3]       a[w=2] = 3, w=3   -> [1,2,3,2,3]
unique length = w = 3  (the first 3 elements [1,2,3])
`),
  /* 83 */ '## Common mistakes',
  /* 84 */ '- Two pointers (opposite ends) work only on a **sorted** array; if unsorted, sort first or use a hash map.',
  /* 85 */ '- `while l < r` vs `l <= r`: use `<` when you need two different elements.',
  /* 86 */ 'In sorted pair-sum, what do you do when the sum is bigger than the target?',
  /* 87 */ 'Reverse the array',
  /* 88 */ 'We need a smaller sum, so move the right pointer (the bigger element) down.',
  /* 89 */ 'Always O(n log n)',
  /* 90 */ 'One pointer moves at each step, total n steps.',
  /* 91 */ 'Which line do you drop in Container With Most Water?',
  /* 92 */ 'The pointer at the shorter line',
  /* 93 */ 'The pointer at the taller line',
  /* 94 */ 'The width is shrinking, so the area can grow only by changing the shorter line.',
  /* 95 */ 'In `move_zeroes`, what does the write pointer tell?',
  /* 96 */ 'The correct place of the next non-zero element',
  /* 97 */ 'w moves only when a non-zero is found.',
  /* 98 */ 'Sliding window: subarray/substring problems',
  /* 99 */ '## Precise definition',
  /* 100 */ '- **Sliding window:** a **contiguous part** `[l, r]` of an array/string that grows by moving `r` and shrinks by moving `l`. Every element goes **in once and out once** => O(n).',
  /* 101 */ '- **Fixed window:** size `k` is set. **Variable window:** move `l` as soon as a condition (like "no repeats") breaks.',
  /* 102 */ 'When the problem is about a "continuous subarray/substring", use a window. The right pointer brings in a new element (the window grows) and the left pointer removes an old one (the window shrinks). Every element enters at most once and leaves at most once, so the total is O(n).',
  /* 103 */ g({ title: 'The window slides: add right, remove left', n: [['a', 'window [2,1,5]|sum 8', 0, 0, 'client'], ['b', 'add 1, remove 2|sum 7', 1, 0, 'w'], ['c', 'window [1,5,1]|sum 7', 2, 0, 'svc'], ['d', 'add 3, remove 1|sum 9', 3, 0, 'w'], ['e', 'window [5,1,3]|sum 9', 4, 0, 'hl']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', ''], ['d', 'e', '']] }),
  /* 104 */ '**Problem:** the subarray of size k with the largest sum. Compute the sum of the first k elements, then at each step add one and remove one.',
  /* 105 */ c(`
def max_sum_k(a, k):
    w = sum(a[:k])
    best = w
    for i in range(k, len(a)):
        w += a[i] - a[i - k]       # add the new, remove the old
        best = max(best, w)
    return best
print(max_sum_k([2, 1, 5, 1, 3, 2], 3))`),
  /* 106 */ 'Window sums: 8, 7, 9, 6. Max is 9. Brute force would be O(n*k), this is O(n).',
  /* 107 */ '**Problem:** the longest substring with no repeating character. `"abcabcbb"` -> 3 (`abc`).',
  /* 108 */ 'Move right forward; if the new character is already in the window, move left to just after that character\'s previous index.',
  /* 109 */ '**Problem:** the shortest subarray of positive numbers with sum >= target. `[2,3,1,2,4,3]`, target 7 -> 2 (`[4,3]`).',
  /* 110 */ 'Grow the sum with right; while the sum >= target, shrink the window (move left) and update the answer at each step.',
  /* 111 */ 'Even with a `while` inside it is O(n), because `l` also only moves forward and never comes back. Each element is added once and removed once.',
  /* 112 */ '## When a window does not work',
  /* 113 */ 'With negative numbers the shrinking logic of "sum >= target" breaks (removing an element can increase the sum). Then prefix sum + hash map is used.',
  /* 114 */ '> Remember the template: `for r in range(n): add a[r]; while window invalid: remove a[l]; l+=1; update answer`.',
  /* 115 */ g({ title: 'How the window behaves', n: [['g', 'move r forward|window grows', 0, 0, 'client'], ['c', 'Condition broken?', 1, 0, 'hl'], ['s', 'move l forward|window shrinks', 2, 0, 'svc'], ['u', 'update best', 1, 1, 'db']], e: [['g', 'c', ''], ['c', 's', 'yes', ''], ['s', 'c', 'check again', ''], ['c', 'u', 'no', ''], ['u', 'g', 'next r', '']] }),
  /* 116 */ '## Common mistakes',
  /* 117 */ '- Forgetting to update the counts/set inside the window when removing `l`.',
  /* 118 */ '- In a fixed window build the first window separately, then do one add + one remove.',
  /* 119 */ 'When do we use a sliding window?',
  /* 120 */ 'In continuous subarray/substring problems',
  /* 121 */ 'A window is a contiguous range.',
  /* 122 */ 'Why is a variable window still O(n) even with a `while` loop?',
  /* 123 */ 'The left pointer only moves forward; every element is added once and removed once',
  /* 124 */ 'Python is fast',
  /* 125 */ 'The loop never runs',
  /* 126 */ 'Together both pointers take no more than 2n steps.',
  /* 127 */ 'The longest unique substring is `wke` (or `kew`), length 3.',
  /* 128 */ 'What happens at each step in a fixed window of size k?',
  /* 129 */ 'Add the new element, remove the one k positions back',
  /* 130 */ 'Recompute the whole sum',
  /* 131 */ 'Double the window',
  /* 132 */ 'Sort the array',
  /* 133 */ 'This updates each window sum in O(1).',
  /* 134 */ '## Precise definition',
  /* 135 */ '- **String:** an **immutable** sequence of characters. `s[i]` is O(1), `s + t` is O(n) (a new string), so instead of `+=` in a loop collect in a `list` and use `"".join()`.',
  /* 136 */ '- **Palindrome:** same forward and backward. **Anagram:** same letters, different order. **Prefix/suffix:** the starting/ending part.',
  /* 137 */ '## Things to remember about strings',
  /* 138 */ 'A string is like an array of characters but **immutable**. Indexing is O(1), slicing creates a new string (O(k)), and doing `s += ch` again and again in a loop can go up to O(n^2). To build a result, append to a list and use `"".join(...)`. In an interview ask: only lowercase or unicode, case-sensitive or not.',
  /* 139 */ '**Problem:** look only at letters/digits, ignore case, and check whether it is a palindrome. `"A man, a plan, a canal: Panama"` -> True.',
  /* 140 */ 'O(n) time, O(1) space (no new cleaned string is built). Cleaning first and checking `s == s[::-1]` also works but takes O(n) extra memory.',
  /* 141 */ 'Two strings are anagrams if their character counts are the same. Sorting and comparing is O(n log n); a frequency count is O(n).',
  /* 142 */ 'We will see grouping with a hash map in module 6 (Group Anagrams). If only lowercase letters are allowed, an array of size 26 also works (O(1) space).',
  /* 143 */ 'First treat the first string as the prefix; for the other strings, keep cutting the last character of the prefix until it matches.',
  /* 144 */ '`"the sky is blue"` -> `"blue is sky the"`. `split()` handles the extra spaces.',
  /* 145 */ '## Checklist for string problems',
  /* 146 */ '- Need frequencies? -> dict/Counter or an array of size 26.',
  /* 147 */ '- Concatenating again and again? -> list + join.',
  /* 148 */ '- Case/space/unicode? -> clarify first.',
  /* 149 */ '## Dry run: Valid Palindrome II ("you may remove one character") s = "abca"',
  /* 150 */ d(`
s = "listen"  t = "silent"
count(s): l1 i1 s1 t1 e1 n1
while reading t, decrease the count of each char: s,i,l,e,n,t -> all 0
all zero => anagram True      (sorting O(n log n), counting O(n))
`),
  /* 151 */ '## Common mistakes',
  /* 152 */ '- Mind case/space/punctuation: first use `ch.isalnum()` and `lower()`.',
  /* 153 */ '- A fixed array of size 26 for Unicode/ASCII only when the input is just `a-z`; otherwise use a dict/Counter.',
  /* 154 */ 'Why can `s += ch` repeated in a loop be slow for strings?',
  /* 155 */ 'A string is immutable, so a new string is created every time',
  /* 156 */ 'Python does not allow +=',
  /* 157 */ 'The characters get sorted',
  /* 158 */ 'There is a memory leak',
  /* 159 */ 'Every concatenation copies the whole string, so it can reach O(n^2).',
  /* 160 */ 'Two strings are anagrams if?',
  /* 161 */ 'Only their lengths are the same',
  /* 162 */ 'They are not sorted',
  /* 163 */ 'Anagram means the same letters in a different order.',
  /* 164 */ 'What does `"  the   sky is blue ".split()` return?',
  /* 165 */ 'split without an argument ignores extra whitespace.',
  /* 166 */ 'How do you check a palindrome in O(1) extra space?',
  /* 167 */ 'By building a reversed string',
  /* 168 */ 'By sorting',
  /* 169 */ 'Two pointers compare without copying.',
];
