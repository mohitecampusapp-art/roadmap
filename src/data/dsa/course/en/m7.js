import { c, d, g } from '../../../deep/h.js';

// English version of module m7. Positional: order = tools/en-dump.mjs m7. null = keep original.
export default [
  /* 0 */ 'Recursion and backtracking',
  /* 1 */ 'Recursive thinking, call stack, recursion tree, subsets, permutations, combination sum, N-Queens and grid search.',
  /* 2 */ 'Recursion: base case, recursive case and trust',
  /* 3 */ '## Precise definition',
  /* 4 */ '- **Recursion:** a function calling **itself on a smaller input** until a **base case** is reached.',
  /* 5 */ '- **Three things:** (1) base case (the stopping condition), (2) recursive case (a smaller subproblem), (3) combining/returning the work.',
  /* 6 */ '- Every call gets a **stack frame**; depth `d` => space O(d).',
  /* 7 */ '## What is recursion',
  /* 8 */ 'When a function calls itself on a **smaller** input and at some point stops and gives a direct answer, it is called recursion. Two things are necessary: a **base case** (where to stop) and a **recursive case** (how to make the problem smaller). If you forget the base case the function never stops and the stack overflows.',
  /* 9 */ '## The way of thinking: "have trust"',
  /* 10 */ 'Beginners try to trace the whole recursion and get lost. Better: assume **someone else will solve the smaller problem**; you only think how to build the answer of the bigger problem using that answer. For example `fact(n) = n * fact(n-1)`: trust that `fact(n-1)` will come out right.',
  /* 11 */ '## What happens on the call stack',
  /* 12 */ 'Every call pushes its own frame on the stack. At the base case the answer comes back and the frames are popped one by one.',
  /* 13 */ g({ title: 'fact(3): calls going in, answers coming out', n: [['a', 'fact(3)', 0, 0, 'svc'], ['b', 'fact(2)', 1, 0, 'svc'], ['d', 'fact(1)|returns 1', 2, 0, 'hl']], e: [['a', 'b', 'call'], ['b', 'd', 'call'], ['d', 'b', 'return 1', 'c'], ['b', 'a', 'return 2', 'c']], note: 'fact(2) = 2*1 = 2, fact(3) = 3*2 = 6.' }),
  /* 14 */ 'Instead of multiplying x n times, halve it: `x^n = (x^(n/2))^2` (and one more x if n is odd). n halves in every call, so it is O(log n).',
  /* 15 */ '## Common mistakes',
  /* 16 */ '- Forgetting the base case or writing it wrong (infinite recursion).',
  /* 17 */ '- The input does not get smaller (like `f(n)` calling `f(n)` itself).',
  /* 18 */ '- Doing the same work again and again (fib) -> memoization (module 12).',
  /* 19 */ '- Very deep recursion (n = 10^5) -> use iteration or a stack.',
  /* 20 */ '> A formula to look at recursion: **answer = (some work) + (answer of the smaller input)**.',
  /* 21 */ '## Common mistakes',
  /* 22 */ '- The recursive call is not on a smaller input: calling `fact(n)` from `fact(n)`.',
  /* 23 */ 'Why is the base case necessary in recursion?',
  /* 24 */ 'Otherwise the function never stops (stack overflow)',
  /* 25 */ 'To increase speed',
  /* 26 */ 'To save memory',
  /* 27 */ 'For syntax',
  /* 28 */ 'The base case is the stopping point of recursion.',
  /* 29 */ 'What is the complexity of `power(x, n)` by halving?',
  /* 30 */ 'In every recursion n becomes half.',
  /* 31 */ 'Where is every recursive call kept?',
  /* 32 */ 'The call stack keeps the local variables of every call.',
  /* 33 */ 'Recursion tree and complexity',
  /* 34 */ '## Precise definition',
  /* 35 */ '- **Recursion tree:** every call is a node, its recursive calls are the children. Number of nodes = time, height of the tree = stack space.',
  /* 36 */ '- **Overlapping subproblems:** the same call again and again (fib(2) many times). This gives exponential time; fix it with **memoization** or DP.',
  /* 37 */ '## Draw the tree, count',
  /* 38 */ 'Think of every recursive call as a node and the calls inside it as children. Complexity = **total nodes x work per node**. Look at two things: the **branching factor** (how many calls one call makes) and the **depth** (how deep it goes).',
  /* 39 */ '- Half the input at every level, two calls, merge work n: **O(n log n)** (merge sort).',
  /* 40 */ 'Merge sort: `T(n) = 2 T(n/2) + O(n)`. The tree has log n levels and the total work at every level is n, so **O(n log n)**. Binary search: `T(n) = T(n/2) + O(1)` -> **O(log n)**. Naive fib: `T(n) = T(n-1) + T(n-2)` -> about 1.6^n (upper bound O(2^n)).',
  /* 41 */ 'n elements have 2^n subsets (each element: take it or not). Permutations are n!. That is why backtracking works only for small n (<= 20 / <= 10).',
  /* 42 */ 'Space = **the length of the deepest chain** x the size of each frame. For subsets the depth is n, so the extra stack is O(n) (space to store the answers is separate).',
  /* 43 */ 'In naive fib the same subproblems come again and again. Save the results in a dict and the calls become O(n).',
  /* 44 */ '> When the recursion tree shows the **same node again and again**, apply memoization (DP); when every node is **different** (subsets), backtracking is the right tool.',
  /* 45 */ d(`
                fib(4)
              /        \\
         fib(3)         fib(2)
         /     \\        /    \\
     fib(2)   fib(1) fib(1)  fib(0)
     /    \\
 fib(1)  fib(0)

Total calls = 9.  fib(2) was computed twice, fib(1) three times.
At n = 30 ~ 2.7 million calls (O(2^n));  with memo only 31 calls (O(n)).
`),
  /* 46 */ '## Common mistakes',
  /* 47 */ '- "Two recursive calls = O(2^n)" is not always true: if every call halves the input (merge sort) it is O(n log n).',
  /* 48 */ 'Two half-sized halves and O(n) merge work.',
  /* 49 */ 'How many subsets does a 3-element set have?',
  /* 50 */ 'When is memoization useful?',
  /* 51 */ 'When the same subproblem comes again and again',
  /* 52 */ 'When all subproblems are different',
  /* 53 */ 'When the input is very small',
  /* 54 */ 'When you want to use a loop',
  /* 55 */ 'When there is overlap, the saved result is reused.',
  /* 56 */ '## Precise definition',
  /* 57 */ '- **Backtracking:** explore all possibilities with DFS: **choose -> explore -> un-choose**. As soon as a path is seen to be wrong, go back from there (pruning).',
  /* 58 */ '- The output or state space can be exponential (subsets 2^n, permutations n!), but pruning reduces the work.',
  /* 59 */ 'Backtracking is a kind of **smart brute force**: try all options, but the moment you know a path will not work, return immediately (pruning). Three steps: **choose** (take an option), **explore** (go deeper with recursion), **unchoose** (remove the option so that another can be tried).',
  /* 60 */ g({ title: 'Subsets of [1,2]: take or leave every element', n: [['r', 'start []', 1, 0, 'client'], ['a', '[1]', 0, 1, 'svc'], ['b', '[]', 2, 1, 'svc'], ['c', '[1,2]', 0, 2, 'hl'], ['d', '[1]', 1, 2, 'hl'], ['e', '[2]', 2, 2, 'hl'], ['f', '[]', 3, 2, 'hl']], e: [['r', 'a', 'take 1'], ['r', 'b', 'leave 1'], ['a', 'c', 'take 2'], ['a', 'd', 'leave 2'], ['b', 'e', 'take 2'], ['b', 'f', 'leave 2']] }),
  /* 61 */ c(`
def subsets(a):
    out = []
    def go(i, cur):
        if i == len(a):
            out.append(cur[:])        # keep a copy, cur keeps changing
            return
        go(i + 1, cur)                # do not take a[i]
        cur.append(a[i])              # choose
        go(i + 1, cur)                # explore
        cur.pop()                     # unchoose
    go(0, [])
    return out
print(subsets([1, 2, 3]))`),
  /* 62 */ 'The **copy** in `out.append(cur[:])` is necessary, otherwise all answers point to the same list and everything will look empty at the end. This is the most common mistake in backtracking.',
  /* 63 */ '**Problem:** make the target by adding up candidates (distinct), you may use each number any number of times. `[2,3,6,7]`, target 7 -> `[[2,2,3],[7]]`.',
  /* 64 */ c(`
def combo_sum(c, target):
    out = []
    def go(i, rem, cur):
        if rem == 0:
            out.append(cur[:]); return
        if rem < 0 or i == len(c):    # pruning: too much or options exhausted
            return
        cur.append(c[i])
        go(i, rem - c[i], cur)        # the same number can be used again
        cur.pop()
        go(i + 1, rem, cur)           # skip this number and move on
    go(0, target, [])
    return out
print(combo_sum([2, 3, 6, 7], 7))`),
  /* 65 */ '**Pruning:** returning immediately at `rem < 0` saves the whole subtree. Sorting the candidates and breaking at `c[i] > rem` saves even more.',
  /* 66 */ '## When to use backtracking',
  /* 67 */ 'When the problem says "list all possible combinations/arrangements" or "find any valid arrangement" and n is small. The exponential part is in the output itself, so time O(2^n) or O(n!) is normal.',
  /* 68 */ '> Remember the template: `def go(state): if complete: save; return; for option in choices: if valid: choose; go(next); unchoose`.',
  /* 69 */ g({ title: 'Subsets of [1, 2]: take or leave every element', n: [['r', '[]|start', 0, 1, 'client'], ['a', '[1]', 1, 0, 'svc'], ['b', '[]', 1, 2, 'svc'], ['a1', '[1,2]|answer', 2, 0, 'db'], ['a2', '[1]|answer', 2, 1, 'db'], ['b1', '[2]|answer', 2, 2, 'db'], ['b2', '[]|answer', 2, 3, 'db']], e: [['r', 'a', 'take 1', ''], ['r', 'b', 'leave 1', ''], ['a', 'a1', 'take 2', ''], ['a', 'a2', 'leave 2', ''], ['b', 'b1', 'take 2', ''], ['b', 'b2', 'leave 2', '']] }),
  /* 70 */ d(`
go(i=0, path=[])
  choose 1 -> path=[1]
    go(i=1)
      choose 2 -> path=[1,2]  i==n -> add [1,2] to the answer
      un-choose 2 -> path=[1]  (leave 2) i==n -> add [1] to the answer
  un-choose 1 -> path=[]
    go(i=1)
      choose 2 -> [2]   -> answer [2]
      un-choose -> []   -> answer []
Answer: [1,2] [1] [2] []   (2^2 = 4)
`),
  /* 71 */ '## Common mistakes',
  /* 72 */ '- Add a **copy** of `path` (`path[:]`) to the result, otherwise changing it later also changes the old answers.',
  /* 73 */ 'Take an option, go ahead, take it back.',
  /* 74 */ 'Why `[:]` in `out.append(cur[:])`?',
  /* 75 */ 'To make a copy, otherwise changing cur changes all answers',
  /* 76 */ 'To sort',
  /* 77 */ 'For speed',
  /* 78 */ 'A list is a reference; without a copy all entries are the same list.',
  /* 79 */ 'What is pruning?',
  /* 80 */ 'Immediately abandoning a path that cannot be valid',
  /* 81 */ 'Sorting the array',
  /* 82 */ 'Freeing memory',
  /* 83 */ 'Turning recursion into a loop',
  /* 84 */ 'Like returning at rem < 0.',
  /* 85 */ 'Two choices for every element.',
  /* 86 */ 'Permutations, N-Queens and Word Search',
  /* 87 */ '## Precise definition',
  /* 88 */ '- **Permutation:** any order of all elements (n! ways). **Combination:** order does not matter (a subset of size k).',
  /* 89 */ '- **N-Queens:** place n queens on an n x n board so that none attacks another (no same row, column or diagonal).',
  /* 90 */ 'At every position try the elements that are not used yet. Track them with a `used` array.',
  /* 91 */ 'Time O(n * n!) (n! permutations, n to copy each one).',
  /* 92 */ 'Place n queens on an n x n board so that none attacks another (same row/column/diagonal). Place queens row by row. Track the columns and both diagonals in sets: `r - c` is constant for one diagonal, `r + c` for the other.',
  /* 93 */ 'Because of pruning, instead of 16 million possibilities for 8-queens only a few thousand nodes need to be seen.',
  /* 94 */ 'Start from any cell of the grid, move in 4 directions and match the letters of the word. A cell can be used only once in one path, so mark the cell when visiting and unmark it on the way back.',
  /* 95 */ '`"ABCB"` is False because the last B would need the very first B again, which is not allowed. Time O(R*C*4^L) in the worst case (L = word length).',
  /* 96 */ 'Both are recursion. Backtracking finds/counts **all solutions** (every path of the tree). DP comes in when you only need a **count or the best value** and subproblems repeat. Write backtracking first, and memoize if you see repetition.',
  /* 97 */ d(`
row0 col0  ok
  row1: col0 same col X, col1 diag X, col2 ok -> (1,2)
    row2: col0 col X, col1 diag X, col2 col X, col3 diag X  -> none, BACKTRACK
  row1: col3 ok -> (1,3)
    row2: col0 col X, col1 ok -> (2,1)
      row3: col0 X, col1 X, col2 diag X, col3 X -> BACKTRACK
    row2: col2 diag X, col3 col X -> BACKTRACK
  row1 over -> BACKTRACK to row0
row0 col1  ok
  row1: col3 ok            -> (1,3)
    row2: col0 ok          -> (2,0)
      row3: col2 ok        -> (3,2)   ALL ROWS FILLED -> solution
Solution columns = [1, 3, 0, 2]    (n=4 has 2 solutions, the other is [2, 0, 3, 1])
`),
  /* 98 */ '## Common mistakes',
  /* 99 */ '- In permutations the "used" array, or undoing the swap in the swap-based approach.',
  /* 100 */ 'How many distinct solutions does 4-queens have?',
  /* 101 */ 'n=4 has exactly 2 solutions.',
  /* 102 */ 'In N-Queens, how does `r - c` behave along one diagonal?',
  /* 103 */ 'It keeps changing',
  /* 104 */ 'Always 0',
  /* 105 */ 'Always n',
  /* 106 */ 'All cells of one diagonal have the same r-c.',
  /* 107 */ 'Why do we mark the cell with "#" in word search?',
  /* 108 */ 'So the same cell is not used again in the same path',
  /* 109 */ 'To delete the cell',
  /* 110 */ 'To sort',
  /* 111 */ 'To increase speed',
  /* 112 */ 'With the visited mark the loop does not step back onto the same cell.',
  /* 113 */ 'n! results, and n to copy each.',
  /* 114 */ 'What is the difference between backtracking and DP?',
  /* 115 */ 'Backtracking explores all solutions; DP reuses overlapping subproblems',
  /* 116 */ 'Both are exactly the same',
  /* 117 */ 'DP uses only loops',
  /* 118 */ 'Backtracking has no recursion',
  /* 119 */ 'Different goals: enumerate vs optimise/count.',
];
