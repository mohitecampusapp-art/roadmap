import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

export default {
  id: 'm6',
  title: 'Hashing: O(1) lookup ka jaadu',
  blurb: 'Hash table andar se, frequency count, grouping, prefix sum + hash map aur sets ke classic sawal.',
  lessons: [
    {
      id: 'm6l1', title: 'Hash table andar se kaise kaam karta hai', mins: 13,
      def: 'A hash table maps a key through a hash function to an array index, giving average O(1) insert, lookup and delete; collisions are handled by chaining or open addressing and the table resizes as it fills.',
      lines: [
        '## Problem jo hash table solve karta hai',
        'List me naam dhoondhna O(n) hai. Agar har naam ko seedha ek **index** me badal sako to array me us index par jaakar O(1) me answer mil jaye. Ye badalne wala function hi **hash function** hai: `index = hash(key) % size`.',
        g({ title: 'Key -> hash -> index -> bucket', n: [['k', 'key "raj"', 0, 1, 'client'], ['h', 'hash(key)|% 8', 1, 1, 'lb'], ['b0', 'bucket 0', 2, 0, 'db'], ['b3', 'bucket 3: raj=21', 2, 1, 'hl'], ['b5', 'bucket 5', 2, 2, 'db']], e: [['k', 'h', ''], ['h', 'b3', 'index 3'], ['h', 'b0', '', 'd'], ['h', 'b5', '', 'd']] }),
        '## Collision: do keys ek hi index par',
        'Keys unlimited hain par array chhota, isliye kabhi na kabhi do alag keys ka index same aayega. Ye **collision** hai. Do mashhoor solutions:',
        '- **Chaining:** har bucket me ek chhoti list (ya linked list); same index wali saari entries usme jama.',
        '- **Open addressing:** index bhara ho to agla khali index dhoondo (linear probing). Python dict isi family ka hai.',
        '## Load factor aur resize',
        '**Load factor = items / buckets.** Zyada bhar jaye to chains lambi hoti hain aur O(1) bigad kar O(n) ke kareeb ho jata hai. Isliye load factor ek limit (lagbhag 0.66-0.75) paar kare to table **double size** ka banta hai aur sab keys rehash hoti hain. Ye kabhi-kabhi ka O(n) amortized O(1) bana deta hai (jaise dynamic array).',
        '## Chhota hash map khud likhte hain (chaining)',
        c(`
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
m.put(1, "a"); m.put(9, "b")           # 1 aur 9 dono ka index 1 (mod 8): collision
print(m.get(1), m.get(9), m.get(2))`),
        o('a b None'),
        '## Complexity aur limitations',
        '- Average insert/lookup/delete **O(1)**, worst case O(n) (bahut collisions).',
        '- **Order ki guarantee nahi** (Python 3.7+ me dict insertion order yaad rakhta hai, par sorted nahi). Min/max ya range queries ke liye hash table sahi nahi, tree/heap chahiye.',
        '- Keys **hashable** (immutable) honi chahiye: int, str, tuple theek; list/dict key nahi ban sakte.',
        '## Python me',
        '`dict` aur `set` hash table hain. `Counter`, `defaultdict` unke upar bane helpers hain. DSA me "pehle dekha tha kya?", "kitni baar aaya?", "iska pair mil gaya?" jaise sawal dict/set ke liye bane hain.',
        '> Interview line: "Hash table average O(1) deta hai kyunki hash function key ko seedha bucket par bhejta hai; collisions chaining ya probing se sambhalte hain aur load factor badhne par resize hota hai."',
      ],
      quiz: [
        ['Collision kya hai?', 'Do alag keys ka same bucket index aana', 'Key ka duplicate hona', 'Table ka full hona', 'Hash function ka fail hona', 'Chhote table me bahut keys map hongi to index repeat hoga.'],
        ['Chaining me collision kaise sambhalte hain?', 'Har bucket me list rakhkar', 'Purani entry delete karke', 'Table chhota karke', 'Error dekar', 'Same index wali entries ek chain me jama hoti hain.'],
        ['Load factor badhne par kya karte hain?', 'Table resize (double) aur rehash', 'Keys delete', 'Hash function band', 'Kuch nahi', 'Warna chains lambi hokar O(1) bigad jata hai.'],
        ['Hash table kis operation ke liye theek nahi?', 'Sorted order me min/max ya range query', 'Membership check', 'Frequency count', 'Lookup by key', 'Hash table order nahi rakhta.'],
        ['Dict key kya nahi ban sakti?', 'list', 'tuple of ints', 'str', 'int', 'List mutable hai, hashable nahi.'],
      ],
    },
    {
      id: 'm6l2', title: 'Frequency count aur grouping', mins: 13,
      def: 'Counting how often each item occurs with a hash map turns many O(n^2) comparisons into one O(n) pass; grouping uses a canonical key such as the sorted letters of a word.',
      lines: [
        '## Pattern 1: frequency map',
        'Jab "kaun kitni baar", "pehla unique", "most frequent" jaisa sawal ho to pehle ek pass me counts nikalo. `collections.Counter` ye ek line me karta hai.',
        c(`
from collections import Counter

def first_unique(s):
    cnt = Counter(s)
    for i, ch in enumerate(s):
        if cnt[ch] == 1:
            return i
    return -1
print(first_unique("leetcode"), first_unique("loveleetcode"), first_unique("aabb"))`),
        o('0 2 -1'),
        'Pehla pass counts ke liye, doosra pass order me pehle unique ke liye. Total O(n).',
        '## Pattern 2: group by canonical key',
        '**Group Anagrams:** saare anagrams ko ek group me karo. Anagrams ki **sorted letters** same hoti hain, to wahi key banao.',
        c(`
from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups["".join(sorted(w))].append(w)
    return list(groups.values())
print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))`),
        o("[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]"),
        'Time O(n * k log k) (k = word length). Lowercase only ho to sorted ki jagah 26-count tuple key banakar O(n * k) bhi kar sakte ho.',
        '## Pattern 3: top K frequent (bucket sort)',
        'Counts nikalo, phir "frequency ke hisaab se bucket" banao: index = frequency. Sabse bade index se utarkar K elements uthao. Heap se O(n log k), bucket se O(n).',
        c(`
from collections import Counter
def top_k(nums, k):
    cnt = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, f in cnt.items():
        buckets[f].append(x)
    out = []
    for f in range(len(buckets) - 1, 0, -1):
        for x in buckets[f]:
            out.append(x)
            if len(out) == k: return out
print(top_k([1, 1, 1, 2, 2, 3], 2))`),
        o('[1, 2]'),
        '## Pattern 4: majority element (Boyer-Moore, O(1) space)',
        'Wo element jo n/2 se zyada baar aaye. Ek candidate rakho aur count: same ho to +1, alag ho to -1, count 0 par candidate badal do. Majority wala end tak bacha rehta hai kyunki wo baaki sab ko "kaat" deta hai.',
        c(`
def majority(a):
    cand, cnt = None, 0
    for x in a:
        if cnt == 0: cand = x
        cnt += 1 if x == cand else -1
    return cand
print(majority([2, 2, 1, 1, 1, 2, 2]))`),
        o('2'),
        '> Hash map se space O(n) lagti hai. Interviewer "O(1) space me karo" bole to Boyer-Moore jaise alag trick ya sorting par socho.',
      ],
      quiz: [
        ['Group Anagrams me key kya banate hain?', 'Sorted letters', 'Word ki length', 'Pehla letter', 'Word ka hash', 'Anagrams ki sorted letters hamesha same hoti hain.'],
        ['Counter me `cnt[ch]` O(1) kyu hai?', 'Wo dict (hash table) par bana hai', 'Wo array hai', 'Wo sorted hai', 'Wo cache me hai', 'Counter dict ka subclass hai.'],
        ['Boyer-Moore voting ki space complexity?', 'O(1)', 'O(n)', 'O(log n)', 'O(n^2)', 'Sirf candidate aur count.'],
        ['Top K frequent bucket sort se kitna?', 'O(n)', 'O(n^2)', 'O(n log n) hamesha', 'O(k^2)', 'Counts O(n), buckets traverse O(n).'],
      ],
    },
    {
      id: 'm6l3', title: 'Prefix sum + hash map: subarray sum ke sawal', mins: 14,
      def: 'Combining prefix sums with a hash map counts or finds subarrays with a target sum in O(n): a subarray sums to k exactly when two prefix sums differ by k.',
      lines: [
        '## Sawal: sum k wale subarrays kitne',
        '`nums = [1, 2, 3]`, `k = 3` -> 2 (`[1,2]` aur `[3]`). Brute force O(n^2). Sliding window yaha kaam nahi karti agar negative numbers ho sakte hain.',
        '## Idea',
        'Prefix sum `P[i]` = pehle i elements ka sum. Subarray (j+1..i) ka sum = `P[i] - P[j]`. Hume `P[i] - P[j] = k`, yaani **`P[j] = P[i] - k`** wale j chahiye. Chalte-chalte dict me "ye prefix sum kitni baar dekha" rakho; har i par `P[i] - k` ka count answer me jodo.',
        c(`
def subarray_sum(nums, k):
    cnt = {0: 1}               # khali prefix (sum 0) ek baar
    s = res = 0
    for x in nums:
        s += x
        res += cnt.get(s - k, 0)
        cnt[s] = cnt.get(s, 0) + 1
    return res
print(subarray_sum([1, 2, 3], 3), subarray_sum([1, 1, 1], 2))`),
        o('2 2'),
        '## Dry run `[1,2,3]`, k=3',
        '- Shuru cnt={0:1}. x=1: s=1, s-k=-2 (nahi), cnt={0:1,1:1}.',
        '- x=2: s=3, s-k=0 (1 baar) -> res=1 (subarray [1,2]); cnt[3]=1.',
        '- x=3: s=6, s-k=3 (1 baar) -> res=2 (subarray [3]).',
        '`cnt = {0: 1}` bhoolna sabse common bug hai: isi se wo subarrays milte hain jo index 0 se shuru hote hain.',
        '## Longest subarray with sum 0',
        'Wahi prefix idea: agar do jagah prefix sum same hai to beech ka sum 0 hai. Har prefix sum ka **pehla index** yaad rakho aur lambai nikalo.',
        c(`
def longest_zero(a):
    first = {0: -1}
    s = best = 0
    for i, x in enumerate(a):
        s += x
        if s in first:
            best = max(best, i - first[s])
        else:
            first[s] = i
    return best
print(longest_zero([1, -1, 3, 2, -2, -3, 3]))`),
        o('6'),
        'Prefix sums: 1,0,3,5,3,0,3. Sum 0 pehli baar index -1 par, phir index 5 par: lambai 5-(-1)=6 (subarray `[1,-1,3,2,-2,-3]`).',
        '## Variation: 0/1 ka barabar count',
        '0 ko -1 maan lo; ab "equal 0 aur 1" ka matlab "sum 0" hai, aur wahi longest_zero chalega.',
        '## Two Sum yaad karo',
        'Two Sum bhi isi family ka hai: dict me "pehle dekhe values" rakhkar `target - x` dhoondhna. Hash map = "pichhli jaankari ko O(1) me poochna".',
        '> Pattern name: **prefix sum + hash map**. Jab subarray sum ka sawal ho aur negative numbers ho sakte hain to sliding window ke bajay ye socho.',
      ],
      quiz: [
        ['`cnt = {0: 1}` kyu zaroori hai?', 'Index 0 se shuru hone wale subarrays count karne ke liye', 'Dict khali na rahe', 'Memory bachane ke liye', 'Sorting ke liye', 'Khali prefix ka sum 0 hota hai; uske bina pehle elements wale subarray miss ho jate hain.'],
        ['Subarray sum k par hum dict me kya dhoondte hain?', 'prefix_sum - k', 'prefix_sum + k', 'k * prefix_sum', 'Sirf k', 'P[i] - P[j] = k se P[j] = P[i] - k.'],
        ['Negative numbers ho to subarray-sum-k ke liye?', 'Prefix sum + hash map', 'Sliding window', 'Binary search', 'Two pointers on unsorted', 'Window ka shrink/expand logic negatives me toot jata hai.'],
        ['`subarray_sum` ki complexity?', 'O(n) time, O(n) space', 'O(n^2) time', 'O(n log n)', 'O(1) space', 'Ek pass, dict me n tak entries.'],
      ],
    },
    {
      id: 'm6l4', title: 'Sets aur design: longest consecutive, happy number', mins: 11,
      def: 'A hash set gives O(1) membership checks, which turns problems such as longest consecutive sequence and cycle detection in number sequences into linear-time solutions.',
      lines: [
        '## Set kab',
        'Jab sirf "hai ya nahi" poochna ho (value nahi chahiye), set use karo. Duplicates hatana, intersection, aur visited track karna sab set ke kaam hain.',
        c(`
a = [1, 2, 2, 3, 3, 3]
print(len(a) != len(set(a)))                 # contains duplicate
print(set([1, 2, 3]) & set([2, 3, 4]))       # intersection
print(sorted(set([1, 2, 3]) - set([2])))     # difference`),
        o('True\n{2, 3}\n[1, 3]'),
        '## Longest consecutive sequence (O(n))',
        '`[100, 4, 200, 1, 3, 2]` -> 4 (`1,2,3,4`). Sort karne se O(n log n) hota hai. O(n) trick: saare numbers set me rakho. Sirf **sequence ke shuruaati number** se ginti shuru karo (jiska `x-1` set me nahi hai), phir aage badhte jao.',
        c(`
def longest_consec(a):
    s = set(a)
    best = 0
    for x in s:
        if x - 1 not in s:            # x sequence ka start hai
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best
print(longest_consec([100, 4, 200, 1, 3, 2]))`),
        o('4'),
        'Andar while dekhkar O(n^2) mat samajhna: har number sirf ek hi sequence ka hissa hai aur sirf start se hi ginti shuru hoti hai, to total kaam O(n).',
        '## Happy number: cycle detection with set',
        'Number ke digits ke squares ka sum baar-baar lo. Agar 1 mil jaye to happy, agar koi number dobara aaye (cycle) to nahi. Visited set se cycle pakad lete hain.',
        c(`
def happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1
print(happy(19), happy(2))`),
        o('True False'),
        '`19 -> 82 -> 68 -> 100 -> 1`. Ye sequence ka cycle detect karna wahi idea hai jo linked list me fast-slow se kiya tha, yaha set se.',
        '## Design: hash set se visited / dedupe',
        '- Web crawler me visited URLs ka set.',
        '- Stream me duplicates filter.',
        '- BFS/DFS me visited set (module 11).',
        '## Hashing ke limits',
        'Memory O(n) lagti hai. Order nahi milta. Bahut bade data me **Bloom filter** (approximate set) use hota hai. Aur "closest/ range / sorted" sawal ke liye tree ya sorting chahiye.',
      ],
      quiz: [
        ['Longest consecutive sequence me gintee kahan se shuru karte hain?', 'Jis number ka x-1 set me nahi hai', 'Har number se', 'Sabse bade se', 'Random se', 'Sirf start se shuru karne par har number ek baar hi process hota hai.'],
        ['Is solution ki complexity?', 'O(n)', 'O(n^2)', 'O(n log n)', 'O(log n)', 'Har number zyada se zyada ek baar chain me gina jata hai.'],
        ['Happy number me cycle kaise pakadte hain?', 'Visited set se', 'Sorting se', 'Binary search se', 'Recursion se', 'Koi value dobara aaye to cycle hai.'],
        ['Set kis cheez ke liye nahi hai?', 'Sorted order maintain karna', 'Duplicates hatana', 'Membership', 'Intersection', 'Set unordered hota hai.'],
      ],
    },
  ],
};
