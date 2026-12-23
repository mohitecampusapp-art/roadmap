import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

export default {
  id: 'm3',
  title: 'Arrays aur strings: sabse zyada poochhe jane wale sawal',
  blurb: 'Memory layout, prefix sum, Kadane, two pointers, sliding window aur string problems.',
  lessons: [
    {
      id: 'm3l1', title: 'Array andar se kaisa hota hai aur uske operations', mins: 12,
      def: 'An array stores elements in contiguous memory so any index can be read in O(1), but inserting or deleting in the middle shifts elements and costs O(n).',
      lines: [
        '## Contiguous memory ka matlab',
        'Array ke saare elements memory me **ek ke baad ek, bina gap ke** rakhe hote hain. Agar pehla element address 1000 par hai aur har element 4 byte ka, to i-th element address `1000 + 4*i` par hoga. Computer ye ek multiplication aur addition se nikal leta hai, isliye `a[i]` har size ke array me **O(1)** hai. Yahi array ki sabse badi taakat hai. Aur CPU cache bhi paas-paas ka data ek saath load kar leta hai, to array practice me bahut tez hota hai.',
        g({ title: 'Array = contiguous cells, index se seedha address', t: 'bar', i: [['a[0]', 10, '#10b981', '10 @1000'], ['a[1]', 20, '#10b981', '20 @1004'], ['a[2]', 30, '#10b981', '30 @1008'], ['a[3]', 40, '#10b981', '40 @1012']] }),
        '## Operations ki cost',
        '- **Read/write a[i]:** O(1).',
        '- **End me append:** amortized O(1) (dynamic array).',
        '- **Beech me insert/delete:** O(n), kyunki baaki elements ko ek jagah khiskana padta hai.',
        '- **Search (unsorted):** O(n). Sorted ho to binary search O(log n).',
        g({ title: 'Insert at index 1: baaki sab right shift', n: [['b', 'before|[1, 2, 3, 4]', 0, 0, 'client'], ['s', 'shift 2,3,4|right', 1, 0, 'w'], ['a', 'after|[1, 9, 2, 3, 4]', 2, 0, 'svc']], e: [['b', 's', ''], ['s', 'a', 'a[1] = 9']] }),
        '## In-place kaam: extra space ke bina',
        'Interviews me aksar "O(1) extra space me karo" aata hai. Iska matlab input array ko hi modify karo. Do classic examples:',
        c(`
def rotate(a, k):
    k %= len(a)
    a[:] = a[-k:] + a[:-k]     # slicing se; simple version
    return a
print(rotate([1, 2, 3, 4, 5], 2))

def dedupe(a):                  # sorted array se duplicates hatao, naya length do
    if not a: return 0
    w = 1                       # write pointer
    for r in range(1, len(a)):  # read pointer
        if a[r] != a[w - 1]:
            a[w] = a[r]
            w += 1
    return w
x = [1, 1, 2, 2, 3]
n = dedupe(x)
print(n, x[:n])`),
        o('[4, 5, 1, 2, 3]\n3 [1, 2, 3]'),
        '`dedupe` me **read pointer** aage daud-ta hai aur **write pointer** sirf tab badhta hai jab naya unique value mile. Ye do-pointer idea aage har jagah dikhega.',
        '## 2D array (grid)',
        'Grid asal me list ki list hai. `grid[row][col]`. Ek bahut common bug: `[[0]*3]*2` likhna. Isse 2 rows ek hi list ko point karti hain, to ek row badalne se dono badal jati hain. Sahi tareeka: `[[0]*3 for _ in range(2)]`.',
        c(`
bad = [[0] * 3] * 2
bad[0][0] = 1
print(bad)

ok = [[0] * 3 for _ in range(2)]
ok[0][0] = 1
print(ok)

grid = [[1, 2, 3], [4, 5, 6]]
print(grid[1][2], [list(r) for r in zip(*grid)])   # transpose`),
        o('[[1, 0, 0], [1, 0, 0]]\n[[1, 0, 0], [0, 0, 0]]\n6 [[1, 4], [2, 5], [3, 6]]'),
        '> Array problems ke 80% sawal 4 ideas se hote hain: prefix sum, two pointers, sliding window, aur hash map. Agle lessons me ye sab aayenge.',
      ],
      quiz: [
        ['`a[i]` O(1) kyu hai?', 'Contiguous memory me address = base + i * size', 'Python cache karta hai', 'Array sorted hota hai', 'Hash function lagta hai', 'Address seedha calculate hota hai, scan nahi karna padta.'],
        ['Array ke beech me insert ki cost?', 'O(n)', 'O(1)', 'O(log n)', 'O(n^2)', 'Baaki elements ko shift karna padta hai.'],
        ['`[[0]*3]*2` me `g[0][0] = 1` karne par kya hota hai?', 'Dono rows ka pehla element 1 ho jata hai', 'Sirf pehli row badalti hai', 'Error aata hai', 'Kuch nahi badalta', 'Dono rows ek hi list object ko point karti hain.'],
        ['In-place dedupe me write pointer kab badhta hai?', 'Jab naya unique value mile', 'Har iteration', 'Jab duplicate mile', 'Kabhi nahi', 'Write pointer sirf unique values ka agla slot batata hai.'],
      ],
    },
    {
      id: 'm3l2', title: 'Prefix sum aur Kadane: subarray ke sawal', mins: 13,
      def: 'A prefix-sum array stores running totals so any subarray sum is answered in O(1); Kadane\'s algorithm finds the maximum subarray sum in one O(n) pass.',
      lines: [
        '## Problem: baar-baar range sum',
        'Maan lo tumse 10,000 baar poocha jaye "index l se r tak ka sum kitna?". Har baar loop chalaoge to O(n) x 10,000. Smart tareeka: ek baar **prefix sum** array banao jisme `pre[i]` = pehle i elements ka sum. Phir kisi bhi range ka sum **do values ka farak** hai.',
        c(`
a = [2, 4, 1, 3, 5]
pre = [0]
for x in a:
    pre.append(pre[-1] + x)
print(pre)

def range_sum(l, r):           # l se r tak (dono shamil)
    return pre[r + 1] - pre[l]
print(range_sum(1, 3), range_sum(0, 4))`),
        o('[0, 2, 6, 7, 10, 15]\n8 15'),
        'Preprocessing O(n), har query O(1). `pre` me aage ek extra 0 isliye rakha ki `l = 0` par bhi formula chale. Index 1 se 3 ka sum = 4+1+3 = 8 ✓.',
        '## Prefix sum ki taakat: pehle se hisaab',
        'Ye "precompute karo, phir jawab turant do" ka pattern hai. 2D grid me bhi prefix sum hota hai, aur hash map ke saath jod kar "sum k wala subarray kitne hain" jaise sawal O(n) me hote hain (module 6).',
        '## Maximum subarray (Kadane)',
        '**Sawal:** array me sabse bada sum wala continuous subarray dhoondo. `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` ka answer 6 hai (subarray `[4, -1, 2, 1]`).',
        '**Brute force:** har (i, j) ka sum, O(n^2) ya O(n^3).',
        '**Kadane ka idea:** har position par do hi option hote hain: purana subarray aage badhao, ya yahin se naya shuru karo. Agar pehle ka sum negative ho gaya hai to wo bojh hai, use chhod do.',
        c(`
def max_subarray(a):
    cur = best = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)      # naya shuru ya aage badhao
        best = max(best, cur)
    return best
print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))
print(max_subarray([-3, -1, -2]))`),
        o('6\n-1'),
        '## Dry run (pehle 5 elements)',
        '- x=-2: cur=-2, best=-2 (start).',
        '- x=1: cur=max(1, -1)=1, best=1.',
        '- x=-3: cur=max(-3, -2)=-2, best=1.',
        '- x=4: cur=max(4, 2)=4, best=4.',
        '- x=-1: cur=3, x=2: cur=5, x=1: cur=6 -> best=6.',
        'Time O(n), space O(1). Sab negative ho tab bhi sahi chalta hai (answer sabse chhota negative, yaha -1), kyunki humne `cur = 0` se shuru nahi kiya.',
        '> Pattern yaad rakho: "kya pichhla result help kar raha hai ya bojh?" Ye dynamic programming ka pehla taste hai.',
      ],
      quiz: [
        ['`pre = [0,2,6,7,10,15]` me index 1 se 3 ka sum?', '8', '7', '10', '9', 'pre[4] - pre[1] = 10 - 2 = 8.'],
        ['Prefix sum banane ke baad ek range sum ki cost?', 'O(1)', 'O(n)', 'O(log n)', 'O(n^2)', 'Do values ka subtraction hai.'],
        ['Kadane me `cur = max(x, cur + x)` ka matlab?', 'Naya subarray x se shuru karo ya purana aage badhao', 'Array sort karo', 'Sum reset karke 0 karo', 'Sabse chhota element lo', 'Pehle ka sum negative ho to chhodkar naya shuru karna behtar hota hai.'],
        ['Kadane ki complexity?', 'O(n) time, O(1) space', 'O(n^2) time', 'O(n log n) time', 'O(n) space', 'Ek hi pass aur sirf do variables.'],
        ['Sab elements negative ho to Kadane ka answer?', 'Sabse bada (sabse kam negative) element', '0', 'Sab ka sum', 'Error', 'Subarray non-empty hona chahiye, to single best element hi answer hai.'],
      ],
    },
    {
      id: 'm3l3', title: 'Two pointers: ek pass me jawab', mins: 13,
      def: 'The two-pointer technique moves two indices through a sequence (from both ends or at different speeds) to replace nested loops, usually turning O(n^2) into O(n).',
      lines: [
        '## Idea',
        'Nested loop ki jagah do pointers rakho aur har step par decide karo kaun sa pointer kisse aage badhe. Ye tab chalta hai jab data **sorted** ho ya problem me "dono sire se andar aao" jaisa structure ho.',
        '## Pattern 1: opposite ends (sorted pair sum)',
        '**Sawal:** sorted array me do numbers dhoondo jinka sum target ho. Left shuru me, right end par. Sum bada to right ko chhota karo (r-=1), chhota ho to left ko bada karo (l+=1).',
        c(`
def pair_sum(a, t):
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == t: return [l, r]
        if s < t: l += 1
        else: r -= 1
    return []
print(pair_sum([1, 2, 4, 7, 11, 15], 15))`),
        o('[2, 4]'),
        'Ye kyu sahi hai: agar `a[l] + a[r]` target se bada hai to `a[r]` kisi bhi `a[l]` ya usse bade ke saath target se bada hi rahega, isliye r ko chhodna safe hai. Har step par ek element permanently eliminate hota hai, total O(n).',
        '## Pattern 2: container with most water',
        'Heights `[1,8,6,2,5,4,8,3,7]`. Do lines chuno taaki paani max ho: area = min(h[l], h[r]) x (r - l). Chhoti wali line ko hatao, kyunki width kam ho rahi hai, to sirf chhoti line ko badalne se hi area badh sakta hai.',
        c(`
def max_area(h):
    l, r, best = 0, len(h) - 1, 0
    while l < r:
        best = max(best, min(h[l], h[r]) * (r - l))
        if h[l] < h[r]: l += 1
        else: r -= 1
    return best
print(max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]))`),
        o('49'),
        '## Pattern 3: same direction (read / write pointer)',
        '**Move zeroes:** saare 0 ko end me bhejo, baaki ka order same rakho. Write pointer `w` agle non-zero ki jagah batata hai.',
        c(`
def move_zeroes(a):
    w = 0
    for r in range(len(a)):
        if a[r] != 0:
            a[w], a[r] = a[r], a[w]
            w += 1
    return a
print(move_zeroes([0, 1, 0, 3, 12]))`),
        o('[1, 3, 12, 0, 0]'),
        '## 3Sum ka sketch',
        'Array sort karo, ek number fix karo (i), baaki do ke liye pair_sum (target = -a[i]) chalao. Total O(n^2), jo brute force O(n^3) se bahut behtar hai. Duplicates skip karna yaad rakhna.',
        '## Kab two pointers socho',
        '- Sorted array ya sorted ho sakta hai (sort karne se order bigadta nahi).',
        '- "Pair", "triplet", "palindrome", "merge two sorted", "remove in-place".',
        '- Do sire ya do speed (fast/slow, linked list me module 4).',
        '> Brute force O(n^2) dekhte hi pucho: "kya sort karke ya do pointer lagakar ek pass me ho sakta hai?"',
      ],
      quiz: [
        ['Sorted array pair-sum me sum target se bada ho to kya karte hain?', 'Right pointer ko left kharkao', 'Left pointer ko right kharkao', 'Dono ko right kharkao', 'Array reverse karo', 'Bada sum chhota karna hai, to bade element wala right pointer kam karo.'],
        ['Two-pointer pair-sum ki complexity?', 'O(n) (sorted ho to)', 'O(n^2)', 'O(log n)', 'O(n log n) hamesha', 'Har step ek pointer chalta hai, total n steps.'],
        ['Container with most water me kis line ko hatate hain?', 'Chhoti line wali pointer', 'Badi line wali pointer', 'Beech wali', 'Random', 'Width ghat rahi hai, isliye area badhne ka chance sirf chhoti line badalne se hai.'],
        ['`move_zeroes` me write pointer kya batata hai?', 'Agle non-zero element ki sahi jagah', 'Zero ki ginti', 'Array ka end', 'Sum', 'w sirf non-zero milne par badhta hai.'],
      ],
    },
    {
      id: 'm3l4', title: 'Sliding window: subarray/substring ke sawal', mins: 14,
      def: 'A sliding window keeps a contiguous range [l, r] and moves it forward by adding the new element and removing the old one, solving subarray and substring problems in O(n).',
      lines: [
        '## Idea',
        'Jab sawal "continuous subarray/substring" ke baare me ho, to window rakho. Right pointer naya element lata hai (window badi hoti hai), aur left pointer purana hatata hai (window chhoti hoti hai). Har element zyada se zyada ek baar andar aur ek baar bahar jata hai, isliye total O(n).',
        g({ title: 'Window khisakti hai: add right, remove left', n: [['a', 'window [2,1,5]|sum 8', 0, 0, 'client'], ['b', 'add 1, remove 2|sum 7', 1, 0, 'w'], ['c', 'window [1,5,1]|sum 7', 2, 0, 'svc'], ['d', 'add 3, remove 1|sum 9', 3, 0, 'w'], ['e', 'window [5,1,3]|sum 9', 4, 0, 'hl']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', ''], ['d', 'e', '']] }),
        '## Type 1: fixed size window',
        '**Sawal:** array me size k ka sabse bada sum wala subarray. Pehle k elements ka sum nikalo, phir har step par ek jodo ek hatao.',
        c(`
def max_sum_k(a, k):
    w = sum(a[:k])
    best = w
    for i in range(k, len(a)):
        w += a[i] - a[i - k]       # naya jodo, purana hatao
        best = max(best, w)
    return best
print(max_sum_k([2, 1, 5, 1, 3, 2], 3))`),
        o('9'),
        'Windows ke sum: 8, 7, 9, 6. Max 9. Brute force O(n*k) hota, ye O(n).',
        '## Type 2: variable window (longest ...)',
        '**Sawal:** string me sabse lamba substring jisme koi character repeat na ho. `"abcabcbb"` -> 3 (`abc`).',
        'Right ko badhao; agar naya character window me pehle se hai to left ko us character ke pichhle index ke aage le jao.',
        c(`
def longest_unique(s):
    last = {}              # char -> last index
    l = best = 0
    for r, ch in enumerate(s):
        if ch in last and last[ch] >= l:
            l = last[ch] + 1       # window ko duplicate ke baad se shuru
        last[ch] = r
        best = max(best, r - l + 1)
    return best
print(longest_unique("abcabcbb"), longest_unique("bbbb"), longest_unique("pwwkew"))`),
        o('3 1 3'),
        '## Type 3: variable window (shortest ...)',
        '**Sawal:** positive numbers ka sabse chhota subarray jiska sum >= target. `[2,3,1,2,4,3]`, target 7 -> 2 (`[4,3]`).',
        'Right se sum badhao; jab tak sum >= target ho, window ko chhoti karo (left badhao) aur har step par answer update karo.',
        c(`
def min_len(a, t):
    l = s = 0
    best = float("inf")
    for r, x in enumerate(a):
        s += x
        while s >= t:
            best = min(best, r - l + 1)
            s -= a[l]
            l += 1
    return 0 if best == float("inf") else best
print(min_len([2, 3, 1, 2, 4, 3], 7))`),
        o('2'),
        'Andar `while` hone ke bawajood O(n) hai, kyunki `l` bhi sirf aage badhta hai, kabhi wapas nahi aata. Har element add ek baar, remove ek baar.',
        '## Window kab nahi chalti',
        'Negative numbers ke saath "sum >= target" wali shrinking logic toot jati hai (kyunki element hatane se sum badh sakta hai). Tab prefix sum + hash map use hota hai.',
        '> Template yaad rakho: `for r in range(n): add a[r]; while window invalid: remove a[l]; l+=1; update answer`.',
      ],
      quiz: [
        ['Sliding window kab use karte hain?', 'Continuous subarray/substring ke sawal me', 'Tree traversal me', 'Sorting me', 'Graph shortest path me', 'Window ek contiguous range hoti hai.'],
        ['Variable window me `while` loop ke bawajood complexity O(n) kyu hai?', 'Left pointer sirf aage badhta hai, har element ek baar add aur ek baar remove', 'Python fast hai', 'Loop kabhi nahi chalta', 'Because while is faster than for', 'Dono pointers kul milakar 2n se zyada steps nahi lete.'],
        ['`longest_unique("pwwkew")`?', '3', '2', '4', '6', 'Sabse lamba unique substring `wke` (ya `kew`), length 3.'],
        ['Fixed window k me har step par kya hota hai?', 'Naya element jodo, k position purana hatao', 'Poora sum dobara nikalo', 'Window double karo', 'Array sort karo', 'Isse har window sum O(1) me update hota hai.'],
      ],
    },
    {
      id: 'm3l5', title: 'String problems: palindrome, anagram, prefix', mins: 12,
      def: 'String problems usually reduce to character frequency counting, two pointers (palindromes) or scanning with a window, and strings are immutable so repeated concatenation is costly.',
      lines: [
        '## String ke baare me yaad rakhne wali baatein',
        'String characters ka array jaisa hai par **immutable**. Indexing O(1), slicing naya string banata hai (O(k)), aur `s += ch` loop me baar-baar karna O(n^2) tak ja sakta hai. Result banana ho to list me append karke `"".join(...)` karo. Interview me puchho: sirf lowercase hai ya unicode, case-sensitive hai ya nahi.',
        '## Valid palindrome (two pointers)',
        '**Sawal:** sirf letters/digits dekho, case ignore karke check karo palindrome hai ya nahi. `"A man, a plan, a canal: Panama"` -> True.',
        c(`
def is_pal(s):
    l, r = 0, len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum(): l += 1
        while l < r and not s[r].isalnum(): r -= 1
        if s[l].lower() != s[r].lower(): return False
        l += 1; r -= 1
    return True
print(is_pal("A man, a plan, a canal: Panama"), is_pal("race a car"))`),
        o('True False'),
        'O(n) time, O(1) space (naya cleaned string nahi banaya). Pehle clean karke `s == s[::-1]` bhi chalta hai par wo O(n) extra memory leta hai.',
        '## Anagram: frequency count',
        'Do strings anagram hain agar unke characters ki ginti same ho. Sort karke compare O(n log n) hai; frequency count se O(n).',
        c(`
from collections import Counter

def is_anagram(a, b):
    return Counter(a) == Counter(b)

print(is_anagram("listen", "silent"), is_anagram("rat", "car"))

def group_key(w):                       # anagram group ki key
    return "".join(sorted(w))
print(group_key("eat") == group_key("tea"))`),
        o('True False\nTrue'),
        'Hash map se grouping module 6 me dekhenge (Group Anagrams). Sirf lowercase letters ho to size 26 ka array bhi chalta hai (O(1) space).',
        '## Longest common prefix',
        'Pehle string ko prefix maano; baaki strings me jab tak wo prefix nahi milta, prefix ka last character kaato.',
        c(`
def lcp(strs):
    pre = strs[0]
    for s in strs[1:]:
        while not s.startswith(pre):
            pre = pre[:-1]
    return pre
print(lcp(["flower", "flow", "flight"]), repr(lcp(["dog", "car"])))`),
        o("fl ''"),
        '## Reverse words',
        '`"the sky is blue"` -> `"blue is sky the"`. `split()` extra spaces ko sambhal leta hai.',
        c(`
def rev_words(s):
    return " ".join(s.split()[::-1])
print(rev_words("  the   sky is blue "))`),
        o('blue is sky the'),
        '## String sawal ka checklist',
        '- Frequency chahiye? -> dict/Counter ya 26 size array.',
        '- Do sire se compare? -> two pointers.',
        '- Substring ka range? -> sliding window.',
        '- Baar-baar concatenate? -> list + join.',
        '- Case/space/unicode? -> pehle clarify karo.',
      ],
      quiz: [
        ['Strings me `s += ch` loop me baar-baar karna kyu slow ho sakta hai?', 'String immutable hai, har baar naya string banta hai', 'Python me += allowed nahi', 'Characters sort ho jate hain', 'Memory leak hota hai', 'Har concatenation poori string copy karti hai, to O(n^2) tak ja sakta hai.'],
        ['Do strings anagram hain agar?', 'Character frequencies same hon', 'Lengths same hon sirf', 'Pehla character same ho', 'Sorted nahi hon', 'Anagram matlab same letters, alag order.'],
        ['`"  the   sky is blue ".split()` kya deta hai?', "['the', 'sky', 'is', 'blue']", "['', 'the', '', '', 'sky']", "['the sky is blue']", 'Error', 'Bina argument ke split extra whitespace ko ignore karta hai.'],
        ['Palindrome check ko O(1) extra space me kaise karte hain?', 'Do pointers dono sire se', 'Naya reversed string banakar', 'Sort karke', 'Recursion se', 'Two pointers bina copy kiye compare karte hain.'],
      ],
    },
  ],
};
