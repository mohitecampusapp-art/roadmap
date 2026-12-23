import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

const NODE = `
class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def build(a):                    # list se linked list banao
    dummy = Node(0); t = dummy
    for x in a:
        t.next = Node(x); t = t.next
    return dummy.next

def show(h):                     # linked list ko list me badlo
    out = []
    while h:
        out.append(h.val); h = h.next
    return out`;

export default {
  id: 'm4',
  title: 'Linked lists: pointers ka khel',
  blurb: 'Node aur pointer, reverse, fast-slow pointers, cycle, dummy node, merge aur LRU idea.',
  lessons: [
    {
      id: 'm4l1', title: 'Linked list kya hai: node, pointer aur basic operations', mins: 12,
      def: 'A linked list is a chain of nodes where each node holds a value and a reference to the next node; insertion at a known position is O(1) but access by index is O(n).',
      lines: [
        '## Array se alag kyu',
        'Array me elements side-by-side hote hain, isliye beech me insert karna mehnga hai. Linked list me har element (**node**) alag jagah hota hai aur apne agle node ka **pointer (reference)** rakhta hai. Beech me jodna ho to sirf do pointers badalte hain, kuch khiskana nahi padta. Kimat ye hai ki `a[i]` jaisa seedha access nahi milta, head se i steps chalna padta hai.',
        g({ title: 'Singly linked list: head se None tak', n: [['h', 'head', 0, 0, 'client'], ['a', 'val 1', 1, 0, 'svc'], ['b', 'val 2', 2, 0, 'svc'], ['d', 'val 3', 3, 0, 'svc'], ['n', 'None', 4, 0, 'ext']], e: [['h', 'a', ''], ['a', 'b', 'next'], ['b', 'd', 'next'], ['d', 'n', 'next']] }),
        c(NODE + `

head = build([1, 2, 3])
print(show(head))`),
        o('[1, 2, 3]'),
        '## Traversal',
        'Head se shuru karo aur `cur = cur.next` karte jao jab tak `cur` None na ho. Kisi bhi linked list sawal ka base yahi loop hai. **Head ko kabhi seedha mat badlo** agar baad me use karna hai, ek alag `cur` variable use karo.',
        '## Insert aur delete',
        c(NODE + `

head = build([1, 2, 3])
head = Node(0, head)                  # shuru me insert: O(1)
print(show(head))

def insert_after(node, x):            # kisi node ke baad: O(1)
    node.next = Node(x, node.next)
insert_after(head.next, 9)
print(show(head))

def delete(head, x):                  # pehli value x hatao: O(n) dhoondhne me
    dummy = Node(0, head); p = dummy
    while p.next:
        if p.next.val == x:
            p.next = p.next.next
            break
        p = p.next
    return dummy.next
head = delete(head, 2)
print(show(head))`),
        o('[0, 1, 2, 3]\n[0, 1, 9, 2, 3]\n[0, 1, 9, 3]'),
        'Order yaad rakho: insert karte waqt pehle **naye node ko aage wale se jodo** (`Node(x, node.next)`), phir peeche wale ko naye se. Ulta karoge to baaki list kho jayegi.',
        '## Dummy node ka trick',
        'Head ko delete karna special case hai (koi "pichhla node" nahi hota). Is jhanjhat se bachne ke liye head se pehle ek **dummy node** laga do, phir har case same chalta hai. Aage har linked list problem me ye kaam aayega.',
        '## Array vs linked list',
        '- Index access: array O(1), list O(n).',
        '- Shuru me insert: array O(n), list O(1).',
        '- Kisi known node ke baad insert/delete: list O(1).',
        '- Memory: list me har node par extra pointer, aur cache-friendly nahi.',
        '- Practice me arrays zyada use hote hain; linked list interviews me pointer samajhne ke liye aur LRU, hash chaining, queues me aati hai.',
      ],
      quiz: [
        ['Linked list me i-th element tak pahunchne ki cost?', 'O(n)', 'O(1)', 'O(log n)', 'O(n^2)', 'Head se i steps chalna padta hai.'],
        ['Singly linked list ke shuru me insert ki cost?', 'O(1)', 'O(n)', 'O(log n)', 'O(n^2)', 'Naya node head ki taraf point kare aur head update ho, bas.'],
        ['Dummy node kyu lagate hain?', 'Head delete/insert ke special case se bachne ke liye', 'List ko sort karne ke liye', 'Memory bachane ke liye', 'Cycle todne ke liye', 'Dummy se har node ka ek pichhla node hota hai, to code uniform ho jata hai.'],
        ['Node insert karte waqt sahi order?', 'Pehle naya node aage wale se jodo, phir peeche wale ko naye se', 'Pehle peeche wale ko naye se jodo, phir naya aage wale se', 'Koi farak nahi', 'Pehle list delete karo', 'Ulta karne par aage ki chain ka reference kho jata hai.'],
      ],
    },
    {
      id: 'm4l2', title: 'Linked list reverse karna (sabse famous sawal)', mins: 12,
      def: 'Reversing a linked list iteratively uses three pointers (prev, cur, next) and flips each next link in one O(n) pass with O(1) extra space.',
      lines: [
        '## Sawal',
        '`1 -> 2 -> 3 -> 4` ko `4 -> 3 -> 2 -> 1` banao. Naye nodes nahi banane, sirf arrows ulte karne hain.',
        '## Idea',
        'Chalte-chalte har node ka `next` pichhle node ki taraf mod do. Problem ye hai ki `next` badalte hi aage ka rasta kho jata hai, isliye badalne se pehle aage wala node `nxt` me save karo. Teen pointers: `prev` (abhi tak reverse hua hissa), `cur` (jo process ho raha hai), `nxt` (aage ka).',
        c(NODE + `

def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next      # 1. aage ka bacha lo
        cur.next = prev     # 2. arrow ulta karo
        prev = cur          # 3. prev ko aage badhao
        cur = nxt           # 4. cur ko aage badhao
    return prev             # naya head

print(show(reverse(build([1, 2, 3, 4]))))`),
        o('[4, 3, 2, 1]'),
        '## Dry run',
        '- Shuru: prev=None, cur=1.',
        '- Round 1: nxt=2, 1.next=None, prev=1, cur=2. (1 -> None)',
        '- Round 2: nxt=3, 2.next=1, prev=2, cur=3. (2 -> 1 -> None)',
        '- Round 3: nxt=4, 3.next=2, prev=3, cur=4.',
        '- Round 4: nxt=None, 4.next=3, prev=4, cur=None. Loop khatam, prev=4 naya head.',
        g({ title: 'Reverse ke beech ki sthiti (round 2 ke baad)', n: [['n', 'None', 0, 0, 'ext'], ['a', '1', 1, 0, 'svc'], ['b', '2', 2, 0, 'hl'], ['c', '3 (cur)', 3, 0, 'client'], ['d', '4', 4, 0, 'client']], e: [['a', 'n', ''], ['b', 'a', ''], ['c', 'd', 'abhi purana']], note: '1 aur 2 ulte ho chuke; 3 aur 4 abhi purani direction me.' }),
        'Time O(n), space O(1).',
        '## Recursive version',
        c(NODE + `

def rev(h):
    if not h or not h.next:
        return h
    new_head = rev(h.next)     # baaki list ko pehle reverse karo
    h.next.next = h            # agla node ab mujhe point kare
    h.next = None
    return new_head
print(show(rev(build([1, 2, 3]))))`),
        o('[3, 2, 1]'),
        'Recursive me O(n) stack space lagti hai, isliye interview me pehle iterative batao.',
        '## Isi se bane sawal',
        '- **Palindrome linked list:** beech nikalo (agle lesson), doosra half reverse karo, dono half compare karo.',
        '- **Reverse in groups of k**, **reverse between positions m..n**: wahi reverse, bas segment ke aage-peeche ke links jodne hain.',
        '> Reverse ko dimag me "teen kadam: save, flip, move" yaad rakho.',
      ],
      quiz: [
        ['Reverse me `nxt = cur.next` pehle kyu save karte hain?', 'Warna next badalte hi aage ki list kho jayegi', 'Ye sirf style hai', 'Memory bachane ke liye', 'Cycle rokne ke liye', 'cur.next ko prev par point karne se aage wale node ka reference chala jata hai.'],
        ['Iterative reverse ki space complexity?', 'O(1)', 'O(n)', 'O(log n)', 'O(n^2)', 'Sirf teen pointers.'],
        ['Reverse ke baad naya head kaun sa hota hai?', 'Loop ke end me prev', 'cur', 'Purana head', 'nxt', 'cur None ho jata hai aur prev last node par hota hai.'],
        ['Recursive reverse ki space complexity?', 'O(n) call stack', 'O(1)', 'O(log n)', 'O(n^2)', 'Har node par ek recursive call stack par rehti hai.'],
      ],
    },
    {
      id: 'm4l3', title: 'Fast aur slow pointers: middle, cycle, nth from end', mins: 14,
      def: 'The fast and slow pointer technique moves one pointer two steps and another one step at a time; it finds the middle in one pass and detects cycles because the fast pointer eventually laps the slow one.',
      lines: [
        '## Idea: do speed ke runner',
        'Slow ek kadam, fast do kadam. Jab fast end par pahunchta hai to slow theek beech me hota hai. Agar list me cycle hai to fast ghoom-kar slow ko pakad leta hai (jaise gol track par tez runner dheere ko overtake karta hai).',
        '## Middle node',
        c(NODE + `

def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

print(middle(build([1, 2, 3, 4, 5])).val, middle(build([1, 2, 3, 4])).val)`),
        o('3 3'),
        'Odd length me asli beech (3), even length me doosra beech (3 in [1,2,3,4]). Ek pass, O(1) space.',
        '## Cycle detection (Floyd)',
        c(NODE + `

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
tail.next = a.next                    # 4 -> 2 se cycle
print(has_cycle(a))`),
        o('False\nTrue'),
        '`is` use kiya (value nahi, same node object compare karna hai). Agar cycle nahi to fast None par pahunch kar loop khatam kar deta hai.',
        '## Cycle ka starting node',
        'Meeting point ke baad slow ko wapas head par bhejo, aur dono ko ek-ek kadam chalao. Jahan milenge wahi cycle ka start hai (iska math: head se start tak ki doori = meeting point se start tak ki doori mod cycle length).',
        c(NODE + `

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
        o('2'),
        '## Nth node from end hatana',
        'Ek pointer ko n kadam aage bhejo, phir dono ek saath chalao. Jab aage wala end par ho to peeche wala hatane layak node ke theek pehle hoga. Dummy node se head delete bhi sambhal jata hai.',
        c(NODE + `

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
        o('[1, 2, 3, 5]'),
        '> Fast-slow ka idea sirf list me nahi: "Find the duplicate number" aur "Happy number" jaise sawal bhi isi se hote hain.',
      ],
      quiz: [
        ['Fast pointer end par ho to slow kahan hota hai?', 'Beech me', 'Shuru me', 'End par', 'Head ke peeche', 'Fast ki speed double hai, to slow aadhe raste par hota hai.'],
        ['Cycle detect karte waqt nodes compare karne ke liye?', '`is` (same object)', '`==` value par', 'Index se', 'Length se', 'Cycle me same node object dobara milta hai, sirf value barabar hona kaafi nahi.'],
        ['Floyd cycle detection ki space complexity?', 'O(1)', 'O(n)', 'O(log n)', 'O(n^2)', 'Sirf do pointers, koi set nahi.'],
        ['Nth from end hatane ke liye pehle fast ko kitne kadam aage bhejte hain?', 'n', 'n - 1', '2n', 'Length', 'Phir dono ke beech n ka gap rehta hai.'],
      ],
    },
    {
      id: 'm4l4', title: 'Merge, doubly linked list aur LRU cache', mins: 13,
      def: 'Merging two sorted linked lists uses a dummy node and relinks existing nodes in O(n + m); a doubly linked list plus a hash map gives O(1) operations for an LRU cache.',
      lines: [
        '## Merge two sorted lists',
        'Dono lists ke heads compare karo, chhota wala result me jodo aur uska pointer aage badhao. Dummy node se result ka head sambhalna aasaan ho jata hai. Naye nodes nahi bante, sirf links badalte hain.',
        c(NODE + `

def merge(a, b):
    dummy = Node(0); t = dummy
    while a and b:
        if a.val <= b.val:
            t.next = a; a = a.next
        else:
            t.next = b; b = b.next
        t = t.next
    t.next = a or b           # jo bacha use jod do
    return dummy.next

print(show(merge(build([1, 3, 5]), build([2, 4, 6]))))`),
        o('[1, 2, 3, 4, 5, 6]'),
        'Time O(n + m), extra space O(1). Merge sort of linked list isi par bana hai (middle nikalo, dono aadhe sort karo, merge karo): O(n log n).',
        '## Doubly linked list',
        'Isme har node me `prev` aur `next` dono hote hain. Faayda: kisi node ko delete karna ho aur uska reference mil gaya ho to **O(1)** me ho jata hai (pichhle node ko dhoondhna nahi padta). Kimat: ek extra pointer ki memory aur zyada links sambhalne ka dhyan.',
        g({ title: 'Doubly linked list: dono taraf pointers', n: [['a', 'A', 0, 0, 'svc'], ['b', 'B', 1, 0, 'svc'], ['c', 'C', 2, 0, 'svc']], e: [['a', 'b', 'next', 'b'], ['b', 'c', 'next', 'b']], note: 'Har tir dono taraf: next aur prev.' }),
        '## LRU Cache: ek famous design sawal',
        '**LRU (Least Recently Used):** cache ki capacity fixed hai. Bhar jaye to sabse purane use hua item hata do. `get` aur `put` dono **O(1)** chahiye.',
        'Idea: **hash map** (key -> node) se seedha item mil jata hai, aur **doubly linked list** recent order rakhti hai (aage = latest, peeche = oldest). Kisi item ko use karo to use list me aage le jao (O(1) kyunki node mil chuka hai). Capacity bhare to tail wala hatao.',
        g({ title: 'LRU = hash map + doubly linked list', n: [['m', 'Hash map|key -> node', 0, 0, 'cache'], ['h', 'Most recent', 1, 0, 'svc'], ['x', 'middle', 2, 0, 'svc'], ['t', 'Least recent|(evict)', 3, 0, 'ext']], e: [['m', 'h', ''], ['m', 'x', ''], ['m', 't', ''], ['h', 'x', '', 'b'], ['x', 't', '', 'b']] }),
        'Python me `OrderedDict` ye linked list + map pehle se rakhta hai, isliye interview me chhota version aise likh sakte ho (par poochha jaye to doubly linked list wala bhi bata sako):',
        c(`
from collections import OrderedDict

class LRU:
    def __init__(self, cap):
        self.d = OrderedDict(); self.cap = cap
    def get(self, k):
        if k not in self.d: return -1
        self.d.move_to_end(k)            # recent bana do
        return self.d[k]
    def put(self, k, v):
        self.d[k] = v
        self.d.move_to_end(k)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)   # sabse purana nikalo

c1 = LRU(2)
c1.put(1, 1); c1.put(2, 2)
print(c1.get(1))
c1.put(3, 3)                             # key 2 evict hoga
print(c1.get(2), c1.get(3))`),
        o('1\n-1 3'),
        '> LRU, browser history (back/forward), text editor undo, aur hash table chaining, sab me linked list ka asli use hai.',
      ],
      quiz: [
        ['Do sorted linked lists merge karne ki time complexity?', 'O(n + m)', 'O(n * m)', 'O(n log m)', 'O(1)', 'Har node ek hi baar compare hokar jodta hai.'],
        ['Doubly linked list me known node delete karna?', 'O(1)', 'O(n)', 'O(log n)', 'O(n^2)', 'prev aur next dono mil jate hain, to bina traversal ke links jod sakte hain.'],
        ['LRU cache me O(1) get/put kis combination se milta hai?', 'Hash map + doubly linked list', 'Sirf array', 'Sirf singly linked list', 'Binary search tree', 'Map se lookup, list se order update, dono O(1).'],
        ['LRU full hone par kya hatate hain?', 'Sabse purana use hua item', 'Sabse naya item', 'Random item', 'Sabse bada key', 'LRU ka matlab least recently used ko evict karna.'],
      ],
    },
  ],
};
