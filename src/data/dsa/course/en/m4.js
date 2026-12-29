import { c, d, g } from '../../../deep/h.js';

// English version of module m4. Positional: order = tools/en-dump.mjs m4. null = keep original.
const H = `class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def build(a):                    # build a linked list from a list
    dummy = Node(0); t = dummy
    for x in a:
        t.next = Node(x); t = t.next
    return dummy.next

def show(h):                     # convert a linked list to a list
    out = []
    while h:
        out.append(h.val); h = h.next
    return out
`;

export default [
  /* 0 */ 'Node and pointer, reverse, fast-slow pointers, cycle, dummy node, merge and the LRU idea.',
  /* 1 */ 'What is a linked list: node, pointer and basic operations',
  /* 2 */ '## Precise definition',
  /* 3 */ '- **Linked list:** a chain of nodes; each node holds **data** and a **next pointer**. Nodes can be scattered in memory (not contiguous like an array).',
  /* 4 */ '- **Cost:** insert/delete at the head **O(1)**, access/search by index **O(n)** (you have to walk), insert in the middle O(1) if you know the previous node.',
  /* 5 */ '- Difference from an array: no random access, but insert/delete in the middle does not need shifting elements.',
  /* 6 */ '## Why different from an array',
  /* 7 */ 'In an array the elements sit side by side, so inserting in the middle is expensive. In a linked list every element (**node**) lives in a separate place and keeps a **pointer (reference)** to its next node. To insert in the middle only two pointers change, nothing needs to shift. The price is that you do not get direct access like `a[i]`; you have to walk i steps from the head.',
  /* 8 */ c(H + `
head = build([1, 2, 3])
print(show(head))`),
  /* 9 */ 'Start from the head and keep doing `cur = cur.next` until `cur` is None. This is the base loop of every linked list problem. **Never move the head directly** if you need it later; use a separate `cur` variable.',
  /* 10 */ '## Insert and delete',
  /* 11 */ c(H + `
head = build([1, 2, 3])
head = Node(0, head)                  # insert at the start: O(1)
print(show(head))

def insert_after(node, x):            # after a given node: O(1)
    node.next = Node(x, node.next)
insert_after(head.next, 9)
print(show(head))

def delete(head, x):                  # remove the first value x: O(n) to find it
    dummy = Node(0, head); p = dummy
    while p.next:
        if p.next.val == x:
            p.next = p.next.next
            break
        p = p.next
    return dummy.next
head = delete(head, 2)
print(show(head))`),
  /* 12 */ 'Remember the order: when inserting, first **connect the new node to the one in front** (`Node(x, node.next)`), then connect the one behind to the new node. If you do it the other way round, the rest of the list is lost.',
  /* 13 */ 'Deleting the head is a special case (there is no "previous node"). To avoid this hassle put a **dummy node** before the head, and then every case works the same. This will be useful in every linked list problem later.',
  /* 14 */ '- Memory: an extra pointer per node, and it is not cache-friendly.',
  /* 15 */ '- In practice arrays are used more; linked lists appear in interviews to test pointer understanding and in LRU, hash chaining and queues.',
  /* 16 */ '## Dry run: insert at the head and delete from the middle',
  /* 17 */ d(`
Start:   head -> [1] -> [2] -> [3] -> None

insert_head(0):
  new = [0];  new.next = head;  head = new
  head -> [0] -> [1] -> [2] -> [3] -> None

delete value 2:
  prev=[1], cur=[2]   (cur.val == 2)
  prev.next = cur.next      ([1] now points directly to [3])
  head -> [0] -> [1] -> [3] -> None
`),
  /* 18 */ '## Common mistakes',
  /* 19 */ '- Deleting the head is a separate case: a `dummy` node (`dummy.next = head`) keeps the code clean.',
  /* 20 */ '- Save `next` before breaking a pointer, otherwise the rest of the list is lost.',
  /* 21 */ 'You have to walk i steps from the head.',
  /* 22 */ 'The new node points to the head and the head is updated, that is all.',
  /* 23 */ 'Why do we use a dummy node?',
  /* 24 */ 'To avoid the special case of head delete/insert',
  /* 25 */ 'To sort the list',
  /* 26 */ 'To save memory',
  /* 27 */ 'To break a cycle',
  /* 28 */ 'With a dummy every node has a previous node, so the code becomes uniform.',
  /* 29 */ 'What is the correct order when inserting a node?',
  /* 30 */ 'First connect the new node to the one in front, then connect the one behind to the new node',
  /* 31 */ 'First connect the one behind to the new node, then the new node to the one in front',
  /* 32 */ 'No difference',
  /* 33 */ 'First delete the list',
  /* 34 */ 'The other way round loses the reference to the rest of the chain.',
  /* 35 */ 'Reversing a linked list (the most famous problem)',
  /* 36 */ '## Problem',
  /* 37 */ 'Turn `1 -> 2 -> 3 -> 4` into `4 -> 3 -> 2 -> 1`. Do not create new nodes, only flip the arrows.',
  /* 38 */ 'As you walk, turn each node\'s `next` to point to the previous node. The problem is that the moment you change `next` you lose the way forward, so save the next node in `nxt` before changing. Three pointers: `prev` (the part already reversed), `cur` (the node being processed), `nxt` (the one ahead).',
  /* 39 */ c(H + `
def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next      # 1. save the next one
        cur.next = prev     # 2. flip the arrow
        prev = cur          # 3. move prev forward
        cur = nxt           # 4. move cur forward
    return prev             # the new head

print(show(reverse(build([1, 2, 3, 4]))))`),
  /* 40 */ '- Round 4: nxt=None, 4.next=3, prev=4, cur=None. The loop ends, prev=4 is the new head.',
  /* 41 */ g({ title: 'State in the middle of reverse (after round 2)', n: [['n', 'None', 0, 0, 'ext'], ['a', '1', 1, 0, 'svc'], ['b', '2', 2, 0, 'hl'], ['c', '3 (cur)', 3, 0, 'client'], ['d', '4', 4, 0, 'client']], e: [['a', 'n', ''], ['b', 'a', ''], ['c', 'd', 'still old']], note: '1 and 2 are already flipped; 3 and 4 are still in the old direction.' }),
  /* 42 */ c(H + `
def rev(h):
    if not h or not h.next:
        return h
    new_head = rev(h.next)     # reverse the rest of the list first
    h.next.next = h            # the next node should now point to me
    h.next = None
    return new_head
print(show(rev(build([1, 2, 3]))))`),
  /* 43 */ 'The recursive version needs O(n) stack space, so state the iterative one first in an interview.',
  /* 44 */ '## Problems built on this',
  /* 45 */ '- **Palindrome linked list:** find the middle (next lesson), reverse the second half, compare both halves.',
  /* 46 */ '- **Reverse in groups of k**, **reverse between positions m..n**: the same reverse, you only have to reconnect the links before and after the segment.',
  /* 47 */ '> Remember reverse as "three steps: save, flip, move".',
  /* 48 */ 'Why do we save `nxt = cur.next` first in reverse?',
  /* 49 */ 'Otherwise the rest of the list is lost the moment next is changed',
  /* 50 */ 'It is only style',
  /* 51 */ 'To save memory',
  /* 52 */ 'To stop a cycle',
  /* 53 */ 'Pointing cur.next to prev loses the reference to the node ahead.',
  /* 54 */ 'Only three pointers.',
  /* 55 */ 'Which node is the new head after reverse?',
  /* 56 */ 'The old head',
  /* 57 */ 'cur becomes None and prev is on the last node.',
  /* 58 */ 'Each node has one recursive call waiting on the stack.',
  /* 59 */ 'Fast and slow pointers: middle, cycle, nth from end',
  /* 60 */ '## Precise definition',
  /* 61 */ '- **Fast/slow pointers (Floyd):** two pointers on the same list; `slow` moves 1 step, `fast` moves 2 steps. This finds the **middle**, a **cycle** and the **n-th from end** in O(n) time and O(1) space.',
  /* 62 */ '- **Proof for a cycle:** inside the cycle fast closes in on slow by 1 step relatively, so they must meet at some point.',
  /* 63 */ 'Slow takes one step, fast takes two. When fast reaches the end, slow is exactly in the middle. If the list has a cycle, fast goes round and catches slow (like a fast runner overtaking a slow one on a circular track).',
  /* 64 */ c(H + `
def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

print(middle(build([1, 2, 3, 4, 5])).val, middle(build([1, 2, 3, 4])).val)`),
  /* 65 */ 'For odd length it is the true middle (3), for even length it is the second middle (3 in [1,2,3,4]). One pass, O(1) space.',
  /* 66 */ c(H + `
def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False

a = build([1, 2, 3, 4])
print(has_cycle(a))
tail = a
while tail.next: tail = tail.next
tail.next = a.next                    # cycle 4 -> 2
print(has_cycle(a))`),
  /* 67 */ 'We used `is` (we want to compare the same node object, not the value). If there is no cycle, fast reaches None and the loop ends.',
  /* 68 */ 'After the meeting point send slow back to the head and move both one step at a time. Where they meet is the start of the cycle (the math: distance from head to the start = distance from the meeting point to the start, modulo the cycle length).',
  /* 69 */ c(H + `
def cycle_start(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next; fast = fast.next.next
        if slow is fast:
            slow = head
            while slow is not fast:
                slow = slow.next; fast = fast.next
            return slow
    return None

a = build([1, 2, 3, 4]); t = a
while t.next: t = t.next
t.next = a.next
print(cycle_start(a).val)`),
  /* 70 */ 'Send one pointer n steps ahead, then move both together. When the front one is at the end, the back one will be exactly before the node to remove. A dummy node also handles deleting the head.',
  /* 71 */ c(H + `
def remove_nth(head, n):
    dummy = Node(0, head)
    f = s = dummy
    for _ in range(n):
        f = f.next
    while f.next:
        f = f.next; s = s.next
    s.next = s.next.next
    return dummy.next
print(show(remove_nth(build([1, 2, 3, 4, 5]), 2)))`),
  /* 72 */ '> The fast-slow idea is not only for lists: problems like "Find the duplicate number" and "Happy number" are solved with it too.',
  /* 73 */ d(`
slow=1 fast=1
step 1: slow=2  fast=3
step 2: slow=3  fast=5
fast.next is None -> stop. Middle = slow = 3

Even list 1->2->3->4: slow=1,fast=1 -> (2,3) -> (3, None) fast is None, stop. slow=3 (the second middle)
`),
  /* 74 */ '## Dry run: cycle  1 -> 2 -> 3 -> 4 -> (back to 2)',
  /* 75 */ d(`
slow=1 fast=1
step 1: slow=2  fast=3
step 2: slow=3  fast=2     (3 -> 4 -> 2)
step 3: slow=4  fast=4     (2 -> 3 -> 4)
slow == fast => there is a cycle
Without a cycle fast reaches None.
`),
  /* 76 */ g({ title: 'In a cycle fast catches slow', n: [['n1', '1', 0, 0, 'client'], ['n2', '2', 1, 0, 'svc'], ['n3', '3', 2, 0, 'svc'], ['n4', '4', 2, 1, 'svc']], e: [['n1', 'n2', ''], ['n2', 'n3', ''], ['n3', 'n4', ''], ['n4', 'n2', 'back', '']] }),
  /* 77 */ d(`
first move fast n=2 steps ahead: slow=1, fast=3
both one step at a time: (slow=2,fast=4) (3,5) (4,None) fast is None -> stop
slow=4 => the 2nd node from the end (4). The gap always stays n, so when fast is at the end slow is n behind it.
To delete, slow has to stop 'one earlier' (easy with a dummy node).
`),
  /* 78 */ '## Common mistakes',
  /* 79 */ '- To find the start of a cycle: after the meeting, bring one pointer to the head and move both one step at a time; where they meet is the start of the cycle.',
  /* 80 */ 'When the fast pointer is at the end, where is slow?',
  /* 81 */ 'Fast is twice as fast, so slow is at the halfway point.',
  /* 82 */ 'What do we compare nodes with when detecting a cycle?',
  /* 83 */ 'In a cycle the same node object is met again; equal values alone are not enough.',
  /* 84 */ 'Only two pointers, no set.',
  /* 85 */ 'To remove the nth from the end, how many steps is fast sent ahead first?',
  /* 86 */ 'Then a gap of n stays between the two.',
  /* 87 */ 'Merge, doubly linked list and LRU cache',
  /* 88 */ '## Precise definition',
  /* 89 */ '- **Merge two sorted lists:** compare two sorted lists with pointers and build one sorted list. O(n + m) time.',
  /* 90 */ '- **Doubly linked list:** every node has `prev` and `next`. If you know a node you can delete it in **O(1)**.',
  /* 91 */ '- **LRU cache:** when the capacity is full, remove the **least recently used** item. With a hash map + doubly linked list, both get/put are **O(1)**.',
  /* 92 */ 'Compare the heads of both lists, attach the smaller one to the result and advance its pointer. A dummy node makes handling the head of the result easy. No new nodes are created, only links change.',
  /* 93 */ c(H + `
def merge(a, b):
    dummy = Node(0); t = dummy
    while a and b:
        if a.val <= b.val:
            t.next = a; a = a.next
        else:
            t.next = b; b = b.next
        t = t.next
    t.next = a or b           # attach whatever is left
    return dummy.next

print(show(merge(build([1, 3, 5]), build([2, 4, 6]))))`),
  /* 94 */ 'Time O(n + m), extra space O(1). Merge sort of a linked list is built on this (find the middle, sort both halves, merge): O(n log n).',
  /* 95 */ 'Here every node has both `prev` and `next`. Benefit: if you have a reference to a node you want to delete, it is **O(1)** (no need to find the previous node). Price: the memory of an extra pointer and the care of managing more links.',
  /* 96 */ g({ title: 'Doubly linked list: pointers in both directions', n: [['a', 'A', 0, 0, 'svc'], ['b', 'B', 1, 0, 'svc'], ['c', 'C', 2, 0, 'svc']], e: [['a', 'b', 'next', 'b'], ['b', 'c', 'next', 'b']], note: 'Every arrow goes both ways: next and prev.' }),
  /* 97 */ '## LRU Cache: a famous design problem',
  /* 98 */ '**LRU (Least Recently Used):** the cache has a fixed capacity. When it is full, remove the item used longest ago. Both `get` and `put` must be **O(1)**.',
  /* 99 */ 'Idea: a **hash map** (key -> node) gives direct access to an item, and a **doubly linked list** keeps the recency order (front = latest, back = oldest). When an item is used, move it to the front of the list (O(1) because the node is already found). When the capacity is full, remove the tail.',
  /* 100 */ 'In Python `OrderedDict` already has this linked list + map, so in an interview you can write the short version like this (but be ready to explain the doubly linked list version if asked):',
  /* 101 */ c(`
from collections import OrderedDict

class LRU:
    def __init__(self, cap):
        self.d = OrderedDict(); self.cap = cap
    def get(self, k):
        if k not in self.d: return -1
        self.d.move_to_end(k)            # make it the most recent
        return self.d[k]
    def put(self, k, v):
        self.d[k] = v
        self.d.move_to_end(k)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)   # remove the oldest

c1 = LRU(2)
c1.put(1, 1); c1.put(2, 2)
print(c1.get(1))
c1.put(3, 3)                             # key 2 will be evicted
print(c1.get(2), c1.get(3))`),
  /* 102 */ '> LRU, browser history (back/forward), text editor undo and hash table chaining: all of them are real uses of linked lists.',
  /* 103 */ '## Dry run: merge  [1, 3, 5] and [2, 4]',
  /* 104 */ d(`
a=1 b=2   1 < 2  -> take 1       result: 1
a=3 b=2   2 < 3  -> take 2       result: 1 2
a=3 b=4   3 < 4  -> take 3       result: 1 2 3
a=5 b=4   4 < 5  -> take 4       result: 1 2 3 4
b is over -> attach the remaining a (5) directly   result: 1 2 3 4 5
`),
  /* 105 */ d(`
put(1,A)      order (old -> new): 1
put(2,B)      1 2
get(1)        1 was used -> 2 1
put(3,C)      full! remove the oldest = 2 -> 1 3
get(2)        -1 (already evicted)
`),
  /* 106 */ '## Common mistakes',
  /* 107 */ '- In merge, a `dummy` node removes the special case of the head.',
  /* 108 */ '- In LRU keep **both** structures in sync: if you delete from the dict, delete from the list too.',
  /* 109 */ 'Every node is compared once and then attached.',
  /* 110 */ 'Deleting a known node in a doubly linked list?',
  /* 111 */ 'Both prev and next are available, so the links can be joined without any traversal.',
  /* 112 */ 'Which combination gives O(1) get/put in an LRU cache?',
  /* 113 */ 'Only an array',
  /* 114 */ 'Only a singly linked list',
  /* 115 */ 'What does LRU remove when it is full?',
  /* 116 */ 'The least recently used item',
  /* 117 */ 'The newest item',
  /* 118 */ 'The largest key',
  /* 119 */ 'LRU means evicting the least recently used.',
];
