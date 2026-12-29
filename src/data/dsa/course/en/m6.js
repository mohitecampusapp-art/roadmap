import { c, d } from '../../../deep/h.js';

// English version of module m6. Positional: order = tools/en-dump.mjs m6. null = keep original.
export default [
  /* 0 */ 'How a hash table works inside, frequency count, grouping, prefix sum + hash map and classic set problems.',
  /* 1 */ 'How a hash table works inside',
  /* 2 */ '## Precise definition',
  /* 3 */ '- **Hash function:** turns a key into an integer index: `index = hash(key) % size`.',
  /* 4 */ '- **Hash table:** store the value at that index. Insert/lookup/delete are **O(1) on average**, O(n) in the worst case (everything in one bucket).',
  /* 5 */ '- **Load factor** = items / buckets. When it is high, the table is enlarged and **rehashed** (amortized O(1)).',
  /* 6 */ '## The problem a hash table solves',
  /* 7 */ 'Searching a name in a list is O(n). If you could turn each name directly into an **index**, you could go to that index in the array and get the answer in O(1). That converting function is the **hash function**: `index = hash(key) % size`.',
  /* 8 */ 'Keys are unlimited but the array is small, so sooner or later two different keys get the same index. That is a **collision**. Two famous solutions:',
  /* 9 */ '- **Chaining:** each bucket holds a small list (or linked list); all entries with the same index are collected in it.',
  /* 10 */ '- **Open addressing:** if the index is occupied, look for the next free index (linear probing). Python dict is of this family.',
  /* 11 */ '## Load factor and resize',
  /* 12 */ '**Load factor = items / buckets.** When it gets too full, chains become long and O(1) degrades towards O(n). So when the load factor crosses a limit (about 0.66-0.75), the table is made **double size** and all keys are rehashed. This occasional O(n) becomes amortized O(1) (like a dynamic array).',
  /* 13 */ '## Writing a small hash map ourselves (chaining)',
  /* 14 */ c(`
class HashMap:
    def __init__(self, size=8):
        self.b = [[] for _ in range(size)]
    def _i(self, k): return hash(k) % len(self.b)
    def put(self, k, v):
        bucket = self.b[self._i(k)]
        for pair in bucket:
            if pair[0] == k:
                pair[1] = v; return
        bucket.append([k, v])
    def get(self, k):
        for key, v in self.b[self._i(k)]:
            if key == k: return v
        return None

m = HashMap()
m.put(1, "a"); m.put(9, "b")           # both 1 and 9 have index 1 (mod 8): collision
print(m.get(1), m.get(9), m.get(2))`),
  /* 15 */ '## Complexity and limitations',
  /* 16 */ '- Average insert/lookup/delete **O(1)**, worst case O(n) (many collisions).',
  /* 17 */ '- **No order guarantee** (in Python 3.7+ a dict remembers insertion order, but it is not sorted). For min/max or range queries a hash table is not right, you need a tree/heap.',
  /* 18 */ '- Keys must be **hashable** (immutable): int, str, tuple are fine; list/dict cannot be keys.',
  /* 19 */ '`dict` and `set` are hash tables. `Counter` and `defaultdict` are helpers built on top. In DSA, questions like "have I seen this before?", "how many times did it appear?", "did I find its pair?" are made for dict/set.',
  /* 20 */ '> Interview line: "A hash table gives average O(1) because the hash function sends the key straight to a bucket; collisions are handled by chaining or probing, and it resizes when the load factor grows."',
  /* 21 */ d(`
insert 12  ->  12 % 5 = 2     bucket2: [12]
insert 7   ->   7 % 5 = 2     COLLISION  bucket2: [12, 7]
insert 22  ->  22 % 5 = 2     bucket2: [12, 7, 22]
insert 3   ->   3 % 5 = 3     bucket3: [3]

bucket0: []   bucket1: []   bucket2: [12,7,22]   bucket3: [3]   bucket4: []
find 22: index 2, walk the bucket: 12? 7? 22! found (3 comparisons)
That is why a good hash function spreads keys evenly.
`),
  /* 22 */ '## Common mistakes',
  /* 23 */ '- Using a mutable (list) as a dict key: unhashable. Tuple/string/int are fine.',
  /* 24 */ '- Relying on dict order (Python 3.7+ keeps insertion order, but do not build logic on it).',
  /* 25 */ 'What is a collision?',
  /* 26 */ 'Two different keys getting the same bucket index',
  /* 27 */ 'When many keys map into a small table, indices repeat.',
  /* 28 */ 'How does chaining handle a collision?',
  /* 29 */ 'By keeping a list in every bucket',
  /* 30 */ 'By deleting the old entry',
  /* 31 */ 'By shrinking the table',
  /* 32 */ 'Entries with the same index are collected in one chain.',
  /* 33 */ 'What do we do when the load factor grows?',
  /* 34 */ 'Resize (double) the table and rehash',
  /* 35 */ 'Nothing',
  /* 36 */ 'Otherwise chains become long and O(1) degrades.',
  /* 37 */ 'For which operation is a hash table not suitable?',
  /* 38 */ 'A hash table does not keep order.',
  /* 39 */ 'What cannot be a dict key?',
  /* 40 */ 'A list is mutable, not hashable.',
  /* 41 */ 'Frequency count and grouping',
  /* 42 */ '## Precise definition',
  /* 43 */ '- **Frequency map:** `value -> how many times` (`Counter` or dict). One pass, O(n).',
  /* 44 */ '- **Grouping:** compute a **canonical key** that is the same for equal items (sorted letters for anagrams) and group by it.',
  /* 45 */ 'When the problem says "who appears how many times", "first unique", "most frequent", first compute the counts in one pass. `collections.Counter` does this in one line.',
  /* 46 */ 'The first pass for counts, the second pass to find the first unique in order. Total O(n).',
  /* 47 */ '**Group Anagrams:** put all anagrams in one group. Anagrams have the same **sorted letters**, so use that as the key.',
  /* 48 */ 'Time O(n * k log k) (k = word length). If only lowercase is allowed, you can use a 26-count tuple key instead of sorting and get O(n * k).',
  /* 49 */ 'Compute the counts, then make "buckets by frequency": index = frequency. Walk down from the largest index and pick K elements. With a heap it is O(n log k), with buckets O(n).',
  /* 50 */ 'An element that appears more than n/2 times. Keep one candidate and a count: +1 if the same, -1 if different, and when the count reaches 0 switch the candidate. The majority element survives to the end because it "cancels" all the others.',
  /* 51 */ '> A hash map takes O(n) space. If the interviewer says "do it in O(1) space", think of a different trick like Boyer-Moore, or sorting.',
  /* 52 */ '## Common mistakes',
  /* 53 */ '- A list cannot be a key: use `tuple(sorted(w))` or `"".join(sorted(w))`.',
  /* 54 */ '- When comparing a `Counter` like a dict, watch out for zero-count keys.',
  /* 55 */ 'What do we make as the key in Group Anagrams?',
  /* 56 */ 'The sorted letters of anagrams are always the same.',
  /* 57 */ 'Why is `cnt[ch]` O(1) in a Counter?',
  /* 58 */ 'It is built on a dict (hash table)',
  /* 59 */ 'It is an array',
  /* 60 */ 'It is sorted',
  /* 61 */ 'It is in the cache',
  /* 62 */ 'Counter is a subclass of dict.',
  /* 63 */ 'Only a candidate and a count.',
  /* 64 */ 'How much does Top K Frequent take with bucket sort?',
  /* 65 */ 'Always O(n log n)',
  /* 66 */ 'Prefix sum + hash map: subarray sum problems',
  /* 67 */ '## Precise definition',
  /* 68 */ '- **Subarray sum = k trick:** `prefix[j] - prefix[i] = k` means `prefix[i] = prefix[j] - k`. Keep counting prefixes in a dict as you go and at each step see how many times `prefix - k` appeared before.',
  /* 69 */ '- This gives **O(n)** even with negative numbers (a sliding window fails with negatives).',
  /* 70 */ '## Problem: how many subarrays have sum k',
  /* 71 */ '`nums = [1, 2, 3]`, `k = 3` -> 2 (`[1,2]` and `[3]`). Brute force O(n^2). A sliding window does not work here if negative numbers are possible.',
  /* 72 */ 'Prefix sum `P[i]` = sum of the first i elements. The sum of subarray (j+1..i) = `P[i] - P[j]`. We need `P[i] - P[j] = k`, that is, a j with **`P[j] = P[i] - k`**. As you go, keep "how many times have I seen this prefix sum" in a dict; at every i add the count of `P[i] - k` to the answer.',
  /* 73 */ c(`
def subarray_sum(nums, k):
    cnt = {0: 1}               # the empty prefix (sum 0) once
    s = res = 0
    for x in nums:
        s += x
        res += cnt.get(s - k, 0)
        cnt[s] = cnt.get(s, 0) + 1
    return res
print(subarray_sum([1, 2, 3], 3), subarray_sum([1, 1, 1], 2))`),
  /* 74 */ '- Start cnt={0:1}. x=1: s=1, s-k=-2 (absent), cnt={0:1,1:1}.',
  /* 75 */ '- x=2: s=3, s-k=0 (1 time) -> res=1 (subarray [1,2]); cnt[3]=1.',
  /* 76 */ '- x=3: s=6, s-k=3 (1 time) -> res=2 (subarray [3]).',
  /* 77 */ 'Forgetting `cnt = {0: 1}` is the most common bug: it is what finds the subarrays that start at index 0.',
  /* 78 */ 'The same prefix idea: if the prefix sum is the same at two places, the sum in between is 0. Remember the **first index** of every prefix sum and compute the length.',
  /* 79 */ 'Prefix sums: 1,0,3,5,3,0,3. Sum 0 first at index -1, then at index 5: length 5-(-1)=6 (subarray `[1,-1,3,2,-2,-3]`).',
  /* 80 */ 'Treat 0 as -1; now "equal 0s and 1s" means "sum 0", and the same longest_zero works.',
  /* 81 */ '## Remember Two Sum',
  /* 82 */ 'Two Sum is also of this family: keep "values seen before" in a dict and look for `target - x`. Hash map = "asking about past information in O(1)".',
  /* 83 */ '> Pattern name: **prefix sum + hash map**. When the problem is about subarray sums and negative numbers are possible, think of this instead of a sliding window.',
  /* 84 */ d(`
x    prefix   need = prefix-7   in seen?   count   seen update
3    3        -4                no          0       {0:1, 3:1}
4    7        0                 yes (1)     1       {.., 7:1}
7    14       7                 yes (1)     2       {.., 14:1}
2    16       9                 no          2       {.., 16:1}
-3   13       6                 no          2       {.., 13:1}
1    14       7                 yes (1)     3       {.., 14:2}
4    18       11                no          3       {.., 18:1}
2    20       13                yes (1)     4       {.., 20:1}
Answer 4   ([3,4], [7], [7,2,-3,1], [1,4,2])
`),
  /* 85 */ '## Common mistakes',
  /* 86 */ '- Starting with `seen = {0: 1}` is necessary: for the case where the prefix itself equals k (subarray from the start).',
  /* 87 */ '- First update the count, **then** put the current prefix in the dict (otherwise at k=0 it counts itself).',
  /* 88 */ 'Why is `cnt = {0: 1}` necessary?',
  /* 89 */ 'To count subarrays that start at index 0',
  /* 90 */ 'So the dict is not empty',
  /* 91 */ 'To save memory',
  /* 92 */ 'For sorting',
  /* 93 */ 'The empty prefix has sum 0; without it the subarrays starting at the first elements are missed.',
  /* 94 */ 'What do we look for in the dict for subarray sum k?',
  /* 95 */ 'Only k',
  /* 96 */ 'With negative numbers, what to use for subarray-sum-k?',
  /* 97 */ 'The shrink/expand logic of a window breaks with negatives.',
  /* 98 */ 'Sets and design: longest consecutive, happy number',
  /* 99 */ '## Precise definition',
  /* 100 */ '- **Set:** unique elements, `in`/`add`/`remove` average O(1). For removing duplicates, membership, union/intersection.',
  /* 101 */ '- **Longest consecutive sequence:** start counting in the set only from numbers whose `x-1` is not in the set (the real start of a sequence) => O(n).',
  /* 102 */ '## When to use a set',
  /* 103 */ 'When you only need to ask "is it there or not" (no value needed), use a set. Removing duplicates, intersection and tracking visited are all jobs for a set.',
  /* 104 */ '`[100, 4, 200, 1, 3, 2]` -> 4 (`1,2,3,4`). Sorting gives O(n log n). The O(n) trick: put all numbers in a set. Start counting only from the **start number of a sequence** (one whose `x-1` is not in the set), then keep going forward.',
  /* 105 */ c(`
def longest_consec(a):
    s = set(a)
    best = 0
    for x in s:
        if x - 1 not in s:            # x is the start of a sequence
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best
print(longest_consec([100, 4, 200, 1, 3, 2]))`),
  /* 106 */ 'Do not assume O(n^2) just because there is a while inside: every number belongs to only one sequence and counting starts only from the start, so the total work is O(n).',
  /* 107 */ 'Take the sum of the squares of the digits again and again. If you reach 1 it is happy; if a number repeats (a cycle) it is not. A visited set catches the cycle.',
  /* 108 */ '`19 -> 82 -> 68 -> 100 -> 1`. Detecting a cycle in this sequence is the same idea we did with fast-slow in the linked list, here with a set.',
  /* 109 */ 'It takes O(n) memory. It gives no order. For very large data a **Bloom filter** (approximate set) is used. And for "closest/range/sorted" problems you need a tree or sorting.',
  /* 110 */ d(`
set = {100, 4, 200, 1, 3, 2}
100: 99 is absent -> start. 101 absent -> length 1
4  : 3 is present  -> not a start, skip
200: 199 absent   -> start. length 1
1  : 0 absent     -> start. 1,2,3,4 -> length 4
3  : 2 present skip      2: 1 present skip
Answer 4
`),
  /* 111 */ d(`
19 -> 1 + 81 = 82
82 -> 64 + 4 = 68
68 -> 36 + 64 = 100
100 -> 1 + 0 + 0 = 1   => Happy (True)

If any number comes again (already in the seen set) then it is a cycle => False.
`),
  /* 112 */ '## Common mistakes',
  /* 113 */ '- Starting the count from every number: O(n^2). The start check (`x-1 not in s`) is necessary.',
  /* 114 */ '- A set has no order; if you need a sorted result use sorted().',
  /* 115 */ 'Where do we start counting in longest consecutive sequence?',
  /* 116 */ 'From a number whose x-1 is not in the set',
  /* 117 */ 'From every number',
  /* 118 */ 'From the largest',
  /* 119 */ 'When counting starts only at starts, every number is processed once.',
  /* 120 */ 'Every number is counted in a chain at most once.',
  /* 121 */ 'How do we catch a cycle in Happy Number?',
  /* 122 */ 'If any value comes again, there is a cycle.',
  /* 123 */ 'What is a set not meant for?',
  /* 124 */ 'Maintaining sorted order',
  /* 125 */ 'A set is unordered.',
];
