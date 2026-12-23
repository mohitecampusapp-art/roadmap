import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

const PART = `
def partition(a, lo, hi):          # Lomuto: pivot = last element
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] <= pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    return i`;

export default {
  id: 'm8',
  title: 'Sorting aur searching',
  blurb: 'Simple sorts, merge sort, quick sort, quickselect, binary search ke saare variants aur "answer par binary search".',
  lessons: [
    {
      id: 'm8l1', title: 'Simple sorts: bubble, selection, insertion', mins: 12,
      def: 'Bubble, selection and insertion sort are O(n^2) comparison sorts; insertion sort is stable and fast on nearly sorted or small inputs, which is why real sort routines use it for small chunks.',
      lines: [
        '## Sorting kyu itni zaroori',
        'Sorted data par binary search, two pointers, duplicates dhoondhna, intervals merge karna aur bahut kuch aasaan ho jata hai. Pehle teen simple algorithms samjho, phir fast wale.',
        '## Bubble sort',
        'Paas-paas ke elements compare karke ulta ho to swap. Har round ke end me sabse bada element apni jagah pahunch jata hai (bubble ki tarah upar). Agar ek poore round me swap nahi hua to array sorted hai: early exit.',
        c(`
def bubble(a):
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped: break
    return a
print(bubble([5, 1, 4, 2, 8]))`),
        o('[1, 2, 4, 5, 8]'),
        'Time: worst O(n^2), best O(n) (early exit), space O(1), **stable**.',
        '## Selection sort',
        'Har round me bache hue hisse ka sabse chhota dhoondho aur use shuru me rakho. Swaps sirf n-1 hote hain (jab write costly ho to useful), par compare hamesha O(n^2). Stable nahi hota.',
        c(`
def selection(a):
    for i in range(len(a)):
        m = min(range(i, len(a)), key=lambda k: a[k])
        a[i], a[m] = a[m], a[i]
    return a
print(selection([5, 1, 4, 2, 8]))`),
        o('[1, 2, 4, 5, 8]'),
        '## Insertion sort',
        'Taash ke patte jaise: left ka hissa sorted maano, naya element utha kar sahi jagah par daalo (bade elements ko ek jagah right khiskao).',
        c(`
def insertion(a):
    for i in range(1, len(a)):
        key, j = a[i], i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a
print(insertion([5, 1, 4, 2, 8]))`),
        o('[1, 2, 4, 5, 8]'),
        'Worst O(n^2), par **almost sorted** data par O(n) ke kareeb aur chhote arrays me bahut tez. Isliye Python ka Timsort aur kai library sorts chhote chunks par insertion sort hi use karte hain. **Stable.**',
        '## Stable sort kya hai',
        'Stable sort barabar keys ka original order nahi bigadta. Jaise students ko pehle naam se, phir marks se sort karo: marks barabar walon me naam ka order bacha rehna chahiye. Bubble, insertion, merge stable hain; selection, quick, heap nahi.',
        c(`
data = [("raj", 90), ("amit", 85), ("neha", 90), ("sam", 85)]
print(sorted(data, key=lambda x: -x[1]))        # sorted() stable hai`),
        o("[('raj', 90), ('neha', 90), ('amit', 85), ('sam', 85)]"),
        '> Interview me kabhi bubble sort likhne ko nahi bola jata; par unka trade-off (stable, in-place, best-case) poochha ja sakta hai.',
      ],
      quiz: [
        ['Insertion sort kab sabse tez hai?', 'Almost sorted ya chhote arrays par', 'Reverse sorted par', 'Bahut bade random data par', 'Hamesha', 'Kam shifts hone se O(n) ke kareeb.'],
        ['Stable sort ka matlab?', 'Barabar elements ka original order bacha rehta hai', 'Sort kabhi fail nahi hota', 'Sort hamesha O(n)', 'Extra space nahi', 'Multi-key sorting ke liye zaroori hai.'],
        ['Selection sort ke swaps kitne?', 'O(n)', 'O(n^2)', 'O(log n)', 'O(1)', 'Har round me max ek swap.'],
        ['Bubble sort ka best case early exit se?', 'O(n)', 'O(n^2)', 'O(log n)', 'O(1)', 'Ek round me swap nahi hua to sorted.'],
      ],
    },
    {
      id: 'm8l2', title: 'Merge sort: divide, conquer, merge', mins: 13,
      def: 'Merge sort splits the array in half, sorts each half recursively and merges the two sorted halves; it is stable and always O(n log n) but needs O(n) extra space.',
      lines: [
        '## Idea',
        'Do sorted lists ko merge karna aasaan hai (linked list me dekha). To array ko aadha-aadha todte jao jab tak size 1 na ho (1 element hamesha sorted), phir upar aate hue merge karo. Ye divide and conquer hai.',
        g({ title: 'Merge sort: todo, phir merge karo', n: [['a', '[38,27,43,3]', 0, 0, 'client'], ['b', '[38,27]', 1, 0, 'svc'], ['d', '[43,3]', 1, 1, 'svc'], ['e', '[27,38]', 2, 0, 'cache'], ['f', '[3,43]', 2, 1, 'cache'], ['h', '[3,27,38,43]', 3, 0, 'hl']], e: [['a', 'b', 'split'], ['a', 'd', 'split'], ['b', 'e', 'sort'], ['d', 'f', 'sort'], ['e', 'h', 'merge'], ['f', 'h', 'merge']] }),
        c(`
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    L, R = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(L) and j < len(R):
        if L[i] <= R[j]:               # <= se stable
            out.append(L[i]); i += 1
        else:
            out.append(R[j]); j += 1
    return out + L[i:] + R[j:]
print(merge_sort([38, 27, 43, 3, 9, 82, 10]))`),
        o('[3, 9, 10, 27, 38, 43, 82]'),
        '## Complexity',
        'Levels: n ko aadha karte hue log2(n) levels. Har level par merge ka total kaam n. Kul **O(n log n)**, best/worst/average sab same. Extra space **O(n)** (merge ke liye). Stable hai (`<=` ki wajah se).',
        '## Kab merge sort',
        '- Guaranteed O(n log n) chahiye (quick sort ka worst case nahi).',
        '- **Linked list** sorting (random access ki zaroorat nahi) aur **external sort** (bahut bada data jo memory me na aaye, chunks sort karke merge).',
        '- Stability chahiye.',
        '## Bonus: inversions count',
        'Merge karte waqt jab `R[j]` pehle nikalta hai to L ke bache hue saare elements usse bade hain: utne inversions. Isse "kitne pairs out of order hain" O(n log n) me milta hai.',
        c(`
def count_inv(a):
    if len(a) <= 1: return a, 0
    mid = len(a) // 2
    L, x = count_inv(a[:mid]); R, y = count_inv(a[mid:])
    out, i, j, inv = [], 0, 0, x + y
    while i < len(L) and j < len(R):
        if L[i] <= R[j]: out.append(L[i]); i += 1
        else:
            out.append(R[j]); j += 1
            inv += len(L) - i
    return out + L[i:] + R[j:], inv
print(count_inv([2, 4, 1, 3, 5])[1])`),
        o('3'),
        'Inversions: (2,1), (4,1), (4,3) = 3.',
      ],
      quiz: [
        ['Merge sort ki time complexity?', 'O(n log n) hamesha', 'O(n^2) worst', 'O(n)', 'O(log n)', 'Har level O(n), log n levels.'],
        ['Merge sort ki extra space?', 'O(n)', 'O(1)', 'O(log n)', 'O(n^2)', 'Merge ke liye temporary array.'],
        ['Linked list sort ke liye kaun sa behtar?', 'Merge sort', 'Heap sort', 'Counting sort', 'Selection sort', 'Random access nahi chahiye, merge O(1) space me ho sakta hai.'],
        ['Merge me `<=` kyu?', 'Stability ke liye (barabar me left pehle)', 'Speed ke liye', 'Memory ke liye', 'Koi reason nahi', 'Barabar elements me original order bachta hai.'],
      ],
    },
    {
      id: 'm8l3', title: 'Quick sort aur quickselect', mins: 14,
      def: 'Quick sort picks a pivot, partitions the array so smaller items are on the left and larger on the right, then recurses on both sides; it is O(n log n) on average, O(n^2) worst case, and sorts in place.',
      lines: [
        '## Idea',
        'Ek **pivot** chuno. Array ko aise baanto ki pivot ke left me chhote aur right me bade ho. Ab pivot apni final jagah par hai. Left aur right hisson par yahi repeat karo.',
        c(PART + `

a = [10, 7, 8, 9, 1, 5]
p = partition(a, 0, len(a) - 1)
print(a, p)`),
        o('[1, 5, 8, 9, 10, 7] 1'),
        'Pivot 5 apni sahi jagah (index 1) par pahunch gaya: left me 1, right me baaki bade.',
        c(PART + `

def quicksort(a, lo=0, hi=None):
    if hi is None: hi = len(a) - 1
    if lo < hi:
        p = partition(a, lo, hi)
        quicksort(a, lo, p - 1)
        quicksort(a, p + 1, hi)
    return a
print(quicksort([10, 7, 8, 9, 1, 5]))`),
        o('[1, 5, 7, 8, 9, 10]'),
        '## Complexity',
        '- **Average O(n log n):** pivot lagbhag beech me ho to tree balanced.',
        '- **Worst O(n^2):** pivot hamesha sabse chhota/bada (jaise sorted array me last element pivot).',
        '- **Space:** in-place, recursion stack O(log n) average.',
        'Fix: **random pivot** ya median-of-three. Isse worst case ka chance na ke barabar ho jata hai. Practice me quick sort merge sort se tez chalta hai (cache-friendly, in-place), par stable nahi.',
        '## Quickselect: k-th element O(n) average',
        'k-th smallest/largest ke liye poori sorting zaroori nahi. Partition ke baad pivot ka index p mile: agar p == k to mil gaya, nahi to sirf ek taraf (jahan k hai) dobara partition karo. Average O(n).',
        c(PART + `

def kth_smallest(a, k):                # k 0-indexed
    lo, hi = 0, len(a) - 1
    while True:
        p = partition(a, lo, hi)
        if p == k: return a[p]
        if p < k: lo = p + 1
        else: hi = p - 1

nums = [3, 2, 1, 5, 6, 4]
print(kth_smallest(nums[:], len(nums) - 2))      # 2nd largest`),
        o('5'),
        '## Python ka sort',
        '`sorted()` aur `list.sort()` **Timsort** use karte hain: merge sort + insertion sort ka hybrid, stable, O(n log n) worst aur almost-sorted par O(n). Custom order ke liye `key=` do.',
        c(`
words = ["bb", "a", "ccc", "dd"]
print(sorted(words, key=lambda w: (-len(w), w)))`),
        o("['ccc', 'bb', 'dd', 'a']"),
        '> Interview me quick vs merge poochha jaye to: quick = in-place, avg tez, worst O(n^2), unstable; merge = stable, guaranteed O(n log n), O(n) space.',
      ],
      quiz: [
        ['Quick sort ka worst case kab?', 'Pivot hamesha min ya max ho', 'Array random ho', 'Array chhota ho', 'Pivot beech ka ho', 'Partition ek taraf bahut asymmetric ho jata hai.'],
        ['Quickselect ki average complexity?', 'O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)', 'Har baar sirf ek hissa explore hota hai: n + n/2 + ...'],
        ['Partition ke baad pivot kahan hota hai?', 'Apni final sorted jagah par', 'Shuru me', 'End me', 'Random jagah', 'Left me chhote aur right me bade honge.'],
        ['Python ka sort kaun sa algorithm hai?', 'Timsort', 'Quick sort', 'Bubble sort', 'Heap sort', 'Merge + insertion hybrid.'],
      ],
    },
    {
      id: 'm8l4', title: 'Binary search: sahi template aur variants', mins: 15,
      def: 'Binary search repeatedly halves a sorted search space by comparing the middle element with the target, finding an item or boundary in O(log n).',
      lines: [
        '## Basic idea',
        'Sorted array me beech ka element dekho. Target chhota hai to left half, bada hai to right half. Har step me search area aadha: **O(log n)**. 1 billion items me ~30 steps.',
        c(`
def bsearch(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2          # (Java/C++ me lo + (hi - lo) // 2 overflow se bachata hai)
        if a[mid] == x: return mid
        if a[mid] < x: lo = mid + 1
        else: hi = mid - 1
    return -1
a = [1, 3, 5, 7, 9, 11]
print(bsearch(a, 7), bsearch(a, 4))`),
        o('3 -1'),
        '## Common galtiyan',
        '- `lo <= hi` ya `lo < hi`: template ke hisaab se ek hi rakho aur samjho kyu.',
        '- `mid + 1` / `mid - 1` bhoolna -> infinite loop.',
        '- Unsorted array par chalana.',
        '## Lower bound: pehla index jahan a[i] >= x',
        'Duplicates ke sawal (pehli/aakhri occurrence, insert position) iske variants hain. Yaha `hi = n` se shuru aur `lo < hi` loop; mid par kaam ho jaye to `hi = mid` (mid ko answer ka candidate rakhte hain).',
        c(`
def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] >= x: hi = mid
        else: lo = mid + 1
    return lo
a = [1, 2, 2, 2, 3]
first = lower_bound(a, 2)
last = lower_bound(a, 3) - 1          # 3 ka lower bound - 1 = 2 ka last
print(first, last, lower_bound(a, 10))

import bisect
print(bisect.bisect_left(a, 2), bisect.bisect_right(a, 2))`),
        o('1 3 5\n1 4'),
        '`bisect_left` = lower bound, `bisect_right` = upper bound (pehla index jahan a[i] > x). Interview me library allowed ho to bisect use karo, par logic samjhaana aana chahiye.',
        '## Rotated sorted array me search',
        '`[4,5,6,7,0,1,2]` sorted tha phir rotate hua. Har mid par ek half hamesha sorted hota hai. Dekho target us sorted half me hai ya nahi, aur usi ke hisaab se aadha chhodo.',
        c(`
def search_rotated(a, t):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == t: return mid
        if a[lo] <= a[mid]:                    # left half sorted
            if a[lo] <= t < a[mid]: hi = mid - 1
            else: lo = mid + 1
        else:                                  # right half sorted
            if a[mid] < t <= a[hi]: lo = mid + 1
            else: hi = mid - 1
    return -1
print(search_rotated([4, 5, 6, 7, 0, 1, 2], 0), search_rotated([4, 5, 6, 7, 0, 1, 2], 3))`),
        o('4 -1'),
        '## Kab socho',
        'Sorted data, ya koi **monotonic** cheez (jahan condition pehle False phir True hoti ho). Next lesson me "answer par binary search" aayega jo is idea ko bahut bada bana deta hai.',
      ],
      quiz: [
        ['Binary search ki complexity?', 'O(log n)', 'O(n)', 'O(n log n)', 'O(1)', 'Har step me search area aadha.'],
        ['Binary search kis par chalta hai?', 'Sorted (monotonic) data', 'Kisi bhi array par', 'Sirf strings par', 'Sirf linked list par', 'Beech ka comparison tabhi aadha hissa discard karne deta hai.'],
        ['`bisect_left(a, x)` kya deta hai?', 'Pehla index jahan a[i] >= x', 'Last index of x', 'Count of x', 'Max element', 'Lower bound / insertion point.'],
        ['`lo = mid` (bina +1) se kya ho sakta hai?', 'Infinite loop', 'Faster search', 'Sort ho jata hai', 'Kuch nahi', 'Search area shrink nahi hota to loop atak jata hai.'],
        ['Rotated array me har mid par kya sach hota hai?', 'Ek half sorted hota hai', 'Dono half unsorted', 'Array sorted ho jata', 'Target mil jata hai', 'Isi se decision liya jata hai.'],
      ],
    },
    {
      id: 'm8l5', title: 'Answer par binary search', mins: 14,
      def: 'Binary search on the answer applies binary search to the range of possible answers when a feasibility check is monotonic: if value x works, every larger (or smaller) value works too.',
      lines: [
        '## Bada idea',
        'Binary search sirf array me nahi, **answer ki range** par bhi lagti hai. Agar tum ek function `ok(x)` likh sako jo batata hai "kya x ek valid answer hai?", aur ye monotonic ho (chhote x fail, ek point ke baad sab pass), to us point ko binary search se dhoondh lo.',
        g({ title: 'ok(x): False False False | True True True', t: 'bar', i: [['x=1', 0, '#ef4444', 'fail'], ['x=2', 0, '#ef4444', 'fail'], ['x=3', 0, '#ef4444', 'fail'], ['x=4', 1, '#10b981', 'pass (minimum)'], ['x=5', 1, '#10b981', 'pass'], ['x=6', 1, '#10b981', 'pass']] }),
        '## Koko eating bananas',
        '**Sawal:** piles `[3,6,7,11]`, h = 8 ghante. Koko ek ghante me ek pile se k bananas kha sakti hai (pile chhoti ho to bhi us ghante me wahi khatam). Minimum k batao jisse h ghante me sab kha le.',
        'k jitna bada, utne kam ghante: monotonic. k ki range 1 se max(piles). `ok(k)`: total ghante = sum(ceil(pile/k)) <= h.',
        c(`
def min_eating(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        hours = sum((p + mid - 1) // mid for p in piles)   # ceil division
        if hours <= h: hi = mid          # chalega, aur chhota try karo
        else: lo = mid + 1
    return lo
print(min_eating([3, 6, 7, 11], 8))`),
        o('4'),
        'k=4: 1+2+2+3 = 8 ghante OK. k=3: 1+2+3+4 = 10 > 8. Isliye 4. Time O(n log(max)).',
        '## Capacity to ship packages in D days',
        'Weights ek order me jahaz par chadhne hain, ek din me jahaz ki capacity se zyada nahi. Minimum capacity batao. Range: max(weights) se sum(weights). `ok(cap)`: greedy simulate karke dino ki ginti <= D.',
        c(`
def ship(w, D):
    def days(cap):
        d, cur = 1, 0
        for x in w:
            if cur + x > cap:
                d += 1; cur = 0
            cur += x
        return d
    lo, hi = max(w), sum(w)
    while lo < hi:
        mid = (lo + hi) // 2
        if days(mid) <= D: hi = mid
        else: lo = mid + 1
    return lo
print(ship([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5))`),
        o('15'),
        '## Integer square root',
        'sqrt(x) ka floor: sabse bada m jiska `m*m <= x`.',
        c(`
def isqrt(x):
    lo, hi, ans = 0, x, 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if mid * mid <= x: ans = mid; lo = mid + 1
        else: hi = mid - 1
    return ans
print(isqrt(17), isqrt(16), isqrt(8))`),
        o('4 4 2'),
        '## Pehchano kaise',
        'Keywords: "**minimum** maximum", "**minimize the largest**", "kam se kam kitna chahiye", aur answer ki ek natural range ho. Template: `lo, hi = range; while lo < hi: mid; if ok(mid): hi = mid else: lo = mid + 1`.',
        '> Ye pattern sikh liya to bahut saare "hard" sawal medium ban jate hain.',
      ],
      quiz: [
        ['Answer par binary search ke liye kya zaroori hai?', 'Monotonic feasibility check ok(x)', 'Sorted array', 'Hash map', 'Recursion', 'Chhote x fail aur bade pass (ya ulta) hona chahiye.'],
        ['Koko me ghante kaise nikalte hain?', 'Har pile ka ceil(pile / k) ka sum', 'Sabse bada pile / k', 'Sum / k', 'Pile ki ginti', 'Chhoti pile bhi ek poora ghanta leti hai.'],
        ['`isqrt(17)`?', '4', '5', '3', '4.12', 'Sabse bada m jiska m*m <= 17 hai: 4.'],
        ['Template me `hi = mid` kab karte hain?', 'Jab mid valid ho aur chhota answer dhoondhna ho', 'Jab mid invalid ho', 'Hamesha', 'Kabhi nahi', 'Valid mid ek candidate hai; ab aur chhota try karo.'],
      ],
    },
  ],
};
