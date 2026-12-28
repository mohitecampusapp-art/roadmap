import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm18',
  title: 'Introduction to DSA: kya, kyun aur kaise',
  blurb: 'DSA kya hai, coding interview kaise hota hai aur sawal dekhkar sahi pattern kaise chunein.',
  lessons: [
    {
      id: 'm18l1', title: 'DSA kya hai aur kyun zaroori hai', mins: 12,
      def: 'A data structure is a way of organising data in memory so that specific operations are fast, and an algorithm is a step-by-step procedure that solves a problem; DSA is choosing the right pair so a program stays correct and fast as the input grows.',
      lines: [
        '## Data Structure aur Algorithm: do alag cheezein',
        '- **Data Structure:** data ko memory me **rakhne ka tareeka**, jaise array, linked list, hash map, tree, graph. Har structure kuch kaam tez karta hai aur kuch kaam slow.',
        '- **Algorithm:** problem ko hal karne ke **steps**, jaise search, sort, shortest path. Algorithm hamesha kisi data structure par chalta hai.',
        '- **DSA:** dono ko jodkar sahi **jodi** chunna: "yahan kaun sa structure aur kaun sa algorithm sabse tez aur sahi chalega?"',
        'Ek line me: **data structure = almari ka design, algorithm = usme se cheez dhundhne ka tareeka.** Almari me saaman bikhra ho to dhundhna slow, alphabet order me ho to fast.',
        '## Ek example se samjho: naam dhundhna',
        'Maan lo 10 lakh numbers ki list hai aur ek number dhundhna hai. Teen tareeke:',
        d(`
Tareeka            Data structure       Worst case steps (n = 10 lakh)
-----------------  -------------------  ------------------------------
Ek ek dekho        array (unsorted)     10,00,000      O(n)
Beech se kato      array (sorted)       20             O(log n)
Seedha jump karo   hash set / dict      ~1             O(1) average
`),
        c(`
def linear_steps(a, t):
    steps = 0
    for x in a:
        steps += 1
        if x == t:
            break
    return steps

def binary_steps(a, t):
    lo, hi, steps = 0, len(a) - 1, 0
    while lo <= hi:
        steps += 1
        mid = (lo + hi) // 2
        if a[mid] == t:
            break
        if a[mid] < t:
            lo = mid + 1
        else:
            hi = mid - 1
    return steps

a = list(range(1_000_000))
print(linear_steps(a, 999_999), binary_steps(a, 999_999))`),
        o('1000000 20'),
        'Dono sahi jawab dete hain, par ek me **10 lakh steps** aur doosre me sirf **20**. Input 10 guna bada ho to linear 10 guna slow, binary search sirf 3-4 step aur. Yahi DSA ka faayda hai: **input badhne par program kitna slow hota hai**, ye control karna.',
        '## DSA kyun seekhein',
        '- **Interviews:** zyadatar product company coding round me DSA hi poochhti hai, kyunki ye sochne ka tareeka dikhata hai.',
        '- **Better code:** real projects me bhi galat structure chunne se page slow, server band, bill zyada aata hai.',
        '- **Language se independent:** ek baar seekh liya to Python, Java, C++ kisi me bhi lagta hai.',
        '- **Naye topics aasan:** database index (B-tree), cache (hash + linked list), maps (graph), sab DSA ke upar bane hain.',
        '## Real life me kahan dikhta hai',
        d(`
Structure      Kahan milta hai
-------------  ------------------------------------------------
Array / List   playlist, photo gallery, rows of a table
Stack          browser Back button, Ctrl+Z (undo), function calls
Queue          print jobs, customer support line, BFS
Hash map       login session, cache, word counter
Tree           folder structure, HTML DOM, database index
Heap           task scheduler, "top 10 trending"
Graph          Google Maps, friend network, dependency order
Trie           autocomplete, spell check
`),
        g({ title: 'DSA ka map', n: [['d', 'DSA', 0, 1, 'client'], ['a', 'Linear|array, list, stack, queue', 1, 0, 'svc'], ['b', 'Non-linear|tree, heap, graph, trie', 1, 1, 'svc'], ['h', 'Hashing|map, set', 1, 2, 'svc'], ['al', 'Algorithms|sort, search, DP, greedy', 2, 1, 'hl']], e: [['d', 'a', ''], ['d', 'b', ''], ['d', 'h', ''], ['a', 'al', ''], ['b', 'al', ''], ['h', 'al', '']] }),
        '## Har structure ka tradeoff hota hai',
        'Koi structure sabse achha nahi hota. Array me index se access O(1) hai par beech me insert O(n). Linked list me insert O(1) (pointer pata ho to) par index access O(n). Hash map lookup O(1) par memory zyada aur order nahi. **DSA seekhna = tradeoff samajhna.**',
        '## DSA seekhne ka sahi order',
        '1. **Complexity (Big-O)**, kyunki har algorithm ko isi se napte hain.',
        '2. **Array, string, hash map**, sabse zyada poochhe jane wale.',
        '3. **Linked list, stack, queue** aur **recursion**.',
        '4. **Trees, heaps**, phir **graphs**.',
        '5. **Sorting, binary search, DP, greedy** jaise algorithm patterns.',
        '6. Har topic ke baad **problems khud solve** karo. Sirf padhne se DSA nahi aata.',
        '## Common galtiyan',
        '- Rat lena. Solution yaad karoge to thoda badla hua sawal aate hi atak jaoge.',
        '- Bina complexity samjhe code likhna.',
        '- Ek topic adhura chhodkar naye par kood jaana.',
        '- Sirf video dekhna aur khud na likhna.',
      ],
      quiz: [
        ['Data structure kya hai?', 'Data ko memory me rakhne ka tareeka', 'Ek programming language', 'Ek algorithm', 'Ek database', 'Array, hash map, tree jaise structures data ko alag tareeke se rakhte hain.'],
        ['Algorithm kya hai?', 'Problem hal karne ke steps', 'Data ka format', 'Ek variable', 'Ek library', 'Search, sort, shortest path jaise steps ka set.'],
        ['10 lakh sorted elements me binary search ko lagbhag kitne steps lagte hain?', '20', '10 lakh', '1000', '5 lakh', 'Har step array aadha kar deta hai, log2(10^6) ~ 20.'],
        ['DSA seekhne ka main faayda?', 'Input badhne par bhi program tez rakhna', 'Code chhota likhna', 'Sirf interview pass karna', 'Syntax yaad karna', 'Sahi structure aur algorithm se scale par speed milti hai.'],
        ['Browser ka Back button kis structure par bana hai?', 'Stack', 'Queue', 'Heap', 'Trie', 'Last visited page pehle wapas aata hai (LIFO).'],
        ['Hash map lookup ki average complexity?', 'O(1)', 'O(n)', 'O(log n)', 'O(n log n)', 'Key se seedha slot par jump hota hai.'],
        ['DSA me sabse pehle kya seekhna chahiye?', 'Complexity (Big-O)', 'Graph algorithms', 'DP', 'Tries', 'Har algorithm ko isi se napte hain, isliye baad ke topics iske bina samajh nahi aate.'],
      ],
    },
    {
      id: 'm18l2', title: 'Coding interview kaise hota hai', mins: 12,
      def: 'A typical software interview loop has an online assessment, one or two live coding screens and an onsite with several coding, design and behavioural rounds; each coding round is scored on problem solving, coding quality, verification and communication, so a correct answer alone is not enough.',
      lines: [
        '## Ek aam interview process',
        'Har company alag hoti hai, par **zyadatar** ye stages milte hain. Specific company ke liye unki recruiter se ya website se confirm kar lo.',
        d(`
1. Application / referral        resume shortlist hota hai
2. Recruiter call (15-30 min)     role, experience, expectations, salary range
3. Online assessment (OA)         60-120 min, 2-3 problems, timer wali
4. Phone / video coding round     45-60 min, ek ya do problems, live
5. Onsite / virtual loop          3-5 rounds ek din ya kuch dino me
     - 2-3 coding rounds          DSA problems
     - 1 system design            (experienced roles me zyada)
     - 1 behavioural / hiring mgr "tell me about a time ..."
6. Debrief aur offer              interviewers milkar decide karte hain
`),
        g({ title: 'Interview pipeline', n: [['a', 'Resume|screen', 0, 0, 'client'], ['b', 'Recruiter|call', 1, 0, 'svc'], ['c', 'Online|assessment', 2, 0, 'svc'], ['d', 'Live coding|screen', 3, 0, 'hl'], ['e', 'Onsite loop|3-5 rounds', 4, 0, 'db'], ['f', 'Offer', 5, 0, 'ext']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', ''], ['d', 'e', ''], ['e', 'f', '']] }),
        '## Ek coding round andar se kaisa hota hai',
        '- Interviewer **ek problem** deta hai (kabhi kabhi do), shared editor ya whiteboard par.',
        '- **Autocomplete aur run button aksar nahi** hota (kuch jagah hota hai). Isliye syntax ka basic yaad rakho.',
        '- 45 minute me: sawal samajhna, approach, code, test aur follow-up. Time ka plan pichhle lesson me hai.',
        '- Aap **apni pasand ki language** me likh sakte hain (Python, Java, C++ sab chalte hain). Jisme aap sabse comfortable ho wahi lo.',
        '- Aakhir me aapko interviewer se **sawal puchne** ka mauka milta hai. Isse bekar mat jaane do.',
        '## Interviewer kya dekhta hai (rubric)',
        'Zyadatar companies chaar cheezein alag alag score karti hain. Sirf "code chal gaya" kaafi nahi hota.',
        d(`
Signal              Matlab                                  Kaise dikhao
------------------  --------------------------------------  --------------------------
Problem solving     sawal todna, approach chunna            brute force -> optimise
Coding              saaf, sahi, readable code               naam, chhote helper, idiom
Verification        khud test karna, bug pakadna            dry run, edge cases
Communication       soch saaf bolna, hint lena              sochna zor se bolna
`),
        '## Questions kaise hote hain',
        '- **Easy / Medium / Hard:** zyadatar rounds me **medium** hota hai. Hard kabhi kabhi, easy warm-up ya OA me.',
        '- **Topics:** array, string, hash map, two pointers, sliding window, linked list, tree, graph, binary search, DP, heap. Poora course isi par bana hai.',
        '- **Follow-ups:** solution ke baad "input bahut bada ho to?" ya "memory kam karo?" jaise sawal aate hain.',
        '- **Naye sawal:** wahi problem rate hue nahi aati. Pattern aane chahiye, solution yaad nahi.',
        '## Level ke hisaab se farak',
        '- **Fresher / new grad:** DSA zyada, design kam ya basic. Fundamentals aur clean code par focus.',
        '- **Experienced:** DSA ke saath system design aur project/ownership ke sawal. Trade-off ki samajh zyada dekhi jaati hai.',
        '- **Online assessment:** timer ke saath, partial pass bhi count hota hai, isliye brute force bhi submit karo.',
        '## Taiyari kaise karein (practical)',
        '1. **Concept pehle, problem baad me:** ek pattern seekho (jaise sliding window), phir us par 5 se 10 problems.',
        '2. **Roz thoda:** 1-2 problems daily, 5 din ek bade weekend session se behtar.',
        '3. **Timer lagao:** easy 15 min, medium 30 min. Phir solution dekho.',
        '4. **Dobara solve karo:** 2-3 din baad wahi problem bina dekhe. Yahi asli yaadasht hai.',
        '5. **Mock interview:** dost ke saath ya online. Zor se bolne ki aadat yahin banti hai.',
        '6. **Resume ke projects taiyar:** har project par 2 minute ka saaf explanation.',
        '## Interview ke din',
        '- Pehle se dekh lo ki platform kaunsa hai (CoderPad, HackerRank, Zoom + doc) aur camera, mic, internet theek hai.',
        '- Paani, kagaz aur pen paas rakho. Shant rehne ki koshish, saans lo.',
        '- Galat hone par ghabrao mat: interviewer sabse zyada **recover karne ka tareeka** dekhta hai.',
        '## Common galtiyan',
        '- Sirf LeetCode rat lena aur concept na samajhna.',
        '- Apni language ki basic library (sort, dict, heap) na aana.',
        '- Hint milne par bhi apne hi idea par ade rehna.',
        '- Interview ke baad review na karna ki kahan atke the.',
      ],
      quiz: [
        ['Online assessment me kya hota hai?', 'Timer ke saath kuch coding problems', 'Sirf behavioural sawal', 'System design', 'Sirf resume check', 'OA me aam taur par 2-3 timed coding problems hote hain.'],
        ['Coding round me kaun si cheezein score hoti hain?', 'Problem solving, coding, verification, communication', 'Sirf speed', 'Sirf final output', 'Sirf language', 'Chaaron signals milkar decision banate hain.'],
        ['Fresher ke interview me zyada focus?', 'DSA fundamentals aur clean code', 'Large scale system design', 'Management', 'Sirf projects', 'Experienced roles me design zyada hota hai.'],
        ['Zyadatar coding rounds me problem ka level?', 'Medium', 'Sirf easy', 'Sirf hard', 'Koi problem nahi', 'Medium sabse common hai.'],
        ['OA me brute force kyun submit karna chahiye?', 'Partial test cases pass hone se points mil sakte hain', 'Wo hamesha sahi hota hai', 'Timer ruk jata hai', 'Zaroori nahi', 'Kuch cases pass hone par bhi score aata hai.'],
        ['Hint milne par?', 'Use follow karke aage badho', 'Ignore karo', 'Sawal badalne ko kaho', 'Chup ho jao', 'Hint lena aur uspar kaam karna positive signal hai.'],
        ['Taiyari ka sabse achha tareeka?', 'Concept seekho, problems solve karo, dobara bina dekhe likho', 'Sirf solutions padhna', 'Ek din me 50 problems', 'Sirf videos', 'Dobara solve karne se yaadasht pakki hoti hai.'],
      ],
    },
    {
      id: 'm18l3', title: 'Problem solving framework: sawal dekhkar sahi pattern chunna', mins: 14,
      def: 'Most interview problems are variations of a small set of patterns; read the problem for signals (sorted input, subarray or substring, top k, shortest path, count the ways, all combinations) and map each signal to a technique, then confirm with a small example and the constraints before coding.',
      lines: [
        '## Sawal naya, pattern purana',
        'Interview ka sawal alag dikhta hai, par andar ka **pattern** wahi hota hai. Do alag naam ke sawal ek hi technique se hal ho sakte hain. Is lesson ka maksad: sawal padhte hi **signals pakadna** aur technique tak pahunchna. (Bolne aur time ke tareeke pichhle module me hain.)',
        '## 4 sawal jo har problem par khud se pucho',
        d(`
1. Input kaisa hai?     array / string / list / tree / graph / matrix / number
2. Output kya?          ek value, index, saare answers, yes/no, count, path
3. Constraint kya?      n kitna bada (complexity limit), sorted hai?, extra space allowed?
4. Keyword kya?         "subarray", "shortest", "top k", "number of ways", "all"
`),
        '## Signal se technique (sabse kaam ki table)',
        d(`
Signal in the problem                         Pehle ye socho
--------------------------------------------  -----------------------------------
Sorted array, pair/triplet dhundhna           Two pointers / binary search
Subarray ya substring, longest/shortest       Sliding window
Range sum baar-baar, subarray sum = k         Prefix sum (+ hash map)
"Kya yeh pehle dekha?", count, duplicates     Hash map / set
Top k, kth largest/smallest                   Heap
Ordered/nested brackets, next greater         Stack (monotonic stack)
Shortest path (unweighted), level by level    BFS
Connected cells, islands, components          DFS / BFS / Union-Find
Dependency order, prerequisites               Topological sort
Saare combinations/permutations/subsets       Backtracking
Number of ways, min/max cost, "best"          Dynamic programming
Har step me local best choice                 Greedy (pehle counterexample check)
Merge/overlap ranges                          Sort + intervals
Prefix words, autocomplete                    Trie
Minimise the max / maximise the min           Binary search on answer
`),
        g({ title: 'Sawal se pattern tak', n: [['q', 'Sawal padho', 0, 1, 'client'], ['s', 'Signals pakdo|input, keyword, n', 1, 1, 'svc'], ['m', 'Table se pattern|2-3 candidates', 2, 1, 'hl'], ['t', 'Chhote example par test', 3, 0, 'db'], ['c', 'Code + complexity', 3, 2, 'ext']], e: [['q', 's', ''], ['s', 'm', ''], ['m', 't', ''], ['m', 'c', ''], ['t', 'c', '']] }),
        '## Teen worked example',
        '**1) "Longest substring without repeating characters"** -> keyword **substring + longest** -> **sliding window** (hash map se last index).',
        c(`
def longest_unique(s):
    seen = {}                 # char -> last index
    left = best = 0
    for right, ch in enumerate(s):
        if ch in seen and seen[ch] >= left:
            left = seen[ch] + 1
        seen[ch] = right
        best = max(best, right - left + 1)
    return best
print(longest_unique("abcabcbb"), longest_unique("bbbb"))`),
        o('3 1'),
        '**2) "Kth largest element"** -> keyword **kth largest** -> **heap**. Size k ka min-heap rakho, top hamesha kth largest hota hai. O(n log k).',
        c(`
import heapq
def kth_largest(a, k):
    h = []
    for x in a:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)
    return h[0]
print(kth_largest([3, 2, 1, 5, 6, 4], 2))`),
        o('5'),
        '**3) "5 seedhiyon ko 1 ya 2 kadam me kitne tareeke se chadh sakte hain"** -> keyword **number of ways** -> **DP**. `ways(n) = ways(n-1) + ways(n-2)`.',
        c(`
def ways(n):
    a, b = 1, 1               # ways(0), ways(1)
    for _ in range(n - 1):
        a, b = b, a + b
    return b
print(ways(5))`),
        o('8'),
        d(`
Teeno me same flow:
 sawal -> keyword pakda -> pattern chuna -> chhote example se confirm -> code
Naya sawal aaye to bhi yahi 4 sawal puchh lo (input, output, constraint, keyword).
`),
        '## Pattern pakka karne ke baad ek check',
        '- **Constraints se match karo:** `n = 10^5` hai aur tumhara pattern O(n^2) hai to galat direction.',
        '- **Chhota example:** pattern sahi hai ya nahi, 4-5 elements par haath se dekho.',
        '- **Do candidates ho to:** dono ko ek line me compare karo, kaun sa simple aur tez hai.',
        '- **Kuch na soojhe to:** brute force likho, phir dekho kahan repeat kaam ho raha hai (wahi pattern ka signal hai).',
        '## Pattern kitne kaam ke, kitne nahi',
        'Pattern ek **shuruaati ishara** hai, pakka rule nahi. Kabhi kabhi do pattern milte hain (jaise sliding window + hash map, binary search + greedy). Is course ke har module me ek ek pattern ki problems isi liye alag diye hain, taaki signal pehchanne ki aadat bane.',
        '## Common galtiyan',
        '- Sirf keyword dekhkar pattern lagana aur constraints na dekhna.',
        '- Ek hi pattern (jaise DP) har sawal par thopna.',
        '- Pattern pata hai par chhota example nahi try kiya, aur edge case par toot gaya.',
        '- Brute force ko gande se dekhna. Wahi optimise karne ka rasta dikhata hai.',
      ],
      quiz: [
        ['"Subarray/substring ki longest ya shortest" par pehle kya socho?', 'Sliding window', 'Heap', 'Union-Find', 'Trie', 'Contiguous range ko dynamically grow aur shrink karna window ka kaam hai.'],
        ['"Kth largest element" ke liye?', 'Heap', 'Stack', 'Two pointers', 'Trie', 'Size k ka min-heap O(n log k) me answer deta hai.'],
        ['"Number of ways" ya "min/max cost" jaise sawal par?', 'Dynamic programming', 'Binary search', 'Stack', 'Two pointers', 'Overlapping subproblems aur optimal substructure ka signal.'],
        ['Shortest path (unweighted graph) ke liye?', 'BFS', 'DFS', 'Heap sort', 'Prefix sum', 'BFS level by level chalta hai, isliye pehla pahunchna hi sabse chhota raasta hota hai.'],
        ['Saare subsets ya permutations banane ke liye?', 'Backtracking', 'Greedy', 'Binary search', 'Prefix sum', 'Choose, explore, unchoose se saare combinations ban jate hain.'],
        ['n = 10^5 aur pattern O(n^2) nikla. Kya karein?', 'Pattern ya approach badlo, O(n log n) ya O(n) dhundo', 'Aise hi likh do', 'Input chhota kar do', 'Python se C++ me jao', 'Constraints batate hain ki n^2 time limit se bahar hai.'],
        ['Pattern na soojhe to?', 'Brute force likho aur repeat kaam dhundo', 'Sawal chhod do', 'Random try karo', 'Interviewer se solution maango', 'Repeat hota kaam hi optimization ka signal hai.'],
      ],
    },
  ],
};
