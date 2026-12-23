import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

export default {
  id: 'm2',
  title: 'Complexity: Big-O ko sahi se samjho',
  blurb: 'Time aur space complexity, loops/recursion se complexity nikalna, aur constraints dekhkar algorithm chunna.',
  lessons: [
    {
      id: 'm2l1', title: 'Complexity kyu: algorithm ki speed kaise napte hain', mins: 10,
      def: 'Complexity describes how an algorithm\'s running time or memory grows as the input size n grows, independent of hardware.',
      lines: [
        '## Seconds me kyu nahi naapte',
        'Ek algorithm ko tumhare laptop par 2 second lage aur doosre ke laptop par 0.5 second. Kya algorithm tez ho gaya? Nahi, machine tez thi. Isliye hum seconds nahi, ye ginte hain ki **input size n badhne par steps kitne badhte hain**. Wahi asli speed hai kyunki hardware badalta rehta hai par growth ka pattern nahi badalta.',
        '## Ek kahani: phone book me naam dhoondhna',
        'Maan lo 1,00,000 naam ki phone book hai. **Tareeka 1:** pehle page se ek-ek naam dekho, worst case 1,00,000 dekhne padenge. **Tareeka 2:** book sorted hai to beech se kholo, naam bada ho to right half, chhota ho to left half. Har baar aadha bachta hai, to sirf lagbhag 17 baar me mil jayega (kyunki 2^17 = 1,31,072). Dono sahi hain, par ek 1,00,000 steps ka hai aur doosra 17 ka. Input 10 lakh ho jaye to pehla 10 lakh, doosra sirf 20. Yahi **O(n)** aur **O(log n)** ka farak hai.',
        g({ t: 'bar', title: 'n = 1,000,000 par steps (log scale)', log: true, i: [['O(1)', 1, '#10b981', '1'], ['O(log n)', 20, '#14b8a6', '20'], ['O(n)', 1000000, '#f59e0b', '1 million'], ['O(n log n)', 20000000, '#f97316', '20 million'], ['O(n^2)', 1000000000000, '#ef4444', '1 trillion']] }),
        '## Big-O ka matlab',
        'Big-O worst case me **upper bound** batata hai: "algorithm isse zyada slow nahi hoga." Hum sirf sabse bade term ko dekhte hain aur constants chhod dete hain, kyunki n bahut bada ho to wahi decide karta hai. Jaise `3n^2 + 5n + 7` bada n par `n^2` ki tarah badhta hai, to ye **O(n^2)** hai.',
        '- Constants hatao: O(2n) = O(n).',
        '- Chhote terms hatao: O(n^2 + n) = O(n^2).',
        '- Alag inputs ho to alag variable: do arrays ke liye O(a + b), O(a * b), n nahi.',
        '## Ek chhota experiment',
        c(`
def has_dup_slow(a):
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] == a[j]:
                return True
    return False

def has_dup_fast(a):
    return len(set(a)) != len(a)

print(has_dup_slow([1, 2, 3, 2]), has_dup_fast([1, 2, 3, 2]))`),
        o('True True'),
        'Dono ka answer same, par slow wala O(n^2) hai (n = 1 lakh par 5 arab comparisons) aur fast wala O(n). Fast wale ko extra memory (set) lagi, ye trade-off hai.',
        '> Interview me hamesha complexity batao: "Ye O(n) time aur O(1) extra space hai." Ye ek line tumhe alag dikhati hai.',
      ],
      quiz: [
        ['Big-O kya batata hai?', 'Input size badhne par growth ka upper bound', 'Exact seconds me time', 'Sirf memory ka use', 'Code ki length', 'Big-O hardware se alag, growth rate ka (worst case) upper bound hai.'],
        ['`3n^2 + 5n + 7` ki Big-O?', 'O(n^2)', 'O(n)', 'O(3n^2)', 'O(7)', 'Sabse bada term lete hain aur constants chhod dete hain.'],
        ['1 million sorted items par binary search lagbhag kitne steps leta hai?', 'Around 20', 'Around 1000', '1 million', 'Around 500000', 'log2(1,000,000) lagbhag 20.'],
        ['Do alag arrays a aur b par nested loop ki complexity?', 'O(a * b)', 'O(n^2)', 'O(a + b)', 'O(n)', 'Alag inputs ko alag variable se likhte hain; nested loop me multiply hota hai.'],
      ],
    },
    {
      id: 'm2l2', title: 'Code se complexity kaise nikalte hain', mins: 14,
      def: 'To derive complexity, count how many times the dominant operations run in terms of n: sequential blocks add, nested loops multiply, and halving the input each step gives log n.',
      lines: [
        '## Rule 1: ek loop = O(n)',
        'Agar loop n baar chalta hai aur andar ka kaam O(1) hai to total O(n).',
        c(`
def total(a):
    s = 0
    for x in a:        # n baar
        s += x         # O(1)
    return s`),
        '## Rule 2: alag-alag blocks jodte hain',
        'Pehle ek loop, phir doosra loop (andar nahi): O(n) + O(n) = O(2n) = **O(n)**. Jo bada hai wahi jeet-ta hai: O(n) + O(n^2) = O(n^2).',
        '## Rule 3: nested loops multiply',
        c(`
def pairs(a):
    out = 0
    for i in range(len(a)):          # n
        for j in range(len(a)):      # n
            out += 1                 # n * n = O(n^2)
    return out

def triangle(n):
    cnt = 0
    for i in range(n):
        for j in range(i):           # 0 + 1 + 2 + ... + (n-1)
            cnt += 1
    return cnt
print(triangle(5))`),
        o('10'),
        '`triangle` me total = 0+1+...+(n-1) = n(n-1)/2, jo phir bhi **O(n^2)** hai (half hone se farak nahi padta).',
        '## Rule 4: jab size har baar aadha ho = O(log n)',
        c(`
def halves(n):
    steps = 0
    while n > 1:
        n //= 2          # har baar aadha
        steps += 1
    return steps
print(halves(1024))`),
        o('10'),
        '1024 se 10 baar aadha karke 1 mila (2^10 = 1024). Ye pattern binary search, balanced tree ki height aur heap me aata hai. Agar loop me `i *= 2` ho tab bhi O(log n).',
        '## Rule 5: loop ke andar log ka kaam = O(n log n)',
        'n items ko aadha-aadha karke process karna (merge sort) ya n baar binary search karna, dono **O(n log n)** hain. Ye comparison sorting ki best complexity hai.',
        '## Recursion ki complexity',
        'Recursion me **kitne calls** x **har call ka kaam** dekho. `fib(n) = fib(n-1) + fib(n-2)` me har call do calls banata hai: lagbhag 2^n calls, **O(2^n)**. Vahi problem memoization se O(n) ho jati hai (module 12). Agar recursion ek hi call banata hai (`fact(n) = n * fact(n-1)`) to calls n hain, **O(n)** time aur **O(n) stack space**.',
        g({ title: 'fib(4) ka recursion tree: wahi kaam baar-baar', n: [['a', 'fib(4)', 1, 0, 'svc'], ['b', 'fib(3)', 0, 1, 'svc'], ['c', 'fib(2)', 2, 1, 'svc'], ['d', 'fib(2)', 0, 2, 'ext'], ['e', 'fib(1)', 1, 2, 'svc'], ['f', 'fib(1)', 2, 2, 'svc'], ['h', 'fib(0)', 3, 2, 'svc']], e: [['a', 'b', ''], ['a', 'c', ''], ['b', 'd', ''], ['b', 'e', ''], ['c', 'f', ''], ['c', 'h', '']], note: 'fib(2) do baar compute hua. n bada hone par ye repetition exponential ho jata hai.' }),
        '## Built-in operations ka dhyan rakho',
        'Loop ke andar jo functions call kar rahe ho unki apni cost hoti hai: `x in list` O(n), `list.insert(0, x)` O(n), `sorted(a)` O(n log n), `s += ch` (string) O(len). Ek innocent dikhne wala `if x in lst` loop ke andar poore O(n) ko O(n^2) bana deta hai.',
        c(`
def slow(a, b):
    out = []
    for x in a:                 # n
        if x in b:              # b list hai: O(m)  -> O(n*m)
            out.append(x)
    return out

def fast(a, b):
    sb = set(b)                 # O(m)
    return [x for x in a if x in sb]   # O(n) -> total O(n + m)
print(fast([1, 2, 3], [2, 3, 4]))`),
        o('[2, 3]'),
      ],
      quiz: [
        ['Ek loop jisme `i *= 2` hota hai (1 se n tak), uski complexity?', 'O(log n)', 'O(n)', 'O(n^2)', 'O(1)', 'i har baar double hota hai, to n tak pahunchne me log2(n) steps lagte hain.'],
        ['Do alag (nested nahi) loops, ek O(n) aur ek O(n^2). Total?', 'O(n^2)', 'O(n)', 'O(n^3)', 'O(n + n^2) alag likhte hain', 'Dominant term O(n^2) rakhte hain.'],
        ['`for i in range(n): for j in range(i): ...` ki complexity?', 'O(n^2)', 'O(n)', 'O(n log n)', 'O(2^n)', 'Total n(n-1)/2 steps, jo O(n^2) hai.'],
        ['Naive recursive fib(n) ka time?', 'O(2^n)', 'O(n)', 'O(n^2)', 'O(log n)', 'Har call do calls banata hai, calls exponentially badhte hain.'],
        ['`for x in a: if x in lst` jahan lst list hai, complexity?', 'O(n * len(lst))', 'O(n)', 'O(len(lst))', 'O(log n)', 'List membership O(m) hai aur wo n baar hota hai.'],
      ],
    },
    {
      id: 'm2l3', title: 'Space complexity aur constraints se algorithm chunna', mins: 11,
      def: 'Space complexity is the extra memory an algorithm uses as a function of input size; problem constraints (like n up to 10^5) tell you which time complexity will pass.',
      lines: [
        '## Space complexity kya hai',
        'Algorithm ko input ke alawa jitni **extra** memory lagti hai wo space complexity hai. Input ko count nahi karte (usually). Ek variable = O(1). n size ki nayi list = O(n). Recursion ka call stack bhi space hai.',
        c(`
def sum_inplace(a):        # extra: ek variable -> O(1) space
    s = 0
    for x in a:
        s += x
    return s

def doubled(a):            # nayi list -> O(n) space
    return [x * 2 for x in a]

def fact(n):               # recursion depth n -> O(n) stack space
    return 1 if n <= 1 else n * fact(n - 1)`),
        '**In-place** algorithm woh hai jo input array ko hi badal kar kaam kare (O(1) extra). Interview me "extra space ke bina karo" ka matlab yahi hota hai.',
        '## Common runtimes ka cheat sheet',
        '- **O(1):** index access, dict lookup, push/pop on stack.',
        '- **O(log n):** binary search, balanced tree, heap push/pop.',
        '- **O(n):** ek pass, linear scan, sum/max.',
        '- **O(n log n):** efficient sorting, divide and conquer.',
        '- **O(n^2):** nested loops, simple sorts (bubble, insertion).',
        '- **O(2^n):** saare subsets, naive recursion. **O(n!):** saari permutations.',
        '## Constraints se andaza: "1 second = ~10^8 simple operations"',
        'Competitive/interview platforms par ek second me lagbhag 10^8 simple operations chalte hain. Sawal me n ki limit dekhkar decide karo kaun si complexity chalegi:',
        g({ t: 'bar', title: 'n ki limit -> chalne wali complexity (approx)', i: [['n <= 10', 10, '#ef4444', 'O(n!)'], ['n <= 20', 20, '#f97316', 'O(2^n)'], ['n <= 500', 40, '#f59e0b', 'O(n^3)'], ['n <= 5,000', 60, '#84cc16', 'O(n^2)'], ['n <= 10^6', 80, '#10b981', 'O(n log n)'], ['n <= 10^8', 100, '#14b8a6', 'O(n) / O(log n)']] }),
        'Example: n = 10^5 ho to O(n^2) = 10^10 steps, jo ~100 second lega, fail. O(n log n) ~ 1.7 x 10^6 steps, aaram se pass. Isliye constraint padhna optimisation ka pehla hint hai.',
        '## Time vs space trade-off',
        'Aksar ek ko kam karne ke liye doosre ko badhana padta hai. Hash map (O(n) space) se O(n^2) problem O(n) ban jati hai. Precompute table (extra memory) se baar-baar ka kaam ek baar me ho jata hai. Interview me dono ka zikr karo, aur poocho: "Memory ya time me se kya zyada important hai?"',
        '> Yaad rakho: recursion me stack space bhi hota hai, isliye "O(1) space" claim karne se pehle dekho ki recursion to nahi use kar rahe.',
      ],
      quiz: [
        ['n = 10^5 ke liye kaun sa algorithm safe hai?', 'O(n log n)', 'O(n^2)', 'O(2^n)', 'O(n!)', 'O(n^2) = 10^10 steps bahut zyada hai, O(n log n) lagbhag 1.7 million steps hai.'],
        ['Recursion depth n wale function ki space complexity?', 'O(n) (call stack)', 'O(1)', 'O(log n)', 'O(n^2)', 'Har pending call ek stack frame leta hai.'],
        ['In-place algorithm kise kehte hain?', 'Jo O(1) extra space me input hi badal kar kaam kare', 'Jo O(n) extra space le', 'Jo recursion use kare', 'Jo sirf sorted data par chale', 'In-place matlab input ke andar hi kaam, bina bade extra structure ke.'],
        ['n <= 20 constraint kis ka sanket hai?', 'Exponential algorithm (O(2^n), subsets/backtracking)', 'Binary search', 'Hash map', 'O(n log n) sort', 'Chhota n exponential brute force allow karta hai.'],
      ],
    },
    {
      id: 'm2l4', title: 'Best, worst, average aur amortized; Big-Omega aur Theta', mins: 9,
      def: 'Best, worst and average case describe different inputs of the same size; Big-O is an upper bound, Big-Omega a lower bound and Big-Theta a tight bound; amortized cost averages expensive operations over a sequence.',
      lines: [
        '## Ek hi algorithm, alag inputs, alag time',
        '**Linear search** me element pehle hi jagah mile to 1 step (best case), aakhir me ya na mile to n steps (worst case). Average mein lagbhag n/2. Interview me jab tak na kaha jaye, **worst case** hi report karte hain kyunki wahi guarantee deta hai.',
        '## O, Omega, Theta',
        '- **Big-O (upper bound):** "isse zyada nahi." Linear search O(n).',
        '- **Big-Omega (lower bound):** "isse kam nahi." Linear search ka best case Omega(1).',
        '- **Big-Theta (tight):** upper aur lower dono same. Array ka sum nikalna hamesha n steps leta hai, to Theta(n).',
        'Roz ki baatchit me log "O(n)" bolkar aksar tight bound hi matlab rakhte hain, par technically Big-O sirf upper bound hai.',
        '## Quick sort ka example',
        'Quick sort average O(n log n) hai, par agar pivot hamesha sabse chhota/bada chuna jaye (jaise already sorted array aur pehla element pivot) to O(n^2) ho jata hai. Isliye random pivot ya median-of-three use karte hain. Merge sort hamesha O(n log n) hai par O(n) extra space leta hai.',
        '## Amortized complexity',
        'Python list ka `append` mostly O(1) hai, par jab internal array bhar jata hai to usse bada array banakar sab copy karna padta hai, jo ek baar O(n) hota hai. Lekin ye kabhi-kabhi hota hai (capacity double hoti hai), isliye **n appends ka total O(n)** hai aur har append ka **amortized** cost O(1). Amortized ka matlab: kabhi mehnga, par poore sequence par average sasta.',
        c(`
import sys
a = []
last = 0
for i in range(40):
    a.append(i)
    size = sys.getsizeof(a)
    if size != last:
        print(len(a), size)      # capacity kuch hi baar badhti hai
        last = size`),
        'Is loop me size sirf kuch baar badalti hai (CPython me 4, 8, 16, 24, 32, 40 aise steps), bas wahi mehnge append hain. Exact numbers Python version par depend karte hain, isliye output yaha nahi likha.',
        '## Dynamic array ka double karne ka trick',
        'Agar har baar capacity +1 badhate to har append par copy hota, O(n^2) total. Double karne se total copies n/2 + n/4 + ... < n rehti hain. Ye idea hash tables ke resize me bhi use hota hai.',
        '> Interview line: "Append amortized O(1) hai kyunki resize kabhi-kabhi hota hai aur capacity double hoti hai."',
      ],
      quiz: [
        ['Linear search ka worst case?', 'O(n)', 'O(1)', 'O(log n)', 'O(n^2)', 'Element na mile ya last me ho to poora array dekhna padta hai.'],
        ['Python list append kyu amortized O(1) kahlata hai?', 'Resize kabhi-kabhi hota hai aur capacity double hoti hai', 'Har append sach me O(1) hota hai bina resize ke', 'Append O(n) hota hai', 'List fixed size ki hai', 'Kabhi-kabhi ka O(n) copy n appends par spread hokar average O(1) ho jata hai.'],
        ['Quick sort ka worst case kab hota hai?', 'Bura pivot (jaise sorted array me pehla element) chuna jaye', 'Array random ho', 'Array chhota ho', 'Array me duplicates na hon', 'Bura pivot partition ko bahut asymmetric bana deta hai, O(n^2).'],
        ['Big-Theta kya batata hai?', 'Tight bound (upper aur lower dono)', 'Sirf upper bound', 'Sirf lower bound', 'Average case', 'Theta jab O aur Omega dono same order ke hon.'],
      ],
    },
  ],
};
