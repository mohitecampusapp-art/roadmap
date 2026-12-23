import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

export default {
  id: 'm13',
  title: 'Greedy, intervals aur bit tricks',
  blurb: 'Greedy kab sahi, activity selection, jump game, intervals merge, balloons aur bit manipulation.',
  lessons: [
    {
      id: 'm13l1', title: 'Greedy: har step par sabse achha choice', mins: 13,
      def: 'A greedy algorithm makes the locally best choice at each step and never reconsiders; it is correct only when the problem has the greedy-choice property, which you justify with an exchange argument or a counterexample check.',
      lines: [
        '## Greedy ka matlab',
        'Har step par abhi jo sabse achha dikhe wahi chuno, peeche mudke dekhe bina. Fast (aksar sort + ek pass, O(n log n)) aur simple, par **har problem par sahi nahi hota**. Pehle chhote counterexample se check karo, phir tabhi trust karo.',
        '## Jump Game',
        'Array me `a[i]` = i se max kitna aage kood sakte ho. Kya last index tak pahunch sakte ho? Greedy: ab tak ka **sabse door pahunch** `reach` rakho. Agar koi index `reach` se aage hai to wahan pahunch hi nahi sakte.',
        c(`
def can_jump(a):
    reach = 0
    for i, x in enumerate(a):
        if i > reach: return False
        reach = max(reach, i + x)
    return True
print(can_jump([2, 3, 1, 1, 4]), can_jump([3, 2, 1, 0, 4]))`),
        o('True False'),
        'Time O(n), space O(1). Dusre example me har raasta index 3 par atak jata hai (value 0).',
        '## Activity Selection (max non-overlapping)',
        'Max kitne events attend kar sakte ho jinme overlap na ho? Greedy: **jo jaldi khatam hota hai wo pehle** (end time se sort), kyunki wo baaki ke liye sabse zyada samay chhodta hai.',
        c(`
def max_events(iv):
    iv.sort(key=lambda x: x[1])          # end time se sort
    count, last = 0, float("-inf")
    for s, e in iv:
        if s >= last:
            count += 1; last = e
    return count
print(max_events([[1, 3], [2, 4], [3, 5], [0, 6], [5, 7], [8, 9], [5, 9]]))`),
        o('4'),
        'Chune gaye: (1,3), (3,5), (5,7), (8,9). Start time se sort karna galat hota (lamba event sab ko rok deta).',
        '## Greedy kab fail',
        'Coin change coins `[1,3,4]`, amount 6: greedy 4+1+1 (3 coins) deta hai, sahi 3+3 (2). Jab choices ek doosre ko "kharab" kar sakti hain to DP chahiye. Standard coins (1,5,10,25) me greedy chalta hai.',
        '## Greedy ko prove kaise karte hain',
        '**Exchange argument:** maan lo ek optimal solution greedy choice se alag hai; dikhao ki usme ek choice ko greedy wale se badalne par solution kharab nahi hota. Interview me ek line bol dena kaafi: "End time chhota rakhne se baaki ke liye jagah zyada bachti hai."',
        '## Aur famous greedy sawal',
        '- Gas station circuit, assign cookies, task scheduler.',
        '- Huffman coding (heap), Dijkstra aur Prim/Kruskal bhi greedy hain.',
        '- Fractional knapsack (items todne allowed) greedy se, 0/1 knapsack nahi.',
      ],
      quiz: [
        ['Greedy ke liye sabse zaroori?', 'Greedy-choice property (local best = global best)', 'Sorted input', 'Recursion', 'Hash map', 'Warna answer galat aa sakta hai.'],
        ['Activity selection me sort kis par?', 'End time', 'Start time', 'Duration', 'Index', 'Jaldi khatam hone wala baaki ke liye zyada jagah chhodta hai.'],
        ['Coins [1,3,4] se 6 par greedy?', 'Galat (3 coins deta hai)', 'Sahi', 'Error', '2 coins', 'Greedy 4+1+1 leta hai, sahi 3+3.'],
        ['Jump game me `reach` kya hai?', 'Ab tak ka sabse door pahunch sakne wala index', 'Jumps ki ginti', 'Array ki length', 'Current value', 'Agar i > reach to aage nahi ja sakte.'],
      ],
    },
    {
      id: 'm13l2', title: 'Intervals: merge, insert aur overlaps', mins: 13,
      def: 'Interval problems become simple after sorting by start (or end): overlapping intervals are then adjacent, so a single pass merges them or counts the maximum overlap.',
      lines: [
        '## Interval problems ka pehla kadam: sort',
        'Intervals ko **start se sort** karo to overlap karne wale intervals paas-paas aa jate hain. Do intervals `[a, b]` aur `[c, d]` (a <= c) overlap karte hain jab `c <= b`.',
        '## Merge Intervals',
        '`[[1,3],[2,6],[8,10],[15,18]]` -> `[[1,6],[8,10],[15,18]]`. Result ke last interval se current overlap kare to uska end `max` se badha do, nahi to naya interval jodo.',
        c(`
def merge(iv):
    iv.sort()
    out = [iv[0]]
    for s, e in iv[1:]:
        if s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)       # overlap: extend
        else:
            out.append([s, e])
    return out
print(merge([[1, 3], [2, 6], [8, 10], [15, 18]]), merge([[1, 4], [4, 5]]))`),
        o('[[1, 6], [8, 10], [15, 18]] [[1, 5]]'),
        'Time **O(n log n)** (sort), space O(n). `max` zaroori hai: `[1,10]` aur `[2,3]` me end 10 hi rehna chahiye.',
        '## Insert Interval',
        'Naya interval sorted, non-overlapping list me jodo. Teen phase: (1) jo naye se pehle khatam ho chuke, (2) jo overlap karte hain unhe naye me merge, (3) baaki.',
        c(`
def insert(iv, new):
    out, i, n = [], 0, len(iv)
    while i < n and iv[i][1] < new[0]:
        out.append(iv[i]); i += 1
    while i < n and iv[i][0] <= new[1]:
        new = [min(new[0], iv[i][0]), max(new[1], iv[i][1])]; i += 1
    out.append(new)
    out += iv[i:]
    return out
print(insert([[1, 3], [6, 9]], [2, 5]), insert([[1, 2], [3, 5], [6, 7], [8, 10]], [4, 8]))`),
        o('[[1, 5], [6, 9]] [[1, 2], [3, 10]]'),
        '## Minimum arrows (balloons)',
        'Balloons ki x-range `[start, end]`. Ek tir vertical hota hai. Minimum tir kitne? Sort by **end**; tir pehle balloon ke end par maaro, jo uske range me aate hain wo sab fat jate hain; jiska start us tir ke baad hai uske liye naya tir.',
        c(`
def min_arrows(pts):
    pts.sort(key=lambda p: p[1])
    arrows, end = 0, float("-inf")
    for s, e in pts:
        if s > end:
            arrows += 1; end = e
    return arrows
print(min_arrows([[10, 16], [2, 8], [1, 6], [7, 12]]))`),
        o('2'),
        '## Maximum overlap (sweep line)',
        'Kisi bhi waqt kitne events ek saath chal rahe? Har interval ke start par +1 aur end par -1 event banao, sort karke chalo aur running sum ka max lo (meeting rooms ka alternate solution).',
        c(`
def max_overlap(iv):
    ev = []
    for s, e in iv:
        ev.append((s, 1)); ev.append((e, -1))
    ev.sort()                                  # same time par -1 pehle (end, phir start)
    cur = best = 0
    for _, d in ev:
        cur += d; best = max(best, cur)
    return best
print(max_overlap([[0, 30], [5, 10], [15, 20]]))`),
        o('2'),
        '> Pattern: intervals = **sort + ek pass**. Kis cheez se sort karna hai (start ya end) wahi trick hai.',
      ],
      quiz: [
        ['Intervals problems me pehla step?', 'Sort karna', 'Hash map banana', 'Recursion', 'Binary search', 'Sort ke baad overlaps paas-paas aate hain.'],
        ['Merge me end update `max(...)` kyu?', 'Naya interval chhota bhi ho sakta hai (andar samaya hua)', 'Speed ke liye', 'Sort ke liye', 'Koi reason nahi', '[1,10] aur [2,3] me end 10 hi rehna chahiye.'],
        ['Min arrows me sort kis par?', 'End', 'Start', 'Length', 'Index', 'Pehle end par tir maarne se zyada balloons fatte hain.'],
        ['Merge intervals ki complexity?', 'O(n log n)', 'O(n)', 'O(n^2)', 'O(log n)', 'Sort dominate karta hai.'],
      ],
    },
    {
      id: 'm13l3', title: 'Bit manipulation aur pattern cheat sheet', mins: 12,
      def: 'Bit manipulation uses operators like XOR, AND, OR and shifts to work on the binary representation of integers; XOR cancels equal pairs, and n & (n - 1) clears the lowest set bit.',
      lines: [
        '## Bit operators',
        '- `a & b` (AND): dono 1 to 1. `a | b` (OR): koi ek 1 to 1. `a ^ b` (XOR): alag ho to 1.',
        '- `a << k`: k bit left (x 2^k). `a >> k`: k bit right (// 2^k). `~a`: bits ulte.',
        c(`
print(5 & 3, 5 | 3, 5 ^ 3, 1 << 4, 20 >> 2)
print(bin(13), bin(13).count("1"))`),
        o("1 7 6 16 5\n0b1101 3"),
        '`5 = 101`, `3 = 011`: AND = 001 (1), OR = 111 (7), XOR = 110 (6).',
        '## XOR ke teen gun',
        '`x ^ x = 0`, `x ^ 0 = x`, aur XOR commutative hai. Isliye jab sab elements do-do baar ho aur ek akela ho to sab ko XOR kar do: jodi wale cancel ho jate hain.',
        c(`
def single(a):
    r = 0
    for x in a: r ^= x
    return r
print(single([4, 1, 2, 1, 2]))

a, b = 3, 8
a ^= b; b ^= a; a ^= b            # swap bina temp ke
print(a, b)`),
        o('4\n8 3'),
        '## Kaam ki tricks',
        '- **Odd/even:** `n & 1`. **Power of two:** `n > 0 and n & (n - 1) == 0`.',
        '- **Lowest set bit hatao:** `n & (n - 1)`. Isse **set bits ginna** (Brian Kernighan) loop me jitne 1 utne steps.',
        '- **i-th bit check:** `(n >> i) & 1`. Set: `n | (1 << i)`. Clear: `n & ~(1 << i)`.',
        c(`
def count_bits(n):
    cnt = 0
    while n:
        n &= n - 1               # lowest 1 bit hata do
        cnt += 1
    return cnt
print(count_bits(13), count_bits(255), 16 & 15 == 0)

# subsets bitmask se: n elements ke 2^n subsets
a = ["x", "y", "z"]
for mask in range(3):                       # pehle 3 masks dikhate hain
    print([a[i] for i in range(3) if (mask >> i) & 1])`),
        o("3 8 True\n[]\n['x']\n['y']"),
        '## Pattern cheat sheet (poore course ka sar)',
        g({ t: 'bar', title: 'Sawal ka type -> kaun sa pattern', i: [['sorted + pair', 1, '#10b981', 'two pointers'], ['subarray/substring', 2, '#14b8a6', 'sliding window / prefix sum'], ['dekha tha kya?', 3, '#f59e0b', 'hash map / set'], ['agla bada', 4, '#f97316', 'monotonic stack'], ['K sabse bade', 5, '#ef4444', 'heap'], ['saare combos', 6, '#a855f7', 'backtracking'], ['min/max + overlap', 7, '#6366f1', 'DP'], ['shortest steps', 8, '#0ea5e9', 'BFS'], ['dependencies', 9, '#84cc16', 'topological sort']] }),
        '> Is table ko yaad karo. Naya sawal aaye to pehle pucho: "ye inme se kis type ka hai?"',
      ],
      quiz: [
        ['`x ^ x` ka result?', '0', 'x', '1', '2x', 'Barabar bits XOR par 0 deti hain.'],
        ['Power of two check?', 'n > 0 and n & (n - 1) == 0', 'n % 3 == 0', 'n & 1', 'n >> 1 == n', 'Power of two me sirf ek bit set hota hai.'],
        ['`n & (n - 1)` kya karta hai?', 'Lowest set bit hata deta hai', 'Highest bit hata deta hai', 'n ko double karta hai', 'Bits ulte karta hai', 'Set bits ginne me use hota hai.'],
        ['`[4,1,2,1,2]` me akela number XOR se kaise?', 'Sab ko XOR karo, jodi cancel ho jati hai', 'Sort karo', 'Sum karo', 'Max lo', 'x ^ x = 0 se jodi gayab aur akela bachta hai.'],
        ['`5 & 3`?', '1', '7', '6', '2', '101 & 011 = 001.'],
      ],
    },
  ],
};
