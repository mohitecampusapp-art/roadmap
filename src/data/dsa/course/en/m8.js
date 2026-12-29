import { c, d, g } from '../../../deep/h.js';

// English version of module m8. Positional: order = tools/en-dump.mjs m8. null = keep original.
export default [
  /* 0 */ 'Sorting and searching',
  /* 1 */ 'Simple sorts, merge sort, quick sort, quickselect, all variants of binary search and "binary search on the answer".',
  /* 2 */ '## Precise definition',
  /* 3 */ '- **Sorting:** arranging elements in an order (small to large). **Stable:** the relative order of equal elements does not change. **In-place:** O(1) extra memory.',
  /* 4 */ '- **Bubble / Selection / Insertion:** simple, **O(n^2)** worst case. Insertion sort is fast on small or nearly sorted data, down to O(n).',
  /* 5 */ '## Why sorting matters so much',
  /* 6 */ 'On sorted data, binary search, two pointers, finding duplicates, merging intervals and a lot more become easy. First understand the three simple algorithms, then the fast ones.',
  /* 7 */ 'Compare neighbouring elements and swap if they are out of order. At the end of every round the largest element reaches its place (it bubbles to the top). If a whole round makes no swap, the array is sorted: early exit.',
  /* 8 */ 'In every round find the smallest element of the remaining part and put it at the front. There are only n-1 swaps (useful when writes are costly), but the comparisons are always O(n^2). It is not stable.',
  /* 9 */ 'Like playing cards: treat the left part as sorted, pick the next element and insert it at the right place (shift larger elements one step to the right).',
  /* 10 */ 'Worst case O(n^2), but close to O(n) on **almost sorted** data and very fast on small arrays. That is why Python\'s Timsort and many library sorts use insertion sort on small chunks. **Stable.**',
  /* 11 */ '## What is a stable sort',
  /* 12 */ 'A stable sort does not disturb the original order of equal keys. For example, sort students by name first and then by marks: among those with equal marks, the name order must survive. Bubble, insertion and merge are stable; selection, quick and heap are not.',
  /* 13 */ c(`
data = [("raj", 90), ("amit", 85), ("neha", 90), ("sam", 85)]
print(sorted(data, key=lambda x: -x[1]))        # sorted() is stable
`),
  /* 14 */ '> In interviews you are never asked to write bubble sort; but its trade-offs (stable, in-place, best case) can be asked.',
  /* 15 */ d(`
pass 1:  5,1 swap -> 1 5 4 2 | 5,4 swap -> 1 4 5 2 | 5,2 swap -> 1 4 2 5   (largest, 5, at the end)
pass 2:  1,4 ok   -> 1 4 2 5 | 4,2 swap -> 1 2 4 5
pass 3:  no swap -> sorted [1, 2, 4, 5]    (no swap means early stop)
`),
  /* 16 */ '## Dry run: selection sort [64, 25, 12, 22, 11]  (pick the minimum each time)',
  /* 17 */ d(`
i=0: min = 11  swap(0,4) -> 11 25 12 22 64
i=1: min = 12  swap(1,2) -> 11 12 25 22 64
i=2: min = 22  swap(2,3) -> 11 12 22 25 64
i=3: min = 25  (already in place) -> sorted
`),
  /* 18 */ '## Common mistakes',
  /* 19 */ '- Selection sort is not stable (a swap can change the order of equal elements).',
  /* 20 */ '- Do not write your own sort in production: `sorted()` / `list.sort()` is Timsort (O(n log n), stable).',
  /* 21 */ 'When is insertion sort fastest?',
  /* 22 */ 'On very large random data',
  /* 23 */ 'Always',
  /* 24 */ 'Fewer shifts, so close to O(n).',
  /* 25 */ 'What does a stable sort mean?',
  /* 26 */ 'The original order of equal elements is preserved',
  /* 27 */ 'The sort never fails',
  /* 28 */ 'The sort is always O(n)',
  /* 29 */ 'No extra space',
  /* 30 */ 'Needed for multi-key sorting.',
  /* 31 */ 'How many swaps does selection sort make?',
  /* 32 */ 'At most one swap per round.',
  /* 33 */ 'If a round makes no swap, it is sorted.',
  /* 34 */ '## Precise definition',
  /* 35 */ '- **Merge sort:** divide (split in half) -> conquer (sort both halves) -> **merge** (join two sorted lists). Always **O(n log n)**, **O(n)** extra space, **stable**.',
  /* 36 */ '- Recurrence: `T(n) = 2T(n/2) + O(n)` => O(n log n) (log n levels x n work per level).',
  /* 37 */ 'Merging two sorted lists is easy (you saw it with linked lists). So keep splitting the array in half until the size is 1 (one element is always sorted), then merge on the way back up. This is divide and conquer.',
  /* 38 */ g({ title: 'Merge sort: split, then merge', n: [['a', '[38,27,43,3]', 0, 0, 'client'], ['b', '[38,27]', 1, 0, 'svc'], ['d', '[43,3]', 1, 1, 'svc'], ['e', '[27,38]', 2, 0, 'cache'], ['f', '[3,43]', 2, 1, 'cache'], ['h', '[3,27,38,43]', 3, 0, 'hl']], e: [['a', 'b', 'split'], ['a', 'd', 'split'], ['b', 'e', 'sort'], ['d', 'f', 'sort'], ['e', 'h', 'merge'], ['f', 'h', 'merge']] }),
  /* 39 */ 'Levels: halving n gives log2(n) levels. The total merge work at each level is n. Overall **O(n log n)**, the same for best, worst and average. Extra space **O(n)** (for merging). It is stable (because of `<=`).',
  /* 40 */ '## When to use merge sort',
  /* 41 */ '- You need a guaranteed O(n log n) (no quick sort worst case).',
  /* 42 */ '- Sorting a **linked list** (no random access needed) and **external sort** (data too big for memory: sort chunks, then merge).',
  /* 43 */ '- You need stability.',
  /* 44 */ 'While merging, when `R[j]` comes out first, all the remaining elements of L are larger than it: that many inversions. This gives "how many pairs are out of order" in O(n log n).',
  /* 45 */ '## Common mistakes',
  /* 46 */ '- Slicing (`a[:mid]`) in every recursion costs extra memory/time; you can also do it with indices.',
  /* 47 */ 'Always O(n log n)',
  /* 48 */ 'O(n) per level, log n levels.',
  /* 49 */ 'A temporary array for merging.',
  /* 50 */ 'Which is better for sorting a linked list?',
  /* 51 */ 'It needs no random access, and the merge can be done in O(1) space.',
  /* 52 */ 'Why `<=` in the merge?',
  /* 53 */ 'For stability (on ties, left goes first)',
  /* 54 */ 'For speed',
  /* 55 */ 'For memory',
  /* 56 */ 'No reason',
  /* 57 */ 'The original order of equal elements is preserved.',
  /* 58 */ 'Quick sort and quickselect',
  /* 59 */ '## Precise definition',
  /* 60 */ '- **Quick sort:** pick a **pivot**, **partition** (smaller on one side, larger on the other), then recurse on both parts. Average **O(n log n)**, worst **O(n^2)** (sorted data + bad pivot), in-place, not stable.',
  /* 61 */ '- **Quickselect:** for the k-th smallest/largest it follows only one part: average **O(n)**.',
  /* 62 */ 'Pick a **pivot**. Split the array so that smaller elements are on the left of the pivot and larger on the right. Now the pivot is at its final place. Repeat the same on the left and right parts.',
  /* 63 */ 'Pivot 5 has reached its correct place (index 1): 1 on the left, the larger rest on the right.',
  /* 64 */ '- **Worst O(n^2):** the pivot is always the smallest/largest (like the last element as pivot in a sorted array).',
  /* 65 */ 'Fix: a **random pivot** or median-of-three. This makes the worst case almost impossible. In practice quick sort runs faster than merge sort (cache-friendly, in-place), but it is not stable.',
  /* 66 */ 'For the k-th smallest/largest, full sorting is not needed. After a partition you get the pivot index p: if p == k you are done, otherwise partition again only on the side where k is. Average O(n).',
  /* 67 */ '`sorted()` and `list.sort()` use **Timsort**: a hybrid of merge sort and insertion sort, stable, O(n log n) worst case and O(n) on almost sorted data. Pass `key=` for a custom order.',
  /* 68 */ d(`
i = -1 (boundary of the small ones)
j=0  4 <= 5  i=0  swap(0,0)  [4,2,7,1,5]
j=1  2 <= 5  i=1  swap(1,1)  [4,2,7,1,5]
j=2  7 >  5  skip
j=3  1 <= 5  i=2  swap(2,3)  [4,2,1,7,5]
end: put the pivot at i+1=3: swap(3,4) -> [4,2,1,5,7]
pivot 5 is now at its correct place (index 3). Recurse on left [4,2,1] and right [7].
`),
  /* 69 */ '## Common mistakes',
  /* 70 */ '- A first/last pivot on a sorted array gives O(n^2): use a **random pivot** or median-of-three.',
  /* 71 */ '- With many duplicates, use a 3-way partition.',
  /* 72 */ 'When is the worst case of quick sort?',
  /* 73 */ 'The pivot is always the min or the max',
  /* 74 */ 'The array is small',
  /* 75 */ 'The partition becomes very lopsided.',
  /* 76 */ 'Only one part is explored each time: n + n/2 + ...',
  /* 77 */ 'Where is the pivot after the partition?',
  /* 78 */ 'At its final sorted place',
  /* 79 */ 'Smaller ones will be on the left and larger on the right.',
  /* 80 */ 'Which algorithm is Python\'s sort?',
  /* 81 */ 'Binary search: the right template and variants',
  /* 82 */ '## Precise definition',
  /* 83 */ '- **Binary search:** halving the search space at every step in **sorted** (or monotonic) data. **O(log n)**.',
  /* 84 */ '- **Invariant:** the answer is always inside `[lo, hi]`. When `lo > hi` the search space is empty.',
  /* 85 */ 'Look at the middle element of a sorted array. If the target is smaller go to the left half, if larger go to the right half. The search area halves every step: **O(log n)**. About 30 steps for 1 billion items.',
  /* 86 */ c(`
def bsearch(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2          # (in Java/C++ lo + (hi - lo) // 2 avoids overflow)
        if a[mid] == x: return mid
        if a[mid] < x: lo = mid + 1
        else: hi = mid - 1
    return -1
a = [1, 3, 5, 7, 9, 11]
print(bsearch(a, 7), bsearch(a, 4))
`),
  /* 87 */ '## Common mistakes',
  /* 88 */ '- `lo <= hi` or `lo < hi`: keep only one according to your template and understand why.',
  /* 89 */ 'Problems with duplicates (first/last occurrence, insert position) are variants of this. Here start with `hi = n` and loop on `lo < hi`; when the work is done at mid set `hi = mid` (we keep mid as a candidate answer).',
  /* 90 */ '`bisect_left` = lower bound, `bisect_right` = upper bound (the first index where a[i] > x). If libraries are allowed in an interview, use bisect, but you should be able to explain the logic.',
  /* 91 */ '`[4,5,6,7,0,1,2]` was sorted and then rotated. At every mid one half is always sorted. Check whether the target is in that sorted half, and discard the other half accordingly.',
  /* 92 */ '## When to think of it',
  /* 93 */ 'Sorted data, or anything **monotonic** (where a condition is first False and then True). The next lesson, "binary search on the answer", expands this idea a lot.',
  /* 94 */ '## Dry run: not found, a = [1,3,5,7], target 4',
  /* 95 */ d(`
lo=0 hi=3  mid=1  3 < 4 -> lo = 2
lo=2 hi=3  mid=2  5 > 4 -> hi = 1
lo=2 > hi=1  stop -> -1
Insert position = lo = 2   (placing 4 at index 2 keeps it sorted)
`),
  /* 96 */ '## Common mistakes',
  /* 97 */ '- `mid = (lo + hi) // 2` is safe in Python; in C/Java use `lo + (hi - lo) // 2` (overflow).',
  /* 98 */ '- `lo <= hi` vs `lo < hi` and `hi = mid` vs `mid - 1`: pick one template and stick to it.',
  /* 99 */ 'The search area halves at every step.',
  /* 100 */ 'What does binary search work on?',
  /* 101 */ 'Any array',
  /* 102 */ 'Only strings',
  /* 103 */ 'Only linked lists',
  /* 104 */ 'Only the middle comparison lets you discard half.',
  /* 105 */ 'What does `bisect_left(a, x)` return?',
  /* 106 */ 'What can happen with `lo = mid` (without +1)?',
  /* 107 */ 'It gets sorted',
  /* 108 */ 'Nothing',
  /* 109 */ 'The search area does not shrink, so the loop gets stuck.',
  /* 110 */ 'In a rotated array, what is true at every mid?',
  /* 111 */ 'One half is sorted',
  /* 112 */ 'The array becomes sorted',
  /* 113 */ 'The target is found',
  /* 114 */ 'The decision is made from this.',
  /* 115 */ '## Precise definition',
  /* 116 */ '- **Binary search on the answer:** when "does answer x work?" is a **monotonic yes/no** (no for small x, always yes after some point), binary search **on x itself**.',
  /* 117 */ '- Steps: fix the range `[lo, hi]`, write a `can(x)` function, find the minimum x for which `can(x)` is True. Time = `O(log range * cost of can)`.',
  /* 118 */ '## The big idea',
  /* 119 */ 'Binary search is not only for arrays, it also works on the **range of the answer**. If you can write a function `ok(x)` that tells "is x a valid answer?", and it is monotonic (small x fail, everything after a point passes), find that point with binary search.',
  /* 120 */ '**Problem:** piles `[3,6,7,11]`, h = 8 hours. Koko can eat k bananas from one pile per hour (if the pile is smaller she finishes it in that hour). Find the minimum k with which she finishes everything in h hours.',
  /* 121 */ 'The bigger k is, the fewer hours: monotonic. The range of k is 1 to max(piles). `ok(k)`: total hours = sum(ceil(pile/k)) <= h.',
  /* 122 */ c(`
def min_eating(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        hours = sum((p + mid - 1) // mid for p in piles)   # ceil division
        if hours <= h: hi = mid          # it works, try smaller
        else: lo = mid + 1
    return lo
print(min_eating([3, 6, 7, 11], 8))
`),
  /* 123 */ 'k=4: 1+2+2+3 = 8 hours OK. k=3: 1+2+3+4 = 10 > 8. So 4. Time O(n log(max)).',
  /* 124 */ 'Weights must be loaded onto a ship in order, and no day may exceed the ship capacity. Find the minimum capacity. Range: max(weights) to sum(weights). `ok(cap)`: simulate greedily, and the number of days <= D.',
  /* 125 */ 'Floor of sqrt(x): the largest m such that `m*m <= x`.',
  /* 126 */ '## How to recognise it',
  /* 127 */ 'Keywords: "**minimum** maximum", "**minimize the largest**", "at least how much is needed", and the answer has a natural range. Template: `lo, hi = range; while lo < hi: mid; if ok(mid): hi = mid else: lo = mid + 1`.',
  /* 128 */ '> Once you learn this pattern, many "hard" problems become medium.',
  /* 129 */ '## Common mistakes',
  /* 130 */ '- If `can()` is not monotonic, binary search is wrong. Think and confirm first.',
  /* 131 */ '- For "minimum that works" use `hi = mid`; for "maximum that works" use `lo = mid + 1` and round `mid` up.',
  /* 132 */ 'What is required for binary search on the answer?',
  /* 133 */ 'Small x must fail and large x must pass (or the reverse).',
  /* 134 */ 'How are the hours computed in Koko?',
  /* 135 */ 'The sum of ceil(pile / k) over every pile',
  /* 136 */ 'The largest pile / k',
  /* 137 */ 'Even a small pile takes a whole hour.',
  /* 138 */ 'The largest m with m*m <= 17 is 4.',
  /* 139 */ 'When do you use `hi = mid` in the template?',
  /* 140 */ 'When mid is valid and you want a smaller answer',
  /* 141 */ 'When mid is invalid',
  /* 142 */ 'Always',
  /* 143 */ 'Never',
  /* 144 */ 'A valid mid is a candidate; now try smaller.',
];
