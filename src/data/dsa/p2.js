import { c, o } from './h.js';

export default [
  {
    title: 'Stacks and queues',
    topics: ['Stacks', 'Queues'],
    def: 'A stack is last-in first-out (LIFO) and a queue is first-in first-out (FIFO). Both support their main operations in O(1) when implemented with a list/deque.',
    lines: [
      '## Stack (LIFO)',
      '- Sabse last mein dala hua pehle nikalta hai (plates ka dher). Operations: **push, pop, peek** sab O(1). Use: undo/redo, browser back, function call stack, expression evaluation.',
      c(`
stack = []
stack.append(1); stack.append(2); stack.append(3)   # push
print(stack[-1])      # peek -> 3
print(stack.pop())    # pop  -> 3`),
      '## Example 1: Valid parentheses',
      c(`
def valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    st = []
    for ch in s:
        if ch in "([{": st.append(ch)
        elif not st or st.pop() != pairs[ch]: return False
    return not st

print(valid("{[()]}"), valid("([)]"))`),
      o('True False'),
      '## Example 2: Monotonic stack (next greater element)',
      c(`
def next_greater(a):
    res, st = [-1] * len(a), []          # st mein indices
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            res[st.pop()] = x
        st.append(i)
    return res

print(next_greater([2, 1, 2, 4, 3]))`),
      o('[4, 2, 4, -1, -1]'),
      '## Queue (FIFO)',
      '- Pehle aaya, pehle gaya (line mein khade log). **enqueue, dequeue** O(1). Use: BFS, scheduling, buffers. Python mein `list.pop(0)` O(n) hai, isliye **collections.deque** lo.',
      c(`
from collections import deque
q = deque()
q.append("a"); q.append("b")     # enqueue
print(q.popleft(), q)            # dequeue O(1)`),
      o("a deque(['b'])"),
      '## Variants',
      '- **Deque** (dono sire se add/remove), **circular queue** (fixed buffer), **priority queue** (heap, order priority se).',
      '- Sliding window maximum deque se O(n) mein hota hai.',
      c(`
from collections import deque
def window_max(a, k):
    dq, out = deque(), []                # dq mein indices, values ghatte hue
    for i, x in enumerate(a):
        while dq and a[dq[-1]] <= x: dq.pop()
        dq.append(i)
        if dq[0] <= i - k: dq.popleft()
        if i >= k - 1: out.append(a[dq[0]])
    return out

print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))`),
      o('[3, 3, 5, 5, 6, 7]'),
      '> Tip: stack ya queue kab? "Latest pehle" / nesting -> stack. "Level by level" / order maintain -> queue.',
    ],
    practice: [['Valid Parentheses', 'Easy'], ['Min Stack', 'Medium'], ['Daily Temperatures', 'Medium'], ['Sliding Window Maximum', 'Hard']],
  },
  {
    title: 'Hash tables',
    topics: ['Hash Tables'],
    def: 'A hash table maps keys to values using a hash function that turns the key into an array index, giving average O(1) insert, lookup and delete.',
    lines: [
      '## Hash table kaise kaam karta hai',
      '- Key -> **hash function** -> index. Us index (bucket) par value. Average O(1), worst O(n) agar bahut saari keys same bucket mein (**collision**).',
      '- Collision handle: **chaining** (bucket mein list) ya **open addressing** (agla khaali slot). Load factor bada hone par table resize hoti hai.',
      '- Python: **dict** (key-value), **set** (sirf keys). Keys immutable/hashable hone chahiye (list nahi, tuple chalega).',
      c(`
class HashTable:
    def __init__(self, size=8):
        self.b = [[] for _ in range(size)]
    def _i(self, key): return hash(key) % len(self.b)
    def put(self, key, val):
        bucket = self.b[self._i(key)]
        for p in bucket:
            if p[0] == key: p[1] = val; return
        bucket.append([key, val])
    def get(self, key):
        for k, v in self.b[self._i(key)]:
            if k == key: return v

h = HashTable(); h.put("a", 1); h.put("b", 2)
print(h.get("b"), h.get("zzz"))`),
      o('2 None'),
      '## Example 1: Frequency count',
      c(`
from collections import Counter
print(Counter("banana"))
print(Counter([1, 1, 2, 3, 3, 3]).most_common(1))`),
      o("Counter({'a': 3, 'n': 2, 'b': 1})"),
      o('[(3, 3)]'),
      '## Example 2: Group anagrams',
      c(`
from collections import defaultdict
def group(words):
    d = defaultdict(list)
    for w in words: d["".join(sorted(w))].append(w)
    return list(d.values())

print(group(["eat", "tea", "tan", "ate", "nat", "bat"]))`),
      o("[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]"),
      '## Example 3: Longest consecutive sequence O(n)',
      c(`
def longest(nums):
    s, best = set(nums), 0
    for x in s:
        if x - 1 not in s:               # sequence ki shuruat
            y = x
            while y + 1 in s: y += 1
            best = max(best, y - x + 1)
    return best

print(longest([100, 4, 200, 1, 3, 2]))`),
      o('4   # 1,2,3,4'),
      '> Tip: "duplicate", "pehle dekha?", "count", "pair milao" jaise words dikhe to pehle hash map/set socho.',
    ],
    practice: [['Group Anagrams', 'Medium'], ['Top K Frequent Elements', 'Medium'], ['Longest Consecutive Sequence', 'Medium'], ['Subarray Sum Equals K', 'Medium']],
  },
  {
    title: 'Sorting algorithms',
    topics: ['Sorting Algorithms', 'Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort', 'Heap Sort'],
    def: 'Sorting arranges elements in order. Simple sorts (bubble, selection, insertion) take O(n^2); efficient sorts (merge, quick, heap) take O(n log n). A sort is stable if equal elements keep their original order.',
    lines: [
      '## Overview',
      '- **Bubble / Selection / Insertion:** O(n^2), simple, chhote data ke liye. **Merge / Quick / Heap:** O(n log n).',
      '- **Stable:** barabar elements ka original order bacha rahe (bubble, insertion, merge stable; selection, quick, heap nahi). **In-place:** extra memory O(1) (heap, quick).',
      '- Python ka `sorted()` / `list.sort()` = **Timsort** (merge + insertion), stable, O(n log n).',
      '## Bubble sort',
      '- Pados ke elements swap karo, bada element "bubble" hoke end par jata hai. Ek pass mein koi swap nahi hua to sorted. Best O(n), worst O(n^2).',
      c(`
def bubble(a):
    n = len(a)
    for i in range(n):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]; swapped = True
        if not swapped: break
    return a

print(bubble([5, 1, 4, 2, 8]))`),
      o('[1, 2, 4, 5, 8]'),
      '## Selection sort',
      '- Har baar bache hue mein se minimum chuno aur sahi jagah rakho. Hamesha O(n^2), swaps sirf n-1.',
      c(`
def selection(a):
    for i in range(len(a)):
        m = min(range(i, len(a)), key=a.__getitem__)
        a[i], a[m] = a[m], a[i]
    return a`),
      '## Insertion sort',
      '- Jaise taash ke patte: har element ko sorted hisse mein sahi jagah insert karo. Almost-sorted data par O(n), worst O(n^2). Online (data aate hue sort).',
      c(`
def insertion(a):
    for i in range(1, len(a)):
        key, j = a[i], i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]; j -= 1
        a[j + 1] = key
    return a

print(insertion([12, 11, 13, 5, 6]))`),
      o('[5, 6, 11, 12, 13]'),
      '## Merge sort (divide and conquer)',
      '- Array ko aadha-aadha todo, sort karo, phir merge karo. Hamesha **O(n log n)**, stable, par extra space O(n).',
      c(`
def merge_sort(a):
    if len(a) <= 1: return a
    mid = len(a) // 2
    l, r = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(l) and j < len(r):
        if l[i] <= r[j]: out.append(l[i]); i += 1
        else:            out.append(r[j]); j += 1
    return out + l[i:] + r[j:]

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))`),
      o('[3, 9, 10, 27, 38, 43, 82]'),
      '## Quick sort',
      '- Ek **pivot** chuno; chhote left, bade right (partition); dono taraf recursion. Average **O(n log n)**, worst O(n^2) (sorted array + bura pivot; random pivot se bachav). In-place, practice mein sabse tez.',
      c(`
import random
def quick(a):
    if len(a) <= 1: return a
    p = random.choice(a)
    return quick([x for x in a if x < p]) + [x for x in a if x == p] + quick([x for x in a if x > p])

print(quick([10, 7, 8, 9, 1, 5]))`),
      o('[1, 5, 7, 8, 9, 10]'),
      '## Heap sort',
      '- Max-heap banao, bar bar root (max) ko end mein bhejo. O(n log n), in-place, par stable nahi. Python mein heapq se:',
      c(`
import heapq
def heap_sort(a):
    h = a[:]; heapq.heapify(h)             # O(n)
    return [heapq.heappop(h) for _ in range(len(h))]

print(heap_sort([4, 10, 3, 5, 1]))`),
      o('[1, 3, 4, 5, 10]'),
      '## Kaunsa kab?',
      '- Chhota/almost sorted -> insertion. Stability + guaranteed speed -> merge. General-purpose -> quick/Timsort. Memory kam -> heap. Integer range chhoti -> counting sort O(n + k).',
      '> Tip: interview mein sort ka use: "sort karke two pointers", "intervals merge", "k-th largest". Custom order: `sorted(a, key=lambda x: (x[1], x[0]))`.',
    ],
    practice: [['Sort an Array', 'Medium'], ['Sort Colors', 'Medium'], ['Merge Intervals', 'Medium'], ['Kth Largest Element in an Array', 'Medium']],
  },
  {
    title: 'Search algorithms',
    topics: ['Search Algorithms', 'Linear Search', 'Binary Search'],
    def: 'Linear search checks elements one by one in O(n). Binary search repeatedly halves a sorted range in O(log n).',
    lines: [
      '## Linear search',
      '- Ek ek element check karo. Sorted hona zaroori nahi. **O(n)**. Chhote ya unsorted data ke liye.',
      c(`
def linear(a, x):
    for i, v in enumerate(a):
        if v == x: return i
    return -1

print(linear([4, 2, 7, 1], 7))`),
      o('2'),
      '## Binary search',
      '- Sorted array chahiye. Beech dekho; target chhota to left, bada to right. 1 crore elements mein sirf ~24 steps. **O(log n)**.',
      c(`
def binary(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid
        if a[mid] < x: lo = mid + 1
        else:          hi = mid - 1
    return -1

print(binary([1, 3, 5, 7, 9, 11], 7))`),
      o('3'),
      '## Lower bound / first occurrence',
      c(`
import bisect
a = [1, 2, 2, 2, 3]
print(bisect.bisect_left(a, 2), bisect.bisect_right(a, 2))`),
      o('1 4   # 2 ki pehli position 1, count = 4 - 1 = 3'),
      '## Rotated sorted array mein search',
      c(`
def search_rotated(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid
        if a[lo] <= a[mid]:                       # left half sorted
            if a[lo] <= x < a[mid]: hi = mid - 1
            else: lo = mid + 1
        else:                                     # right half sorted
            if a[mid] < x <= a[hi]: lo = mid + 1
            else: hi = mid - 1
    return -1

print(search_rotated([4, 5, 6, 7, 0, 1, 2], 0))`),
      o('4'),
      '## Binary search on answer',
      '- Jab answer ek range mein ho aur "kya x kaafi hai?" check monotonic ho: jaise minimum speed jisse Koko saare kele kha le.',
      c(`
import math
def min_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if sum(math.ceil(p / mid) for p in piles) <= h: hi = mid
        else: lo = mid + 1
    return lo

print(min_speed([3, 6, 7, 11], 8))`),
      o('4'),
      '> Tip: `mid = lo + (hi - lo) // 2` (C++/Java mein overflow se bachne ke liye). Loop condition (`<=` vs `<`) pehle decide karo, off-by-one yahin hota hai.',
    ],
    practice: [['Binary Search', 'Easy'], ['Search in Rotated Sorted Array', 'Medium'], ['Find First and Last Position of Element in Sorted Array', 'Medium'], ['Koko Eating Bananas', 'Medium']],
  },
];
