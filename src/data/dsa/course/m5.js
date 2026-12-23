import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

export default {
  id: 'm5',
  title: 'Stacks aur queues',
  blurb: 'LIFO/FIFO, valid parentheses, monotonic stack, deque, sliding window maximum aur design sawal.',
  lessons: [
    {
      id: 'm5l1', title: 'Stack: LIFO aur uske classic use', mins: 12,
      def: 'A stack is a last-in first-out structure supporting push, pop and peek in O(1); it is used for undo, bracket matching, expression evaluation and function calls.',
      lines: [
        '## Stack ka matlab',
        'Plates ka dher socho: jo plate sabse last me rakhi wahi sabse pehle uthti hai. Yahi **LIFO (Last In, First Out)** hai. Teen main operations: **push** (upar rakho), **pop** (upar se hatao), **peek** (upar wala dekho). Teeno **O(1)**. Python me list se hi stack ban jata hai: `append` push hai, `pop()` pop hai, `st[-1]` peek hai.',
        g({ title: 'Stack: sirf top se kaam', n: [['p', 'push(3)', 0, 0, 'client'], ['s', 'Stack|[1, 2, 3] <- top', 1, 0, 'db'], ['q', 'pop() -> 3', 2, 0, 'client']], e: [['p', 's', ''], ['s', 'q', '']] }),
        '## Real life me kahan',
        '- Editor ka **undo**, browser ka **back button**.',
        '- Function **call stack** (recursion).',
        '- Brackets / HTML tags ka matching, expression evaluation.',
        '- DFS (depth first search) ka iterative version.',
        '## Valid parentheses',
        '**Sawal:** string me `() [] {}` sahi tarah se band hain ya nahi. `"{[()]}"` True, `"([)]"` False.',
        'Idea: har opening bracket stack me daalo. Closing bracket aaye to stack ke top se match hona chahiye; match nahi hua to galat. End me stack khali hona chahiye.',
        c(`
def valid(s):
    pair = {")": "(", "]": "[", "}": "{"}
    st = []
    for ch in s:
        if ch in "([{":
            st.append(ch)
        else:
            if not st or st.pop() != pair[ch]:
                return False
    return not st

print(valid("{[()]}"), valid("([)]"), valid("(("), valid(""))`),
        o('True False False True'),
        'Dry run `"([)]"`: ( push, [ push, ) aaya to top `[` hai par chahiye `(`, mismatch -> False. Time O(n), space O(n).',
        '## Postfix expression evaluate karna',
        '`"2 3 4 * +"` matlab 2 + (3 x 4) = 14. Numbers ko stack me daalo; operator aaye to do numbers pop karke operation karo aur result wapas push karo.',
        c(`
def eval_postfix(tokens):
    st = []
    for t in tokens:
        if t in "+-*/":
            b = st.pop(); a = st.pop()      # pehle b nikla, phir a
            if t == "+": st.append(a + b)
            elif t == "-": st.append(a - b)
            elif t == "*": st.append(a * b)
            else: st.append(int(a / b))
        else:
            st.append(int(t))
    return st[0]
print(eval_postfix("2 3 4 * +".split()), eval_postfix("10 2 8 * + 3 -".split()))`),
        o('14 23'),
        'Subtraction/division me order ka dhyan: `a - b` me a pehle push hua tha isliye `b` pehle pop hota hai.',
        '## Min Stack: O(1) me minimum',
        'Har element ke saath "ab tak ka minimum" bhi rakh lo. Pop karne par uska minimum bhi saath chala jata hai.',
        c(`
class MinStack:
    def __init__(self): self.st = []                  # (value, min_so_far)
    def push(self, x):
        m = min(x, self.st[-1][1]) if self.st else x
        self.st.append((x, m))
    def pop(self): return self.st.pop()[0]
    def get_min(self): return self.st[-1][1]

s = MinStack()
for v in [5, 3, 7, 2]: s.push(v)
print(s.get_min()); s.pop(); print(s.get_min())`),
        o('2\n3'),
      ],
      quiz: [
        ['Stack kis order me kaam karta hai?', 'LIFO', 'FIFO', 'Sorted order', 'Random', 'Last in first out.'],
        ['`"([)]"` valid parentheses me?', 'False', 'True', 'Error', 'Sirf warning', 'Closing `)` ke time top `[` hai, match nahi.'],
        ['Postfix `"3 4 +"` me `+` aane par kya hota hai?', 'Do numbers pop, jodo, result push', 'Sirf ek pop', 'Stack khali karo', 'Result print karo', 'Operator do operands maangta hai.'],
        ['Min Stack me getMin O(1) kaise?', 'Har entry ke saath current minimum store karke', 'Har baar sort karke', 'Poora scan karke', 'Binary search se', 'Minimum push ke samay hi nikal kar saath me save hota hai.'],
      ],
    },
    {
      id: 'm5l2', title: 'Monotonic stack: next greater element', mins: 13,
      def: 'A monotonic stack keeps its elements in sorted order by popping smaller (or larger) items before pushing; it answers next-greater/smaller queries for all elements in O(n).',
      lines: [
        '## Problem',
        'Har day ka temperature diya hai. Har din ke liye batao ki **kitne din baad** garam din aayega (nahi aayega to 0). `[73,74,75,71,69,72,76,73]` -> `[1,1,4,2,1,1,0,0]`.',
        '**Brute force:** har din se aage dekho, O(n^2).',
        '## Idea: stack me "intezaar karne wale" din',
        'Stack me un dino ke **index** rakho jinko abhi tak garam din nahi mila. Naya din aaye to jitne stack ke top ke din isse thande hain unka intezaar khatam: unhe pop karo aur unka answer = abhi ka index - unka index. Phir naya din push karo. Is tarah stack me temperatures hamesha ghatte order me rehte hain, isliye **monotonic** kehte hain.',
        c(`
def daily_temps(t):
    res = [0] * len(t)
    st = []                              # indices, temps decreasing
    for i, x in enumerate(t):
        while st and t[st[-1]] < x:
            j = st.pop()
            res[j] = i - j
        st.append(i)
    return res
print(daily_temps([73, 74, 75, 71, 69, 72, 76, 73]))`),
        o('[1, 1, 4, 2, 1, 1, 0, 0]'),
        '## Dry run',
        '- i=0 (73): stack [0]. i=1 (74): 73<74 pop 0 -> res[0]=1. stack [1].',
        '- i=2 (75): pop 1 -> res[1]=1. stack [2].',
        '- i=3 (71): stack [2,3]. i=4 (69): stack [2,3,4].',
        '- i=5 (72): pop 4 (69) -> res[4]=1; pop 3 (71) -> res[3]=2. stack [2,5].',
        '- i=6 (76): pop 5 -> res[5]=1; pop 2 -> res[2]=4. stack [6].',
        '- i=7 (73): stack [6,7]; end tak koi nahi, res[6]=res[7]=0.',
        '**Complexity:** har index ek baar push aur ek baar pop, total **O(n)**. while loop dekhkar O(n^2) mat samajhna.',
        '## Next greater element',
        c(`
def next_greater(a):
    res = [-1] * len(a)
    st = []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            res[st.pop()] = x
        st.append(i)
    return res
print(next_greater([2, 1, 2, 4, 3]))`),
        o('[4, 2, 4, -1, -1]'),
        '## Isi pattern ke sawal',
        '- Next/previous smaller ya greater element.',
        '- **Largest rectangle in histogram** (har bar ka left/right chhota bar dhoondo).',
        '- Stock span, trapping rain water (stack version).',
        '> Jab "agla bada/chhota element" ya "kitna door" jaisa sawal dikhe to monotonic stack socho.',
      ],
      quiz: [
        ['Monotonic stack ki total complexity?', 'O(n)', 'O(n^2)', 'O(n log n)', 'O(1)', 'Har element ek baar push aur ek baar pop hota hai.'],
        ['Daily temperatures me stack me kya rakhte hain?', 'Un dino ke index jinka answer abhi baaki hai', 'Sirf temperatures sorted', 'Answers', 'Max temperature', 'Index se doori nikalni hoti hai.'],
        ['`next_greater([2,1,2,4,3])` me pehle 2 ka answer?', '4', '2', '1', '-1', 'Pehle 2 ke baad pehla bada element 4 hai.'],
        ['Kaun sa problem monotonic stack se hota hai?', 'Largest rectangle in histogram', 'Binary search', 'Merge two lists', 'Prefix sum', 'Har bar ke chhote left/right neighbour stack se milte hain.'],
      ],
    },
    {
      id: 'm5l3', title: 'Queue, deque aur sliding window maximum', mins: 13,
      def: 'A queue is first-in first-out with O(1) enqueue and dequeue (use collections.deque); a deque supports O(1) operations at both ends and enables the sliding window maximum in O(n).',
      lines: [
        '## Queue: line me khade log',
        'Jo pehle aaya wahi pehle bahar: **FIFO**. Operations: **enqueue** (peeche jodo), **dequeue** (aage se nikalo). Python list se `pop(0)` O(n) hai, isliye hamesha `collections.deque` use karo (dono sire O(1)).',
        c(`
from collections import deque
q = deque()
q.append(1); q.append(2); q.append(3)    # enqueue
print(q.popleft(), q)                    # dequeue
q.appendleft(0)                          # deque: aage bhi jod sakte hain
print(list(q))`),
        o('1 deque([2, 3])\n[0, 2, 3]'),
        '## Queue kahan use hoti hai',
        '- **BFS** (graph/tree level by level), task scheduling, printer queue, message queues (Kafka, SQS).',
        '- Cache/streaming buffers, rate limiting.',
        '## Circular queue',
        'Fixed size array me front aur rear indices ko `% size` se ghumate hain taaki jagah dobara use ho. Size full ya empty ka farak karne ke liye count rakhte hain.',
        c(`
class Circular:
    def __init__(self, k):
        self.a = [0] * k; self.k = k; self.f = 0; self.n = 0
    def enq(self, x):
        if self.n == self.k: return False
        self.a[(self.f + self.n) % self.k] = x; self.n += 1; return True
    def deq(self):
        if self.n == 0: return None
        x = self.a[self.f]; self.f = (self.f + 1) % self.k; self.n -= 1; return x
cq = Circular(2)
print(cq.enq(1), cq.enq(2), cq.enq(3), cq.deq(), cq.enq(3))`),
        o('True True False 1 True'),
        '## Queue ko do stacks se banana',
        'Do stacks lo: `inp` aur `out`. Push `inp` me. Pop ke time agar `out` khali hai to `inp` ka sab kuch ulta karke `out` me daal do. Har element max ek baar move hota hai, to pop **amortized O(1)** hai.',
        c(`
class MyQueue:
    def __init__(self): self.inp = []; self.out = []
    def push(self, x): self.inp.append(x)
    def pop(self):
        if not self.out:
            while self.inp: self.out.append(self.inp.pop())
        return self.out.pop()
mq = MyQueue()
for x in [1, 2, 3]: mq.push(x)
print(mq.pop(), mq.pop())`),
        o('1 2'),
        '## Sliding window maximum (deque ka star example)',
        '**Sawal:** array aur window size k; har window ka max nikalo. `[1,3,-1,-3,5,3,6,7]`, k=3 -> `[3,3,5,5,6,7]`.',
        'Brute force O(n*k). Idea: deque me **indices** rakho aise ki unki values ghatti hui hon. Front me hamesha window ka max hota hai. Naya element aaye to peeche se chhote elements hata do (wo kabhi max nahi banenge). Front agar window se bahar ho gaya to hata do.',
        c(`
from collections import deque
def window_max(a, k):
    dq, out = deque(), []
    for i, x in enumerate(a):
        while dq and a[dq[-1]] <= x:     # chhote ab bekaar
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:               # front window se bahar
            dq.popleft()
        if i >= k - 1:
            out.append(a[dq[0]])
    return out
print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))`),
        o('[3, 3, 5, 5, 6, 7]'),
        'Har index ek baar andar aur ek baar bahar jata hai: **O(n)**. Ye bhi monotonic structure hai (deque monotonic queue ki tarah).',
      ],
      quiz: [
        ['Python me queue ke liye kya use karna chahiye?', 'collections.deque', 'list with pop(0)', 'set', 'tuple', 'deque ke dono sire O(1) hain; list.pop(0) O(n) hai.'],
        ['Queue ka order?', 'FIFO', 'LIFO', 'Sorted', 'Random', 'First in first out.'],
        ['Do stacks se bani queue ka pop amortized kitna?', 'O(1)', 'O(n)', 'O(log n)', 'O(n^2)', 'Har element zyada se zyada ek baar inp se out me jata hai.'],
        ['Sliding window maximum ki complexity deque ke saath?', 'O(n)', 'O(n*k)', 'O(n log n)', 'O(k)', 'Har index ek baar push aur ek baar pop hota hai.'],
        ['Circular queue me index kaise ghumate hain?', '% size se', 'Array double karke', 'Sort karke', 'Linked list se', 'Modulo se end ke baad wapas 0 par aa jate hain.'],
      ],
    },
    {
      id: 'm5l4', title: 'Stack ke design aur decode sawal', mins: 11,
      def: 'Stacks naturally handle nested structures: decoding nested patterns, simplifying paths and evaluating expressions all push context on entering a level and restore it on leaving.',
      lines: [
        '## Nested structure = stack',
        'Jab bhi sawal me ek cheez ke andar doosri cheez aati ho (brackets, folders, nested function calls), to bahar wale ka context stack me save karo, andar ka kaam karo, phir bahar ka context wapas nikaal lo.',
        '## Decode string: `3[a2[c]]` -> `accaccacc`',
        'Jab `[` mile to abhi tak ka string aur pehle padha hua number stack me daalo, aur naya shuru karo. `]` par stack se nikalkar current string ko number baar repeat karke pichhle string me jod do.',
        c(`
def decode(s):
    st = []; cur = ""; num = 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == "[":
            st.append((cur, num)); cur = ""; num = 0
        elif ch == "]":
            prev, k = st.pop()
            cur = prev + cur * k
        else:
            cur += ch
    return cur
print(decode("3[a2[c]]"), decode("2[ab]c"))`),
        o('accaccacc ababc'),
        'Dry run `3[a2[c]]`: 3 -> `[` push ("", 3); a -> cur "a"; 2 -> `[` push ("a", 2), cur ""; c -> "c"; `]` pop ("a",2): cur = "a" + "c"*2 = "acc"; `]` pop ("",3): cur = "" + "acc"*3.',
        '## Simplify Unix path',
        '`"/a/./b/../../c/"` -> `"/c"`. Path ko `/` par todo; `..` aaye to stack se pop (agar ho), `.` aur khali ko ignore, baaki push.',
        c(`
def simplify(path):
    st = []
    for p in path.split("/"):
        if p == "..":
            if st: st.pop()
        elif p and p != ".":
            st.append(p)
    return "/" + "/".join(st)
print(simplify("/a/./b/../../c/"), simplify("/../"))`),
        o('/c /'),
        '## Recursion ko stack se badalna',
        'Recursion asal me system ka call stack hai. Bahut gehri recursion me RecursionError aa sakta hai; tab apna explicit stack use karke iterative likhte hain. Jaise DFS:',
        c(`
def dfs(graph, start):
    seen, st, order = set(), [start], []
    while st:
        u = st.pop()
        if u in seen: continue
        seen.add(u); order.append(u)
        for v in reversed(graph[u]):
            st.append(v)
    return order
g = {1: [2, 3], 2: [4], 3: [4], 4: []}
print(dfs(g, 1))`),
        o('[1, 2, 4, 3]'),
        '## Stack vs queue: kab kya',
        '- Stack: undo, nesting, DFS, "sabse recent pe kaam".',
        '- Queue: fairness, BFS, level order, "sabse pehle aaye pe kaam".',
        '- Deque: dono sire, sliding window.',
      ],
      quiz: [
        ['Nested brackets/encodings jaise problems ke liye kaun sa structure?', 'Stack', 'Queue', 'Hash map', 'Heap', 'Andar jate waqt context save aur bahar aate waqt restore karna stack ka kaam hai.'],
        ['`simplify("/a/./b/../../c/")`?', '/c', '/a/b/c', '/', '/a/c', '`.` ignore, `..` pichhla folder hata deta hai: a, b push, 2 baar `..` -> khali, phir c.'],
        ['DFS ka iterative version kis structure se hota hai?', 'Stack', 'Queue', 'Heap', 'Set only', 'DFS LIFO order me neighbours explore karta hai.'],
        ['BFS ke liye kya chahiye?', 'Queue', 'Stack', 'Heap', 'Trie', 'Level-by-level processing ke liye FIFO queue.'],
      ],
    },
  ],
};
