import { c, d, g } from '../../../deep/h.js';

// English version of module m10. Positional: order = tools/en-dump.mjs m10. null = keep original.
export default [
  /* 0 */ 'Heaps and priority queues',
  /* 1 */ 'Array representation of a heap, heapq, top-K problems, merge K lists, running median and meeting rooms.',
  /* 2 */ 'What a heap is and how it works',
  /* 3 */ '## Precise definition',
  /* 4 */ '- **Heap:** a **complete binary tree** (stored in an array with no gaps) where every node is **larger than its parent (max-heap)** or **smaller (min-heap)**. Only the **root** (min/max) is available instantly; the rest is not sorted.',
  /* 5 */ 'In a queue the first one in comes out first. But sometimes you want "the most important job first" (an emergency patient, the shortest distance, the highest score). That is a **priority queue**, and the efficient way to build it is a **heap**.',
  /* 6 */ '**Min-heap:** every parent is smaller than (or equal to) both its children. So the root always holds the **smallest** element: available in O(1). A max-heap is the reverse. A heap is a **complete binary tree**, so it can be stored in an array without pointers:',
  /* 7 */ g({ title: 'Min-heap: [1, 3, 5, 7, 4, 8]', n: [['a', '1', 1, 0, 'hl'], ['b', '3', 0, 1, 'svc'], ['d', '5', 2, 1, 'svc'], ['e', '7', 0, 2, 'svc'], ['f', '4', 1, 2, 'svc'], ['h', '8', 2, 2, 'svc']], e: [['a', 'b', ''], ['a', 'd', ''], ['b', 'e', ''], ['b', 'f', ''], ['d', 'h', '']], note: 'In the array: [1, 3, 5, 7, 4, 8], every parent is smaller than its children.' }),
  /* 8 */ 'Put the new element at the end, then keep swapping upward while it is smaller than its parent. The height is log n, so **O(log n)**.',
  /* 9 */ 'Remove the root (min). Put the last element at the root, then keep swapping downward with the **smaller child** while it is larger than a child. **O(log n)**.',
  /* 10 */ '`heapq` gives a **min-heap** (on a list). For a max-heap push negated values. If you push a tuple, it compares by the first element first (priority, data).',
  /* 11 */ '## Remember the complexity',
  /* 12 */ '- peek min/max: **O(1)**. push/pop: **O(log n)**. heapify: **O(n)** (not n log n!). Search for an arbitrary element: O(n).',
  /* 13 */ '- A heap is not sorted, only the root is guaranteed. For the full sorted order, n pops = O(n log n) (heap sort).',
  /* 14 */ '## Dry run: push(0) and pop() on min-heap [1, 3, 2, 7, 4]',
  /* 15 */ d(`
Tree:        1
           /   \\
          3     2
         / \\
        7   4

push(0):  array [1,3,2,7,4,0], 0 is at index 5, parent index 2 (value 2): 0 < 2 swap
          [1,3,0,7,4,2]   0 is at index 2, parent index 0 (value 1): 0 < 1 swap
          [0,3,1,7,4,2]   it became the root. Sift up done.

pop():    remove root 0. Put the last (2) at the root: [2,3,1,7,4]
          sift down: children 3, 1 -> smaller is 1; 2 > 1 swap -> [1,3,2,7,4]
          2 has no children left -> stop.   Min-heap [1,3,2,7,4]
`),
  /* 16 */ '## Common mistakes',
  /* 17 */ '- Python `heapq` is **min-heap** only; for a max-heap insert negated values (`-x`).',
  /* 18 */ '- Search in a heap is O(n); for sorted order use repeated pop (heap sort O(n log n)).',
  /* 19 */ 'What is at the root of a min-heap?',
  /* 20 */ 'The smallest element',
  /* 21 */ 'The largest element',
  /* 22 */ 'Every parent is smaller than its children, so the root is the minimum.',
  /* 23 */ 'How costly are push and pop on a heap?',
  /* 24 */ 'Sift up/down goes up to the height.',
  /* 25 */ 'How do you get a max-heap in Python heapq?',
  /* 26 */ 'Push negated values',
  /* 27 */ 'By sorting',
  /* 28 */ 'heapq is min-heap only; the negative trick is standard.',
  /* 29 */ 'The lower levels have more nodes but their sift-down is short, so the total is O(n).',
  /* 30 */ 'Top K problems and merging K sorted lists',
  /* 31 */ '## Precise definition',
  /* 32 */ '- **Top K largest:** keep a **min-heap** of size `k`. If a new element is larger than the heap min, drop the min and insert it. At the end the heap holds the top K; root = K-th largest. **O(n log k)**.',
  /* 33 */ '- **Merge K sorted lists:** keep the current head of every list in the heap; pop the smallest and push the next from the same list. **O(N log k)**.',
  /* 34 */ 'Sorting everything is O(n log n). Better: keep a **min-heap of size K**. Push every new element; if the heap grows beyond K, pop the smallest. At the end the heap holds the K largest elements and the root (the smallest among them) = the **K-th largest**.',
  /* 35 */ c(`
import heapq
def kth_largest(nums, k):
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)          # remove the smallest
    return h[0]
print(kth_largest([3, 2, 1, 5, 6, 4], 2))
`),
  /* 36 */ 'Time **O(n log k)**, space O(k). When K is small this is much better than sorting. (Quickselect is O(n) on average but modifies the array.)',
  /* 37 */ 'Compare the squared distance `x*x + y*y` (no need for sqrt). For the K closest, keep a size-K **max-heap** (negated distance), or use `heapq.nsmallest`.',
  /* 38 */ 'Merge K sorted lists into one sorted list. Put the **first element** of each list in the heap (value, list index, element index). Pop the smallest, add it to the result, and push the next element of the same list into the heap.',
  /* 39 */ 'Time **O(N log K)** (N = total elements), the heap never holds more than K entries. This is also real-world work like "merge K sorted files in a database" (external sort).',
  /* 40 */ '- "**K** largest/smallest/most frequent/closest" -> a heap of size K.',
  /* 41 */ '- "Merge of K sorted sources" -> the head of each source in the heap.',
  /* 42 */ d(`
x=3  push           heap [3]
x=2  push           heap [2,3]
x=1  push, size 3 > 2 -> pop the smallest 1      heap [2,3]
x=5  push, pop 2                                 heap [3,5]
x=6  push, pop 3                                 heap [5,6]
x=4  push, pop 4                                 heap [5,6]
K-th largest = heap[0] = 5     (top 2 = 6, 5)
`),
  /* 43 */ d(`
heap at start: (1, L0) (2, L1) (3, L2)
pop 1 -> out [1]          push the next of L0, 4
pop 2 -> out [1,2]        push the next of L1, 5
pop 3 -> out [1,2,3]      L2 is finished
pop 4 -> out [1,2,3,4]    L0 is finished
pop 5 -> out [1,2,3,4,5]
`),
  /* 44 */ '## Common mistakes',
  /* 45 */ '- With tuples, on a tie the next field is compared (ListNode is not comparable): keep `(val, index, node)`.',
  /* 46 */ '- For top K smallest use a max-heap (negated values).',
  /* 47 */ 'Which heap and what size for the K-th largest?',
  /* 48 */ 'We drop the small ones and keep the K large ones; root = K-th largest.',
  /* 49 */ 'An O(log k) heap operation on every element.',
  /* 50 */ 'What does the heap hold in merge K sorted lists?',
  /* 51 */ 'The current head of every list',
  /* 52 */ 'All the elements',
  /* 53 */ 'Only the last elements',
  /* 54 */ 'The smallest head is the next output.',
  /* 55 */ 'Why do we skip sqrt in closest points?',
  /* 56 */ 'The squared distance is enough for comparison',
  /* 57 */ 'sqrt does not exist in Python',
  /* 58 */ 'It is always slow',
  /* 59 */ 'It gives a wrong answer',
  /* 60 */ 'The order stays the same and float errors are avoided.',
  /* 61 */ 'Two heaps: running median and meeting rooms',
  /* 62 */ '## Precise definition',
  /* 63 */ '- **Two heaps:** a **max-heap (low)** for the smaller half of the values and a **min-heap (high)** for the larger half. The sizes are equal or differ by one. The median always comes from the two roots.',
  /* 64 */ 'Numbers arrive in a data stream and you need the median at any time. Sorting every time is O(n log n). Idea: split the data into two halves. The **max-heap `lo`** holds the smaller half, the **min-heap `hi`** the larger half. The two tops (max of lo and min of hi) are the middle elements, so the median comes straight from there.',
  /* 65 */ g({ title: 'lo (max-heap) | hi (min-heap)', n: [['lo', 'lo: smaller half|top = max', 0, 0, 'cache'], ['m', 'median = middle', 1, 0, 'hl'], ['hi', 'hi: larger half|top = min', 2, 0, 'db']], e: [['lo', 'm', ''], ['hi', 'm', '']] }),
  /* 66 */ c(`
import heapq
class Median:
    def __init__(self): self.lo, self.hi = [], []     # lo holds negatives (max-heap)
    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))   # max of the smaller half goes to the larger half
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def median(self):
        if len(self.lo) > len(self.hi): return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2

m = Median(); out = []
for x in [5, 15, 1, 3]:
    m.add(x); out.append(m.median())
print(out)
`),
  /* 67 */ 'Add is O(log n), median is O(1). Invariant: `lo` always has the same number of elements as `hi`, or one more.',
  /* 68 */ '**Problem:** meetings `[start, end]` are given. How many rooms are needed at minimum? Sort by start. Keep the **end times** of the meetings currently running in a min-heap. When a new meeting comes: if the earliest-ending meeting has already finished before its start, reuse that room (pop), then push the new end. The heap\'s max size = the rooms.',
  /* 69 */ 'Dry run: push (0,30); (5,10): 30>5 so a new room (size 2); (15,20): min end 10 <= 15 pop, push 20: size 2. Time O(n log n).',
  /* 70 */ '## Where heaps fit',
  /* 71 */ '- "I always need the next smallest/largest while the data keeps changing" = heap.',
  /* 72 */ 'Which heaps are lo and hi in running median?',
  /* 73 */ 'We need the max of the smaller half and the min of the larger half.',
  /* 74 */ 'What does the heap hold in Meeting Rooms II?',
  /* 75 */ 'The end times of the running meetings',
  /* 76 */ 'We need to see the one finishing earliest.',
  /* 77 */ 'How do you get the number of rooms?',
  /* 78 */ 'As many rooms as meetings running at the same time in the heap.',
];
