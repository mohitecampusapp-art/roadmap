import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm32',
  title: 'Data Structure Design',
  blurb: 'Class design wale sawal: har operation ko O(1) ya O(log n) me kaise banayein, aur kaunse structures jodein.',
  lessons: [
    {
      id: 'm32l1', title: 'Data Structure Design: approach aur RandomizedSet, TimeMap', mins: 17,
      def: 'Data structure design problems ask you to build a class that supports a given set of operations within stated time bounds; the method is to list the operations and their required complexities, pick a primitive that gives each (hash map for lookup, array for random access, heap for min or max, deque for ends, sorted list with binary search for ordered queries), and combine primitives so that each keeps the other consistent.',
      lines: [
        '## Design sawal kaisa hota hai',
        '"Ek class banao jisme `insert`, `remove`, `getRandom` sab `O(1)` me hon." Yahan koi ek algorithm nahi, **kuch data structures ko jodna** hai taaki har operation ki shart poori ho. Interviewer ye dekhta hai ki tum **tradeoff** samajhte ho ya nahi.',
        '## 5 step ka tareeka',
        d(`
1. Operations ki list likho aur har ek ki REQUIRED complexity (O(1)? O(log n)?)
2. Har operation ke liye ek "building block" socho
3. Agar ek block sab nahi de sakta to DO blocks jodo, aur unhe SYNC me rakho
4. Edge cases: khaali, duplicate, ek hi element, missing key
5. Chhota example hath se chalao, phir code likho
`),
        d(`
Building block        Kya deta hai                                  Kab
--------------------  --------------------------------------------  -----------------------------
Hash map / dict       get/set/delete O(1)                           key se seedha lookup
Array / list          index se access O(1), end par append/pop O(1) random access, last element hatana
Doubly linked list    node ko O(1) me beech se hatana/jodna         LRU jaisa order maintain
Deque                 dono sire par O(1)                            sliding window, queue
Heap                  min/max O(1), insert/pop O(log n)             top, scheduling
Sorted list + bisect  ordered search O(log n), insert O(n)          time-based lookup, ranking
Trie                  prefix operations                             autocomplete
Stack                 last-in-first-out                             undo, min-tracking
`),
        g({ title: 'Do structure ek doosre ko sync me', n: [['m', 'Hash map|key -> index', 0, 0, 'svc'], ['a', 'Array|index -> value', 2, 0, 'db'], ['o', 'insert / remove / getRandom', 1, 1, 'hl']], e: [['o', 'm', 'O(1) lookup'], ['o', 'a', 'O(1) random'], ['m', 'a', 'dono ek saath badlo']], note: 'Design ka asli kaam: dono blocks me data consistent rakhna.' }),
        '## Design 1: RandomizedSet (O(1) insert, delete, random)',
        'Sirf set (hash) me random element nikalna `O(n)` hota hai. Sirf array me delete `O(n)`. **Dono jodo:** array me values, dict me `value -> index`. Delete me trick: hatane wale element ko **aakhri element se swap** karo, phir `pop()` (end se pop `O(1)`).',
        c(`
import random
class RandomizedSet:
    def __init__(self):
        self.vals = []
        self.pos = {}
    def insert(self, x):
        if x in self.pos:
            return False
        self.pos[x] = len(self.vals)
        self.vals.append(x)
        return True
    def remove(self, x):
        if x not in self.pos:
            return False
        i = self.pos[x]
        last = self.vals[-1]
        self.vals[i] = last
        self.pos[last] = i
        self.vals.pop()
        del self.pos[x]
        return True
    def get_random(self):
        return random.choice(self.vals)
rs = RandomizedSet()
print(rs.insert(1), rs.remove(2), rs.insert(2), rs.remove(1), rs.insert(2), len(rs.vals), rs.get_random())`),
        o('True False True True False 1 2'),
        d(`
insert(1): vals [1], pos {1:0}
remove(2): 2 nahi hai -> False
insert(2): vals [1, 2], pos {1:0, 2:1}
remove(1): i = 0, last = 2 -> vals[0] = 2, pos[2] = 0, pop -> vals [2], pos {2:0}
insert(2): pehle se hai -> False
Dhyan: last aur x ek hi element ho (i == last index) to bhi order theek chalta hai:
   vals[i] = last, pos[last] = i, pop, phir del pos[x]  (x aur last same hai to del pos[x] sahi hata deta hai)
`),
        'Is order me likhna zaroori hai: pehle `pos[last] = i`, **phir** `del pos[x]`. Agar `x == last` ho to `pos[last] = i` ke baad `del` us key ko hata deta hai, jo sahi hai.',
        '## Design 2: Time Based Key-Value Store',
        '`set(key, value, timestamp)` aur `get(key, timestamp)`: wo value do jo `timestamp` ya usse **pehle ke sabse naye** set par thi. Timestamps har key ke liye **badhte hue** aate hain, isliye har key ke liye ek sorted list (times) aur ek values list rakho, aur `get` me **binary search**.',
        c(`
from bisect import bisect_right
class TimeMap:
    def __init__(self):
        self.times = {}
        self.vals = {}
    def set(self, key, value, t):
        self.times.setdefault(key, []).append(t)
        self.vals.setdefault(key, []).append(value)
    def get(self, key, t):
        if key not in self.times:
            return ""
        i = bisect_right(self.times[key], t)
        return self.vals[key][i - 1] if i else ""
tm = TimeMap()
tm.set("foo", "bar", 1)
print(tm.get("foo", 1), tm.get("foo", 3))
tm.set("foo", "bar2", 4)
print(tm.get("foo", 4), tm.get("foo", 5), repr(tm.get("foo", 0)))`),
        o('bar bar'),
        o("bar2 bar2 ''"),
        d(`
times = [1, 4]   vals = ["bar", "bar2"]
get(3): bisect_right([1, 4], 3) = 1 -> vals[0] = "bar"
get(4): bisect_right = 2 -> vals[1] = "bar2"
get(0): bisect_right = 0 -> koi value nahi -> ""
set O(1), get O(log n)
`),
        '`bisect_right` use kiya taaki **barabar timestamp** bhi shamil ho. Agar timestamps badhte hue na aayein to sorted list me `insort` lagega (insert `O(n)`).',
        '## Tradeoff kaise batao',
        '- "Mai hash map aur array dono rakh raha hoon. Space `O(n)` double, par har operation `O(1)`."',
        '- "Sorted list me insert `O(n)` hai kyunki shift hota hai. Zyada insert ho to balanced BST/SortedList."',
        '- "Lazy deletion se delete aasaan par heap/memory badh sakti hai."',
        '## Common galtiyan',
        '- Do structures me ek ko update karke doosre ko bhool jana.',
        '- Delete par index map update na karna (swap ke baad `pos[last]` badalna).',
        '- Dict ke `random.choice` ko `O(1)` maan lena (`random.choice(list(d))` `O(n)` hai).',
        '- `bisect_left` aur `bisect_right` ka galat chunav (barabar timestamp).',
        '- Complexity pehle puchna bhool jana. Tab design ka rasta hi galat chun lete hain.',
      ],
      quiz: [
        ['RandomizedSet me delete O(1) kaise?', 'Last element se swap karke pop', 'Array se del', 'List remove(x)', 'Sort karna', 'End se pop O(1) hota hai.'],
        ['RandomizedSet me dono structures kyun?', 'Hash lookup + array random access', 'Sirf memory ke liye', 'Python rule', 'Sorting ke liye', 'Dict random nahi deta, array delete tez nahi karta.'],
        ['TimeMap get me kya use hota hai?', 'Binary search (bisect_right)', 'Linear scan', 'Heap', 'DFS', 'Timestamps sorted hote hain.'],
        ['Design sawal me pehla step?', 'Operations aur unki required complexity likhna', 'Code likhna', 'Class ka naam', 'Test cases', 'Warna galat building block chun lete hain.'],
        ['Linked list me node beech se O(1) kab hata sakte hain?', 'Doubly linked list me', 'Array me', 'Heap me', 'Stack me', 'prev aur next pointers hone se.'],
        ['Sorted list me insert ki cost?', 'O(n) shifting', 'O(1)', 'O(log n)', 'O(n^2)', 'Binary search O(log n), par list me shift O(n).'],
        ['get_random ke liye dict kyun kaafi nahi?', 'Index se random access nahi, O(n)', 'Dict sorted', 'Dict slow lookup', 'Dict immutable', 'Isliye array chahiye.'],
      ],
    },
    {
      id: 'm32l2', title: 'LFU Cache: frequency buckets se O(1)', mins: 18,
      def: 'An LFU cache evicts the key used least frequently, breaking ties by evicting the least recently used among them; the O(1) design keeps a map key to value, a map key to frequency, and a map from each frequency to an insertion-ordered bucket of keys, plus a min-frequency pointer that moves up by one when the lowest bucket empties.',
      lines: [
        '## LRU vs LFU',
        d(`
LRU   sabse purane ISTEMAL wala hatao (recency)
LFU   sabse KAM baar istemal hua wala hatao (frequency); barabar frequency par LRU wala
`),
        'LRU me ek dict + doubly linked list kaafi tha. LFU me **frequency** bhi track karni hai, aur har `get/put` par frequency badhti hai. Naive tareeke (sab keys me min dhundhna) `O(n)` hain. Hume **dono operations `O(1)`** chahiye.',
        '## Teen dictionaries + ek pointer',
        d(`
vals[key]        key -> value
freq[key]        key -> kitni baar use hua
bucket[f]        f frequency wale keys, INSERTION ORDER me (pehle wala = sabse purana)
min_freq         abhi sabse chhoti frequency jo maujood hai

Python me bucket[f] ke liye OrderedDict (insertion order, pehla hatana O(1))
`),
        g({ title: 'LFU ke hisse', n: [['v', 'vals: key -> value', 0, 0, 'svc'], ['f', 'freq: key -> count', 1, 0, 'svc'], ['b', 'bucket[count] -> OrderedDict|keys, purane pehle', 2, 0, 'db'], ['m', 'min_freq pointer', 1, 1, 'hl']], e: [['v', 'f', ''], ['f', 'b', ''], ['b', 'm', 'evict yahan se']] }),
        '## Operations',
        d(`
touch(key):      freq f -> f + 1
                 bucket[f] se key hatao, bucket[f + 1] ke END me daalo
                 agar bucket[f] khaali ho gayi aur f == min_freq -> min_freq += 1

get(key):        nahi hai -> -1;  hai -> touch(key), value do

put(key, val):   key hai -> value badlo, touch(key)
                 nahi hai:
                    capacity bhar gayi -> bucket[min_freq] ka PEHLA (sabse purana) key evict
                    naya key: vals, freq = 1, bucket[1] me END par daalo, min_freq = 1
`),
        c(`
from collections import defaultdict, OrderedDict
class LFUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.vals = {}
        self.freq = {}
        self.bucket = defaultdict(OrderedDict)
        self.min_freq = 0
    def _touch(self, key):
        f = self.freq[key]
        del self.bucket[f][key]
        if not self.bucket[f]:
            del self.bucket[f]
            if self.min_freq == f:
                self.min_freq += 1
        self.freq[key] = f + 1
        self.bucket[f + 1][key] = None
    def get(self, key):
        if key not in self.vals:
            return -1
        self._touch(key)
        return self.vals[key]
    def put(self, key, value):
        if self.cap == 0:
            return
        if key in self.vals:
            self.vals[key] = value
            self._touch(key)
            return
        if len(self.vals) == self.cap:
            old, _ = self.bucket[self.min_freq].popitem(last=False)
            if not self.bucket[self.min_freq]:
                del self.bucket[self.min_freq]
            del self.vals[old]
            del self.freq[old]
        self.vals[key] = value
        self.freq[key] = 1
        self.bucket[1][key] = None
        self.min_freq = 1
c = LFUCache(2)
c.put(1, 1)
c.put(2, 2)
out = [c.get(1)]
c.put(3, 3)
out += [c.get(2), c.get(3)]
c.put(4, 4)
out += [c.get(1), c.get(3), c.get(4)]
print(out)`),
        o('[1, -1, 3, -1, 3, 4]'),
        d(`
capacity 2
put(1,1) put(2,2)     bucket[1] = {1, 2}                      min_freq 1
get(1) -> 1           1 ki freq 2:  bucket[1] = {2}, bucket[2] = {1}
put(3,3)              bhar gayi: bucket[min_freq = 1] ka pehla = 2 evict
                      bucket[1] = {3}, bucket[2] = {1}        min_freq 1
get(2) -> -1          (hat chuka)
get(3) -> 3           3 ki freq 2: bucket[1] khaali, min_freq = 2, bucket[2] = {1, 3}
put(4,4)              bhar gayi: bucket[2] ka pehla = 1 evict (barabar freq par LRU)
                      bucket[1] = {4}                          min_freq 1
get(1) -> -1   get(3) -> 3   get(4) -> 4
`),
        'Yahi LFU ki khaas baat: `1` aur `3` dono ki frequency `2` thi, to jo **pehle** use hua (`1`) wo gaya. Isiliye bucket **ordered** hai.',
        '## min_freq kab update hota hai',
        '- **`_touch` me:** agar jis bucket se key nikaali wo khaali ho gayi aur wo `min_freq` thi, to `min_freq += 1` (kyunki ab wo key `f + 1` par hai, to agli sabse chhoti `f + 1` hi hogi).',
        '- **Naya key aane par:** `min_freq = 1` (naye key ki frequency 1 hai, ye hamesha sabse chhoti hai).',
        '- **Evict ke baad:** koi alag update nahi, kyunki turant naya key `1` par aata hai.',
        '## Complexity',
        d(`
get     O(1)
put     O(1)
Space   O(capacity)   teeno dicts mil ke
Alternate: heap me (freq, time, key) rakho -> O(log n) per op, par implement karna aasaan
`),
        '## LRU se milaan',
        d(`
              LRU                       LFU
Order         recency                   frequency, tie me recency
Structures    dict + doubly linked list 3 dicts + min_freq pointer
Eviction      list ka tail              bucket[min_freq] ka pehla
Pollution     ek baar ka scan sab nikal sakta hai   bar-bar use hone wale hot keys bachte hain
Kharab        frequently-used key purani ho jaaye to nikal sakti hai   purana-par-hot key hamesha ke liye atak sakti hai (frequency decay chahiye)
`),
        '## Common galtiyan',
        '- Capacity `0` ka edge case bhool jana.',
        '- `put` me existing key ki value update par frequency na badhana.',
        '- `min_freq` ko galat jagah update karna (naye key par `1`, touch me sirf tab jab bucket khaali ho aur wohi min thi).',
        '- Bucket ke liye set use karna (order nahi, tie-break galat).',
        '- Khaali bucket delete na karna, aur `min_freq` ke bucket par `popitem` khaali bucket par chalana.',
      ],
      quiz: [
        ['LFU kis ko evict karta hai?', 'Sabse kam frequency, barabar me sabse purana', 'Sabse naya', 'Random', 'Sabse bada key', 'Frequency pehle, phir recency.'],
        ['LFU me bucket ordered kyun?', 'Barabar frequency par LRU nikalne ke liye', 'Tez hone ke liye', 'Memory ke liye', 'Sorting ke liye', 'Bucket ka pehla key sabse purana hai.'],
        ['Naya key insert hone par min_freq?', '1', 'Badhta hai', 'Same rehta', '0', 'Naye key ki freq 1 hai.'],
        ['touch me min_freq kab badhta hai?', 'Jab f wali bucket khaali ho aur f == min_freq', 'Har get par', 'Kabhi nahi', 'Har put par', 'Us key ke f + 1 par jaane se.'],
        ['LFU Cache ki get/put complexity?', 'O(1)', 'O(n)', 'O(log n)', 'O(n log n)', 'Teeno dicts me O(1) operations.'],
        ['Heap wale tareeke ki cost?', 'O(log n) per operation', 'O(1)', 'O(n)', 'O(n^2)', 'Heap me push/pop.'],
        ['LFU ki kamzori?', 'Purani par pehle hot key atak sakti hai', 'Sab keys barabar', 'Recency ignore nahi', 'Memory zero', 'Frequency decay na ho to purani heavy keys rukti hain.'],
      ],
    },
    {
      id: 'm32l3', title: 'Design ke aur sawal: SnapshotArray, HitCounter, Twitter', mins: 17,
      def: 'More design problems combine the same primitives: SnapshotArray stores only changed values per index with binary search by snapshot id, HitCounter keeps a deque of timestamps inside a sliding window, and a Twitter-style news feed merges each followed user list of recent tweets with a heap.',
      lines: [
        '## Design 1: SnapshotArray',
        'Array ke `snap()` par poora copy `O(n)` memory leta hai. Isliye har index ke liye sirf **badlav ki list** rakho: `(snap_id, value)`. `get(index, snap_id)` ke liye us list me **binary search** karo ki `snap_id` ya usse pehle ka sabse naya badlav kaun sa tha.',
        c(`
from bisect import bisect_right
class SnapshotArray:
    def __init__(self, length):
        self.snap_id = 0
        self.hist = [[(0, 0)] for _ in range(length)]
    def set(self, index, val):
        h = self.hist[index]
        if h[-1][0] == self.snap_id:
            h[-1] = (self.snap_id, val)
        else:
            h.append((self.snap_id, val))
    def snap(self):
        self.snap_id += 1
        return self.snap_id - 1
    def get(self, index, snap_id):
        h = self.hist[index]
        i = bisect_right(h, (snap_id, float("inf"))) - 1
        return h[i][1]
sa = SnapshotArray(3)
sa.set(0, 5)
a = sa.snap()
sa.set(0, 6)
b = sa.get(0, 0)
c1 = sa.snap()
d1 = sa.get(0, 1)
print(a, b, c1, d1)`),
        o('0 5 1 6'),
        d(`
Shuruat: har index ki history [(0, 0)]   (snap 0 par value 0)
set(0, 5): snap_id 0 hi chal raha hai -> hist[0] = [(0, 5)]
snap() -> 0, ab snap_id = 1
set(0, 6): snap_id 1 naya -> hist[0] = [(0, 5), (1, 6)]
get(0, 0): snap 0 tak ka sabse naya badlav (0, 5) -> 5
snap() -> 1, ab snap_id = 2
get(0, 1): snap 1 tak ka sabse naya badlav (1, 6) -> 6
`),
        'Pehla snap id `0` hai aur usme `index 0 = 5`; phir `6` set hua; `get(0, 0)` ab bhi `5` deta hai; doosra snap id `1` hai aur `get(0, 1)` `6` deta hai. **Yaad rakhne wali baat:** `set` current (abhi tak na liye gaye) snapshot id ke naam par likhta hai, aur `snap()` use "freeze" kar ke id badhata hai. `get` me `snap_id` wo hai jo `snap()` ne return kiya tha.',
        '## Design 2: HitCounter (sliding window)',
        'Pichhle `300` seconds ke hits ginne hain. Timestamps badhte aate hain, isliye ek **deque** me daalo, aur purane (window ke bahar) **aage se hata do**. Ginti = deque ki lambai.',
        c(`
from collections import deque
class HitCounter:
    def __init__(self):
        self.q = deque()
    def hit(self, t):
        self.q.append(t)
    def get_hits(self, t):
        while self.q and self.q[0] <= t - 300:
            self.q.popleft()
        return len(self.q)
hc = HitCounter()
hc.hit(1)
hc.hit(2)
hc.hit(3)
print(hc.get_hits(4))
hc.hit(300)
print(hc.get_hits(300), hc.get_hits(301))`),
        o('3'),
        o('4 3'),
        d(`
Window (t - 300, t]  : t = 300 par (0, 300] -> 1, 2, 3, 300 = 4 hits
t = 301 par (1, 301]  -> hit 1 bahar ho gaya -> 2, 3, 300 = 3 hits
Amortized O(1): har timestamp ek baar append aur ek baar pop
Bahut zyada hits par O(n) memory: ek hi second ke hits ko (second, count) pair me merge kar sakte hain
`),
        '## Design 3: Mini Twitter (news feed)',
        'Operations: `post(user, tweet)`, `follow(a, b)`, `unfollow(a, b)`, `feed(user)` = khud aur followed users ke **sabse naye 10 tweets**. Har user ke tweets time order me list me; **feed** ke liye sab followed users ki lists ka **top-10 merge**.',
        c(`
import heapq
from collections import defaultdict
class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = defaultdict(list)
        self.follows = defaultdict(set)
    def post(self, user, tweet_id):
        self.time += 1
        self.tweets[user].append((self.time, tweet_id))
    def follow(self, a, b):
        if a != b:
            self.follows[a].add(b)
    def unfollow(self, a, b):
        self.follows[a].discard(b)
    def feed(self, user):
        people = self.follows[user] | {user}
        heap = []
        for p in people:
            if self.tweets[p]:
                t, tid = self.tweets[p][-1]
                heap.append((-t, tid, p, len(self.tweets[p]) - 1))
        heapq.heapify(heap)
        res = []
        while heap and len(res) < 10:
            _, tid, p, i = heapq.heappop(heap)
            res.append(tid)
            if i > 0:
                t, tid2 = self.tweets[p][i - 1]
                heapq.heappush(heap, (-t, tid2, p, i - 1))
        return res
tw = Twitter()
tw.post(1, 5)
print(tw.feed(1))
tw.follow(1, 2)
tw.post(2, 6)
print(tw.feed(1))
tw.unfollow(1, 2)
print(tw.feed(1))`),
        o('[5]'),
        o('[6, 5]'),
        o('[5]'),
        d(`
Har user ki list me time ke saath (time, tweet_id), sabse naya END par
feed: har followed user ka SABSE NAYA tweet heap me (max-heap by time, isliye -t)
      sabse naya nikaalo, phir usi user ka agla purana heap me daalo; 10 hone tak
Time O(F + 10 log F), F = followed users ki ginti  (saare tweets merge karne se kaafi behtar)
`),
        g({ title: 'Twitter feed ka k-way merge', n: [['u1', 'User 1 ke tweets', 0, 0, 'client'], ['u2', 'User 2 ke tweets', 0, 1, 'client'], ['u3', 'User 3 ke tweets', 0, 2, 'client'], ['h', 'Max-heap by time|har user ka latest', 1, 1, 'hl'], ['f', 'Feed: top 10', 2, 1, 'db']], e: [['u1', 'h', ''], ['u2', 'h', ''], ['u3', 'h', ''], ['h', 'f', 'pop + agla push']] }),
        '## Aur design sawal jo is pattern me aate hain',
        d(`
Min Stack               dusre stack me running min  (push/pop/getMin O(1))
Max Stack               heap + lazy deletion ya doubly linked list + dict
Design Browser History  list + pointer (ya do stacks)
Logger Rate Limiter     dict message -> last time
Insert Delete GetRandom ... sorted/duplicates wale variants (ye lesson 1 jaisa)
LRU Cache               dict + doubly linked list (m4 me)
Median Finder           do heaps (m10 me)
All O(1) (inc/dec/max/min)   linked list of count-buckets + dict
`),
        '## Interview approach (yaad rakhne ko)',
        '- Pehle **API** clear karo (inputs, outputs, duplicates, capacity).',
        '- **Complexity target** poochho.',
        '- Sabse simple solution bolo, phir tarkeeb se behtar karo.',
        '- **Invariants** bolo ("pos hamesha vals ka sahi index rakhta hai").',
        '- Chhote example par chalao.',
        '## Common galtiyan',
        '- Snapshot par poora array copy karna (memory phat jati hai).',
        '- Window ki boundary galat (`<=` vs `<`), sawal ka "pichhle 300 seconds" ka matlab pakadna.',
        '- Feed me sab tweets ko sort karna (bahut slow). Merge karo.',
        '- Follow karne par khud ko follow kar lena ya feed me khud ko na shamil karna.',
        '- Concurrency/thread safety ko poochhe bina maan lena (interviewer follow-up me puchhta hai).',
      ],
      quiz: [
        ['SnapshotArray me poora copy kyun nahi?', 'Memory bahut lagti hai, sirf badlav store karte hain', 'Python rule', 'Time kam lagta', 'Copy hota hi nahi', 'Har snap par O(n) memory.'],
        ['Snapshot me value kaise nikaalte hain?', 'Index ki history me binary search', 'Linear scan', 'Heap', 'Hash only', 'snap_id ya usse pehle ka sabse naya badlav.'],
        ['HitCounter me window kaise?', 'Deque se purane timestamps pop', 'Sort har baar', 'Linked list reverse', 'Hash', 'Aage se purane hata do, len = hits.'],
        ['HitCounter ka amortized cost?', 'O(1)', 'O(n)', 'O(n log n)', 'O(log n)', 'Har timestamp ek baar append aur pop.'],
        ['Twitter feed me top 10 kaise?', 'Followed users ki lists ka heap merge', 'Sab tweets sort', 'Random', 'Sirf ek user', 'K-way merge, sirf zarurat jitna kaam.'],
        ['Min Stack ka trick?', 'Dusre stack me running min', 'Heap', 'Sorted list', 'Hash map', 'Har push par min bhi push.'],
        ['Design sawal me pehle kya pucho?', 'API aur required complexity', 'Language', 'Code kab dena hai', 'Time zone', 'Warna galat structure chunna ho sakta hai.'],
      ],
    },
  ],
};
