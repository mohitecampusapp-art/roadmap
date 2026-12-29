import { c, d, g } from '../../../deep/h.js';

// English version of module m5. Positional: order = tools/en-dump.mjs m5. null = keep original.
export default [
  /* 0 */ 'Stacks and queues',
  /* 1 */ 'LIFO/FIFO, valid parentheses, monotonic stack, deque, sliding window maximum and design problems.',
  /* 2 */ 'Stack: LIFO and its classic uses',
  /* 3 */ '## Precise definition',
  /* 4 */ '- **Stack:** an abstract data type where insert and remove happen **only at one end (the top)**. The order is **LIFO** (Last In, First Out).',
  /* 5 */ '- **Operations:** `push`, `pop`, `peek`, `is_empty`, all **O(1)**. In Python a list with `append/pop` is a stack.',
  /* 6 */ '- **When:** when you need "the most recent thing first": undo, matching, nested structures, DFS, expression evaluation.',
  /* 7 */ '## What a stack means',
  /* 8 */ 'Think of a pile of plates: the plate put last is picked first. That is **LIFO (Last In, First Out)**. Three main operations: **push** (put on top), **pop** (remove from the top), **peek** (look at the top). All three are **O(1)**. In Python a list is enough for a stack: `append` is push, `pop()` is pop, `st[-1]` is peek.',
  /* 9 */ g({ title: 'Stack: work only at the top', n: [['p', 'push(3)', 0, 0, 'client'], ['s', 'Stack|[1, 2, 3] <- top', 1, 0, 'db'], ['q', 'pop() -> 3', 2, 0, 'client']], e: [['p', 's', ''], ['s', 'q', '']] }),
  /* 10 */ '## Where in real life',
  /* 11 */ '**Problem:** check whether `() [] {}` in a string are closed properly. `"{[()]}"` is True, `"([)]"` is False.',
  /* 12 */ 'Idea: push every opening bracket on the stack. When a closing bracket comes it must match the top of the stack; if it does not match, it is invalid. At the end the stack must be empty.',
  /* 13 */ 'Dry run `"([)]"`: ( pushed, [ pushed, then ) comes but the top is `[` while `(` was needed, mismatch -> False. Time O(n), space O(n).',
  /* 14 */ '## Evaluating a postfix expression',
  /* 15 */ '`"2 3 4 * +"` means 2 + (3 x 4) = 14. Push numbers on the stack; when an operator comes, pop two numbers, apply the operation and push the result back.',
  /* 16 */ c(`
def eval_postfix(tokens):
    st = []
    for t in tokens:
        if t in "+-*/":
            b = st.pop(); a = st.pop()      # b comes out first, then a
            if t == "+": st.append(a + b)
            elif t == "-": st.append(a - b)
            elif t == "*": st.append(a * b)
            else: st.append(int(a / b))
        else:
            st.append(int(t))
    return st[0]
print(eval_postfix("2 3 4 * +".split()), eval_postfix("10 2 8 * + 3 -".split()))`),
  /* 17 */ 'Mind the order in subtraction/division: in `a - b`, a was pushed first, so `b` is popped first.',
  /* 18 */ 'Keep the "minimum so far" along with every element. When you pop, its minimum goes away with it.',
  /* 19 */ d(`
push 5   st=[(5,5)]                    min=5
push 3   st=[(5,5),(3,3)]              min=3
push 7   st=[(5,5),(3,3),(7,3)]        min=3
push 2   st=[(5,5),(3,3),(7,3),(2,2)]  min=2
pop      2 removed -> top (7,3)        min=3
(every entry carries the "min so far", so min is always O(1))
`),
  /* 20 */ '## Common mistakes',
  /* 21 */ '- `pop()`/`st[-1]` on an empty stack: check `if st` first.',
  /* 22 */ '- Forgetting the condition that the stack must be empty at the end of bracket matching (`"(("` would wrongly pass).',
  /* 23 */ 'In what order does a stack work?',
  /* 24 */ 'Only a warning',
  /* 25 */ 'At the closing `)` the top is `[`, no match.',
  /* 26 */ 'What happens in postfix `"3 4 +"` when `+` arrives?',
  /* 27 */ 'Pop two numbers, add, push the result',
  /* 28 */ 'Only one pop',
  /* 29 */ 'Empty the stack',
  /* 30 */ 'Print the result',
  /* 31 */ 'An operator needs two operands.',
  /* 32 */ 'How does Min Stack give getMin in O(1)?',
  /* 33 */ 'By storing the current minimum with every entry',
  /* 34 */ 'By sorting every time',
  /* 35 */ 'By scanning everything',
  /* 36 */ 'The minimum is computed at push time and saved along with the entry.',
  /* 37 */ '## Precise definition',
  /* 38 */ '- **Monotonic stack:** a stack whose elements always stay **increasing or decreasing**. When a new element comes, pop those that break the order.',
  /* 39 */ '- **Next Greater Element:** for each element, the first bigger element to its right. Brute force O(n^2); with a monotonic stack **O(n)** (every index is pushed once and popped once).',
  /* 40 */ 'The temperature of each day is given. For each day tell **how many days later** a warmer day comes (0 if it never comes). `[73,74,75,71,69,72,76,73]` -> `[1,1,4,2,1,1,0,0]`.',
  /* 41 */ '**Brute force:** look ahead from every day, O(n^2).',
  /* 42 */ '## Idea: "waiting" days on the stack',
  /* 43 */ 'Keep on the stack the **indices** of days that have not yet found a warmer day. When a new day comes, every day at the top of the stack that is colder than it stops waiting: pop it and its answer = current index - its index. Then push the new day. This way the temperatures on the stack are always in decreasing order, which is why it is called **monotonic**.',
  /* 44 */ '- i=7 (73): stack [6,7]; nobody until the end, res[6]=res[7]=0.',
  /* 45 */ '**Complexity:** every index is pushed once and popped once, total **O(n)**. Do not assume O(n^2) just because you see a while loop.',
  /* 46 */ '## Problems of the same pattern',
  /* 47 */ '- **Largest rectangle in histogram** (find the smaller bar on the left/right of every bar).',
  /* 48 */ '> When you see something like "next bigger/smaller element" or "how far", think monotonic stack.',
  /* 49 */ d(`
i  a[i]  popped (a[top] < a[i])           push    stack      res
0  2     -                                0       [0]        [-1,-1,-1,-1,-1]
1  1     -  (2 > 1)                       1       [0,1]
2  2     idx1 (1<2) -> res[1]=2           2       [0,2]      [-1, 2,-1,-1,-1]
3  4     idx2 (2<4) -> res[2]=4
         idx0 (2<4) -> res[0]=4           3       [3]        [ 4, 2, 4,-1,-1]
4  3     -  (4 > 3)                       4       [3,4]
end: the remaining indices (3, 4) have nothing bigger -> they stay -1
Answer [4, 2, 4, -1, -1]
`),
  /* 50 */ g({ title: 'A new element in a monotonic stack', n: [['n', 'new x arrives', 0, 0, 'client'], ['q', 'top < x ?', 1, 0, 'hl'], ['p', 'pop|answer of top = x', 2, 0, 'svc'], ['u', 'push x', 1, 1, 'db']], e: [['n', 'q', ''], ['q', 'p', 'yes', ''], ['p', 'q', 'again', ''], ['q', 'u', 'no', '']] }),
  /* 51 */ '## Common mistakes',
  /* 52 */ '- Decide first whether to keep the **value** or the **index** on the stack; for distance/width you need the index.',
  /* 53 */ '- For a circular array, run over the array twice (`i % n`).',
  /* 54 */ 'Every element is pushed once and popped once.',
  /* 55 */ 'What do we keep on the stack in Daily Temperatures?',
  /* 56 */ 'The indices of days whose answer is still pending',
  /* 57 */ 'Only the temperatures, sorted',
  /* 58 */ 'The distance has to be computed from the index.',
  /* 59 */ 'In `next_greater([2,1,2,4,3])`, what is the answer for the first 2?',
  /* 60 */ 'After the first 2, the first bigger element is 4.',
  /* 61 */ 'Which problem is solved with a monotonic stack?',
  /* 62 */ 'The smaller left/right neighbours of every bar come from the stack.',
  /* 63 */ 'Queue, deque and sliding window maximum',
  /* 64 */ '## Precise definition',
  /* 65 */ '- **Deque:** O(1) insert/remove at both ends (`collections.deque`). List `pop(0)` is O(n), so use a deque for a queue.',
  /* 66 */ '- **Monotonic deque:** keep indices in the deque so that their values stay decreasing; the **front** is always the maximum of the window.',
  /* 67 */ 'Whoever came first leaves first: **FIFO**. Operations: **enqueue** (add at the back), **dequeue** (remove from the front). With a Python list `pop(0)` is O(n), so always use `collections.deque` (O(1) at both ends).',
  /* 68 */ c(`
from collections import deque
q = deque()
q.append(1); q.append(2); q.append(3)    # enqueue
print(q.popleft(), q)                    # dequeue
q.appendleft(0)                          # deque: we can add at the front too
print(list(q))`),
  /* 69 */ '## Where a queue is used',
  /* 70 */ 'In a fixed-size array, the front and rear indices are rotated with `% size` so the space is reused. To tell full from empty we keep a count.',
  /* 71 */ '## Building a queue from two stacks',
  /* 72 */ 'Take two stacks: `inp` and `out`. Push into `inp`. When popping, if `out` is empty, move everything from `inp` into `out` in reverse. Every element moves at most once, so pop is **amortized O(1)**.',
  /* 73 */ '**Problem:** an array and a window size k; find the max of every window. `[1,3,-1,-3,5,3,6,7]`, k=3 -> `[3,3,5,5,6,7]`.',
  /* 74 */ 'Brute force is O(n*k). Idea: keep **indices** in a deque so that their values are decreasing. The front always holds the window max. When a new element comes, remove the smaller elements from the back (they can never be the max). If the front has left the window, remove it.',
  /* 75 */ 'Every index goes in once and out once: **O(n)**. This is also a monotonic structure (the deque acts like a monotonic queue).',
  /* 76 */ d(`
i  a[i]  what happened                                    deque (indices)   output
0  1     push                                           [0]
1  3     1 < 3 pop(0), push                             [1]
2  -1    push; window complete (i>=2)                   [1,2]             3
3  -3    push; front 1 is still in window (1..3)        [1,2,3]           3
4  5     front 1 is out (window 2..4) pop; 5 popped     [4]               5
         -3 and -1, push
5  3     push                                           [4,5]             5
6  6     6 popped 3 and 5, push                         [6]               6
7  7     7 popped 6, push                               [7]               7
Output [3, 3, 5, 5, 6, 7]   (every element pushed once, popped once => O(n))
`),
  /* 77 */ '## Common mistakes',
  /* 78 */ '- Check two things at every step: (1) if the front is outside the window, pop left, (2) pop smaller elements from the back.',
  /* 79 */ '- Keep the **index** in the deque, not the value, so you can tell when it leaves the window.',
  /* 80 */ 'What should you use for a queue in Python?',
  /* 81 */ 'A deque has O(1) at both ends; list.pop(0) is O(n).',
  /* 82 */ 'What is the amortized cost of pop in a queue made from two stacks?',
  /* 83 */ 'Every element moves from inp to out at most once.',
  /* 84 */ 'Every index is pushed once and popped once.',
  /* 85 */ 'How do the indices wrap around in a circular queue?',
  /* 86 */ 'By doubling the array',
  /* 87 */ 'By sorting',
  /* 88 */ 'With modulo, after the end they come back to 0.',
  /* 89 */ 'Stack design and decode problems',
  /* 90 */ '## Precise definition',
  /* 91 */ '- **Design problem:** build a data structure that gives the given operations in the given complexity (Min Stack O(1), Queue using stacks amortized O(1)).',
  /* 92 */ '- **Decode string pattern:** nested `k[...]` is solved with a stack: on `[` push (string so far, k), on `]` pop and repeat.',
  /* 93 */ 'Whenever a problem has one thing inside another (brackets, folders, nested function calls), save the outer context on the stack, do the inner work, then take the outer context back.',
  /* 94 */ 'When you meet `[`, push the string so far and the number read before it, and start fresh. On `]`, pop from the stack, repeat the current string that many times and attach it to the previous string.',
  /* 95 */ '`"/a/./b/../../c/"` -> `"/c"`. Split the path on `/`; on `..` pop from the stack (if possible), ignore `.` and empty parts, push the rest.',
  /* 96 */ '## Replacing recursion with a stack',
  /* 97 */ 'Recursion is really the system\'s call stack. Very deep recursion can raise RecursionError; then you write it iteratively with your own explicit stack. For example DFS:',
  /* 98 */ '## Stack vs queue: which when',
  /* 99 */ '- Stack: undo, nesting, DFS, "work on the most recent".',
  /* 100 */ '- Queue: fairness, BFS, level order, "work on whoever came first".',
  /* 101 */ d(`
ch   num   cur      stack            what happened
3    3     ""       []               number found
[    0     ""       [("",3)]         push (cur, num), reset
a    0     "a"      [("",3)]
2    2     "a"      [("",3)]
[    0     ""       [("",3),("a",2)] push, reset
c    0     "c"      [...]
]    0     "a"+"c"*2 = "acc"   [("",3)]   pop: prev+"c"*2
]    0     ""+"acc"*3 = "accaccacc" []    pop: prev+"acc"*3
Answer "accaccacc"
`),
  /* 102 */ '## Common mistakes',
  /* 103 */ '- Queue using two stacks: transfer only when the out-stack is empty; if you transfer every time it is O(n) per operation.',
  /* 104 */ 'Which structure is used for problems like nested brackets/encodings?',
  /* 105 */ 'Saving context on the way in and restoring it on the way out is the job of a stack.',
  /* 106 */ '`.` is ignored, `..` removes the previous folder: push a, b, two `..` -> empty, then c.',
  /* 107 */ 'Which structure gives the iterative version of DFS?',
  /* 108 */ 'DFS explores neighbours in LIFO order.',
  /* 109 */ 'What do you need for BFS?',
  /* 110 */ 'A FIFO queue for level-by-level processing.',
];
