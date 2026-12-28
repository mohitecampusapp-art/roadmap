import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm17',
  title: 'Interview skills: baat karna, time aur edge cases',
  blurb: 'Coding round me kaise bolein, 45 minute ka plan, stuck hone par kya karein aur edge case checklist.',
  lessons: [
    {
      id: 'm17l1', title: 'Interview me communicate kaise karein: sochna zor se bolna', mins: 13,
      def: 'In a coding interview the interviewer evaluates your thinking, not just your final code: clarify the problem, state a brute force with its complexity, optimise out loud, code while narrating, then test with your own examples, so they can follow and help you.',
      lines: [
        '## Interviewer asal me kya dekhta hai',
        'Sirf sahi code nahi. Wo ye dekhta hai: kya tum **problem ko sahi samajhte ho**, **tradeoff soch sakte ho**, **saaf code likhte ho**, **khud galti pakadte ho** aur **hint ko samajh kar aage badhte ho**. Chup rehkar 20 minute baad perfect code dena bhi risky hai, kyunki agar wo galat nikla to interviewer ko pata hi nahi ki tum kahan atke the.',
        '## 6 step ka flow (har problem par yahi)',
        d(`
1. SAMJHO     problem apne shabdon me dohrao, sawal pucho
2. EXAMPLE    ek chhota example aur ek edge case haath se solve karo
3. BRUTE      sabse seedha tareeka + uski complexity bolo
4. OPTIMISE   bottleneck dhundo, data structure / pattern chuno
5. CODE       aaram se likho, saath me bolte raho
6. TEST       apne example par dry run, phir edge cases
`),
        g({ title: 'Interview flow', n: [['a', '1. Samjho|clarify', 0, 0, 'client'], ['b', '2. Example', 1, 0, 'svc'], ['c', '3. Brute force|+ complexity', 2, 0, 'svc'], ['d', '4. Optimise', 3, 0, 'hl'], ['e', '5. Code', 3, 1, 'db'], ['f', '6. Test|dry run', 2, 1, 'ext']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', ''], ['d', 'e', ''], ['e', 'f', '']] }),
        '## Step 1: Clarifying questions (code se pehle)',
        'Turant code mat shuru karo. 2 se 5 minute sawal puchne me lagao. Ye kamzori nahi, seniority ka signal hai. Aise sawal pucho:',
        '- **Input:** kitna bada (n kitna), negative numbers aa sakte hain, duplicates, sorted hai ya nahi?',
        '- **Output:** kya return karna hai, index ya value, ek answer ya saare, answer na mile to kya?',
        '- **Constraints:** time ya memory ka koi bandhan, input modify kar sakte hain?',
        '- **Edge:** empty input, ek element, bahut bada input kaise handle karein?',
        '## Step 2 aur 3: Example aur brute force',
        'Ek chhota example lo aur **bol kar** haath se solve karo. Isse tumhe pattern dikhta hai aur interviewer ko tumhari soch. Phir pehle **brute force** bolo, chahe kitna bhi slow ho, aur uski complexity batao. Ye safety net hai: agar optimize nahi soojha to bhi kuch to hai.',
        '## Ek chhota sa live example (Two Sum)',
        'Sawal: array aur target do, aise do indices do jinka sum target ho.',
        d(`
Tum:  "Kya ek hi element do baar use kar sakte hain? Aur exactly ek answer hai?"
Int:  "Nahi do baar nahi, aur ek answer guarantee hai."
Tum:  "Brute force: har pair check karo, O(n^2) time, O(1) space."
Tum:  "Bottleneck ye hai ki har x ke liye target-x dhundne me O(n) lagta hai.
       Hash map me dekha hua value -> index rakhu to ye O(1) ho jaata hai."
Tum:  "To total O(n) time aur O(n) space. Tradeoff: memory ke badle speed."
`),
        c(`
def two_sum(a, target):
    seen = {}                       # value -> index
    for i, x in enumerate(a):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []
print(two_sum([2, 7, 11, 15], 9))`),
        o('[0, 1]'),
        'Code likhte hue bolo: "seen me ab tak ke numbers rakh raha hoon, har x par check karta hoon ki uska jodidaar pehle aa chuka hai ya nahi." Chupchaap likhna aur bolte hue likhna, interviewer ke liye bahut alag anubhav hai.',
        '## Step 6: Test karo (bina bole mat chhodo)',
        'Code likhne ke baad "ho gaya" mat bolo. Apne example par **line by line dry run** karo, phir ek edge case (empty ya single element). Galti mile to khud pakdo: "yahan off-by-one ho raha hai, ise `<=` karta hoon." Khud galti pakadna interviewer ko pasand aata hai.',
        '## Atak jao to kya bolein',
        '- Chup mat raho. Bolo: "Main yahan atka hoon kyunki ..., ek approach ye soch raha hoon ..."',
        '- Chhota example banao aur **haath se solve** karo, aksar pattern wahin dikhta hai.',
        '- Brute force se shuru karo aur dekho kahan repeat kaam ho raha hai.',
        '- Hint ko **seedha follow karo**. Hint milna fail nahi hai, hint ko ignore karna fail hai.',
        '- Pehle se jaane hue pattern (two pointers, hash map, sorting, BFS) ko ek ek karke test karo: "Kya sorting yahan help karegi?"',
        '## Jo cheezein bolni chahiye',
        '- "Mera understanding ye hai ..., sahi hai na?"',
        '- "Brute force O(n^2) hai, ise O(n) kar sakte hain kyunki ..."',
        '- "Edge case me empty array aur sab elements same ka dhyan rakhna hai."',
        '- "Time O(n), space O(n)."',
        '## Common galtiyan',
        '- Sawal pura suna hi nahi aur code me kood gaye.',
        '- Seedha optimal solution ki koshish me 15 minute chup baithna.',
        '- Interviewer ko "mujhe nahi aata" bol dena. Iski jagah: "Ye ek approach hai jo mujhe aati hai, ise improve karne ke liye ..."',
        '- Variable naam `a`, `b`, `x1` jaise rakhna. Saaf naam (`seen`, `left`, `window_sum`) padhne me aasaan.',
        '- Code ko test hi na karna.',
      ],
      quiz: [
        ['Interview me code se pehle sabse pehle kya karna chahiye?', 'Clarifying questions puchna', 'Seedha code likhna', 'Optimal solution bolna', 'Sorting lagana', 'Problem sahi samajhna sabse zaroori hai, galat sawal ka sahi code bhi bekar.'],
        ['Brute force pehle kyun bolte hain?', 'Safety net aur optimise karne ka starting point milta hai', 'Interviewer ko impress karne ke liye galat answer', 'Time waste karne ke liye', 'Rule hai', 'Brute force se bottleneck dikhta hai, aur kuch to answer ho jaata hai.'],
        ['Atak jao to best kya hai?', 'Soch bolo aur chhota example haath se solve karo', 'Chup rehkar sochte raho', 'Sawal badalne ko kaho', 'Code copy karo', 'Interviewer tumhari soch dekh kar hint de sakta hai.'],
        ['Code likhne ke baad ka step?', 'Apne example par dry run aur edge cases test karna', 'Submit karke chhod dena', 'Code ko dobara likhna', 'Sirf complexity bolna', 'Khud galti pakadna ek positive signal hai.'],
        ['Hint milne par kya karein?', 'Use follow karo aur us direction me sochte raho', 'Ignore karo', 'Naye sire se shuru', 'Hint ko galat bolo', 'Hint ko seedha lena seekhne ki kshamta dikhata hai.'],
        ['Complexity kab batani chahiye?', 'Brute force aur final solution dono ki', 'Sirf end me', 'Kabhi nahi', 'Sirf jab pucha jaaye', 'Dono batane se tradeoff ki samajh dikhti hai.'],
        ['Clarifying question ka sabse achha example?', 'Kya input me duplicates ya negative numbers ho sakte hain?', 'Kya main Google karun?', 'Kitne baje khatam hoga?', 'Kya main language badal sakta hoon?', 'Isse constraints aur edge cases saaf hote hain.'],
      ],
    },
    {
      id: 'm17l2', title: 'Interview me time management: 45 minute ka plan', mins: 12,
      def: 'Treat a 45-minute coding round as a budget: spend about 5 minutes clarifying, 5 to 8 planning, 15 to 20 coding, 5 to 7 testing and the rest on follow-ups, time-box being stuck to about five minutes before falling back to brute force, and use constraints (n up to 10^5 means roughly O(n log n)) to pick the target complexity quickly.',
      lines: [
        '## Time bhi ek resource hai',
        'Bahut log sahi approach jaante hote hain par **time khatam hone se pehle code poora nahi kar paate**. Interview ek time-boxed game hai. Pehle se budget bana lo, taaki beech me panic na ho.',
        d(`
45 minute ka round (ek medium problem)
  0 -  5 min   Samjho + clarifying questions + example
  5 - 12 min   Brute force, optimal approach, complexity bolna
 12 - 32 min   Code likhna (saaf, bolte hue)
 32 - 40 min   Dry run + edge cases + bugs fix
 40 - 45 min   Complexity dobara, follow-up, aapke sawal

Do problems wale round (jaise 60 min me 2): har ek ko ~25 min.
`),
        g({ title: '45 minute ka budget', n: [['a', 'Samjho|5 min', 0, 0, 'client'], ['b', 'Approach|7 min', 1, 0, 'svc'], ['c', 'Code|20 min', 2, 0, 'hl'], ['d', 'Test|8 min', 3, 0, 'db'], ['e', 'Follow-up|5 min', 4, 0, 'ext']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', ''], ['d', 'e', '']] }),
        '## Constraints se algorithm chuno (sabse tez shortcut)',
        'Ek computer lagbhag **10^8 simple operations per second** chalata hai. Isse input size `n` dekh kar tum seedha bata sakte ho ki kitni complexity allowed hai. Ye interview me bahut time bachata hai, kyunki tum galat direction me time nahi lagate.',
        d(`
n ki limit      kaam chalega          matlab
-----------     ----------------      -----------------------------
n <= 10-20      O(2^n), O(n!)         backtracking, bitmask, brute force
n <= 500        O(n^3)                teen nested loop, Floyd-Warshall
n <= 5,000      O(n^2)                do loop, simple DP
n <= 10^5       O(n log n)            sorting, heap, binary search
n <= 10^6       O(n)                  ek pass, hash map, two pointers
n <= 10^9+      O(log n) ya O(1)      binary search, math formula
`),
        'Example: `n = 10^5` aur tumne O(n^2) soch liya. Hisaab: `10^5 x 10^5 = 10^10` operations, yaani lagbhag **100 second**. Ye time limit se bahut bahar hai, to O(n log n) ya O(n) dhundo.',
        c(`
def ops_ok(n, ops_per_n):
    # ops_per_n: n ke function ki tarah operations (jaise lambda n: n * n)
    total = ops_per_n(n)
    seconds = total / 1e8
    return total, round(seconds, 2)
print(ops_ok(10**5, lambda n: n * n))
print(ops_ok(10**5, lambda n: n * 17))`),
        o('(10000000000, 100.0)'),
        o('(1700000, 0.02)'),
        'Dusri line me `n log n` ke liye lagbhag `n x 17` liya (`log2(10^5) ~ 17`): 17 lakh operations, 0.02 second. Dono ka antar dekh kar approach chunna ek mazboot habit hai.',
        '## Time box: atak gaye to kitna ruko',
        '- **5 minute rule:** ek idea par 5 minute se zyada bina progress ke mat atko. Bolo: "Ye approach kaam nahi kar rahi, main brute force se shuru karta hoon."',
        '- **Brute force pehle poora likh do:** ek chal rahi slow solution, na chalne wali fast solution se behtar hai. Interviewer partial credit deta hai.',
        '- **Fir optimize:** jab brute force chal jaaye, tab ek bottleneck uthao aur use hatao (hash map, sorting, window).',
        '- **Tab bhi na ho to:** pseudocode likho aur apni soch batao ki kya karne wale the.',
        '## Code likhte time ki aadatein',
        '- **Saaf naam aur chhote helper:** debug karne me time bachta hai.',
        '- **Pehle skeleton:** function ka dhancha (loops, return) likho, phir details bharo.',
        '- **Bahar ki cheezein baad me:** agar koi utility (jaise ek `is_valid` check) lambi hai to `# TODO` likho, mukhya logic pehle poora karo.',
        '- **Syntax ki fikr mat karo:** `heapq` ka naam yaad na ho to "yahan min-heap push karunga" bol do. Interviewer batayega ya maaf karega.',
        '## Time bachane wali chhoti cheezein',
        '- Library functions (sort, Counter, heapq, defaultdict) seekh kar jao, wo har baar likhne me time bachate hain.',
        '- Ek hi style me likho (ek hi loop pattern, ek hi naming).',
        '- Test karte hue sirf ek chhota example lo, poora 10 element ka nahi.',
        '## Practice me time kaise sudharein',
        '- Easy ko 10-15 min, medium ko 25-30 min me solve karne ka timer lagao.',
        '- Time khatam hone par solution dekho, phir **kal dobara bina dekhe** likho.',
        '- Har problem ke baad likho: kahan zyada time gaya (samajhne me, idea me, ya code/bug me)? Wahi sudharna hai.',
        '## Common galtiyan',
        '- Pehle 15 minute sirf sochna aur ek line bhi code nahi.',
        '- Optimal ke chakkar me brute force bhi na likhna.',
        '- Constraints ignore karke O(n^2) likhna jab n = 10^5 ho.',
        '- Test ke liye time hi na bachna, aur bug sath me submit ho jaana.',
      ],
      quiz: [
        ['45 minute ke round me coding me sabse zyada time lagbhag kitna dena chahiye?', '15 se 20 minute', '40 minute', '2 minute', '30 se 35 minute', 'Baaki time samajhne, approach aur test ke liye chahiye.'],
        ['n = 10^5 par kaun si complexity safe hai?', 'O(n log n) ya O(n)', 'O(n^2)', 'O(2^n)', 'O(n!)', 'n^2 = 10^10 jo ek computer ke liye bahut zyada hai.'],
        ['Ek computer lagbhag ek second me kitne simple operations karta hai?', 'Lagbhag 10^8', '10^3', '10^12', '10^5', 'Ye interview me ek kaam chalau andaaza hai.'],
        ['Atak jao to kitni der ek idea par ruko?', 'Lagbhag 5 minute, phir brute force par aao', '30 minute', 'Poora round', 'Kabhi nahi chhodo', 'Time box se brute force ka safety net milta hai.'],
        ['n <= 20 hone par kya hint milta hai?', 'Exponential: backtracking ya bitmask', 'Binary search', 'O(1) formula', 'Two pointers', 'Chhota n exponential solutions ko allow karta hai.'],
        ['Brute force pehle likhne ka fayda?', 'Chalta hua solution aur partial credit milta hai', 'Interviewer ko pasand nahi aata', 'Time waste hota hai', 'Kuch fayda nahi', 'Chalne wali slow solution na chalne wali fast solution se behtar hai.'],
        ['Time khatam hone ka sabse bada karan?', 'Bahut der sochna aur test ke liye time na chhodna', 'Bahut jaldi code', 'Zyada sawal puchna', 'Comment likhna', 'Budget na banana sabse common galti hai.'],
      ],
    },
    {
      id: 'm17l3', title: 'Edge case checklist: code submit karne se pehle ye dekho', mins: 13,
      def: 'Most wrong answers fail on edge cases, not on the main idea, so before declaring done walk through a fixed checklist: empty or single input, duplicates, negative and zero values, already sorted or reversed data, all-equal data, boundaries (first, last, off-by-one), huge values, and structure-specific cases like null nodes, cycles and disconnected graphs.',
      lines: [
        '## Edge case kya hota hai',
        'Wo input jo **normal se alag** ho aur jahan code toot jata hai. Interviewer jaanta hai ki ye sab jagah galti hoti hai, isliye wo dekhta hai ki tum khud inhe sochte ho ya nahi. Ek sahi idea + ek chhooti hui edge case = galat answer.',
        '## Universal checklist (har problem par)',
        '- **Empty:** `[]`, `""`, `None`. `a[0]` jaisi line pehle hi crash kar sakti hai.',
        '- **Ek element:** loop shuru hi nahi hota ya do-pointer ek hi jagah par hote hain.',
        '- **Do element:** `mid` aur boundaries ke off-by-one yahin pakde jaate hain.',
        '- **Duplicates:** sab same, ya kuch repeat. Hash map, sorting aur two pointers par asar karta hai.',
        '- **Negative aur zero:** product me zero/negative, sum me prefix, `max` me initial value.',
        '- **Already sorted ya ulta sorted:** quick sort ka worst case, binary search ki direction.',
        '- **Bahut bada input:** time limit, recursion depth, aur (Java/C++ me) integer overflow.',
        '- **Boundary:** pehla aur aakhri index, `<` ya `<=`, window ka left/right.',
        '- **Answer exist hi na kare:** "-1", `[]` ya `None` kya return hota hai?',
        '## Data structure ke hisaab se edge cases',
        d(`
Array / String : empty, ek char, sab same, spaces, upper/lower case, unicode
Linked list    : head None, ek node, do node, cycle, tail par None
Binary tree    : root None, sirf left child, sirf right child, skewed (lamba)
BST            : duplicates allowed? INT_MIN/INT_MAX values node me
Graph          : disconnected, self-loop, cycle, directed vs undirected, ek node
Matrix         : 0 rows, 1 row, 1 column, non-square
Heap / Stack   : empty par pop/peek, k > size
Intervals      : touching ([1,2],[2,3]), contained, ek hi interval, unsorted
DP             : n = 0, n = 1, base case me index range se bahar
Binary search  : lo=hi, target pehla/aakhri/exist nahi, duplicates
`),
        '## Ek example: Kadane par edge cases',
        'Sawal: maximum subarray sum. Pehla version aksar ye hota hai ki `best = 0` se shuru karte hain, jo **sab negative** array par galat answer deta hai (0 aata hai jabki asli answer negative hai). Sahi tareeka: pehle element se shuru karo.',
        c(`
def max_subarray(a):
    if not a:                      # empty guard (sawal me guarantee ho to bhi bolo)
        return 0
    best = cur = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best
tests = [([1], 1), ([-3, -1, -2], -1), ([5, -9, 6], 6), ([2, 3], 5)]
for a, exp in tests:
    assert max_subarray(a) == exp, (a, exp)
print("sab pass")`),
        o('sab pass'),
        d(`
Test table                      kya pakadta hai
[1]            -> 1             ek element
[-3,-1,-2]     -> -1            sab negative (best=0 wala bug yahan pakda jata)
[5,-9,6]       -> 6             purana sum chhodkar naya subarray shuru
[2,3]          -> 5             chhota normal case
`),
        'Ye `assert` wali chhoti table interview me bhi kaam aati hai: code ke baad 3 se 4 test cases ek list me likho aur har ek ko haath se trace karo.',
        '## Binary search ke edge cases',
        'Sabse zyada off-by-one yahin hoti hai. Ye 4 case hamesha try karo: khali array, ek element, target pehla ya aakhri, target nahi hai.',
        c(`
def bsearch(a, t):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2     # Java/C++ me overflow se bachata hai
        if a[mid] == t: return mid
        if a[mid] < t: lo = mid + 1
        else: hi = mid - 1
    return -1
print(bsearch([], 3), bsearch([5], 5), bsearch([1, 3, 5, 7], 1), bsearch([1, 3, 5, 7], 7), bsearch([1, 3, 5, 7], 4))`),
        o('-1 0 0 3 -1'),
        '`lo <= hi` aur `mid + 1` / `mid - 1` ka jodi poora sahi hona chahiye. Ek jagah bhi `<` ya `mid` rakh diya to kuch inputs par loop ruk hi nahi sakta.',
        '## Linked list aur tree: null check pehle',
        'Pointer wale sawalon me sabse common crash `None.next` ya `None.val`. Loop me `while node and node.next` jaisi condition aur tree me `if not root: return` base case pehle likho. Fast/slow pointer me `while fast and fast.next` zaroor.',
        '## Interview me checklist ka istemal kaise karein',
        '1. **Sawal samajhte hue:** 2-3 edge case bol do ("empty array aaye to ... return karunga").',
        '2. **Code likhne ke baad:** ek normal example, phir checklist me se 3-4 cases dry run.',
        '3. **Mismatch mile to:** khud pakdo aur bolo: "ye case toot gaya, guard add karta hoon."',
        '## Common galtiyan',
        '- `best = 0` ya `min = 0` jaise initial values jo negative inputs par galat hain. `float("-inf")` ya pehla element lo.',
        '- Loop ke bahar `a[0]` padhna bina empty check ke.',
        '- Do element wale array ko test na karna (`mid`, `left+1` waali off-by-one).',
        '- Recursion ke base case me ek input chhoot jana (n = 0 ya None).',
        '- Hash map me key na hone par `KeyError`; `get` ya `in` check bhoolna.',
      ],
      quiz: [
        ['Edge case ka sabse achha example?', 'Empty array ya single element', 'Normal 10 elements', 'Random bada array', 'Sorted array', 'Chhote ya khaas inputs par code sabse zyada toot-ta hai.'],
        ['Max subarray me `best = 0` kyun galat hai?', 'Sab negative array par galat answer deta hai', 'Speed kam hoti hai', 'Syntax error aata hai', 'Memory badh jaati hai', 'Asli answer negative ho sakta hai jabki code 0 de dega.'],
        ['Binary search ke liye 4 edge cases kaun se?', 'Empty, ek element, pehla/aakhri target, target absent', 'Sirf bada array', 'Sirf sorted', 'Sirf duplicates', 'Ye boundary aur off-by-one pakadte hain.'],
        ['Linked list me sabse common crash?', 'None par .next ya .val access', 'Index out of range', 'Divide by zero', 'Type error', 'Loop ya recursion me null check bhool jaana.'],
        ['Checklist ka istemal kab karein?', 'Samajhte hue aur code ke baad dry run me', 'Sirf end me', 'Kabhi nahi', 'Sirf jab pucha jaaye', 'Pehle bolne se aur baad me test karne se dono me fayda.'],
        ['Disconnected graph ka matlab?', 'Kuch nodes ek doosre tak pahunch hi nahi sakte', 'Graph me cycle hai', 'Graph khaali hai', 'Sab edges weighted hain', 'Ek DFS/BFS se poora graph cover nahi hota, har component se chalana padta hai.'],
        ['`mid = lo + (hi - lo) // 2` kyun likhte hain?', 'Java/C++ me integer overflow se bachne ke liye', 'Python me zaroori hai', 'Zyada fast hai', 'Rounding ke liye', '`lo + hi` bahut bade values par int range paar kar sakta hai.'],
      ],
    },
  ],
};
