import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm16',
  title: 'Cyclic Sort: range wale arrays ka O(1) space pattern',
  blurb: 'Value ko uski sahi index par bhejna, missing/duplicate numbers aur first missing positive.',
  lessons: [
    {
      id: 'm16l1', title: 'Cyclic Sort: har number ko uski sahi jagah par bhejna', mins: 13,
      def: 'Cyclic sort places each value in its home index (value v belongs at index v-1) by repeatedly swapping the current element into place; it sorts a permutation of 1..n in O(n) time and O(1) space, and the same loop exposes missing and duplicate numbers.',
      lines: [
        '## Kab socho: pattern pehchano',
        'Agar sawal me likha ho **"array me n numbers hain aur values 1 se n ke beech (ya 0 se n) hain"**, aur missing ya duplicate number poochha ho, to Cyclic Sort ka pattern lagao. Value khud batati hai ki wo kis index par rehni chahiye: **value `v` ka ghar index `v - 1` hai.**',
        '## Idea',
        'Index `i` par jo number baitha hai, uske ghar `j = a[i] - 1` par bhej do (swap). Jab tak `a[i]` apne ghar par nahi pahunch jata, `i` aage mat badhao. Jab sahi jagah mil jaaye (ya wahan pehle se wahi value ho), tab `i += 1`.',
        c(`
def cyclic_sort(a):
    i = 0
    while i < len(a):
        j = a[i] - 1
        if a[i] != a[j]:
            a[i], a[j] = a[j], a[i]
        else:
            i += 1
    return a
print(cyclic_sort([3, 1, 5, 4, 2]))`),
        o('[1, 2, 3, 4, 5]'),
        d(`
a = [3, 1, 5, 4, 2]
i=0: a[0]=3 ghar idx 2, a[2]=5 alag -> swap   [5, 1, 3, 4, 2]
i=0: a[0]=5 ghar idx 4, a[4]=2 alag -> swap   [2, 1, 3, 4, 5]
i=0: a[0]=2 ghar idx 1, a[1]=1 alag -> swap   [1, 2, 3, 4, 5]
i=0: a[0]=1 ghar idx 0 = khud -> i = 1
i=1..4: sab apne ghar par -> i badhta gaya
Result: [1, 2, 3, 4, 5]
`),
        g({ title: 'Cyclic sort ka loop', n: [['s', 'i par a[i] dekho', 0, 0, 'client'], ['h', 'ghar j = a[i] - 1', 1, 0, 'svc'], ['q', 'a[i] != a[j] ?', 2, 0, 'hl'], ['w', 'swap(a[i], a[j])|i wahi rahe', 2, 1, 'db'], ['n', 'i += 1', 3, 0, 'ext']], e: [['s', 'h', ''], ['h', 'q', ''], ['q', 'w', 'haan'], ['w', 's', 'dobara'], ['q', 'n', 'nahi']] }),
        '## Complexity kyun O(n)',
        'Andar `while` hai, to lagta hai O(n^2). Par **har swap ek element ko uski final jagah par pakka kar deta hai**, aur ek element ek baar hi final hota hai. Isliye swaps kul **maximum n - 1** aur `i += 1` n baar: total **O(n) time, O(1) space**. Sorting O(n log n) leti, hash set O(n) space.',
        '## Dhyan do: `a[i] != a[j]` check kyun',
        'Agar sirf `j != i` likhoge aur array me **duplicate** ho, to dono jagah same value hai aur swap se kuch badalta nahi, loop **hamesha ke liye atak jata hai**. Isliye value compare karo (`a[i] != a[j]`), index nahi.',
        '## Variant 1: Missing Number (0 se n)',
        'Array me `n` numbers hain aur values `0..n` me se hain (ek gayab hai). Yahan `n` ke liye array me jagah hi nahi, to usko ignore karo (`j < n` check). Baad me jo index par galat value mile, wahi missing hai; sab sahi ho to `n` missing.',
        c(`
def missing_number(a):
    n = len(a)
    i = 0
    while i < n:
        j = a[i]
        if j < n and a[i] != a[j]:
            a[i], a[j] = a[j], a[i]
        else:
            i += 1
    for i in range(n):
        if a[i] != i:
            return i
    return n
print(missing_number([3, 0, 1]), missing_number([0, 1]))`),
        o('2 2'),
        d(`
[3, 0, 1], n=3
i=0: a[0]=3, j=3 (n ke barabar, ghar nahi) -> i=1
i=1: a[1]=0, j=0, a[0]=3 alag -> swap  [0, 3, 1]
i=1: a[1]=3, j=3 skip -> i=2
i=2: a[2]=1, j=1, a[1]=3 alag -> swap  [0, 1, 3]
i=2: a[2]=3 skip -> i=3
Check: a[0]=0 ok, a[1]=1 ok, a[2]=3 != 2  -> missing 2
`),
        'Is sawal ka aasan jawab XOR ya sum formula bhi hai (`n(n+1)/2 - sum`), par cyclic sort ka asli faayda aage ke variants me dikhta hai.',
        '## Variant 2: Find the Duplicate Number',
        'n + 1 numbers, values `1..n`, ek number repeat. Cyclic sort chalao, jab `a[i]` ke ghar par pehle se wahi value mile (par wo ghar `i` nahi), to **wahi duplicate hai.**',
        c(`
def find_duplicate(a):
    i = 0
    while i < len(a):
        if a[i] != i + 1:
            j = a[i] - 1
            if a[i] != a[j]:
                a[i], a[j] = a[j], a[i]
            else:
                return a[i]
        else:
            i += 1
    return -1
print(find_duplicate([1, 3, 4, 2, 2]), find_duplicate([3, 1, 3, 4, 2]))`),
        o('2 3'),
        'Ye array ko **badal deta hai** (mutate). Agar sawal me "array modify mat karo" likha ho to Floyd cycle detection (fast/slow pointers) use karo, jo bhi O(1) space hai.',
        '## Common galtiyan',
        '- `for` loop use karna: swap ke baad `i` wahi rukna chahiye, isliye `while`.',
        '- `a[i] != a[j]` ki jagah `i != j` check karna (duplicates par infinite loop).',
        '- Values 1-based hain to ghar `v - 1`, 0-based hain to ghar `v`. Ye ulta ho gaya to sab galat.',
        '- Values range ke bahar (negative, ya `> n`) ko bina check kiye `a[j]` padhna (IndexError). Agle lesson me isi par kaam hoga.',
      ],
      quiz: [
        ['Values 1..n ho to value v ka ghar kaunsa index hai?', 'v - 1', 'v', 'v + 1', 'n - v', 'Array 0-indexed hai, 1 pehli position (index 0) par jaata hai.'],
        ['Cyclic sort me swap ke baad `i` kyun nahi badhate?', 'Naye aaye number ka ghar abhi pata nahi', 'Python ka rule hai', 'Memory bachti hai', 'Array khatam ho jata hai', 'Swap se i par ek naya number aaya, use bhi uske ghar bhejna hai.'],
        ['Cyclic sort ki time complexity?', 'O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)', 'Har swap ek element ko final jagah par pakka karta hai, to swaps max n.'],
        ['Extra space?', 'O(1)', 'O(n)', 'O(log n)', 'O(n^2)', 'Sirf in-place swap, koi extra structure nahi.'],
        ['Duplicates ho to kaun sa check zaroori hai?', 'a[i] != a[j]', 'i != j', 'a[i] > a[j]', 'j > 0', 'Value compare na karo to wahi value baar-baar swap hogi aur loop atak jayega.'],
        ['Missing Number (0..n) me j < n check kyun?', 'Value n ke liye array me index hi nahi hai', 'Speed ke liye', 'Negative rokne ke liye', 'Sorting ke liye', 'n ki jagah n index par hoti jo out of range hai.'],
        ['Ye pattern kis input par lagta hai?', 'n numbers jinki range 1..n (ya 0..n) hai', 'Koi bhi sorted array', 'Linked list', 'Strings', 'Range hi value ko index me badalne deti hai.'],
      ],
    },
    {
      id: 'm16l2', title: 'Cyclic Sort ke patterns: disappeared numbers, set mismatch, first missing positive', mins: 14,
      def: 'After cyclic placement, every index i that does not hold i+1 reveals a problem: the value found there is a duplicate and i+1 is a missing number; for arbitrary integers you only place values in 1..n and ignore the rest, which gives the first missing positive in O(n) time and O(1) space.',
      lines: [
        '## Ek hi loop, alag alag sawal',
        'Cyclic sort ka loop sab sawalon me **same** rehta hai. Bas loop ke **baad** ek scan karte hain: jis index `i` par `a[i] != i + 1` hai, wahan **`a[i]` duplicate (ya extra) hai aur `i + 1` missing hai.** Poora dhyan "baad me kya padhna hai" par hai.',
        d(`
Placement ke baad:
  idx   0 1 2 3 4 ...
  a[i]  1 2 3 4 3      <- idx 4 par 3 hai, 5 hona chahiye tha
  yaani 3 duplicate, 5 missing   (a[i] duplicate, i+1 missing)
`),
        '## 1) Find All Numbers Disappeared in an Array',
        'Length n ke array me values `1..n` hain, kuch repeat hain, kuch gayab. Sab gayab numbers batao.',
        c(`
def disappeared(a):
    i = 0
    while i < len(a):
        j = a[i] - 1
        if a[i] != a[j]:
            a[i], a[j] = a[j], a[i]
        else:
            i += 1
    return [i + 1 for i in range(len(a)) if a[i] != i + 1]
print(disappeared([4, 3, 2, 7, 8, 2, 3, 1]))`),
        o('[5, 6]'),
        d(`
Placement ke baad array: [1, 2, 3, 4, 3, 2, 7, 8]
idx 4 : a=3 != 5  -> 5 missing
idx 5 : a=2 != 6  -> 6 missing
baaki sab apne ghar par.
Jawab: [5, 6]
`),
        'Time O(n), extra space O(1) (jawab ki list ko chhodkar). Hash set se bhi hota par O(n) space lagta.',
        '## 2) Set Mismatch',
        '`1..n` me se ek number **do baar** aaya aur ek **gayab** hai. Dono batao: `[duplicate, missing]`. Placement ke baad pehla index jahan `a[i] != i + 1`: `a[i]` duplicate aur `i + 1` missing.',
        c(`
def set_mismatch(a):
    i = 0
    while i < len(a):
        j = a[i] - 1
        if a[i] != a[j]:
            a[i], a[j] = a[j], a[i]
        else:
            i += 1
    for i in range(len(a)):
        if a[i] != i + 1:
            return [a[i], i + 1]
print(set_mismatch([1, 2, 2, 4]))`),
        o('[2, 3]'),
        'Dry run: index 2 par `a[2] = 2` ka ghar index 1 hai jahan pehle se 2 baitha hai, to swap nahi hota aur `i` aage badhta hai. End me index 2 par 2 padha hai (3 hona chahiye): duplicate 2, missing 3.',
        '## 3) First Missing Positive (sabse famous, Hard)',
        'Array me **koi bhi integers** hain (negative, zero, bahut bade). Sabse chhota missing **positive** number batao, O(n) time aur O(1) space me. Trick: jawab hamesha `1..n+1` me hi hota hai (n numbers me se zyada se zyada n positive ho sakte hain). Isliye **sirf `1..n` range ki values ko unke ghar bhejo, baaki ko ignore karo.**',
        c(`
def first_missing_positive(a):
    n = len(a)
    i = 0
    while i < n:
        j = a[i] - 1
        if 0 <= j < n and a[i] != a[j]:
            a[i], a[j] = a[j], a[i]
        else:
            i += 1
    for i in range(n):
        if a[i] != i + 1:
            return i + 1
    return n + 1
print(first_missing_positive([3, 4, -1, 1]), first_missing_positive([1, 2, 0]))`),
        o('2 3'),
        d(`
[3, 4, -1, 1], n=4
i=0: 3 -> ghar 2, a[2]=-1 alag -> swap   [-1, 4, 3, 1]
i=0: -1 -> j=-2 range ke bahar -> i=1
i=1: 4 -> ghar 3, a[3]=1 alag -> swap    [-1, 1, 3, 4]
i=1: 1 -> ghar 0, a[0]=-1 alag -> swap   [ 1, -1, 3, 4]
i=1: -1 ignore -> i=2, 3 ok, 4 ok
Scan: idx 1 par -1 != 2  -> jawab 2
[1, 2, 0]: idx 2 par 0 != 3 -> jawab 3
Sab sahi hota (1..n mil gaye) to jawab n + 1.
`),
        'Yahan `0 <= j < n` ka check jaan hai. Isi se negative, zero aur n se bade numbers ignore ho jate hain, aur `a[i] != a[j]` duplicates par atakne se bachata hai.',
        '## Kaun sa tareeka kab',
        '- Sorting: O(n log n), simple.',
        '- Hash set: O(n) time, **O(n) space**.',
        '- Cyclic sort: O(n) time, **O(1) space**, par array ko badalta hai.',
        '- Interview me pehle hash set se baat shuru karo, phir "space kam karo?" par cyclic sort batao.',
        '## Common galtiyan',
        '- First Missing Positive me range check bhoolna (negative index par crash ya galat swap).',
        '- Placement ke baad scan me `i + 1` ki jagah `i` return karna (1-based/0-based confusion).',
        '- Input ko modify karne ki baat interviewer se confirm na karna.',
        '- `n + 1` wala last case bhool jana (jab 1..n sab maujood hon).',
      ],
      quiz: [
        ['Placement ke baad index i par a[i] != i+1 mile to?', 'a[i] duplicate aur i+1 missing', 'a[i] missing', 'Array sorted hai', 'i+1 duplicate', 'i+1 ko apni jagah koi nahi mila, aur wahan koi extra value pada hai.'],
        ['First Missing Positive ka jawab kis range me hota hai?', '1 se n + 1', '0 se n', '1 se n', '-n se n', 'n numbers 1..n sab cover kar len to jawab n + 1.'],
        ['First Missing Positive me kaun si values ignore karte hain?', 'Jo 1..n ke bahar hain', 'Sirf negative', 'Sirf zero', 'Sirf duplicates', 'Range ke bahar ki value ka array me koi ghar nahi.'],
        ['Disappeared numbers me extra space?', 'O(1) (output chhodkar)', 'O(n)', 'O(n log n)', 'O(n^2)', 'Cyclic placement in-place hota hai.'],
        ['Set Mismatch me jawab kaise milta hai?', 'Pehle galat index par [a[i], i + 1]', 'Sirf sum se', 'Binary search se', 'Dobara sort karke', 'Duplicate wahi baitha hota hai jahan missing hona chahiye tha.'],
        ['Cyclic sort ka main drawback?', 'Input array modify hota hai', 'Slow hai', 'Sirf strings par chalta hai', 'Recursion ki zaroorat', 'Read-only input par ye pattern nahi chalta, tab Floyd ya hash set use karo.'],
        ['[3, 4, -1, 1] me first missing positive?', '2', '1', '5', '0', '1, 3, 4 maujood hain, 2 gayab.'],
      ],
    },
  ],
};
