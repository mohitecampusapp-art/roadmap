import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

export default {
  id: 'm10',
  title: 'Heaps aur priority queue',
  blurb: 'Heap ka array representation, heapq, top-K problems, merge K lists, running median aur meeting rooms.',
  lessons: [
    {
      id: 'm10l1', title: 'Heap kya hai aur kaise chalta hai', mins: 12,
      def: 'A heap is a complete binary tree stored in an array where every parent is smaller (min-heap) or larger (max-heap) than its children, giving O(1) access to the min or max and O(log n) push and pop.',
      lines: [
        '## Priority queue ki zaroorat',
        'Queue me sabse pehle aane wala nikalta hai. Par kabhi "sabse zaroori kaam pehle" chahiye (emergency patient, sabse chhoti distance, sabse bada score). Ye **priority queue** hai aur isse efficiently banane ka tareeka **heap** hai.',
        '## Min-heap ka rule',
        '**Min-heap:** har parent apne dono children se chhota (ya barabar). Isse root par hamesha **sabse chhota** element hota hai: O(1) me mil jata hai. Max-heap me ulta. Heap ek **complete binary tree** hai, isliye ise array me rakh sakte hain bina pointers ke:',
        '- Index i ka parent: `(i - 1) // 2`. Left child: `2*i + 1`. Right child: `2*i + 2`.',
        g({ title: 'Min-heap: [1, 3, 5, 7, 4, 8]', n: [['a', '1', 1, 0, 'hl'], ['b', '3', 0, 1, 'svc'], ['d', '5', 2, 1, 'svc'], ['e', '7', 0, 2, 'svc'], ['f', '4', 1, 2, 'svc'], ['h', '8', 2, 2, 'svc']], e: [['a', 'b', ''], ['a', 'd', ''], ['b', 'e', ''], ['b', 'f', ''], ['d', 'h', '']], note: 'Array me: [1, 3, 5, 7, 4, 8], har parent apne bachon se chhota.' }),
        '## Push: sift up',
        'Naya element end me rakho, phir jab tak wo apne parent se chhota hai tab tak swap karte hue upar jao. Height log n, to **O(log n)**.',
        '## Pop: sift down',
        'Root (min) nikalo. Last element ko root par rakho, phir jab tak wo kisi child se bada hai tab tak **chhote child** se swap karte hue neeche jao. **O(log n)**.',
        c(`
class MinHeap:
    def __init__(self): self.a = []
    def push(self, x):
        a = self.a; a.append(x); i = len(a) - 1
        while i > 0 and a[(i - 1) // 2] > a[i]:
            a[(i - 1) // 2], a[i] = a[i], a[(i - 1) // 2]
            i = (i - 1) // 2
    def pop(self):
        a = self.a; top = a[0]; last = a.pop()
        if a:
            a[0] = last; i = 0
            while True:
                l, r, m = 2 * i + 1, 2 * i + 2, i
                if l < len(a) and a[l] < a[m]: m = l
                if r < len(a) and a[r] < a[m]: m = r
                if m == i: break
                a[i], a[m] = a[m], a[i]; i = m
        return top

h = MinHeap()
for x in [5, 3, 8, 1]: h.push(x)
print([h.pop() for _ in range(4)])`),
        o('[1, 3, 5, 8]'),
        '## Python ka heapq',
        '`heapq` **min-heap** deta hai (list par). Max-heap chahiye to values ko negative karke push karo. Tuple push karo to pehle element se compare hota hai (priority, data).',
        c(`
import heapq
h = []
for x in [5, 3, 8, 1]: heapq.heappush(h, x)
print(heapq.heappop(h), h[0], len(h))

mx = []
for x in [5, 3, 8, 1]: heapq.heappush(mx, -x)      # max-heap trick
print(-heapq.heappop(mx))

arr = [9, 4, 7, 1]
heapq.heapify(arr)                                  # O(n) me heap bana do
print(arr[0])`),
        o('1 3 3\n8\n1'),
        '## Complexity yaad rakho',
        '- peek min/max: **O(1)**. push/pop: **O(log n)**. heapify: **O(n)** (n log n nahi!). Search arbitrary element: O(n).',
        '- Heap sorted nahi hota, sirf root ka guarantee hai. Poora sorted order chahiye to n baar pop = O(n log n) (heap sort).',
      ],
      quiz: [
        ['Min-heap me root par kya hota hai?', 'Sabse chhota element', 'Sabse bada element', 'Median', 'Random', 'Har parent children se chhota hota hai, to root minimum hai.'],
        ['Heap ka push aur pop kitna costly?', 'O(log n)', 'O(1)', 'O(n)', 'O(n log n)', 'Sift up/down height tak jata hai.'],
        ['Python heapq me max-heap kaise?', 'Values ko negative karke push', 'heapq.maxheap()', 'Sort karke', 'Reverse flag', 'heapq sirf min-heap hai, negative trick standard hai.'],
        ['Index i ke left child ka index?', '2*i + 1', 'i + 1', '2*i', 'i/2', '0-indexed array me left = 2i+1.'],
        ['heapify(list) ki complexity?', 'O(n)', 'O(n log n)', 'O(log n)', 'O(n^2)', 'Neeche wale levels me zyada nodes hote hain par unka sift-down chhota hota hai, total O(n).'],
      ],
    },
    {
      id: 'm10l2', title: 'Top K problems aur merge K sorted lists', mins: 13,
      def: 'For top-K problems keep a heap of size K: a min-heap of size K holds the K largest items seen so far, giving O(n log K) time instead of sorting everything.',
      lines: [
        '## K-th largest',
        'Poora sort karna O(n log n) hai. Behtar: **size K ka min-heap** rakho. Har naya element push karo; heap K se bada ho jaye to sabse chhota pop kar do. End me heap me K sabse bade elements bachte hain aur root (sabse chhota unme) = **K-th largest**.',
        c(`
import heapq
def kth_largest(nums, k):
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)          # sabse chhota nikalo
    return h[0]
print(kth_largest([3, 2, 1, 5, 6, 4], 2))`),
        o('5'),
        'Time **O(n log k)**, space O(k). K chhota ho to sort se bahut behtar. (Quickselect O(n) average hai par modify karta hai.)',
        '## K closest points to origin',
        'Doori ka square `x*x + y*y` compare karo (sqrt ki zarurat nahi). K sabse paas ke chahiye to size-K **max-heap** (negative doori) rakho, ya `heapq.nsmallest`.',
        c(`
import heapq
def k_closest(points, k):
    return heapq.nsmallest(k, points, key=lambda p: p[0] ** 2 + p[1] ** 2)
print(k_closest([[1, 3], [-2, 2], [5, 8]], 2))`),
        o('[[-2, 2], [1, 3]]'),
        '`(-2,2)` ki doori^2 = 8, `(1,3)` ki 10, `(5,8)` ki 89.',
        '## Merge K sorted lists',
        'K sorted lists ko ek sorted list me jodo. Har list ka **pehla element** heap me rakho (value, list index, element index). Sabse chhota nikalo, result me daalo, usi list ka agla element heap me daalo.',
        c(`
import heapq
def merge_k(lists):
    h = [(l[0], i, 0) for i, l in enumerate(lists) if l]
    heapq.heapify(h)
    out = []
    while h:
        val, i, j = heapq.heappop(h)
        out.append(val)
        if j + 1 < len(lists[i]):
            heapq.heappush(h, (lists[i][j + 1], i, j + 1))
    return out
print(merge_k([[1, 4, 5], [1, 3, 4], [2, 6]]))`),
        o('[1, 1, 2, 3, 4, 4, 5, 6]'),
        'Time **O(N log K)** (N = kul elements), heap me hamesha max K entries. Ye "database me K sorted files merge" jaisa real kaam bhi hai (external sort).',
        '## Pattern',
        '- "**K** sabse bade/chhote/aam/paas" -> size K heap.',
        '- "K sorted sources ka merge" -> heap me har source ka head.',
        '- Frequency + K -> Counter + heap (ya bucket sort, module 6).',
      ],
      quiz: [
        ['K-th largest ke liye kaun sa heap aur size?', 'Min-heap of size K', 'Max-heap of size n', 'Min-heap of size n', 'Max-heap of size 1', 'Chhota hata kar K bade bacha lete hain, root = K-th largest.'],
        ['Top-K heap solution ki complexity?', 'O(n log k)', 'O(n^2)', 'O(k log n)', 'O(n)', 'Har element par O(log k) heap operation.'],
        ['Merge K sorted lists me heap me kya rakhte hain?', 'Har list ka current head', 'Saare elements', 'Sirf last elements', 'List ki length', 'Chhota head hi agla output hai.'],
        ['Closest point me sqrt kyu nahi lete?', 'Comparison ke liye squared distance kaafi hai', 'sqrt Python me nahi hai', 'Slow hota hai hamesha', 'Galat answer deta hai', 'Order same rehta hai aur float errors bachte hain.'],
      ],
    },
    {
      id: 'm10l3', title: 'Two heaps: running median aur meeting rooms', mins: 13,
      def: 'Two heaps, a max-heap for the smaller half and a min-heap for the larger half, keep the median at their tops in O(log n) per insertion; a min-heap of end times counts concurrent meetings.',
      lines: [
        '## Running median',
        'Data stream me numbers aate hain aur kisi bhi waqt median chahiye. Har baar sort karna O(n log n). Idea: data ko do halves me baanto. **Max-heap `lo`** me chhoti half, **min-heap `hi`** me badi half. Dono ke tops (lo ka max aur hi ka min) beech ke elements hain, to median wahi se mil jata hai.',
        g({ title: 'lo (max-heap) | hi (min-heap)', n: [['lo', 'lo: chhoti half|top = max', 0, 0, 'cache'], ['m', 'median = beech', 1, 0, 'hl'], ['hi', 'hi: badi half|top = min', 2, 0, 'db']], e: [['lo', 'm', ''], ['hi', 'm', '']] }),
        c(`
import heapq
class Median:
    def __init__(self): self.lo, self.hi = [], []     # lo me negatives (max-heap)
    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))   # chhoti half ka max badi half me
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def median(self):
        if len(self.lo) > len(self.hi): return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2

m = Median(); out = []
for x in [5, 15, 1, 3]:
    m.add(x); out.append(m.median())
print(out)`),
        o('[5, 10.0, 5, 4.0]'),
        'Add O(log n), median O(1). Invariant: `lo` me hamesha `hi` se barabar ya ek zyada element.',
        '## Meeting Rooms II',
        '**Sawal:** meetings `[start, end]` diye hain. Minimum kitne rooms chahiye? Start ke hisaab se sort karo. Min-heap me abhi chal rahi meetings ke **end times** rakho. Naya meeting aaye: agar sabse jaldi khatam hone wali meeting uske start se pehle khatam ho chuki hai to wahi room reuse karo (pop), phir naya end push karo. Heap ka max size = rooms.',
        c(`
import heapq
def min_rooms(intervals):
    intervals.sort()
    ends = []
    for s, e in intervals:
        if ends and ends[0] <= s:
            heapq.heappop(ends)          # room khali ho gaya
        heapq.heappush(ends, e)
    return len(ends)
print(min_rooms([[0, 30], [5, 10], [15, 20]]), min_rooms([[7, 10], [2, 4]]))`),
        o('2 1'),
        'Dry run: (0,30) push; (5,10): 30>5 to naya room (size 2); (15,20): min end 10 <= 15 pop, push 20: size 2. Time O(n log n).',
        '## Heap kahan aur',
        '- **Dijkstra** (module 11), **Huffman coding**, **task scheduler** (CPU tasks priority se), **event simulation**, **A* search**.',
        '- "Hamesha agla sabse chhota/bada chahiye jab data badalta rehta hai" = heap.',
      ],
      quiz: [
        ['Running median me lo aur hi kaun se heaps hain?', 'lo max-heap, hi min-heap', 'Dono min-heap', 'Dono max-heap', 'lo min-heap, hi max-heap', 'Chhoti half ka max aur badi half ka min chahiye.'],
        ['Running median me add ki complexity?', 'O(log n)', 'O(1)', 'O(n)', 'O(n log n)', 'Heap push/pop.'],
        ['Meeting rooms II me heap me kya rakhte hain?', 'Chal rahi meetings ke end times', 'Start times', 'Room numbers', 'Durations', 'Sabse jaldi khatam hone wali dekhni hoti hai.'],
        ['Rooms ki ginti kaise milti hai?', 'Heap ka final size', 'Pop ki ginti', 'Intervals ki length', 'Max end time', 'Heap me jitni meetings ek saath chal rahi hain utne rooms.'],
      ],
    },
  ],
};
