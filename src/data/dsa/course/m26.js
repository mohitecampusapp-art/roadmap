import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm26',
  title: 'Sorting ke extras: counting, bucket, radix, shell, Tim, external',
  blurb: 'Comparison sorting ki limit, usse tez non-comparison sorts, aur real systems me chalne wale sorts.',
  lessons: [
    {
      id: 'm26l1', title: 'Introduction to Sorting: stability, in-place aur n log n ki seema', mins: 13,
      def: 'Sorting arranges items in a defined order; algorithms are compared by time complexity, extra space, whether they sort in place, and stability (equal keys keep their original relative order), and any comparison-based sort needs at least about n log n comparisons in the worst case, which only non-comparison sorts such as counting and radix can beat.',
      lines: [
        '## Sorting kyun itni important hai',
        'Sorted data par binary search, two pointers, duplicates dhundhna, merge intervals aur bahut se sawal aasaan ho jaate hain. Interview me aksar pehla step hi "pehle sort kar lo" hota hai. Isliye sorting ke **properties** samajhna zaroori hai, sirf code yaad karna nahi.',
        '## Chaar cheezein jo har sort me dekho',
        d(`
Property        Matlab
--------------  ----------------------------------------------------------
Time            average aur worst case me kitne steps
Extra space     input ke alawa kitni memory (O(1), O(log n), O(n))
In-place        kya wahi array ke andar sort hota hai (extra array nahi)
Stable          barabar keys ka original order bacha rehta hai ya nahi
`),
        '## Stability, ek example se',
        'Maan lo log pehle naam se sorted hain aur ab **age se** sort karna hai. Stable sort me same age wale log naam ke order me hi rahenge. Unstable me kuch bhi ho sakta hai.',
        c(`
people = [("Ravi", 25), ("Amit", 30), ("Neha", 25), ("Sita", 30)]
print(sorted(people, key=lambda p: p[1]))
words = ["pear", "fig", "apple", "kiwi", "date"]
print(sorted(words, key=len))`),
        o("[('Ravi', 25), ('Neha', 25), ('Amit', 30), ('Sita', 30)]"),
        o("['fig', 'pear', 'kiwi', 'date', 'apple']"),
        'Python ka `sorted` aur `list.sort` **stable** hain: `Ravi` `Neha` se pehle hi rahega (dono 25), aur `pear, kiwi, date` (sab lambai 4) apne original order me. Isi wajah se **multi-key sort** karna aasaan hai: pehle chhote key se sort, phir bade key se (stable hone ki wajah se pehla order bacha rehta hai).',
        '## Comparison sorts ki seema: n log n',
        'Merge, quick, heap sort sab sirf **do elements ko compare** karke kaam chalate hain. `n` elements ki `n!` alag-alag arrangements hain. Har comparison ek haan/na deta hai, yaani possibilities ko lagbhag aadha karta hai. Sahi arrangement tak pahunchne ke liye kam se kam `log2(n!)` comparisons chahiye, aur `log2(n!)` lagbhag `n log n` hota hai.',
        d(`
n = 3 : 3! = 6 arrangements   -> kam se kam ceil(log2 6) = 3 comparisons
n = 8 : 8! = 40320            -> kam se kam ceil(log2 40320) = 16 comparisons
n = 1000: log2(1000!) ~ 8530 comparisons ~ n log n

Decision tree: har node ek comparison, har leaf ek arrangement.
Leaves >= n!  =>  height >= log2(n!)  =>  worst case Omega(n log n)
`),
        'Matlab koi bhi **comparison-based** sort worst case me `O(n log n)` se behtar nahi ho sakta. Agar isse tez chahiye to comparison chhodna padega: **counting, bucket, radix** keys ki value ya digits ka seedha istemal karte hain, isliye ye `O(n)` ke paas pahunch sakte hain, par input par shart lagti hai (chhoti range, integers, ya uniform distribution).',
        g({ title: 'Sorting algorithms ke do parivaar', n: [['s', 'Sorting', 1, 0, 'client'], ['c', 'Comparison based|merge, quick, heap, insertion|best O(n log n)', 0, 1, 'svc'], ['n', 'Non-comparison|counting, bucket, radix|O(n + k) shart ke saath', 2, 1, 'hl'], ['l', 'Lower bound Omega(n log n)', 0, 2, 'ext'], ['k', 'Range / digits par depend', 2, 2, 'db']], e: [['s', 'c', ''], ['s', 'n', ''], ['c', 'l', ''], ['n', 'k', '']] }),
        '## Saare sorts ek table me',
        d(`
Sort        Best        Average     Worst       Space     Stable   In-place
----------  ----------  ----------  ----------  --------  -------  --------
Bubble      O(n)        O(n^2)      O(n^2)      O(1)      haan     haan
Selection   O(n^2)      O(n^2)      O(n^2)      O(1)      nahi     haan
Insertion   O(n)        O(n^2)      O(n^2)      O(1)      haan     haan
Merge       O(n log n)  O(n log n)  O(n log n)  O(n)      haan     nahi
Quick       O(n log n)  O(n log n)  O(n^2)      O(log n)  nahi     haan
Heap        O(n log n)  O(n log n)  O(n log n)  O(1)      nahi     haan
Shell       O(n log n)  gap par     O(n^2)      O(1)      nahi     haan
Counting    O(n + k)    O(n + k)    O(n + k)    O(k)      haan     nahi
Bucket      O(n + k)    O(n + k)    O(n^2)      O(n + k)  haan     nahi
Radix       O(d(n+b))   O(d(n+b))   O(d(n+b))   O(n + b)  haan     nahi
Tim         O(n)        O(n log n)  O(n log n)  O(n)      haan     nahi
`),
        '## Kaun sa sort kab',
        '- **Almost sorted ya chhota array:** insertion sort (ya Tim sort jo khud ye karta hai).',
        '- **Stable chahiye, worst case guarantee:** merge sort.',
        '- **Memory kam, average tez:** quick sort ya heap sort.',
        '- **Integers ki chhoti range (marks, age, characters):** counting sort.',
        '- **Uniformly spread decimals:** bucket sort.',
        '- **Bahut saare fixed-length integers/strings:** radix sort.',
        '- **Data RAM me nahi aata:** external merge sort.',
        '- **Roz ka code:** language ka built-in sort (`sorted`), wo already Tim sort hai.',
        '## Interview me yaad rakhne wali baatein',
        '- "Kya ye in-place hai? Stable hai?" ye follow-up sawal aate hain.',
        '- "n log n se tez ho sakta hai?" ka jawab: haan, par comparison chhodkar aur shart ke saath.',
        '- Pehle built-in sort use karo; custom sort tab likho jab sawal khud maange.',
        '## Common galtiyan',
        '- Stable aur in-place ko ek hi cheez samajhna. Dono alag properties hain.',
        '- `sort()` ke baad original order chahiye to copy lena bhool jana.',
        '- Comparator me inconsistent logic (`a <= b` aur `b <= a` dono true) likhna.',
        '- Counting sort ko hamesha O(n) maan lena jab range `k` bahut badi ho.',
      ],
      quiz: [
        ['Stable sort kya hota hai?', 'Barabar keys ka original order bacha rehta hai', 'Hamesha O(n) chalta hai', 'Extra memory nahi leta', 'Sirf integers sort karta hai', 'Same key wale elements ka relative order nahi badalta.'],
        ['Comparison sort ki worst case lower bound?', 'Omega(n log n)', 'Omega(n)', 'Omega(n^2)', 'Omega(log n)', 'n! arrangements ko log2(n!) ~ n log n comparisons chahiye.'],
        ['Python ka sorted() kaisa hai?', 'Stable (Tim sort)', 'Unstable quick sort', 'Heap sort', 'Counting sort', 'CPython Tim sort use karta hai, jo stable hai.'],
        ['In-place ka matlab?', 'Extra array ki zaroorat nahi (O(1) ya bahut kam space)', 'Stable hona', 'Sirf sorted input par kaam', 'Recursion ka na hona', 'Wahi array ke andar swap karke sort.'],
        ['Kaun sa sort comparison-based nahi hai?', 'Counting sort', 'Merge sort', 'Heap sort', 'Quick sort', 'Counting keys ki value se index banata hai, compare nahi karta.'],
        ['Multi-key sort me stable sort ka faayda?', 'Pehle chhote key se sort karke bade key se sort karne par pehla order bacha rehta hai', 'Sort tez ho jata hai', 'Memory ghat-ti hai', 'Duplicates hat jaate hain', 'Barabar bade keys ke andar chhota key order bacha rehta hai.'],
        ['Almost sorted chhote array ke liye sabse achha?', 'Insertion sort', 'Selection sort', 'Heap sort', 'Radix sort', 'Almost sorted par insertion sort lagbhag O(n) hota hai.'],
      ],
    },
    {
      id: 'm26l2', title: 'Counting Sort: ginti se O(n + k) sorting', mins: 14,
      def: 'Counting sort sorts integers from a small range 0..k by counting how many times each value occurs, turning the counts into prefix sums that give each value its final position, and placing elements from right to left so the sort is stable, in O(n + k) time and O(n + k) space.',
      lines: [
        '## Idea: compare mat karo, ginti karo',
        'Maan lo array me numbers `0` se `8` ke beech hain. Har value kitni baar aayi, ye ginti ek `count` array me rakh lo. Phir `count` ko left se right padho aur har value utni baar likh do. Sorting ho gayi, bina ek bhi comparison ke.',
        c(`
def counting_simple(a):
    cnt = [0] * (max(a) + 1)
    for x in a:
        cnt[x] += 1
    out = []
    for v, k in enumerate(cnt):
        out.extend([v] * k)
    return out
print(counting_simple([4, 2, 2, 8, 3, 3, 1]))`),
        o('[1, 2, 2, 3, 3, 4, 8]'),
        d(`
a   = [4, 2, 2, 8, 3, 3, 1]
cnt = [0, 1, 2, 2, 1, 0, 0, 0, 1]     (index = value)
        0  1  2  3  4  5  6  7  8
Padho: 1 ek baar, 2 do baar, 3 do baar, 4 ek baar, 8 ek baar
out = [1, 2, 2, 3, 3, 4, 8]
`),
        'Ye version sirf **plain numbers** ke liye theek hai. Agar elements records hain (jaise `(marks, naam)`) to naam bhi saath chalna chahiye. Uske liye **stable version** chahiye.',
        '## Stable counting sort: prefix sums',
        'Count ko **prefix sum** me badlo: `pre[v]` = kitne elements `<= v` hain. Matlab value `v` ka **aakhri** slot `pre[v] - 1` hai. Ab input ko **right se left** padho, har element ko uski jagah par rakho aur `pre[v]` ghatao. Right se isliye ki barabar elements ka original order bacha rahe.',
        c(`
def counting_sort(a):
    if not a:
        return []
    cnt = [0] * (max(a) + 1)
    for x in a:
        cnt[x] += 1
    for v in range(1, len(cnt)):
        cnt[v] += cnt[v - 1]
    out = [0] * len(a)
    for x in reversed(a):
        cnt[x] -= 1
        out[cnt[x]] = x
    return out
print(counting_sort([4, 2, 2, 8, 3, 3, 1]))`),
        o('[1, 2, 2, 3, 3, 4, 8]'),
        d(`
a   = [4, 2, 2, 8, 3, 3, 1]
cnt = [0, 1, 2, 2, 1, 0, 0, 0, 1]
pre = [0, 1, 3, 5, 6, 6, 6, 6, 7]     (pre[v] = kitne elements <= v)

Value 3 ke slots: pre[3] = 5 -> index 3 aur 4 par (do 3 hain)
Right se padho: aakhri 3 -> index 4, uske pehle wala 3 -> index 3 (order bacha)
Isi tarah 2 -> index 1, 2 ; 1 -> index 0 ; 4 -> index 5 ; 8 -> index 6
`),
        g({ title: 'Counting sort ke teen pass', n: [['a', 'Input array', 0, 0, 'client'], ['b', 'Pass 1: cnt[v] += 1', 1, 0, 'svc'], ['c', 'Pass 2: prefix sum|pre[v] = elements <= v', 2, 0, 'hl'], ['d', 'Pass 3: right se padho|out[pre[v]-1] = v', 3, 0, 'db'], ['e', 'Sorted + stable', 3, 1, 'ext']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', ''], ['d', 'e', '']] }),
        '## Negative numbers',
        'Minimum se **offset** karo: `x - lo` index banega. Baad me wapas `+ lo`.',
        c(`
def counting_sort_neg(a):
    if not a:
        return []
    lo, hi = min(a), max(a)
    cnt = [0] * (hi - lo + 1)
    for x in a:
        cnt[x - lo] += 1
    out = []
    for i, k in enumerate(cnt):
        out.extend([i + lo] * k)
    return out
print(counting_sort_neg([-2, 3, -2, 0]))`),
        o('[-2, -2, 0, 3]'),
        '## Complexity',
        d(`
Time    O(n + k)   n = elements ki ginti, k = value ki range (max - min + 1)
Space   O(n + k)   count array + output
Stable  haan (right se placement)
In-place nahi

Kab achha: k chhota (k = O(n)).    Kab bura: k = 10^9 aur n = 100 -> 10^9 array bana do.
`),
        '## Kahan use hota hai',
        '- Marks (0-100), age (0-120), letters (26 ya 256 values).',
        '- **Radix sort ka building block** (agla lessons me).',
        '- Strings me character frequency (anagram, "sort characters by frequency").',
        '## Use: Sort Colors (0, 1, 2)',
        'Teen hi values hain, to counting sort ya Dutch National Flag dono chalte hain. Counting sort do pass leta hai.',
        c(`
def sort_colors(a):
    cnt = [0, 0, 0]
    for x in a:
        cnt[x] += 1
    i = 0
    for v in range(3):
        for _ in range(cnt[v]):
            a[i] = v
            i += 1
    return a
print(sort_colors([2, 0, 2, 1, 1, 0]))`),
        o('[0, 0, 1, 1, 2, 2]'),
        '## Common galtiyan',
        '- Left se padhna stable version me. Barabar elements ka order ulta ho jata hai.',
        '- Count array ka size `max` rakhna jab max ka index chahiye (`max + 1` chahiye).',
        '- Negative values par seedha `cnt[x]` (negative index Python me alag jagah jaata hai).',
        '- Bahut badi range par counting sort lagana.',
        '- Float values par lagana. Counting sort sirf integers (ya integers me map hone wale keys) ke liye hai.',
      ],
      quiz: [
        ['Counting sort ki complexity?', 'O(n + k)', 'O(n log n)', 'O(n^2)', 'O(k^2)', 'n elements aur k range, dono ek-ek baar.'],
        ['Stable banane ke liye input kis taraf se padhte hain?', 'Right se left', 'Left se right', 'Beech se', 'Random', 'Taaki barabar elements apna original order rakhein.'],
        ['pre[v] kya batata hai?', 'Kitne elements v ke barabar ya chhote hain', 'Value v ka pehla index', 'Max value', 'v ki ginti', 'Prefix sum: yahi v ke aakhri slot ka (pre[v] - 1) pata deta hai.'],
        ['Negative numbers kaise handle karte hain?', 'Min se offset karke index banate hain', 'Absolute value lete hain', 'Nahi ho sakte', 'Pehle reverse karte hain', 'index = x - min.'],
        ['Counting sort kab buri hai?', 'Jab range k bahut badi ho', 'Jab n chhota ho', 'Jab array sorted ho', 'Jab duplicates hon', 'Memory aur time O(k) ho jata hai.'],
        ['Counting sort comparison-based hai?', 'Nahi', 'Haan', 'Sirf negative par', 'Sirf stable me', 'Ye keys ko seedha index banata hai, compare nahi karta.'],
        ['Radix sort me counting sort kyun use hota hai?', 'Har digit par stable sort chahiye aur digit range chhoti (0-9) hai', 'Kyunki ye in-place hai', 'Ye comparison karta hai', 'Ye floats sort karta hai', 'Digit range k = 10 chhoti, aur stable hona zaroori.'],
      ],
    },
    {
      id: 'm26l3', title: 'Bucket Sort: baant ke sort karo', mins: 13,
      def: 'Bucket sort spreads n values from a known range (typically uniform in [0, 1)) into about n buckets by a mapping function, sorts each small bucket (usually with insertion sort) and concatenates the buckets, giving O(n + k) expected time when the data is evenly distributed and O(n^2) in the worst case when everything lands in one bucket.',
      lines: [
        '## Idea',
        'Divide and conquer ka ek simple roop: elements ko **baalti (bucket)** me baant do jaise unki value ki range ke hisse, har baalti ko alag sort karo, phir baalti ek ke baad ek jod do. Agar data barabar phaila hai to har baalti me bahut kam elements aate hain, aur chhoti sorting sasti hoti hai.',
        d(`
Values [0, 1) me, n = 10 -> 10 buckets: bucket i = [i/10, (i+1)/10)
bucket index = floor(x * n)

0.78 -> 7     0.17 -> 1     0.39 -> 3     0.26 -> 2     0.72 -> 7
0.94 -> 9     0.21 -> 2     0.12 -> 1     0.23 -> 2     0.68 -> 6
`),
        c(`
def bucket_sort(a):
    n = len(a)
    buckets = [[] for _ in range(n)]
    for x in a:
        buckets[int(x * n)].append(x)
    out = []
    for b in buckets:
        out.extend(sorted(b))
    return out
data = [0.78, 0.17, 0.39, 0.26, 0.72, 0.94, 0.21, 0.12, 0.23, 0.68]
print(bucket_sort(data))`),
        o('[0.12, 0.17, 0.21, 0.23, 0.26, 0.39, 0.68, 0.72, 0.78, 0.94]'),
        d(`
Bharne ke baad buckets (index: elements)
 0: []
 1: [0.17, 0.12]
 2: [0.26, 0.21, 0.23]
 3: [0.39]
 4: []
 5: []
 6: [0.68]
 7: [0.78, 0.72]
 8: []
 9: [0.94]
Har bucket ko sort karo, phir 0 se 9 tak jodo -> sorted array
`),
        g({ title: 'Bucket sort ka flow', n: [['a', 'Input floats [0,1)', 0, 0, 'client'], ['m', 'Mapping|bucket = floor(x * n)', 1, 0, 'svc'], ['b', 'n buckets', 2, 0, 'hl'], ['s', 'Har bucket alag sort|insertion sort', 3, 0, 'db'], ['j', 'Buckets jodo', 3, 1, 'ext']], e: [['a', 'm', ''], ['m', 'b', ''], ['b', 's', ''], ['s', 'j', '']] }),
        '## Complexity',
        d(`
Expected   O(n + k)    data uniform ho to har bucket me ~1 element
Worst      O(n^2)      sab elements ek hi bucket me (aur us bucket ki sort O(m^2))
           O(n log n)  agar bucket ko merge sort se sort karo to worst case bhi
Space      O(n + k)
Stable     haan, agar bucket ki sort stable ho aur order se append karo
`),
        'Chalaki ye hai ki **mapping function monotonic ho**: chhoti value ka bucket index kabhi bade value ke bucket se bada na ho. Tabhi baalti jodne se sorted order milta hai.',
        '## Non-[0,1) data ke liye',
        'Range `[lo, hi]` ho to `idx = (x - lo) * n // (hi - lo + 1)` jaise formula se map karo. Integers ke liye bucket ka size `width` rakh sakte ho: `idx = (x - lo) // width`.',
        c(`
def bucket_sort_int(a, width=10):
    if not a:
        return []
    lo = min(a)
    nb = (max(a) - lo) // width + 1
    buckets = [[] for _ in range(nb)]
    for x in a:
        buckets[(x - lo) // width].append(x)
    out = []
    for b in buckets:
        out.extend(sorted(b))
    return out
print(bucket_sort_int([29, 5, 41, 7, 18, 33, 2, 25]))`),
        o('[2, 5, 7, 18, 25, 29, 33, 41]'),
        '## Counting vs Bucket vs Radix',
        d(`
Counting   har distinct value ka apna slot       range chhoti ho
Bucket     value ki range ke hisse               data uniform ho
Radix      digit-by-digit stable sort            digits kam hon
`),
        '## Interview me kahan: Top K Frequent Elements',
        'Frequency se bucket sort: `buckets[f]` me wo elements jinki frequency `f` hai. Upar se `k` elements uthao. Heap `O(n log k)` deta hai, bucket approach `O(n)`.',
        c(`
def top_k_frequent(nums, k):
    freq = {}
    for x in nums:
        freq[x] = freq.get(x, 0) + 1
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, f in freq.items():
        buckets[f].append(x)
    out = []
    for f in range(len(buckets) - 1, 0, -1):
        for x in buckets[f]:
            out.append(x)
            if len(out) == k:
                return out
    return out
print(top_k_frequent([1, 1, 1, 2, 2, 3], 2))`),
        o('[1, 2]'),
        'Frequency kabhi `n` se zyada nahi ho sakti, isliye `n + 1` buckets kaafi hain. Ye bhi pigeonhole jaisa chhota trick hai: "index hi key" wala idea counting sort jaisa.',
        '## Common galtiyan',
        '- Bucket ki ginti `n` rakhna par mapping me `x == 1.0` ka index `n` ban jana (out of range). Range `[0, 1)` honi chahiye.',
        '- Skewed data (sab elements ek paas) par bucket sort lagana. Tab ye `O(n^2)` ke paas ho jata hai.',
        '- Non-monotonic mapping (jaise `x % n`) lagana. Output sorted nahi hoga.',
        '- Bucket ke andar bahut bada sort (jaise bubble sort) lagana.',
        '- Negative values ke liye offset bhool jana.',
      ],
      quiz: [
        ['Bucket sort kab best chalta hai?', 'Data uniformly distributed ho', 'Data sorted ho', 'Sab elements barabar hon', 'Range bahut badi ho', 'Har bucket me ~1 element aate hain.'],
        ['Bucket sort ki worst case?', 'O(n^2) (sab ek bucket me)', 'O(n)', 'O(log n)', 'O(n log n) hamesha', 'Tab andar ki sorting poori n par ho jati hai.'],
        ['Mapping function ke liye zaroori shart?', 'Monotonic (chhoti value ka bucket bade se peeche na ho)', 'Random hona', 'Modulo hona', 'Hash hona', 'Warna buckets jodne par sorted order nahi milta.'],
        ['[0, 1) floats ke liye n buckets me index?', 'floor(x * n)', 'x % n', 'n - x', 'x + n', 'x * n ka floor, 0 se n - 1 tak.'],
        ['Top K Frequent me bucket kis par index hota hai?', 'Frequency par', 'Value par', 'Insertion order par', 'Hash par', 'buckets[f] me frequency f wale elements.'],
        ['Bucket sort ki expected complexity (uniform)?', 'O(n + k)', 'O(n^2)', 'O(log n)', 'O(n^3)', 'Bucket chhote hone se andar ki sort sasti hoti hai.'],
        ['Bucket sort stable kab hota hai?', 'Jab bucket ki sort stable ho aur order se append karo', 'Kabhi nahi', 'Hamesha', 'Sirf floats par', 'Dono steps order preserve karte hon to.'],
      ],
    },
    {
      id: 'm26l4', title: 'Radix Sort: digit-by-digit stable sort', mins: 15,
      def: 'LSD radix sort sorts non-negative integers by processing digits from least significant to most significant, using a stable sort such as counting sort on each digit, which takes O(d x (n + b)) time for d digits in base b and is correct because stability preserves the order established by the earlier, lower digits.',
      lines: [
        '## Idea',
        'Numbers ko ek saath compare karne ki jagah **ek digit** par sort karo. Sabse chhote (ones) digit se shuru karo, phir tens, phir hundreds... Har round me **stable** sort use karo. Aakhri round ke baad poora array sorted hota hai.',
        d(`
a = [170, 45, 75, 90, 802, 24, 2, 66]

ones digit par stable sort:
   [170, 90, 802, 2, 24, 45, 75, 66]
tens digit par stable sort:
   [802, 2, 24, 45, 66, 170, 75, 90]
hundreds digit par stable sort:
   [2, 24, 45, 66, 75, 90, 170, 802]   <- sorted
`),
        '## Ye kaam kyun karta hai',
        'Mano last round (hundreds) par `170` aur `75` dono compare ho rahe hain. Hundreds digit alag hai (1 aur 0), to seedha order ban jata hai. Agar dono ke hundreds barabar hote (jaise `24` aur `2`, dono 0) to **stable** sort unka order nahi badlega, aur wo order pehle ke rounds (tens, ones) se aaya tha jo already sahi hai. Yahi stable hone ki zaroorat hai: **pichhle rounds ki mehnat bachi rehti hai**.',
        '## Code (LSD, counting sort per digit)',
        c(`
def counting_by_digit(a, exp):
    cnt = [0] * 10
    for x in a:
        cnt[(x // exp) % 10] += 1
    for d in range(1, 10):
        cnt[d] += cnt[d - 1]
    out = [0] * len(a)
    for x in reversed(a):
        d = (x // exp) % 10
        cnt[d] -= 1
        out[cnt[d]] = x
    return out

def radix_sort(a):
    if not a:
        return a
    exp = 1
    while max(a) // exp > 0:
        a = counting_by_digit(a, exp)
        exp *= 10
    return a
print(radix_sort([170, 45, 75, 90, 802, 24, 2, 66]))`),
        o('[2, 24, 45, 66, 75, 90, 170, 802]'),
        g({ title: 'Radix sort ke rounds', n: [['a', 'Input', 0, 0, 'client'], ['r1', 'Round 1: ones digit|stable', 1, 0, 'svc'], ['r2', 'Round 2: tens digit|stable', 2, 0, 'svc'], ['r3', 'Round 3: hundreds digit|stable', 3, 0, 'svc'], ['o', 'Sorted', 3, 1, 'db']], e: [['a', 'r1', ''], ['r1', 'r2', ''], ['r2', 'r3', ''], ['r3', 'o', '']] }),
        '## Complexity',
        d(`
d = max number ke digits,  b = base (yahan 10)
Time    O(d x (n + b))     d rounds, har round counting sort O(n + b)
Space   O(n + b)
Stable  haan
Example: n = 10^6 numbers, har ek <= 10^9 (d = 10) -> ~10^7 steps, jabki n log n ~ 2 x 10^7
Bada base (jaise 256) lene se rounds ghat jaate hain (d kam), par b badh jata hai.
`),
        'Jab `d` chhota aur constant ho (jaise 32-bit integers, `d = 4` bytes ke saath base 256), radix sort **effectively linear** hota hai. Par agar numbers bahut bade hon (`d ~ log n`), to ye `n log n` ke barabar ho jata hai aur fayda khatam.',
        '## LSD vs MSD',
        d(`
LSD (least significant digit first)     seedha, stable counting sort, fixed-length ke liye
MSD (most significant digit first)      recursive, buckets me baant ke har bucket ko aage sort
                                         variable-length strings ke liye achha (dictionary order)
`),
        '## Negative numbers',
        'Negative ko do hisson me baanto: negative ko abs karke sort, phir ulta aur negative laga ke, non-negative alag; phir do sorted lists jodo. Ya sab me `min` ka offset jodo (agar range bahut badi na ho).',
        c(`
def radix_signed(a):
    neg = [-x for x in a if x < 0]
    pos = [x for x in a if x >= 0]
    neg = radix_sort(neg)
    return [-x for x in reversed(neg)] + radix_sort(pos)
print(radix_signed([3, -1, -20, 0, 15, -7]))`),
        o('[-20, -7, -1, 0, 3, 15]'),
        '## Use: Maximum Gap',
        'Sorted array me padosiyon ke beech ka sabse bada gap `O(n)` me chahiye. Radix sort karke ek pass me padosi differences dekho. (Bucket/pigeonhole se bhi hota hai, par radix zyada seedha hai.)',
        c(`
def max_gap(a):
    if len(a) < 2:
        return 0
    s = radix_sort(a)
    return max(s[i + 1] - s[i] for i in range(len(s) - 1))
print(max_gap([3, 6, 9, 1]), max_gap([10]))`),
        o('3 0'),
        'Sorted: `[1, 3, 6, 9]`, gaps 2, 3, 3, to max 3.',
        '## Common galtiyan',
        '- Counting step me stable na rakhna (left se padhna). Sort galat ho jata hai, kyunki pichhle rounds ka order toot jata hai.',
        '- Loop condition `max(a) // exp > 0` ki jagah rounds ki ginti galat rakhna.',
        '- Negative numbers par seedha digit nikalna.',
        '- Har round me `max(a)` dobara nikalna (chhota overhead, ek baar nikalo).',
        '- Strings of different length ko pad kiye bina LSD karna.',
      ],
      quiz: [
        ['LSD radix sort kis digit se shuru hota hai?', 'Sabse chhote (ones)', 'Sabse bade', 'Beech wale se', 'Random', 'Least Significant Digit first.'],
        ['Har round me stable sort kyun?', 'Pichhle rounds ka order bacha rahe', 'Memory bachane ke liye', 'Tez hone ke liye', 'Negative numbers ke liye', 'Barabar digit wale elements ka order pichhle digits se bana hota hai.'],
        ['Radix sort ki complexity?', 'O(d x (n + b))', 'O(n^2)', 'O(n log n) hamesha', 'O(d)', 'd rounds, har round O(n + b).'],
        ['Radix sort me har digit par kya use hota hai?', 'Counting sort (stable)', 'Quick sort', 'Heap sort', 'Binary search', 'Digit range chhoti hone se counting sort bilkul fit hai.'],
        ['170 aur 75 me hundreds round ka result?', '75 pehle, 170 baad me', '170 pehle', 'Barabar hain', 'Order undefined', 'Hundreds digit 0 vs 1.'],
        ['Radix sort kab fayda nahi deta?', 'Jab digits d ~ log n ho jaayein', 'Jab n chhota ho', 'Jab array sorted ho', 'Jab duplicates hon', 'Tab complexity n log n ke barabar ho jati hai.'],
        ['Variable-length strings ke liye kaun sa radix?', 'MSD radix', 'LSD hamesha', 'Counting sort', 'Bubble sort', 'MSD dictionary order me bucket-wise recurse karta hai.'],
      ],
    },
    {
      id: 'm26l5', title: 'Shell Sort: gap wala insertion sort', mins: 12,
      def: 'Shell sort generalises insertion sort by first sorting elements that are a gap apart, then shrinking the gap down to 1, so that far-apart elements travel long distances in few moves and the final insertion-sort pass (gap 1) runs on an almost sorted array; time depends on the gap sequence, around O(n^2) for the simple halving gaps and about O(n^1.5) or better for good sequences.',
      lines: [
        '## Insertion sort ki kamzori',
        'Insertion sort har element ko ek-ek jagah khiska ke sahi jagah par lata hai. Agar chhota element array ke **aakhir me** pada ho aur use shuru me jana ho to `n` khiskav lagte hain. Isse `O(n^2)` aata hai.',
        'Shell sort ka idea (Donald Shell, 1959): pehle **door-door** ke elements ko sort karo (gap `g`), jisse chhote elements jaldi aage aa jaate hain, phir gap ghatate jao. Aakhir me gap `1` (normal insertion sort) chalta hai, par tab tak array **lagbhag sorted** ho chuka hota hai, aur insertion sort almost sorted par tez hai.',
        '## Dry run (gap = n/2, phir aadha)',
        d(`
a = [23, 12, 1, 8, 34, 54, 2, 3]      n = 8

gap 4: jodiyan (0,4) (1,5) (2,6) (3,7) ko insertion sort
   (23,34) theek, (12,54) theek, (1,2) theek, (8,3) -> swap
   [23, 12, 1, 3, 34, 54, 2, 8]

gap 2: indexes 0,2,4,6 ek list, 1,3,5,7 doosri list, dono ko insertion sort
   0,2,4,6 : 23, 1, 34, 2  -> 1, 2, 23, 34
   1,3,5,7 : 12, 3, 54, 8  -> 3, 8, 12, 54
   [1, 3, 2, 8, 23, 12, 34, 54]

gap 1: normal insertion sort (array lagbhag sorted)
   [1, 2, 3, 8, 12, 23, 34, 54]
`),
        c(`
def shell_sort(a):
    a = list(a)
    gap = len(a) // 2
    while gap > 0:
        for i in range(gap, len(a)):
            tmp = a[i]
            j = i
            while j >= gap and a[j - gap] > tmp:
                a[j] = a[j - gap]
                j -= gap
            a[j] = tmp
        gap //= 2
    return a
print(shell_sort([23, 12, 1, 8, 34, 54, 2, 3]))`),
        o('[1, 2, 3, 8, 12, 23, 34, 54]'),
        'Andar ka loop bilkul insertion sort hai, bas `1` ki jagah `gap` ka kadam. `gap = 1` hone par wahi purana insertion sort.',
        g({ title: 'Shell sort me gap ka ghatna', n: [['a', 'gap = n/2|door ke elements', 0, 0, 'client'], ['b', 'gap = n/4', 1, 0, 'svc'], ['c', '...', 2, 0, 'svc'], ['d', 'gap = 1|insertion sort', 3, 0, 'hl'], ['e', 'Sorted', 3, 1, 'db']], e: [['a', 'b', 'gap aadha'], ['b', 'c', ''], ['c', 'd', ''], ['d', 'e', '']] }),
        '## Gap sequence se performance',
        d(`
Sequence                  Gaps (n = 100 ke liye)           Worst case
------------------------  -------------------------------  ----------------
Shell (n/2, n/4, ...)     50, 25, 12, 6, 3, 1              O(n^2)
Knuth (3k + 1)            40, 13, 4, 1                     O(n^1.5)
Sedgewick / Ciura         1, 4, 10, 23, 57, 132, ...       lagbhag n^(4/3) ya behtar
`),
        'Knuth sequence: `1, 4, 13, 40, ...` (`h = 3h + 1`), sabse bade `h < n/3` se shuru karke ghatate hain. Ye halving se behtar hai kyunki gaps aapas me coprime-jaise hote hain aur har element zyada mixing karta hai.',
        c(`
def shell_knuth(a):
    a = list(a)
    n = len(a)
    h = 1
    while h < n // 3:
        h = 3 * h + 1
    while h >= 1:
        for i in range(h, n):
            tmp, j = a[i], i
            while j >= h and a[j - h] > tmp:
                a[j] = a[j - h]
                j -= h
            a[j] = tmp
        h //= 3
    return a
print(shell_knuth([23, 12, 1, 8, 34, 54, 2, 3, 99, 5, 17, 40]))`),
        o('[1, 2, 3, 5, 8, 12, 17, 23, 34, 40, 54, 99]'),
        '## Properties',
        d(`
In-place    haan (O(1) extra space)
Stable      nahi (door ke swaps barabar elements ka order bigaad dete hain)
Adaptive    haan (almost sorted par tez)
Kab use     embedded/chhote systems me jahan recursion aur extra memory nahi chahiye,
            medium size arrays (kuch hazaar elements)
Interview   concept aur gap idea poochte hain, poora complexity analysis rare
`),
        '## Common galtiyan',
        '- Gap ko `1` par pahunchne se pehle rokna. Aakhri pass gap = 1 hi sort poora karta hai.',
        '- Insertion sort ke andar `j -= 1` likhna (gap ki jagah). Tab sab gap ek jaisa ho jata hai.',
        '- Shell sort ko stable batana.',
        '- Gap sequence ko `n/2` ki jagah aisa lena jo kabhi `1` par na pahunche (jaise sirf `n/3`, `n/9` bina floor se 0).',
        '- Worst case ko `O(n log n)` kehna. Ye gap sequence par depend karta hai.',
      ],
      quiz: [
        ['Shell sort kis algorithm ka sudhra hua roop hai?', 'Insertion sort', 'Merge sort', 'Heap sort', 'Counting sort', 'Gap ke saath insertion sort.'],
        ['Aakhri pass me gap kitna hota hai?', '1', 'n/2', '2', '0', 'Gap 1 par normal insertion sort chalta hai.'],
        ['Shell sort stable hai?', 'Nahi', 'Haan', 'Sirf gap = 1 par', 'Sirf sorted input par', 'Door ke swaps barabar keys ka order bigaad sakte hain.'],
        ['Shell sort ki space complexity?', 'O(1)', 'O(n)', 'O(log n)', 'O(n^2)', 'In-place hai.'],
        ['Shell sort ki performance kis par depend?', 'Gap sequence par', 'Sirf n par', 'Sirf data type par', 'Recursion depth par', 'Halving O(n^2), Knuth ~O(n^1.5).'],
        ['Shell sort insertion sort se behtar kyun?', 'Door ke elements jaldi sahi jagah ke paas pahunchte hain', 'Compare nahi karta', 'Extra memory use karta hai', 'Recursion use karta hai', 'Long-distance moves kam steps me hote hain.'],
        ['gap = 1 ke pehle array kaisa hota hai?', 'Lagbhag sorted', 'Reverse sorted', 'Random', 'Khaali', 'Pichhle gap passes ne elements ko lagbhag sahi jagah laga diya.'],
      ],
    },
    {
      id: 'm26l6', title: 'Tim Sort: real-world hybrid sort', mins: 14,
      def: 'Tim sort is the stable hybrid sort used by Python, Java objects and many other runtimes: it scans the array for natural runs (already ascending or strictly descending stretches), extends short runs to a minimum run length with insertion sort, and merges runs with a merge sort strategy that keeps a stack of runs balanced, giving O(n) on sorted data and O(n log n) in the worst case.',
      lines: [
        '## Real data aksar partially sorted hota hai',
        'Logs time ke hisaab se aate hain, user ne pehle se sorted list me kuch naye items jode, ya do sorted lists jodi gayi. Aise **natural runs** (pehle se sorted tukde) par merge sort bhi poora kaam karta hai aur ye thoda waste hai. Tim Sort (Tim Peters, 2002) in runs ko pehchaan ke unka faayda uthata hai.',
        '## Teen ingredients',
        d(`
1. Run detection     array me pehle se ascending (ya strictly descending -> reverse) tukde dhundho
2. Insertion sort    chhoti runs ko minrun (32..64) tak badhao, chhote arrays par insertion sort tez hai
3. Merge             runs ko stack par rakh ke balanced tareeke se merge karo (stable merge)
`),
        '## Step 1: natural runs',
        'Left se chalo. Agar agle elements badhte (ya barabar) hain to ascending run. Agar **strictly** ghat-te hain to descending run, use reverse karke ascending bana lo (strictly isliye ki stability na bigde).',
        c(`
def find_runs(a):
    runs = []
    i, n = 0, len(a)
    while i < n:
        j = i + 1
        if j == n:
            runs.append([a[i]])
            break
        if a[j] < a[i]:
            while j < n and a[j] < a[j - 1]:
                j += 1
            runs.append(a[i:j][::-1])
        else:
            while j < n and a[j] >= a[j - 1]:
                j += 1
            runs.append(a[i:j])
        i = j
    return runs
print(find_runs([1, 2, 3, 9, 8, 7, 4, 5, 6, 10]))`),
        o('[[1, 2, 3, 9], [4, 7, 8], [5, 6, 10]]'),
        d(`
a = [1, 2, 3, 9, 8, 7, 4, 5, 6, 10]
1 2 3 9      ascending run  -> [1, 2, 3, 9]
8 7 4        strictly descending -> reverse -> [4, 7, 8]
5 6 10       ascending run  -> [5, 6, 10]
Teen runs -> ab sirf unhe merge karna hai
`),
        '## Step 2: minrun',
        'Bahut chhoti runs (jaise 2-3 elements) merge karna mehnga hai. Isliye har run ko kam se kam **minrun** lambai tak insertion sort se badhate hain. Minrun is tarah chuna jata hai ki `n / minrun` ek power of two ke paas ho, jisse merges balanced rahein.',
        c(`
def minrun(n):
    r = 0
    while n >= 64:
        r |= n & 1
        n >>= 1
    return n + r
print([minrun(n) for n in (63, 64, 65, 100, 1000, 2048)])`),
        o('[63, 32, 33, 50, 63, 32]'),
        '`n < 64` ho to poora array ek hi insertion sort (minrun = n). `n = 2048` ho to minrun 32 aur `2048/32 = 64` runs, jo power of two hai, bilkul balanced merge.',
        '## Step 3: merge',
        'Runs ek **stack** par rakhte hain. Invariant: stack me upar se teen runs `X, Y, Z` (Z top) ke liye `|X| > |Y| + |Z|` aur `|Y| > |Z|`. Ye tootta hai to chhoti padosi runs merge ho jaati hain. Isse merges hamesha **similar size** ki runs ke beech hote hain (merge sort jaisa), aur worst case `O(n log n)` rehta hai. Merge me **galloping mode** bhi hai: agar ek run ke bahut saare elements lagatar doosri se chhote hain to exponential search se bade tukde ek saath copy karte hain.',
        c(`
import heapq
def mini_tim(a):
    runs = find_runs(a)
    return list(heapq.merge(*runs))
print(mini_tim([1, 2, 3, 9, 8, 7, 4, 5, 6, 10]))`),
        o('[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]'),
        'Ye sirf **idea ka chhota version** hai (asli Tim sort minrun aur stack invariant bhi use karta hai). Asli kaam Python me `sorted` / `list.sort` karta hai, jisme ye sab pehle se hai.',
        g({ title: 'Tim sort pipeline', n: [['a', 'Input array', 0, 0, 'client'], ['r', 'Natural runs dhundho|descending ho to reverse', 1, 0, 'svc'], ['i', 'Chhoti runs ko minrun tak|insertion sort', 2, 0, 'hl'], ['s', 'Run stack|invariant balance', 3, 0, 'db'], ['m', 'Stable merge|galloping mode', 3, 1, 'ext']], e: [['a', 'r', ''], ['r', 'i', ''], ['i', 's', ''], ['s', 'm', '']] }),
        '## Complexity',
        d(`
Best     O(n)          pehle se sorted (ek hi run)
Average  O(n log n)
Worst    O(n log n)
Space    O(n)          merge ke liye temporary buffer (aadhe run jitna)
Stable   haan
Kahan    Python sorted/list.sort, Java Arrays.sort(Object[]), Android, Swift, V8 (Array.prototype.sort)
`),
        '## Interview me kya bolna hai',
        '- "Python ka sort kaunsa hai?" jawab: Tim sort, merge sort + insertion sort ka hybrid, stable, `O(n log n)` worst, `O(n)` sorted data par.',
        '- "Isme insertion sort kyun?" chhote arrays par insertion sort cache-friendly aur tez hota hai, aur runs ko minrun tak badhane me kaam aata hai.',
        '- Poora Tim sort likhne ko nahi kehte; idea (runs, minrun, merge stack, galloping) kaafi hai.',
        '## Common galtiyan',
        '- Descending run me barabar elements ko bhi reverse kar dena. Stability bigad jati hai, isliye sirf **strictly** descending.',
        '- Soch lena ki Tim sort in-place hai. Ye O(n) extra space leta hai.',
        '- Python `sort` ko quick sort samajhna.',
        '- Comparator inconsistent dena. Tim sort ke merge me "Comparison method violates its general contract" jaisi error aa sakti hai.',
      ],
      quiz: [
        ['Tim sort kin do sorts ka hybrid hai?', 'Merge sort aur insertion sort', 'Quick sort aur heap sort', 'Counting aur radix', 'Bubble aur selection', 'Runs insertion se, phir merge se jodi jaati hain.'],
        ['Sorted input par Tim sort ki complexity?', 'O(n)', 'O(n log n)', 'O(n^2)', 'O(1)', 'Ek hi natural run milta hai.'],
        ['Natural run kya hai?', 'Pehle se ascending ya strictly descending tukda', 'Random block', 'Recursion ka level', 'Pivot', 'Isi ka faayda uthake kaam bachta hai.'],
        ['Descending run ko sirf strictly kyun?', 'Reverse karne par stability na bigde', 'Tez hone ke liye', 'Memory ke liye', 'Rule hai', 'Barabar elements ulte hone se order badal jaata.'],
        ['Tim sort stable hai?', 'Haan', 'Nahi', 'Sirf chhote arrays par', 'Sirf integers par', 'Isiliye Python ka sorted stable hai.'],
        ['minrun ka maqsad?', 'Bahut chhoti runs na banein, merges balanced rahein', 'Memory ghatana', 'Recursion rokna', 'Duplicates hatana', 'Runs ko minrun tak insertion sort se badhate hain.'],
        ['Tim sort ki space complexity?', 'O(n)', 'O(1)', 'O(log n)', 'O(n^2)', 'Merge ke liye temporary buffer lagta hai.'],
      ],
    },
    {
      id: 'm26l7', title: 'External Sort: RAM se bade data ki sorting', mins: 13,
      def: 'External merge sort sorts data that does not fit in memory by reading chunks that do fit, sorting each chunk in memory and writing it to disk as a sorted run, then performing a k-way merge of the runs with a min-heap while streaming from disk, so each element is read and written O(log_k(runs)) times and total I/O is dominated by sequential disk access.',
      lines: [
        '## Problem',
        'Tumhare paas 100 GB ki file hai aur RAM sirf 8 GB. `sorted(file)` chalane se memory khatam. Disk bahut dheema hai (RAM se 100x tak), isliye algorithm ka naap **comparisons** se nahi, **disk reads/writes (I/O)** se hota hai. External sorting yahi problem hal karti hai.',
        '## Do phases',
        d(`
Phase 1: Run generation
   file ko RAM ke size ke chunks me padho
   har chunk RAM me sort karo (kuch bhi fast sort)
   sorted chunk (run) ko disk par likh do

Phase 2: K-way merge
   saari runs ek saath khol lo (har se chhota buffer)
   min-heap me har run ka current pehla element rakho
   chhota nikalo -> output me likho -> usi run ka agla heap me daalo
`),
        c(`
def make_runs(data, mem):
    runs = []
    for i in range(0, len(data), mem):
        runs.append(sorted(data[i:i + mem]))
    return runs
data = [9, 1, 5, 8, 2, 6, 7, 3, 4]
runs = make_runs(data, 3)
print(runs)`),
        o('[[1, 5, 9], [2, 6, 8], [3, 4, 7]]'),
        'Yahan `mem = 3` ka matlab RAM me ek baar me sirf 3 elements aa sakte hain. Asli system me chunk bahut bada hota hai (jaise 1 GB).',
        '## K-way merge heap se',
        c(`
import heapq
def kway_merge(runs):
    heap = []
    for r, run in enumerate(runs):
        if run:
            heapq.heappush(heap, (run[0], r, 0))
    out = []
    while heap:
        val, r, i = heapq.heappop(heap)
        out.append(val)
        if i + 1 < len(runs[r]):
            heapq.heappush(heap, (runs[r][i + 1], r, i + 1))
    return out
print(kway_merge([[1, 5, 9], [2, 6, 8], [3, 4, 7]]))`),
        o('[1, 2, 3, 4, 5, 6, 7, 8, 9]'),
        d(`
heap shuruat: (1,run0) (2,run1) (3,run2)
pop 1 -> out [1], run0 ka agla 5 daalo   heap: 2, 3, 5
pop 2 -> out [1, 2], run1 ka 6 daalo      heap: 3, 5, 6
pop 3 -> run2 ka 4 daalo                   heap: 4, 5, 6
pop 4 -> run2 ka 7 daalo                   heap: 5, 6, 7
...
Heap me hamesha sirf k elements (k = runs ki ginti), isliye memory kam
`),
        g({ title: 'External merge sort', n: [['d', 'Bada file (disk)', 0, 0, 'db'], ['c', 'Chunk RAM me|sort', 1, 0, 'svc'], ['r', 'Sorted runs (disk)', 2, 0, 'db'], ['h', 'Min-heap|k-way merge', 3, 0, 'hl'], ['o', 'Sorted file (disk)', 3, 1, 'ext']], e: [['d', 'c', 'padho'], ['c', 'r', 'likho'], ['r', 'h', 'stream'], ['h', 'o', 'likho']] }),
        '## Python ka built-in k-way merge',
        c(`
import heapq
print(list(heapq.merge([1, 4, 7], [2, 5, 8], [3, 6, 9])))`),
        o('[1, 2, 3, 4, 5, 6, 7, 8, 9]'),
        '`heapq.merge` lazy hai: ek-ek element nikalta hai, isliye files ke upar bhi chalta hai (generators dene par) aur poori list memory me nahi laata.',
        '## Cost ka hisaab',
        d(`
N = total data,  M = RAM me aane wala hissa,  B = ek disk block
Runs ki ginti  = N / M
Ek merge pass me har element ek baar padha aur ek baar likha (O(N / B) I/O)
Agar k-way merge me k = N/M runs ek hi baar me jud sakein (k buffers RAM me) -> 1 pass
Nahi to pass = log_k (N / M)   (jaise k = 100 hone par 10^4 runs 2 passes me)

Total I/O ~ (1 + passes) x 2 x N / B       (padho + likho, har pass)
`),
        'Isliye k jitna bada ho sake utna rakho (RAM ke buffers me bandhe). Ek pass wale merge me har run ke liye buffer ka size `M / (k + 1)` hota hai, aur bade sequential reads disk ke liye acchhe hain.',
        '## Optimisations',
        '- **Replacement selection:** heap me chal ke runs ki average lambai `2M` tak badha di jaati hai (random data par), to runs aadhi ho jaati hain.',
        '- **Double buffering:** ek buffer par CPU kaam kare, doosra disk se load ho.',
        '- **Parallelism:** alag chunks alag threads/machines par sort (MapReduce ka sort isi tarah chalta hai).',
        '- **Compression** aur bade blocks.',
        '## Real jagah',
        '- Databases (ORDER BY, merge join bade tables par).',
        '- Hadoop/Spark ka shuffle sort.',
        '- Unix `sort` bade files par temp files banake yahi karta hai.',
        '## Interview sawal',
        '"1 TB file sort karni hai, RAM 16 GB." Jawab: chunks banao, har chunk sort karo, k-way merge karo. Runs ~64, ek hi merge pass me ho jata hai. Complexity ko I/O me bolo.',
        '## Common galtiyan',
        '- Poori file `read()` kar dena.',
        '- Merge me poori runs memory me load karna (sirf current block chahiye).',
        '- K ko bahut bada rakhna jisse har run ka buffer chhota ho jaye aur random disk reads badh jaayein.',
        '- Heap me sirf value daalna (kis run ka hai ye pata nahi chalega). `(val, run, index)` rakho.',
        '- Stability chahiye to heap tuple me original sequence number bhi rakhna.',
      ],
      quiz: [
        ['External sort kab chahiye?', 'Jab data RAM me nahi aata', 'Jab data chhota ho', 'Jab sorted ho', 'Jab sirf integers hon', 'Disk par chunk-wise kaam karna padta hai.'],
        ['External sort ke do phases?', 'Sorted runs banana, phir k-way merge', 'Hash karna, phir search', 'Partition, phir count', 'Reverse, phir copy', 'Chunk sort karke runs, phir heap se merge.'],
        ['K-way merge me heap me kitne elements rehte hain?', 'k (har run ka ek)', 'N', 'M', '1', 'Isiliye memory kam lagti hai.'],
        ['External sort ka naap kis cheez se hota hai?', 'Disk I/O', 'Sirf comparisons', 'CPU cycles', 'Recursion depth', 'Disk RAM se bahut dheema hai.'],
        ['Heap me tuple (val, run, index) kyun?', 'Pata chale agla element kis run se lena hai', 'Sort tez karne ke liye', 'Duplicates hatane ke liye', 'Rule hai', 'Pop karne ke baad usi run ka agla element chahiye.'],
        ['heapq.merge kaisa hai?', 'Lazy k-way merge (poori list memory me nahi)', 'Sorting nahi karta', 'Sirf do lists ke liye', 'In-place sort', 'Iterator deta hai.'],
        ['Runs ki ginti N/M ho aur k bada ho to passes?', 'Kam (log_k(N/M))', 'Zyada', 'Hamesha 10', 'Hamesha 1000', 'Bada k merge passes ghatata hai.'],
      ],
    },
  ],
};
