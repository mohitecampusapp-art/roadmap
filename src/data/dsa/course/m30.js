import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm30',
  title: 'Line Sweep Pattern',
  blurb: 'Events ko sort karke ek line ko left se right sarkao: overlaps, bookings, skyline aur rectangles.',
  lessons: [
    {
      id: 'm30l1', title: 'Line Sweep Pattern: events aur overlaps', mins: 17,
      def: 'The line sweep pattern converts intervals or shapes into point events (start, end), sorts the events by position with a deliberate tie-break rule, and sweeps a virtual line across them while maintaining a running state such as the count of active intervals, answering overlap, booking, platform and capacity questions in O(n log n) instead of comparing every pair in O(n^2).',
      lines: [
        '## Idea: ek line ko sarkao',
        'Maano ek khadi line (ya time ka pointer) left se right chal rahi hai. Jahan koi interval **shuru** hota hai wahan "ek aur active" hota hai, jahan **khatam** hota hai wahan "ek kam active". Poore intervals ko aapas me compare karne ki jagah sirf in **events** ko sort karke ek baar chal lete hain.',
        d(`
Intervals:   A = [0, 30)   B = [5, 10)   C = [15, 20)

Events (time, change):
  (0, +1) (5, +1) (10, -1) (15, +1) (20, -1) (30, -1)

Sweep karte hue active count:
  t=0 -> 1     t=5 -> 2     t=10 -> 1     t=15 -> 2     t=20 -> 1     t=30 -> 0
Maximum active = 2  -> do meeting rooms kaafi hain
`),
        g({ title: 'Line sweep ke teen step', n: [['i', 'Intervals / shapes', 0, 0, 'client'], ['e', 'Events banao|(position, change)', 1, 0, 'svc'], ['s', 'Sort karo|tie-break rule ke saath', 2, 0, 'hl'], ['w', 'Sweep: state update|count, heap, sum', 3, 0, 'db'], ['a', 'Answer = max / check / list', 3, 1, 'ext']], e: [['i', 'e', ''], ['e', 's', ''], ['s', 'w', ''], ['w', 'a', '']] }),
        '## Pehchaan: kab line sweep',
        '- Sawal **intervals ke overlap** ya "ek waqt me kitne active" ke baare me ho.',
        '- Brute force `O(n^2)` jodiyan compare karta ho, aur `n` bada (10^5) ho.',
        '- Coordinates (time, x-axis) ek dimension me hon, aur shapes ko ek line par **kata** ja sakta ho.',
        '- Words: "maximum overlap", "kitne rooms", "capacity", "free time", "skyline", "area of union".',
        '## Pattern 1: maximum overlap (Meeting Rooms II)',
        c(`
def max_overlap(intervals):
    events = []
    for s, e in intervals:
        events.append((s, 1))
        events.append((e, -1))
    events.sort()
    cur = best = 0
    for _, delta in events:
        cur += delta
        best = max(best, cur)
    return best
print(max_overlap([[0, 30], [5, 10], [15, 20]]), max_overlap([[7, 10], [2, 4]]), max_overlap([[1, 5], [5, 9]]))`),
        o('2 1 1'),
        '## Tie-break: barabar time par kaun pehle',
        'Python tuple sort me `(5, -1)` ko `(5, +1)` se **pehle** rakhta hai (`-1 < 1`). Yaani same time par **end pehle, start baad me**. Isliye `[1, 5]` aur `[5, 9]` ek hi kamre me aa jaate hain (answer 1). Ye **half-open** interval `[start, end)` ka matlab hai.',
        d(`
Agar end ko baad me rakho (start pehle): [1,5] aur [5,9] alag count -> 2 (galat agar touching allowed ho)
Sawal padho: "end time par room khaali ho jata hai?" haan -> end pehle
                "closed intervals, 5 par dono active?" -> start pehle
Ye ek line sawal ka answer badal deti hai.
`),
        '## Pattern 2: capacity (Car Pooling)',
        'Har trip `[log, pick, drop]`: `pick` par `+passengers`, `drop` par `-passengers`. Running sum kabhi `capacity` se upar gaya to `False`. Drop ko pehle sort me aane do (same location par pehle utarna).',
        c(`
def car_pooling(trips, capacity):
    events = []
    for p, a, b in trips:
        events.append((a, p))
        events.append((b, -p))
    events.sort()
    cur = 0
    for _, delta in events:
        cur += delta
        if cur > capacity:
            return False
    return True
trips = [[2, 1, 5], [3, 3, 7]]
print(car_pooling(trips, 4), car_pooling(trips, 5))`),
        o('False True'),
        'Dono trips `3` se `5` ke beech overlap karti hain: `2 + 3 = 5` log. Capacity 4 me nahi, 5 me aa jata hai. Sort me negative delta pehle aata hai, jo "pehle utaro" ka kaam karta hai.',
        '## Pattern 3: Difference array (range update)',
        'Jab events ek **fixed array ke indexes** par hon (flights ki booking), line sweep ka hi saral roop **difference array** hai: `diff[l] += x`, `diff[r + 1] -= x`, phir prefix sum. Sorting ki zaroorat nahi, `O(n + queries)`.',
        c(`
def corp_flight_bookings(bookings, n):
    diff = [0] * (n + 2)
    for first, last, seats in bookings:
        diff[first] += seats
        diff[last + 1] -= seats
    res, cur = [], 0
    for i in range(1, n + 1):
        cur += diff[i]
        res.append(cur)
    return res
print(corp_flight_bookings([[1, 2, 10], [2, 3, 20], [2, 5, 25]], 5))`),
        o('[10, 55, 45, 25, 25]'),
        d(`
bookings: [1,2]+10   [2,3]+20   [2,5]+25   n = 5
diff me kya likha gaya:
  [1,2]+10 -> diff[1] += 10, diff[3] -= 10
  [2,3]+20 -> diff[2] += 20, diff[4] -= 20
  [2,5]+25 -> diff[2] += 25, diff[6] -= 25
diff = [_, 10, 45, -10, -20, 0, -25]     (index 1 se)
prefix sums nikalo:
  flight 1 = 10
  flight 2 = 10 + 45 = 55     (10 + 20 + 25)
  flight 3 = 20 + 25 = 45
  flight 4 = 25
  flight 5 = 25
`),
        '## Pattern 4: Minimum platforms (two pointers wala sweep)',
        'Arrival aur departure ko **alag-alag sort** karo. Do pointer chalao: agla event arrival hai to platform badhao, departure hai to ghatao. Events banane ki jagah wahi merge dekho.',
        c(`
def min_platforms(arr, dep):
    arr, dep = sorted(arr), sorted(dep)
    i = j = cur = best = 0
    while i < len(arr):
        if arr[i] <= dep[j]:
            cur += 1
            i += 1
            best = max(best, cur)
        else:
            cur -= 1
            j += 1
    return best
print(min_platforms([900, 940, 950, 1100, 1500, 1800], [910, 1200, 1120, 1130, 1900, 2000]))`),
        o('3'),
        'Yahan `arr[i] <= dep[j]` ka matlab: jis time train aati hai usi time doosri jaa rahi ho to bhi platform chahiye (conservative). Sawal ke hisaab se `<` ya `<=` chuno.',
        '## Time aur space',
        d(`
Events banana        O(n)
Sort                 O(n log n)    <- poora cost yahin
Sweep                O(n)
Space                O(n)          events ki list
Difference array     O(n + q), sort nahi
Brute force          O(n^2) ya O(n x range)
`),
        '## Aur kahan kaam aata hai',
        '- **My Calendar I/II/III:** naya booking aane par overlap ginta hai (sorted list ya difference map).',
        '- **Meeting Rooms I/II**, **Employee Free Time**, **Merge Intervals** (sweep jaisa sort).',
        '- **Minimum Number of Arrows** (greedy + sort).',
        '- **Number of Flowers in Full Bloom** (do sorted arrays + binary search, agle lesson me).',
        '## Common galtiyan',
        '- Tie-break galat rakhna (end pehle ya start pehle sawal ke hisaab se).',
        '- End ko `e` ke jagah `e + 1` na lena jab closed interval ho.',
        '- Max track karne ki jagah sirf aakhri `cur` return karna.',
        '- Intervals ko do baar sort karna jab ek hi events list kaafi thi.',
        '- Bahut badi range (`10^9`) par array banana. Wahan events/sort use karo, difference array nahi.',
      ],
      quiz: [
        ['Line sweep me hum kya sort karte hain?', 'Events (start/end points)', 'Sirf end times', 'Sirf lengths', 'Kuch nahi', 'Events ko position ke hisaab se sort karke sweep karte hain.'],
        ['[1,5] aur [5,9] touching hain, rooms chahiye?', '1 (end pehle, half-open)', '2 hamesha', '0', '3', 'End pehle process hone se room khaali ho jata hai.'],
        ['Line sweep ki main cost?', 'Sorting O(n log n)', 'Sweep O(n^2)', 'Events banana O(n^2)', 'Memory', 'Baaki sab O(n) hai.'],
        ['Difference array kab?', 'Fixed index range par range updates', 'Bade coordinates 10^9 par', 'Strings par', 'Trees par', 'diff[l] += x, diff[r+1] -= x, phir prefix sum.'],
        ['Car Pooling me kab False?', 'Running passengers capacity se zyada ho jayein', 'Trips ki ginti zyada', 'Koi trip ulti', 'Drop pehle ho', 'Sweep me cur > capacity.'],
        ['Maximum overlap kaise nikalte hain?', 'Running count ka max', 'Sab intervals ka sum', 'Sabse lamba interval', 'Sorted lengths', 'Start par +1, end par -1.'],
        ['Same time par end event ko pehle kyun?', 'Jab end par resource free ho jata ho', 'Python ka rule', 'Memory ke liye', 'Speed ke liye', 'Half-open [start, end) ka matlab.'],
      ],
    },
    {
      id: 'm30l2', title: 'Line Sweep ke advanced problems: Skyline, area aur bloom', mins: 18,
      def: 'Advanced line sweep problems keep a richer state than a counter while the line moves: a max-heap of active building heights with lazy deletion produces the skyline, the covered y-length of each x-strip gives the area of a union of rectangles, and two sorted arrays with binary search count how many intervals cover each query point.',
      lines: [
        '## Counter se aage: state bhi badi ho sakti hai',
        'Pichhle lesson me state ek number tha (`cur`). Kuch problems me sweep ke dauran **kya active hai uska maximum, ya kitni lambai ghiri hui hai** chahiye hota hai. Tab state ek **heap**, ek **sorted structure**, ya ek chhota calculation ban jata hai. Events aur sort ka idea wahi.',
        '## Problem 1: The Skyline Problem',
        'Buildings `[left, right, height]` hain. Skyline = wo points jahan **sabse upar ki height badalti hai**. Sweep: har building ke left par uski height **active** hoti hai, right par hatt jati hai. Har x par `max(active heights)` dekho; agar pichhli max se alag hai to ek key point record karo.',
        d(`
buildings = [2,9,10]  [3,7,15]  [5,12,12]  [15,20,10]  [19,24,8]

x=2 : building 10 shuru   max = 10   (pehle 0)  -> point (2, 10)
x=3 : 15 shuru            max = 15               -> point (3, 15)
x=5 : 12 shuru            max = 15 (badla nahi)
x=7 : 15 khatam           max = 12               -> point (7, 12)
x=9 : 10 khatam           max = 12 (badla nahi)
x=12: 12 khatam           max = 0                -> point (12, 0)
x=15: 10 shuru            max = 10               -> point (15, 10)
x=19: 8 shuru             max = 10 (badla nahi)
x=20: 10 khatam           max = 8                -> point (20, 8)
x=24: 8 khatam            max = 0                -> point (24, 0)
`),
        g({ title: 'Skyline sweep ka state', n: [['e', 'Events sort|start: (x, -h)  end: (x, 0)', 0, 0, 'client'], ['h', 'Max-heap (h, right)|lazy deletion', 1, 0, 'svc'], ['m', 'Heap top = current max', 2, 0, 'hl'], ['p', 'Max badla? -> point (x, max)', 3, 0, 'db']], e: [['e', 'h', ''], ['h', 'm', 'right <= x wale pop'], ['m', 'p', '']] }),
        '**Tie-break:** same `x` par **start pehle** (taller pehle, isiliye `-h`), end baad me. Isse "building A khatam hui aur B usi x par shuru" par bekaar dip nahi aata. **Lazy deletion:** heap me `(−height, right)` rakho, aur har event par top se jo `right <= x` ho unhe pop kar do, beech wale bekar elements ko tab tak chhod do jab tak wo top na ban jayein.',
        c(`
import heapq
def get_skyline(buildings):
    events = []
    for l, r, h in buildings:
        events.append((l, -h, r))
        events.append((r, 0, 0))
    events.sort()
    heap = [(0, float("inf"))]
    res, prev = [], 0
    for x, negh, r in events:
        while heap[0][1] <= x:
            heapq.heappop(heap)
        if negh:
            heapq.heappush(heap, (negh, r))
        cur = -heap[0][0]
        if cur != prev:
            res.append([x, cur])
            prev = cur
    return res
print(get_skyline([[2, 9, 10], [3, 7, 15], [5, 12, 12], [15, 20, 10], [19, 24, 8]]))`),
        o('[[2, 10], [3, 15], [7, 12], [12, 0], [15, 10], [20, 8], [24, 0]]'),
        'Heap me ek sentinel `(0, inf)` rakha hai taaki heap kabhi khaali na ho aur khaali zameen ki height `0` mile. Time `O(n log n)`.',
        '## Problem 2: Rectangle Area II (union ka area)',
        'Kai rectangles overlap karte hain, **overlap ek hi baar ginna hai**. Idea: sab `x` coordinates sort karo. Do lagatar `x` ke beech ek **vertical strip** hai. Us strip ko kaun se rectangles poora kaat te hain, unke `y` intervals ka **union ki lambai** nikalo, aur `lambai x strip ki chaudai` jodo.',
        c(`
def rectangle_area(rects):
    xs = sorted({v for r in rects for v in (r[0], r[2])})
    total = 0
    for x1, x2 in zip(xs, xs[1:]):
        ys = sorted((r[1], r[3]) for r in rects if r[0] <= x1 and r[2] >= x2)
        covered, end = 0, float("-inf")
        for a, b in ys:
            if a > end:
                covered += b - a
                end = b
            elif b > end:
                covered += b - end
                end = b
        total += covered * (x2 - x1)
    return total
print(rectangle_area([[0, 0, 2, 2], [1, 0, 2, 3], [1, 0, 3, 1]]))
print(rectangle_area([[0, 0, 1000, 1000], [0, 0, 1000, 1000]]))`),
        o('6'),
        o('1000000'),
        d(`
rects: A = (0,0)-(2,2), B = (1,0)-(2,3), C = (1,0)-(3,1)
x coords: 0, 1, 2, 3

strip [0,1]: sirf A -> y [0,2] -> lambai 2, chaudai 1 -> 2
strip [1,2]: A, B, C -> y [0,2] [0,3] [0,1] ka union = [0,3] -> 3 x 1 = 3
strip [2,3]: sirf C -> y [0,1] -> 1 x 1 = 1
Total 2 + 3 + 1 = 6
Dono same rectangle (1000 x 1000): union 1000000, dobara gina nahi.
`),
        'Ye `O(n^2 log n)` hai (strips `O(n)`, har strip par sort). Bahut bade `n` ke liye **segment tree** se `O(n log n)`, par interview me aksar ye simple version chalta hai. Y-union nikalne ke liye wahi **merge intervals** wala logic hai.',
        '## Problem 3: Number of Flowers in Full Bloom',
        'Har flower `[start, end]` (dono inclusive). Har person ke arrival `t` par kitne flowers khile hain? Flower `t` par khila hai agar `start <= t` aur `end >= t`. Count = (`start <= t` wale flowers) - (`end < t` wale flowers). Dono ko sort karke **binary search**.',
        c(`
from bisect import bisect_left, bisect_right
def full_bloom(flowers, people):
    starts = sorted(f[0] for f in flowers)
    ends = sorted(f[1] for f in flowers)
    return [bisect_right(starts, t) - bisect_left(ends, t) for t in people]
print(full_bloom([[1, 6], [3, 7], [9, 12], [4, 13]], [2, 3, 7, 11]))`),
        o('[1, 2, 2, 2]'),
        d(`
starts = [1, 3, 4, 9]    ends = [6, 7, 12, 13]
t = 2 : starts <= 2 : 1 ; ends < 2 : 0   -> 1
t = 3 : starts <= 3 : 2 ; ends < 3 : 0   -> 2
t = 7 : starts <= 7 : 3 ; ends < 7 : 1 (6) -> 2
t = 11: starts <= 11: 4 ; ends < 11: 2 (6, 7) -> 2
`),
        'Isme "line" **queries par** chalti hai. Har query ke liye ye "kitne interval us point ko cover karte hain" ka count hai. `bisect_right` (`<=`) start ke liye aur `bisect_left` (`<`) end ke liye: ye inclusive end ka dhyaan rakhta hai.',
        '## Pattern ka saar',
        d(`
Counter ya difference array        overlap count, capacity, bookings
Heap + lazy deletion               "abhi active me sabse bada/chhota"  (skyline, task scheduling)
Strip + interval union             area, perimeter of union
Sorted arrays + binary search      "kitne intervals is point ko cover karte hain"
Segment tree / BST                 bahut bade n par aur dynamic updates
`),
        '## Interview tips',
        '- Sabse pehle likho: **events kya hain**, **sort key kya hai** (tie-break), **state kya hai**.',
        '- Heap me delete ke liye **lazy deletion** batao (explicit delete `O(n)` hota hai).',
        '- Same coordinate par ekdum alag cases ke example dikhao (touching intervals, same height).',
        '- Bade coordinates hon to coordinate compression (`sorted(set(...))`) ka zikr karo.',
        '## Common galtiyan',
        '- Skyline me start events ko `-height` se na sort karna: same `x` par chhoti building pehle aa jati hai aur galat dip banta hai.',
        '- Lazy deletion me `right <= x` ki jagah `<` likhna (building x par khatam hui to hatni chahiye).',
        '- Result me consecutive same-height points na hataana (sirf badlav par add karo).',
        '- Area problem me overlap double count karna (union ki jagah sum).',
        '- Inclusive vs exclusive end par `bisect_left/right` ulta lagana.',
      ],
      quiz: [
        ['Skyline me heap me kya rakhte hain?', 'Active buildings ki (height, right)', 'Sab buildings sorted', 'Sirf left points', 'Sirf end points', 'Max height chahiye, right se pata chalta hai kab hatana hai.'],
        ['Skyline me key point kab banta hai?', 'Jab current max height pichhli se alag ho', 'Har event par', 'Sirf building shuru par', 'Sirf end par', 'Sirf badlav par.'],
        ['Same x par start events ko -height se sort kyun?', 'Taller pehle, bekaar dip na bane', 'Python ka rule', 'Memory', 'Heap ke liye', 'Same x par pehle bada start hota hai.'],
        ['Lazy deletion ka matlab?', 'Heap me delete tab karna jab wo top par aaye aur expire ho', 'Delete na karna kabhi', 'Poora heap rebuild', 'Array se pop(0)', 'Beech se delete O(n) hota hai, isliye.'],
        ['Rectangle Area II me strip ka area?', 'y union ki lambai x chaudai', 'Sab rectangles ka sum', 'Sabse bada rectangle', 'Sirf perimeter', 'Union se overlap double count nahi hota.'],
        ['Full Bloom me count kaise?', 'bisect_right(starts, t) - bisect_left(ends, t)', 'len(flowers)', 'bisect(ends) only', 'sum(starts)', 'Start <= t minus end < t.'],
        ['Bahut bade coordinates par kya karte hain?', 'Coordinate compression (sorted set)', 'Bada array banana', 'Brute force', 'Recursion', 'Sirf important points rakhte hain.'],
      ],
    },
  ],
};
