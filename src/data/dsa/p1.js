import { c, o } from './h.js';

export default [
  {
    title: 'Pick a language and programming fundamentals',
    topics: ['Pick a Language', 'Language Syntax', 'Control Structures', 'Pseudo Code', 'Functions', 'OOP Basics'],
    def: 'Before DSA, you need one language you can write fluently, with variables, loops, conditions, functions and classes. DSA is language-independent, so pick one (Python is the easiest for interviews) and stay with it.',
    lines: [
      '## Pick a language',
      '- DSA ke concepts har language mein same hain. Options: **Python, Java, C++, JavaScript, Go, C#, Rust, Ruby**.',
      '- Interview ke liye sabse aasan **Python** (chhota code). Speed/contests ke liye **C++**. Is page ke saare examples Python mein hain.',
      '- Rule: ek language chuno, usme built-in list/dict/set/heap aur string methods pakke karo. Baar baar language badalne se DSA slow hota hai.',
      '## Language syntax: variables aur types',
      c(`
n = 10            # int
pi = 3.14         # float
name = "DSA"      # str
ok = True         # bool
nums = [1, 2, 3]  # list
print(type(n), len(nums))`),
      o("<class 'int'> 3"),
      '## Control structures',
      '- **if / elif / else** decision ke liye, **for / while** repeat ke liye, **break / continue** loop control ke liye.',
      c(`
for i in range(1, 6):
    if i % 2 == 0:
        continue          # even skip
    print(i, end=" ")`),
      o('1 3 5'),
      '## Pseudo code',
      '- Pseudo code = code likhne se pehle plain English mein steps. Interview mein pehle approach bolo, phir code karo.',
      c(`
# Problem: array ka maximum nikalo
# 1. best = pehla element
# 2. har element x ke liye: agar x > best to best = x
# 3. best return karo
def maximum(a):
    best = a[0]
    for x in a:
        if x > best:
            best = x
    return best

print(maximum([3, 9, 2]))`),
      o('9'),
      '## Functions',
      '- Function = reusable block. Input (parameters) lo, kaam karo, **return** karo. Chhote functions test karna aasan hota hai.',
      c(`
def is_prime(n):
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True

print([x for x in range(20) if is_prime(x)])`),
      o('[2, 3, 5, 7, 11, 13, 17, 19]'),
      '## OOP basics',
      '- **Class** blueprint hai, **object** uska instance. **Encapsulation** (data + methods ek jagah), **inheritance** (parent se reuse), **polymorphism** (same method alag behaviour).',
      '- DSA mein OOP ka use: Node, Stack, LinkedList, TreeNode jaise custom structures banane mein.',
      c(`
class Stack:
    def __init__(self):
        self.items = []
    def push(self, x):
        self.items.append(x)
    def pop(self):
        return self.items.pop()
    def is_empty(self):
        return not self.items

s = Stack()
s.push(1); s.push(2)
print(s.pop(), s.is_empty())`),
      o('2 False'),
      '> Tip: input/output speed ke liye contests mein sys.stdin use hota hai, par interview mein simple input() / function parameters kaafi hain.',
    ],
    practice: [['FizzBuzz', 'Easy'], ['Palindrome Number', 'Easy'], ['Reverse Integer', 'Medium']],
  },
  {
    title: 'What are data structures and why they matter',
    topics: ['What are Data Structures?', 'Why are Data Structures Important?', 'Basic Data Structures'],
    def: 'A data structure is a way of organising data in memory so that operations like search, insert and delete are efficient. The right structure turns a slow solution into a fast one.',
    lines: [
      '## What are data structures?',
      '- Data ko memory mein is tarah rakhna ki kaam (search, add, delete, sort) tez ho. Algorithm = steps, data structure = jagah jahan data rehta hai. Dono saath chalte hain.',
      '- **Linear:** Array, Linked List, Stack, Queue. **Non-linear:** Tree, Graph, Heap, Hash Table (hash-based).',
      '## Why important?',
      '- Sahi structure = fast program. Example: 10 lakh names mein ek naam dhundna.',
      c(`
import time
names = [f"user{i}" for i in range(1_000_000)]
target = "user999999"

t = time.time(); target in names; print("list  ", round(time.time() - t, 4))
s = set(names)
t = time.time(); target in s;     print("set   ", round(time.time() - t, 6))`),
      o('list   0.01   (O(n): har element dekha)'),
      o('set    0.000001   (O(1): hash se seedha)'),
      '- Interviews mein almost har question ka asli sawal hota hai: "kaunsa structure use karun?"',
      '## Basic data structures ka quick map',
      '- **Array / list:** index se O(1) access. **Linked list:** beech mein insert/delete O(1) (pointer pata ho).',
      '- **Stack (LIFO):** undo, brackets check. **Queue (FIFO):** task scheduling, BFS.',
      '- **Hash table:** key se value O(1) average. Frequency count, lookup, duplicates.',
      '## Kaunsa kab?',
      '- Order se access chahiye -> array. Baar baar front se nikalna -> queue/deque. Latest pehle -> stack. Dekhna "pehle aaya kya?" -> set/dict. Sorted rakhke min/max -> heap. Hierarchy -> tree. Network -> graph.',
      '> Tip: har naya problem padhte hi poocho: input kitna bada hai (n), kaunsa operation sabse zyada hoga, order matter karta hai ya nahi.',
    ],
    practice: [['Contains Duplicate', 'Easy'], ['Valid Anagram', 'Easy'], ['Two Sum', 'Easy']],
  },
  {
    title: 'Algorithmic complexity: Big-O, Theta, Omega',
    topics: ['Time vs Space Complexity', 'How to Calculate Complexity?', 'Asymptotic Notation', 'Big-O Notation', 'Big-Theta Notation', 'Big-Omega Notation', 'Common Runtimes'],
    def: 'Algorithmic complexity describes how the running time (time complexity) or memory use (space complexity) of an algorithm grows as the input size n grows. Big-O gives the upper bound, Big-Omega the lower bound and Big-Theta the tight bound.',
    lines: [
      '## Time vs space complexity',
      '- **Time complexity:** input n badhne par steps kitne badhte hain. **Space complexity:** extra memory kitni lagti hai (input ke alawa).',
      '- Dono mein trade-off hota hai: zyada memory (hash set) dekar time bachana.',
      '## Complexity kaise nikalte hain',
      '- 1) Loops count karo. 2) Nested loops ko multiply karo. 3) Sequential blocks ko add karo, phir sabse bada rakho. 4) Constants aur chhote terms hata do.',
      c(`
def demo(a):                 # n = len(a)
    total = 0                # O(1)
    for x in a:              # O(n)
        total += x
    for i in a:              # O(n^2) nested
        for j in a:
            total += i * j
    return total             # kul O(n + n^2) = O(n^2)`),
      '- Loop jo har baar half ho (i = i // 2) -> **O(log n)**. Recursion jo 2 branches kare aur depth n ho -> **O(2^n)**.',
      '## Asymptotic notation',
      '- **Big-O (O):** worst-case ya upper bound. "Kam se kam itna tez nahi, isse zyada slow nahi." Interview mein yahi poocha jata hai.',
      '- **Big-Omega:** lower bound (best case). Linear search ka best case Omega(1) (pehla element mil gaya).',
      '- **Big-Theta:** tight bound, jab upper aur lower dono same ho. Array ka sum nikalna Theta(n).',
      '- f(n) = 3n^2 + 5n + 7 -> O(n^2) kyunki bade n par n^2 hi dominate karta hai.',
      '## Common runtimes (chhote se bade)',
      '- **O(1) constant:** array index, dict lookup. **O(log n) logarithmic:** binary search, balanced BST.',
      '- **O(n) linear:** ek loop. **O(n log n):** merge sort, heap sort, sorted().',
      '- **O(n^2) polynomial:** double loop (bubble sort). **O(2^n) exponential:** subsets, naive fibonacci.',
      '- **O(n!) factorial:** saare permutations, travelling salesman brute force.',
      c(`
def fib(n):                  # O(2^n): dobara dobara wahi kaam
    return n if n < 2 else fib(n - 1) + fib(n - 2)

from functools import lru_cache
@lru_cache(None)
def fib2(n):                 # O(n): har n ek baar
    return n if n < 2 else fib2(n - 1) + fib2(n - 2)

print(fib2(50))`),
      o('12586269025'),
      '## Rough limits',
      '- n <= 10 -> O(n!). n <= 20 -> O(2^n). n <= 500 -> O(n^3). n <= 5000 -> O(n^2). n <= 10^6 -> O(n log n). n <= 10^8 -> O(n).',
      '> Tip: interview mein hamesha time AUR space dono bolo. Recursion ka call stack bhi space hai (depth ke barabar).',
    ],
    practice: [['Fibonacci Number', 'Easy'], ['Climbing Stairs', 'Easy'], ['Pow(x, n)', 'Medium']],
  },
  {
    title: 'Arrays and strings',
    topics: ['Array', 'Basic Data Structures'],
    def: 'An array stores elements in contiguous memory, so any element is reachable by index in O(1), but inserting or deleting in the middle costs O(n) because elements must shift.',
    lines: [
      '## Array kya hai',
      '- Contiguous memory mein elements, index 0 se. Access O(1), search O(n), end par append O(1) amortised, beech mein insert/delete O(n).',
      '- Python ka **list** dynamic array hai (bharne par size double). **String** immutable hoti hai: badalne par nayi string banti hai.',
      c(`
a = [10, 20, 30, 40]
print(a[2], a[-1], a[1:3])
a.append(50)        # O(1)
a.insert(1, 15)     # O(n): baaki shift
a.pop()             # O(1) end se
a.pop(0)            # O(n) front se
print(a)`),
      o('30 40 [20, 30]'),
      o('[15, 20, 30, 40]'),
      '## Example 1: Two Sum (hash map se)',
      c(`
def two_sum(nums, target):
    seen = {}                       # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i

print(two_sum([2, 7, 11, 15], 9))`),
      o('[0, 1]   # O(n) time, O(n) space'),
      '## Example 2: Maximum subarray (Kadane)',
      c(`
def max_subarray(a):
    best = cur = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)       # purana chhodo ya jodo
        best = max(best, cur)
    return best

print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))`),
      o('6   # subarray [4, -1, 2, 1]'),
      '## Example 3: Prefix sum (range sum O(1))',
      c(`
a = [3, 1, 4, 1, 5]
pre = [0]
for x in a: pre.append(pre[-1] + x)
def range_sum(l, r): return pre[r + 1] - pre[l]
print(range_sum(1, 3))`),
      o('6   # 1 + 4 + 1'),
      '## Strings',
      c(`
s = "level"
print(s == s[::-1])                 # palindrome
print("".join(sorted("listen")) == "".join(sorted("silent")))   # anagram
parts = []
for ch in "abc": parts.append(ch.upper())
print("".join(parts))               # += ke bajay join (fast)`),
      o('True'), o('True'), o('ABC'),
      '- 2D array (matrix): `grid[r][c]`. Rotate, spiral, transpose classic hain.',
      '> Tip: in-place karo to space O(1). Sorted array mile to socho binary search ya two pointers.',
    ],
    practice: [['Two Sum', 'Easy'], ['Maximum Subarray', 'Medium'], ['Product of Array Except Self', 'Medium'], ['Valid Palindrome', 'Easy']],
  },
  {
    title: 'Linked lists',
    topics: ['Linked Lists'],
    def: 'A linked list is a chain of nodes where each node holds a value and a pointer to the next node. Inserting or deleting at a known position is O(1), but reaching the k-th element takes O(k).',
    lines: [
      '## Linked list kya hai',
      '- Har **node** = data + `next` pointer. Memory contiguous nahi. Head se shuru karke chalna padta hai, isliye access O(n), par head par insert/delete O(1).',
      '- Types: **singly** (sirf next), **doubly** (prev + next), **circular** (last, head ko point kare).',
      c(`
class Node:
    def __init__(self, val, next=None):
        self.val, self.next = val, next

def build(vals):
    dummy = tail = Node(0)
    for v in vals:
        tail.next = Node(v); tail = tail.next
    return dummy.next

def show(h):
    out = []
    while h: out.append(h.val); h = h.next
    print(" -> ".join(map(str, out)))

show(build([1, 2, 3]))`),
      o('1 -> 2 -> 3'),
      '## Insert / delete',
      c(`
def push_front(head, v): return Node(v, head)           # O(1)

def delete_value(head, x):
    dummy = Node(0, head); p = dummy
    while p.next:
        if p.next.val == x: p.next = p.next.next; break
        p = p.next
    return dummy.next`),
      '## Reverse (classic)',
      c(`
def reverse(head):
    prev, cur = None, head
    while cur:
        cur.next, prev, cur = prev, cur, cur.next
    return prev

show(reverse(build([1, 2, 3, 4])))`),
      o('4 -> 3 -> 2 -> 1'),
      '## Fast and slow pointers: cycle aur middle',
      c(`
def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast: return True
    return False

def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    return slow.val

print(middle(build([1, 2, 3, 4, 5])))`),
      o('3'),
      '## Merge two sorted lists',
      c(`
def merge(a, b):
    dummy = tail = Node(0)
    while a and b:
        if a.val <= b.val: tail.next, a = a, a.next
        else:              tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next`),
      '## Doubly linked list ka use',
      '- **LRU cache** = dict + doubly linked list: dict se node O(1) mile, list se order O(1) badle.',
      '> Tip: dummy head node edge cases (empty list, head delete) ko aasan bana deta hai. Pointer badalte waqt order ka dhyan rakho warna list toot jaati hai.',
    ],
    practice: [['Reverse Linked List', 'Easy'], ['Linked List Cycle', 'Easy'], ['Merge Two Sorted Lists', 'Easy'], ['LRU Cache', 'Medium']],
  },
];
