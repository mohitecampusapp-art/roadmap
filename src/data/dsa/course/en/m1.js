import { c, d, g } from '../../../deep/h.js';

// English version of module m1. Positional: order = tools/en-dump.mjs m1. null = keep original.
export default [
  /* 0 */ 'Foundations: the programming you need for DSA',
  /* 1 */ 'Variables, loops, functions, built-in structures and how to read a problem. We use Python.',
  /* 2 */ 'Variables, memory and data types',
  /* 3 */ '## Precise definition',
  /* 4 */ '- **Variable:** the **name (label)** of an object in memory. In Python a variable does not hold the value, it *points* to the object.',
  /* 5 */ '- **Data type:** tells what kind of object it is and which operations are allowed on it (`int`, `float`, `str`, `bool`, `list`, `dict`...).',
  /* 6 */ '- **Mutable:** the object can be changed (list, dict, set). **Immutable:** it cannot be changed (int, str, tuple); "changing" it creates a new object.',
  /* 7 */ '## How a computer stores data',
  /* 8 */ 'Think of the computer memory (RAM) as a very long cupboard where every shelf has an address. When you write `x = 5`, Python puts 5 somewhere in memory and connects the name `x` to that place. That name is called a **variable**. A variable is not a box with the value locked inside; it is a **label** that points to a value. This difference will matter a lot when you study linked lists and references.',
  /* 9 */ g({ title: 'Variable = a name that points to a value in memory', n: [['x', 'x', 0, 0, 'client'], ['y', 'y', 0, 1, 'client'], ['v', 'value 5|(in memory)', 1, 0, 'db'], ['w', 'value 7', 1, 1, 'db']], e: [['x', 'v', 'points to'], ['y', 'w', 'points to']] }),
  /* 10 */ c(`
x = 5
y = x          # y points to the same 5
y = 7          # now y points to a new 7, x is not affected
print(x, y)`),
  /* 11 */ '- **int:** whole numbers (`42`, `-3`). Python ints have no limit, even very big numbers work.',
  /* 12 */ '- **float:** decimal numbers (`3.14`). Careful: floats are not exact, `0.1 + 0.2` gives `0.30000000000000004`. So never compare floats with `==`.',
  /* 13 */ '- **str:** text (`"hello"`). A string is **immutable**: once created its characters cannot be changed, you have to build a new string.',
  /* 14 */ '- **bool:** `True` or `False`. Conditions are made of these.',
  /* 15 */ '- **None:** means "nothing", like an empty answer.',
  /* 16 */ '> Interview tip: `//` and `%` appear a lot in DSA (extracting digits, even/odd, circular index). `n % 10` gives the last digit and `n // 10` removes the last digit.',
  /* 17 */ 'Some things can be changed after they are created (**mutable**: list, dict, set) and some cannot (**immutable**: int, str, tuple). When two variables point to the same list, both see the same list, so a change through one is visible through the other. This is a huge source of bugs.',
  /* 18 */ c(`
a = [1, 2, 3]
b = a            # not a copy, the same list
b.append(4)
print(a)         # a changed too
c3 = a[:]        # a real copy
c3.append(5)
print(a, c3)`),
  /* 19 */ '## Why this matters in DSA',
  /* 20 */ 'When we write `node.next = other` in a linked list, it is the same game of "pointing a label to another object". It also helps to understand the cost of copying an array: `b = a` is free (O(1)), while `a[:]` copies the whole list (O(n)).',
  /* 21 */ '## Dry run: references and immutability',
  /* 22 */ d(`
Code            a        b        What happened in memory
a = 5           a -> 5            created an int object 5
b = a           a -> 5 <- b       b grabbed the same object
a = a + 1       a -> 6   b -> 5   a new int 6 was created, a now points to it (5 was immutable)
`),
  /* 23 */ d(`
Code               x            y            Result
x = [1, 2]         x -> [1,2]
y = x              x,y -> [1,2]               one list, two names
y.append(3)        x,y -> [1,2,3]             the list was mutable: both see it
z = x.copy()       z -> [1,2,3] (separate)    changing z will not change x
`),
  /* 24 */ '## Common mistakes',
  /* 25 */ '- Treating `b = a` as a copy: for list/dict it is just a second name. To copy use `.copy()` or `list(a)`.',
  /* 26 */ '- Using `x = []` as a default argument (in later lessons): the same list is shared across all calls.',
  /* 27 */ '- Mixing up `==` (equal values) and `is` (same object).',
  /* 28 */ 'After `y = x`, what happens to x if you write `y = 7`? (x was 5)',
  /* 29 */ 'No effect, x is still 5',
  /* 30 */ 'x also becomes 7',
  /* 31 */ 'An error occurs',
  /* 32 */ 'x becomes None',
  /* 33 */ 'int is immutable and y = 7 only points the label y to a new 7; x keeps pointing to the old 5.',
  /* 34 */ 'What is the result of `10 // 3` in Python?',
  /* 35 */ '`//` is integer (floor) division; 3 fits into 10 three times.',
  /* 36 */ 'After `a = [1,2]; b = a; b.append(3)`, what is `a`?',
  /* 37 */ 'b = a does not make a copy, both point to the same list, so the append is visible in both.',
  /* 38 */ 'Which type is immutable?',
  /* 39 */ 'A string is immutable; list, dict and set are mutable.',
  /* 40 */ 'What is the simplest way to get the last digit of a number?',
  /* 41 */ 'Modulo 10 gives the last digit; n // 10 removes the last digit.',
  /* 42 */ 'Conditions and loops: flow control',
  /* 43 */ '## Precise definition',
  /* 44 */ '- **Loop invariant:** a fact that is true at the start of every iteration. It is what proves the loop is correct.',
  /* 45 */ 'To make decisions a program needs a **condition** that gives True or False. In Python, indentation (4 spaces) defines the code block. Conditions use `and`, `or`, `not` and comparisons like `==`, `!=`, `<`, `>`, `<=`, `>=`.',
  /* 46 */ 'Use `for` when you know what to iterate over (list, string, range). `range(n)` gives 0 to n-1, n itself is not included. This is the most common cause of "off by one" errors, so always check on a small example.',
  /* 47 */ 'Use `while` when you do not know how many times it will run and only have a condition to stop (for example `lo <= hi` in binary search). You must change the condition inside the loop, otherwise you get an **infinite loop**.',
  /* 48 */ '## break, continue and nested loops',
  /* 49 */ '`break` stops the loop immediately, `continue` skips the rest of the current round and starts the next. In a loop inside a loop (**nested**) the work multiplies: n times outside and n times inside means the inner code runs n x n = n squared times. The whole structure of complexity comes from this.',
  /* 50 */ '1. **What is repeating?** (work on every element, or until a condition)',
  /* 51 */ '2. **When does it stop?** (end of data or target found)',
  /* 52 */ '3. **What changes each round?** (index, sum, pointer)',
  /* 53 */ '4. **Where is the answer after the loop?** (the variable you accumulated into)',
  /* 54 */ '> Tip: after writing a loop, dry run it on paper with a small input (2-3 elements). 90% of bugs are caught here.',
  /* 55 */ g({ title: 'Flow of if / elif / else', n: [['s', 'marks', 0, 0, 'client'], ['a', 'marks >= 90 ?', 1, 0, 'hl'], ['ra', 'grade = A', 2, 0, 'db'], ['b', 'marks >= 60 ?', 1, 1, 'hl'], ['rb', 'grade = B', 2, 1, 'db'], ['rc', 'grade = C', 1, 2, 'db']], e: [['s', 'a', ''], ['a', 'ra', 'yes', ''], ['a', 'b', 'no', ''], ['b', 'rb', 'yes', ''], ['b', 'rc', 'no', '']] }),
  /* 56 */ d(`
i    total (before)   total += i   total (after)
1    0                0 + 1        1
2    1                1 + 2        3
3    3                3 + 3        6
4    6                6 + 4        10
loop ends (range does not reach 5) -> print: 10
`),
  /* 57 */ d(`
n      n > 0 ?   n //= 10   count
472    yes       47         1
47     yes       4          2
4      yes       0          3
0      no -> loop stops, print 3
`),
  /* 58 */ '=> 10 and 3',
  /* 59 */ '## Common mistakes',
  /* 60 */ '- In `range(1, 5)` **5 is not included**; the end is exclusive.',
  /* 61 */ '- Changing the same list inside the loop that is iterating over it.',
  /* 62 */ 'Which numbers does `range(2, 10, 3)` give?',
  /* 63 */ 'Starts at 2, step 3, stops before 10 (10 is not included): 2, 5, 8.',
  /* 64 */ '4 times outside, 4 times inside each time: 4 x 4 = 16.',
  /* 65 */ 'What happens if the condition of a `while` loop never becomes false?',
  /* 66 */ 'The loop runs once',
  /* 67 */ 'Python stops it on its own',
  /* 68 */ 'If no code changes the condition, the loop never stops.',
  /* 69 */ 'What does `continue` do?',
  /* 70 */ 'Skips the rest of the current round and starts the next round',
  /* 71 */ 'Stops the whole loop',
  /* 72 */ 'Returns from the function',
  /* 73 */ 'Ends the program',
  /* 74 */ 'continue only skips the rest of that iteration.',
  /* 75 */ 'Which is the last number produced by `range(5)`?',
  /* 76 */ 'range does not include the stop value, so it is 0 to 4.',
  /* 77 */ 'Functions, scope and return',
  /* 78 */ '## Precise definition',
  /* 79 */ '- **Function:** a named block of code that takes **parameters** (input) and gives **output** with `return`. Write once, run many times.',
  /* 80 */ '- **Scope:** where a variable is visible. Python searches in **LEGB** order: Local, Enclosing, Global, Built-in.',
  /* 81 */ '- **Call stack:** every function call gets a frame holding its local variables; the frame is removed when the function returns.',
  /* 82 */ '## Why functions',
  /* 83 */ 'When you need to do something again and again, give it a name. This makes code shorter, testable and easier to understand. In DSA every algorithm is a function: it takes input (parameters), does the work and gives the answer back (**return**).',
  /* 84 */ c(`
def area(w, h=1):          # default value of h is 1
    return w * h

print(area(3, 4))
print(area(5))
print(area(h=2, w=6))      # you can also pass by name`),
  /* 85 */ 'The most common mistake: using `print` inside a function and thinking you got the answer. `print` only shows on the screen, `return` gives the value to the caller so it can be used further. If a function has no return, it gives `None`.',
  /* 86 */ c(`
def bad(a, b):
    print(a + b)

def good(a, b):
    return a + b

x = bad(1, 2)      # shows 3 on screen, x = None
y = good(1, 2) * 10
print(x, y)`),
  /* 87 */ '## Scope: where a variable is visible',
  /* 88 */ 'Variables created inside a function are visible only there (**local scope**). You can read outer (**global**) variables from inside, but to change them you must write `global`. Good practice: do not depend on globals, pass what you need as parameters.',
  /* 89 */ c(`
total = 100
def f():
    total = 5          # a new local variable
    return total
print(f(), total)`),
  /* 90 */ 'When one function calls another, Python puts a new frame on the **call stack** with that call\'s local variables. When the function returns, the frame is removed. Recursion (a function calling itself) runs on this same stack, and very deep recursion fills the stack (**RecursionError**).',
  /* 91 */ g({ title: 'Call stack: f -> g -> h', n: [['m', 'main()', 0, 0, 'client'], ['f', 'f()', 1, 0, 'svc'], ['g', 'g()', 2, 0, 'svc'], ['h', 'h()', 3, 0, 'svc']], e: [['m', 'f', 'call'], ['f', 'g', 'call'], ['g', 'h', 'call']], note: 'h finishes first (return), then g, then f: last in, first out.' }),
  /* 92 */ '## Think in small functions',
  /* 93 */ 'One function, one job. Make small helpers like `is_prime(n)`, `reverse(s)`, `merge(a, b)` and combine them into a bigger algorithm. In interviews, writing helper functions also looks clean.',
  /* 94 */ '## Common mistakes',
  /* 95 */ '- Forgetting `return`: the function gives `None`.',
  /* 96 */ '- To change a global variable inside a function you must write `global`; otherwise a new local one is created.',
  /* 97 */ '- Printing and returning are different: print shows on screen, return gives a value.',
  /* 98 */ 'After `def f(a,b): print(a+b)`, what is x in `x = f(1,2)`?',
  /* 99 */ 'The function has no return so it returns None; print only shows on the screen.',
  /* 100 */ 'Where is a variable created inside a function visible?',
  /* 101 */ 'Only inside that function (local scope)',
  /* 102 */ 'Only at the top of the file',
  /* 103 */ 'In no function at all',
  /* 104 */ 'A local variable is valid only inside its own function.',
  /* 105 */ 'In what order does the call stack finish functions?',
  /* 106 */ 'Last called finishes first (LIFO)',
  /* 107 */ 'First called finishes first (FIFO)',
  /* 108 */ 'The innermost call returns first; this is the LIFO behaviour of a stack.',
  /* 109 */ 'Which error appears on very deep recursion?',
  /* 110 */ 'Every call adds a frame, and crossing the limit raises RecursionError.',
  /* 111 */ 'The default value of h is 1, so 5 * 1 = 5.',
  /* 112 */ 'List, string, dict and set: Python\'s built-in tools',
  /* 113 */ '## Precise definition',
  /* 114 */ '- **Dict:** key -> value mapping built on a **hash table**. Lookup/insert/delete are O(1) on average. Keys must be hashable.',
  /* 115 */ 'A list is ordered and index access is O(1). `append` at the end is O(1) on average. `insert` in the middle or `pop(0)` is O(n) because the other elements must shift. `x in list` scans the whole list: O(n).',
  /* 116 */ 'A string is also a sequence of characters and is immutable. So doing `s += ch` again and again in a loop can be slow (a new string every time). Better: collect in a list and use `"".join(parts)`.',
  /* 117 */ 'A dict gives the value for a key in O(1) on average. Frequency count, "have I seen this before?" and grouping are done with a dict. Keys must be immutable (str, int, tuple).',
  /* 118 */ null,
  /* 119 */ 'A set has no duplicates and the `in` check is O(1) on average. Perfect for removing duplicates, "did it appear before?" and for union/intersection.',
  /* 120 */ '## Tuple and some useful tricks',
  /* 121 */ '`tuple` is like a list but immutable: it can be a dict key. Swap in one line: `a, b = b, a`. `enumerate` gives both index and value, `zip` walks two lists together, `sorted` returns a new sorted list.',
  /* 122 */ '## Cost table (remember this)',
  /* 123 */ '- string: immutable, slicing is O(k) and creates a new string.',
  /* 124 */ '> This table is an interview favourite: "why did you use a dict and not a list?" The answer is this cost.',
  /* 125 */ g({ title: 'Which structure when', n: [['q', 'What do you need?', 0, 1, 'client'], ['l', 'list|order + index', 1, 0, 'svc'], ['d', 'dict|value by key', 1, 1, 'svc'], ['s', 'set|unique + fast in', 1, 2, 'svc'], ['t', 'tuple|no changes', 1, 3, 'svc']], e: [['q', 'l', ''], ['q', 'd', ''], ['q', 's', ''], ['q', 't', '']] }),
  /* 126 */ '## Common mistakes',
  /* 127 */ '- `x in lst` is O(n) for a list and O(1) for a set. If you check membership repeatedly, build a set.',
  /* 128 */ '- For a missing key `d[k]` raises KeyError; `d.get(k, default)` is safe.',
  /* 129 */ '- Using a list as a dict key gives TypeError (unhashable). Use a tuple.',
  /* 130 */ 'A list scans sequentially, so in the worst case it must look at the whole list.',
  /* 131 */ 'A set is built on a hash table, so the membership check is O(1) on average.',
  /* 132 */ 'The slice [::-1] reverses a string; level is a palindrome.',
  /* 133 */ 'What cannot be used as a dict key?',
  /* 134 */ 'Keys must be hashable (immutable); a list is mutable so it cannot be a key.',
  /* 135 */ 'How costly is `insert(0, x)` at the start of a list?',
  /* 136 */ 'All existing elements must shift one place forward.',
  /* 137 */ 'What does the 0 do in `cnt.get(ch, 0) + 1`?',
  /* 138 */ 'It prevents an error',
  /* 139 */ 'get(key, default) returns the default for a missing key, which makes a frequency count possible in one line.',
  /* 140 */ 'How to solve problems: read, think, dry run',
  /* 141 */ '## Precise definition',
  /* 142 */ '- **Dry run:** running the code by hand like a computer: write the value of every variable on every line. It catches bugs and wrong thinking.',
  /* 143 */ '- **Edge case:** the strangest inputs (empty, one element, all same, negative, very large).',
  /* 144 */ '## The biggest mistake: writing code straight away',
  /* 145 */ 'Beginners start coding as soon as they read the problem and get stuck midway. The interviewer wants to see your **thinking**, not only code. Follow a fixed routine and solve every new problem with it.',
  /* 146 */ g({ title: '7 steps of problem solving', n: [['a', '1. Understand|(restate)', 0, 0, 'client'], ['b', '2. Examples +|edge cases', 1, 0, 'svc'], ['c', '3. Brute force', 2, 0, 'svc'], ['d', '4. Optimise', 3, 0, 'lb'], ['e', '5. Code', 4, 0, 'svc'], ['f', '6. Dry run', 5, 0, 'cache'], ['h', '7. Complexity', 6, 0, 'db']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', ''], ['d', 'e', ''], ['e', 'f', ''], ['f', 'h', '']] }),
  /* 147 */ '## Step 1: Understand',
  /* 148 */ 'Say the problem back in your own words. Ask: what is the input (type, size), what is the output, what are the constraints (how big is n), are duplicates allowed? is it sorted? negative numbers? Asking these in an interview is a good sign.',
  /* 149 */ '## Step 2: Examples and edge cases',
  /* 150 */ 'Make a small example yourself and solve it by hand. Then think of edge cases: **empty input**, **one element**, **all same**, **largest/smallest**, **negative**, **duplicates**. Most bugs hide here.',
  /* 151 */ 'First say the simplest way, maybe slow but correct. This gives you a working base and shows the interviewer that you understand the problem. Then say: "Its complexity is O(n^2), we can improve it."',
  /* 152 */ 'Ask: which work is repeating? Can a hash map make the lookup O(1)? Can sorting make two pointers possible? Does a pattern (sliding window, stack, binary search) fit? The rest of the modules in this course teach exactly the answers to this question.',
  /* 153 */ '## A complete example: Two Sum',
  /* 154 */ '**Problem:** an array `nums` and a `target` are given. Find two different indices whose values sum to the target.',
  /* 155 */ '**Brute force:** check every pair, O(n^2).',
  /* 156 */ '**Optimise:** for every number x we need `target - x`. If we already saw it among earlier numbers, we have the answer. Keep the seen numbers in a dict (value -> index).',
  /* 157 */ '- i=0, x=2: need=7, seen is empty, seen = {2: 0}.',
  /* 158 */ '- i=1, x=7: need=2, it is in seen (index 0), return [0, 1].',
  /* 159 */ 'One loop = O(n) time. The dict holds up to n items = O(n) extra space. Time went from O(n^2) to O(n), and the price paid was extra memory. This **time-space trade-off** is the heart of DSA.',
  /* 160 */ '> Interview tip: say out loud what you are going to do before writing code. If you get stuck, go back to the examples.',
  /* 161 */ 'What should you do first, before writing code in an interview?',
  /* 162 */ 'Understand the problem and ask clarifying questions',
  /* 163 */ 'Start writing code right away',
  /* 164 */ 'Stating the complexity',
  /* 165 */ 'Good thinking starts with good questions: ask about input, output, constraints and edge cases.',
  /* 166 */ 'What is the time complexity of the hash map solution of Two Sum?',
  /* 167 */ 'One pass with an O(1) dict lookup per number, total O(n).',
  /* 168 */ 'Why state the brute force first?',
  /* 169 */ 'You get a correct base and the approach becomes clear',
  /* 170 */ 'To impress the interviewer; it is always the final answer',
  /* 171 */ 'It increases the complexity',
  /* 172 */ 'It means you do not have to write code',
  /* 173 */ 'First a working solution, then find its bottleneck and optimise.',
  /* 174 */ 'Which one is not an edge case?',
  /* 175 */ 'Very nice sorted data in the input',
  /* 176 */ 'All elements the same',
  /* 177 */ 'Empty, single element and duplicates are the classic edge cases.',
  /* 178 */ 'What is the price of reducing time with a hash map?',
  /* 179 */ 'Time-space trade-off: faster lookup needs O(n) extra memory.',
];
