import { c, d, g } from '../../../deep/h.js';

// English version of module m13. Positional: order = tools/en-dump.mjs m13. null = keep original.
export default [
  /* 0 */ 'Greedy, intervals and bit tricks',
  /* 1 */ 'When greedy is correct, activity selection, jump game, merging intervals, balloons and bit manipulation.',
  /* 2 */ 'Greedy: the best choice at every step',
  /* 3 */ '## Precise definition',
  /* 4 */ '- **Greedy:** take the **locally best choice** at every step without looking back. It is correct only when the **greedy-choice property** (the local best builds the global best) and **optimal substructure** hold.',
  /* 5 */ '- How to prove it: the **exchange argument** (if you swap something in an optimal answer for the greedy choice, it does not get worse).',
  /* 6 */ '## What greedy means',
  /* 7 */ 'At every step pick whatever looks best right now, without looking back. It is fast (often sort + one pass, O(n log n)) and simple, but **it is not correct for every problem**. First test it on a small counterexample, and only then trust it.',
  /* 8 */ 'In an array `a[i]` = the maximum jump from i. Can you reach the last index? Greedy: keep `reach`, the **farthest you can get so far**. If some index is beyond `reach`, you cannot get there at all.',
  /* 9 */ 'Time O(n), space O(1). In the second example every path gets stuck at index 3 (value 0).',
  /* 10 */ 'What is the maximum number of non-overlapping events you can attend? Greedy: **the one that ends earliest goes first** (sort by end time), because it leaves the most time for the rest.',
  /* 11 */ 'Chosen: (1,3), (3,5), (5,7), (8,9). Sorting by start time would be wrong (a long event would block everything).',
  /* 12 */ '## When greedy fails',
  /* 13 */ 'Coin change with coins `[1,3,4]`, amount 6: greedy gives 4+1+1 (3 coins), the correct answer is 3+3 (2). When choices can "spoil" one another you need DP. Greedy works for standard coins (1,5,10,25).',
  /* 14 */ '## How to prove greedy',
  /* 15 */ '**Exchange argument:** assume an optimal solution differs from the greedy choice; show that replacing one of its choices with the greedy one does not make the solution worse. One line is enough in an interview: "Keeping the end time small leaves more room for the rest."',
  /* 16 */ '## More famous greedy problems',
  /* 17 */ '- Huffman coding (heap), Dijkstra and Prim/Kruskal are greedy too.',
  /* 18 */ '- Fractional knapsack (items may be broken) is greedy, 0/1 knapsack is not.',
  /* 19 */ d(`
reach = 0
i=0: reach = max(0, 0+2) = 2
i=1: reach = max(2, 1+3) = 4   (4 >= last index 4) => True
If ever i > reach you cannot go further => False  (in [3,2,1,0,4], i=4 > reach=3)
`),
  /* 20 */ '## Common mistakes',
  /* 21 */ '- Pick the right sort key for greedy (end time, ratio, ...). A wrong key means a wrong answer.',
  /* 22 */ '- Not every problem is greedy: greedy fails in coin change [1,3,4]; think of a counterexample first.',
  /* 23 */ 'What is most necessary for greedy?',
  /* 24 */ 'Otherwise the answer can be wrong.',
  /* 25 */ 'The one that ends earliest leaves more room for the rest.',
  /* 26 */ 'Wrong (it gives 3 coins)',
  /* 27 */ 'Correct',
  /* 28 */ 'Greedy takes 4+1+1, the correct one is 3+3.',
  /* 29 */ 'What is `reach` in jump game?',
  /* 30 */ 'The farthest index reachable so far',
  /* 31 */ 'If i > reach you cannot go any further.',
  /* 32 */ 'Intervals: merge, insert and overlaps',
  /* 33 */ '## Precise definition',
  /* 34 */ '- **Interval:** `[start, end]`. Two overlap if `a.start <= b.end` and `b.start <= a.end`.',
  /* 35 */ '- **Merge intervals:** sort by start; if the next start <= the current end, extend the end with `max`, otherwise begin a new interval. O(n log n).',
  /* 36 */ '- **Meeting rooms II:** how many meetings run at once = the minimum rooms. Sort starts and ends separately and sweep, or use a min-heap of end times.',
  /* 37 */ '**Sort the intervals by start** and the overlapping ones come next to each other. Two intervals `[a, b]` and `[c, d]` (a <= c) overlap when `c <= b`.',
  /* 38 */ '`[[1,3],[2,6],[8,10],[15,18]]` -> `[[1,6],[8,10],[15,18]]`. If the current one overlaps the last interval of the result, extend its end with `max`, otherwise append a new interval.',
  /* 39 */ 'Time **O(n log n)** (sort), space O(n). `max` is necessary: in `[1,10]` and `[2,3]` the end must stay 10.',
  /* 40 */ 'Insert a new interval into a sorted, non-overlapping list. Three phases: (1) those that end before the new one, (2) those that overlap are merged into the new one, (3) the rest.',
  /* 41 */ 'Balloons have an x-range `[start, end]`. An arrow is vertical. What is the minimum number of arrows? Sort by **end**; shoot at the end of the first balloon, every balloon whose range contains it bursts; a balloon starting after that arrow needs a new arrow.',
  /* 42 */ 'How many events run at the same time at any moment? Create a +1 event at every interval start and -1 at its end, sort and walk, taking the max of the running sum (an alternate solution to meeting rooms).',
  /* 43 */ c(`
def max_overlap(iv):
    ev = []
    for s, e in iv:
        ev.append((s, 1)); ev.append((e, -1))
    ev.sort()                                  # at the same time -1 comes first (end, then start)
    cur = best = 0
    for _, d in ev:
        cur += d; best = max(best, cur)
    return best
print(max_overlap([[0, 30], [5, 10], [15, 20]]))
`),
  /* 44 */ '> Pattern: intervals = **sort + one pass**. The trick is what to sort by (start or end).',
  /* 45 */ d(`
sorted by start (already sorted)
cur = [1,3]
[2,6]:  2 <= 3 overlap -> cur = [1, max(3,6)] = [1,6]
[8,10]: 8 >  6 separate -> out=[[1,6]], cur=[8,10]
[15,18]: 15 > 10 separate -> out=[[1,6],[8,10]], cur=[15,18]
end: out = [[1,6],[8,10],[15,18]]
`),
  /* 46 */ d(`
starts sorted = [0, 5, 15]      ends sorted = [10, 20, 30]
s=0   first meeting          rooms = 1,  end pointer e=0 (10)
s=5   5 < 10 (none free)     rooms = 2
s=15  15 >= 10 (one free)    reuse the room, e -> 1     rooms = 2
Answer 2
`),
  /* 47 */ '## Common mistakes',
  /* 48 */ '- Whether touching intervals (`[1,2]` and `[2,3]`) overlap or not: read the problem (`<=` vs `<`).',
  /* 49 */ '- Forgetting to sort: merging works only on sorted input.',
  /* 50 */ 'Sort',
  /* 51 */ 'Build a hash map',
  /* 52 */ 'After sorting, the overlaps come next to each other.',
  /* 53 */ 'Why is the end updated with `max(...)` in merge?',
  /* 54 */ 'The new interval can be smaller (contained inside)',
  /* 55 */ 'For speed',
  /* 56 */ 'For sorting',
  /* 57 */ 'No reason',
  /* 58 */ 'In [1,10] and [2,3] the end must stay 10.',
  /* 59 */ 'Shooting at the earliest end bursts the most balloons.',
  /* 60 */ 'The sort dominates.',
  /* 61 */ 'Bit manipulation and a pattern cheat sheet',
  /* 62 */ '## Precise definition',
  /* 63 */ '- **Bit manipulation:** handling integers as bits with `&` (AND), `|` (OR), `^` (XOR), `~` (NOT), `<<`, `>>`.',
  /* 64 */ '- **XOR properties:** `a ^ a = 0`, `a ^ 0 = a`, commutative. So pairs cancel and the lone number remains.',
  /* 65 */ '- **Tricks:** `n & (n-1)` removes the lowest set bit; `n & -n` is the lowest set bit; `(n >> i) & 1` is the i-th bit.',
  /* 66 */ '- `a & b` (AND): 1 if both are 1. `a | b` (OR): 1 if either is 1. `a ^ b` (XOR): 1 if they differ.',
  /* 67 */ '`x ^ x = 0`, `x ^ 0 = x`, and XOR is commutative. So when every element appears twice and one is alone, XOR everything: the pairs cancel.',
  /* 68 */ '## Useful tricks',
  /* 69 */ '- **Remove the lowest set bit:** `n & (n - 1)`. With it **counting set bits** (Brian Kernighan) takes as many loop steps as there are 1s.',
  /* 70 */ c(`
def count_bits(n):
    cnt = 0
    while n:
        n &= n - 1               # remove the lowest 1 bit
        cnt += 1
    return cnt
print(count_bits(13), count_bits(255), 16 & 15 == 0)

# subsets with a bitmask: 2^n subsets of n elements
a = ["x", "y", "z"]
for mask in range(3):                       # show only the first 3 masks
    print([a[i] for i in range(3) if (mask >> i) & 1])
`),
  /* 71 */ '% {"t":"bar","title":"Type of problem -> which pattern","i":[["sorted + pair",1,"#10b981","two pointers"],["subarray/substring",2,"#14b8a6","sliding window / prefix sum"],["seen it before?",3,"#f59e0b","hash map / set"],["next greater",4,"#f97316","monotonic stack"],["K largest",5,"#ef4444","heap"],["all combinations",6,"#a855f7","backtracking"],["min/max + overlap",7,"#6366f1","DP"],["shortest steps",8,"#0ea5e9","BFS"],["dependencies",9,"#84cc16","topological sort"]]}',
  /* 72 */ '> Memorize this table. When a new problem comes, first ask: "which of these types is this?"',
  /* 73 */ d(`
0 ^ 4 = 4
4 ^ 1 = 5
5 ^ 2 = 7
7 ^ 1 = 6
6 ^ 2 = 4        Answer 4 (the pairs 1,1 and 2,2 cancelled)
`),
  /* 74 */ d(`
12 = 1100
12 & 11 = 1100 & 1011 = 1000 (8)    count 1
 8 &  7 = 1000 & 0111 = 0000 (0)    count 2
Answer 2 bits   (the loop runs as many times as there are set bits)
Power of two check: n > 0 and n & (n-1) == 0
`),
  /* 75 */ '## Common mistakes',
  /* 76 */ '- Python integers are unbounded; be careful with `>>`/`~` on negative numbers (32-bit mask `& 0xFFFFFFFF`).',
  /* 77 */ '- Operator precedence: Python reads `n & 1 == 0` as `n & (1 == 0)`; use brackets `(n & 1) == 0`.',
  /* 78 */ 'Equal bits give 0 under XOR.',
  /* 79 */ 'A power of two has only one bit set.',
  /* 80 */ 'What does `n & (n - 1)` do?',
  /* 81 */ 'Removes the lowest set bit',
  /* 82 */ 'Removes the highest bit',
  /* 83 */ 'Doubles n',
  /* 84 */ 'Reverses the bits',
  /* 85 */ 'It is used to count set bits.',
  /* 86 */ 'How do you find the lone number in `[4,1,2,1,2]` with XOR?',
  /* 87 */ 'XOR everything, the pairs cancel',
  /* 88 */ 'Sort',
  /* 89 */ 'Sum',
  /* 90 */ 'x ^ x = 0 makes the pairs vanish and the lone one remains.',
];
