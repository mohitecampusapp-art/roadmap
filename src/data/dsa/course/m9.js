import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

const TREE = `
from collections import deque

class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build_tree(vals):                 # level-order list se tree (None = khali)
    if not vals or vals[0] is None: return None
    root = TreeNode(vals[0]); q = deque([root]); i = 1
    while q and i < len(vals):
        node = q.popleft()
        for side in ("left", "right"):
            if i >= len(vals): break
            v = vals[i]; i += 1
            if v is not None:
                child = TreeNode(v); setattr(node, side, child); q.append(child)
    return root`;

export default {
  id: 'm9',
  title: 'Trees: binary tree aur BST',
  blurb: 'Terminology, DFS traversals, BFS level order, BST operations aur classic tree problems (LCA, diameter, path sum).',
  lessons: [
    {
      id: 'm9l1', title: 'Tree kya hai: terminology, height aur recursion', mins: 13,
      def: 'A tree is a hierarchical structure of nodes with one root and no cycles; a binary tree node has at most two children, and most tree problems are solved with recursion on the left and right subtrees.',
      lines: [
        '## Tree ko pehchano',
        'Tree me ek **root** hota hai, har node ke **children** hote hain, aur jiske koi child nahi wo **leaf**. Koi cycle nahi. File system, HTML DOM, company ka org chart, aur database indexes sab tree hain.',
        g({ title: 'Binary tree: [3, 9, 20, None, None, 15, 7]', n: [['r', '3 (root)', 1, 0, 'hl'], ['a', '9 (leaf)', 0, 1, 'svc'], ['b', '20', 2, 1, 'svc'], ['d', '15 (leaf)', 1, 2, 'svc'], ['e', '7 (leaf)', 3, 2, 'svc']], e: [['r', 'a', 'left'], ['r', 'b', 'right'], ['b', 'd', 'left'], ['b', 'e', 'right']] }),
        '## Zaroori shabd',
        '- **Depth** (node ka): root se us tak ke edges. **Height** (tree ki): root se sabse door leaf tak ka raasta.',
        '- **Subtree:** kisi bhi node aur uske neeche ka hissa; wo khud ek tree hai. Isi se recursion banti hai.',
        '- **Binary tree:** har node ke max 2 children (left, right). **Full:** 0 ya 2 children. **Complete:** last level ke alawa sab bhare, aur last level left se bhara (heap me use).',
        '- **Balanced:** left aur right subtree ki height ka farak chhota (<= 1) har node par; tab height O(log n).',
        '## Code me tree',
        c(TREE + `

root = build_tree([3, 9, 20, None, None, 15, 7])
print(root.val, root.left.val, root.right.left.val)`),
        o('3 9 15'),
        '## Recursion ka template',
        'Har tree problem me bas teen sawal: (1) **base case** (None node par kya?), (2) left aur right subtree ka answer maan lo ki mil gaya, (3) in dono se current node ka answer kaise banega.',
        c(TREE + `

def height(n):
    if not n: return 0
    return 1 + max(height(n.left), height(n.right))
def size(n):
    return 0 if not n else 1 + size(n.left) + size(n.right)
def leaves(n):
    if not n: return 0
    if not n.left and not n.right: return 1
    return leaves(n.left) + leaves(n.right)

root = build_tree([3, 9, 20, None, None, 15, 7])
print(height(root), size(root), leaves(root))`),
        o('3 5 3'),
        'Time O(n) (har node ek baar), space O(h) recursion stack. Balanced me h = log n, skewed (seedhi line) me h = n.',
        '> Tree problem dekhte hi bolo: "base case None, phir left aur right se combine." 70% sawal isi se ho jate hain.',
      ],
      quiz: [
        ['Leaf node kya hai?', 'Jiska koi child nahi', 'Root', 'Jiske do children', 'Sabse bada node', 'Leaf ke left aur right dono None hote hain.'],
        ['Binary tree me har node ke max kitne children?', '2', '1', '3', 'Unlimited', 'Binary = left aur right.'],
        ['Recursive height ka base case?', 'Node None ho to 0', 'Node leaf ho to 1', 'Root ho to 0', 'Koi nahi', 'None node ki height 0 maan lete hain.'],
        ['Balanced tree me height?', 'O(log n)', 'O(n)', 'O(1)', 'O(n^2)', 'Har level par nodes double, to log n levels.'],
      ],
    },
    {
      id: 'm9l2', title: 'DFS traversals: inorder, preorder, postorder', mins: 12,
      def: 'Depth-first traversals visit a node and its subtrees in a fixed order: preorder (node, left, right), inorder (left, node, right) and postorder (left, right, node).',
      lines: [
        '## Teen order, ek hi code ka shape',
        'DFS me pehle ek raaste par jitna gehra ja sako jao, phir wapas. Farak sirf itna hai ki current node ko **kab** process karte ho:',
        '- **Preorder:** node, left, right (root pehle; tree copy/serialize).',
        '- **Inorder:** left, node, right (BST me sorted order).',
        '- **Postorder:** left, right, node (children pehle; delete, height, evaluate).',
        c(TREE + `

def pre(n, out):
    if n: out.append(n.val); pre(n.left, out); pre(n.right, out)
def ino(n, out):
    if n: ino(n.left, out); out.append(n.val); ino(n.right, out)
def post(n, out):
    if n: post(n.left, out); post(n.right, out); out.append(n.val)

root = build_tree([3, 9, 20, None, None, 15, 7])
for f in (pre, ino, post):
    out = []; f(root, out); print(f.__name__, out)`),
        o('pre [3, 9, 20, 15, 7]\nino [9, 3, 15, 20, 7]\npost [9, 15, 7, 20, 3]'),
        'Teeno **O(n)** time aur **O(h)** stack space.',
        '## Iterative inorder (explicit stack)',
        'Recursion ko stack se badlo: left chain me jitna ja sako push karo, phir pop karke process karo aur right par jao.',
        c(TREE + `

def inorder_iter(root):
    st, out, cur = [], [], root
    while cur or st:
        while cur:
            st.append(cur); cur = cur.left
        cur = st.pop()
        out.append(cur.val)
        cur = cur.right
    return out
print(inorder_iter(build_tree([3, 9, 20, None, None, 15, 7])))`),
        o('[9, 3, 15, 20, 7]'),
        'Gehra tree (10^5 depth) ho to recursion fail ho sakti hai, tab ye version kaam aata hai.',
        '## Kaun sa kab',
        '- Tree ko wapas rebuild karna: preorder + inorder se.',
        '- BST ko sorted order me padhna: inorder.',
        '- Pehle bacchon ka answer chahiye (size, height, delete): postorder.',
        '> Mnemonic: **pre = node pehle**, **in = node beech**, **post = node baad me.**',
      ],
      quiz: [
        ['BST ka inorder traversal kaisa hota hai?', 'Sorted (ascending)', 'Descending', 'Random', 'Level wise', 'Left < node < right ki wajah se.'],
        ['Postorder me node kab process hota hai?', 'Dono children ke baad', 'Pehle', 'Beech me', 'Kabhi nahi', 'Left, right, phir node.'],
        ['DFS recursion ki space complexity?', 'O(h)', 'O(1)', 'O(n^2)', 'O(log n) hamesha', 'Stack me tree ki height tak ke frames.'],
        ['Inorder preorder se alag kaise hai?', 'Node left ke baad process hota hai', 'Right pehle jaata hai', 'Queue use hoti hai', 'Alag complexity', 'Sirf node ki position badalti hai.'],
      ],
    },
    {
      id: 'm9l3', title: 'BFS: level order traversal', mins: 12,
      def: 'Breadth-first traversal visits a tree level by level using a queue; processing the queue in batches of its current size separates the levels.',
      lines: [
        '## Level by level',
        'BFS me pehle root, phir uske saare bachche, phir unke bachche. **Queue** use hoti hai: node nikalo, uske bachche peeche jodo. Level alag karne ke liye har round me `len(q)` baar loop chalao.',
        c(TREE + `

def level_order(root):
    if not root: return []
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):         # sirf is level ke nodes
            n = q.popleft()
            level.append(n.val)
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        res.append(level)
    return res
print(level_order(build_tree([3, 9, 20, None, None, 15, 7])))`),
        o('[[3], [9, 20], [15, 7]]'),
        'Time O(n), space O(w) (w = sabse chaudi level), kabhi-kabhi O(n).',
        '## Right side view',
        'Har level ka **last node** wo hai jo right se dikhega. Level order me last element lo.',
        c(TREE + `

def right_view(root):
    if not root: return []
    out, q = [], deque([root])
    while q:
        for i in range(len(q)):
            n = q.popleft()
            last = n.val                  # level ka aakhri node
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        out.append(last)
    return out
print(right_view(build_tree([1, 2, 3, None, 5, None, 4])))`),
        o('[1, 3, 4]'),
        '## Min depth aur zigzag',
        '- **Minimum depth:** BFS se pehla leaf jaise hi mile, uska level answer. (DFS ko poora tree dekhna padta, BFS jaldi ruk jata hai.)',
        '- **Zigzag:** level order, par har doosre level ko reverse kar do.',
        c(TREE + `

def min_depth(root):
    if not root: return 0
    q, d = deque([root]), 1
    while q:
        for _ in range(len(q)):
            n = q.popleft()
            if not n.left and not n.right: return d
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        d += 1
print(min_depth(build_tree([3, 9, 20, None, None, 15, 7])))`),
        o('2'),
        '## DFS vs BFS',
        '- **BFS:** level wale sawal, shortest path (unweighted), "nearest" cheez. Memory width ke hisaab se.',
        '- **DFS:** poore raaste/path ke sawal, backtracking, height. Memory depth ke hisaab se.',
        '> Wahi BFS template graph me bhi chalta hai (module 11), bas visited set add hota hai.',
      ],
      quiz: [
        ['BFS me kaun sa structure use hota hai?', 'Queue', 'Stack', 'Heap', 'Hash set only', 'FIFO se level-wise order milta hai.'],
        ['Level alag karne ke liye har round me kya karte hain?', 'len(q) baar loop', 'Stack pop', 'Sort', 'Recursion', 'Round shuru hone par queue me sirf wahi level hota hai.'],
        ['Min depth ke liye BFS kyu behtar?', 'Pehla leaf milte hi ruk sakte hain', 'Kam memory', 'Sorted output', 'Recursion nahi', 'DFS ko poora tree dekhna padta.'],
        ['Level order ki time complexity?', 'O(n)', 'O(n^2)', 'O(log n)', 'O(h)', 'Har node ek baar.'],
      ],
    },
    {
      id: 'm9l4', title: 'Binary Search Tree (BST)', mins: 14,
      def: 'A binary search tree keeps every left subtree smaller and every right subtree larger than its node, giving O(h) search, insert and delete, which is O(log n) when the tree is balanced.',
      lines: [
        '## BST ka rule',
        'Har node ke liye: **poore left subtree ke values chhote** aur **poore right subtree ke values bade**. Isse search binary search jaisi ho jati hai: chhota hai to left jao, bada hai to right.',
        g({ title: 'BST: insert 8, 3, 10, 1, 6, 14', n: [['a', '8', 1, 0, 'hl'], ['b', '3', 0, 1, 'svc'], ['d', '10', 2, 1, 'svc'], ['e', '1', 0, 2, 'svc'], ['f', '6', 1, 2, 'svc'], ['h', '14', 3, 2, 'svc']], e: [['a', 'b', '< 8'], ['a', 'd', '> 8'], ['b', 'e', ''], ['b', 'f', ''], ['d', 'h', '']] }),
        c(TREE + `

def insert(root, x):
    if not root: return TreeNode(x)
    if x < root.val: root.left = insert(root.left, x)
    else: root.right = insert(root.right, x)
    return root

def search(root, x):
    while root:
        if x == root.val: return True
        root = root.left if x < root.val else root.right
    return False

def inorder(n):
    return inorder(n.left) + [n.val] + inorder(n.right) if n else []

root = None
for x in [8, 3, 10, 1, 6, 14]:
    root = insert(root, x)
print(inorder(root), search(root, 6), search(root, 7))`),
        o('[1, 3, 6, 8, 10, 14] True False'),
        '## Complexity aur balance',
        'Search/insert/delete sab **O(h)**. Random order me daalo to h ~ log n. Par sorted order (1,2,3,4...) me daalo to tree ek seedhi line ban jata hai aur h = n, yaani O(n). Isliye **self-balancing trees** (AVL, Red-Black) rotations se height O(log n) rakhte hain. Python ka `sortedcontainers`, Java ka `TreeMap` isi idea par hain.',
        '## Validate BST (famous galti)',
        'Sirf "left child < node < right child" dekhna **kaafi nahi** hai (poora subtree chhota/bada hona chahiye). Har node ke liye allowed range (lo, hi) pass karo.',
        c(TREE + `

def is_bst(n, lo=float("-inf"), hi=float("inf")):
    if not n: return True
    if not (lo < n.val < hi): return False
    return is_bst(n.left, lo, n.val) and is_bst(n.right, n.val, hi)

print(is_bst(build_tree([5, 1, 4, None, None, 3, 6])), is_bst(build_tree([2, 1, 3])))`),
        o('False True'),
        'Pehle tree me 3, root 5 ke right subtree me hai par 3 < 5, isliye invalid, halanki 4 ke bacche 3 aur 6 local rule se theek lagte hain.',
        '## K-th smallest: inorder ka faayda',
        'BST ka inorder sorted hota hai, to k-th smallest = inorder ka k-th element. Iterative inorder me k-th pop par ruk jao: O(h + k).',
        c(TREE + `

def kth_smallest(root, k):
    st, cur = [], root
    while cur or st:
        while cur: st.append(cur); cur = cur.left
        cur = st.pop(); k -= 1
        if k == 0: return cur.val
        cur = cur.right
print(kth_smallest(build_tree([8, 3, 10, 1, 6, None, 14]), 3))`),
        o('6'),
        '## Delete (sketch)',
        'Leaf: seedha hatao. Ek child: child ko upar le aao. Do children: **inorder successor** (right subtree ka min) se value badlo, phir successor ko hatao.',
      ],
      quiz: [
        ['BST me search ki complexity?', 'O(h)', 'O(1)', 'O(n log n)', 'O(n^2)', 'Har step ek level neeche, balanced me h = log n.'],
        ['Sorted order me insert karne par BST kaisa banta hai?', 'Seedhi line (skewed), O(n) operations', 'Perfectly balanced', 'Heap', 'Hash table', 'Har naya element right me jata hai.'],
        ['BST validate karte waqt kya pass karte hain?', 'Allowed (lo, hi) range', 'Sirf parent', 'Sirf level', 'Sirf count', 'Poore subtree ka constraint check karna hota hai.'],
        ['BST ka k-th smallest kaise?', 'Inorder ka k-th element', 'Preorder ka k-th', 'Level order', 'Postorder ka last', 'Inorder sorted deta hai.'],
        ['Self-balancing tree ka maqsad?', 'Height O(log n) rakhna', 'Memory badhana', 'Order todna', 'Duplicates rakhna', 'Rotations se skew rokte hain.'],
      ],
    },
    {
      id: 'm9l5', title: 'Classic tree problems: LCA, diameter, path sum, invert', mins: 15,
      def: 'Most classic tree problems combine the answers from the left and right subtrees (postorder style): lowest common ancestor, diameter, root-to-leaf path sum and inversion all follow this template.',
      lines: [
        '## Lowest Common Ancestor (LCA)',
        'Do nodes p aur q ka sabse neecha common ancestor. Recursion: agar current node p ya q hai to wahi return karo; left aur right se answer maango; **dono taraf se non-None** aaye to current node hi LCA; warna jo non-None aaya wo.',
        c(TREE + `

def lca(n, p, q):
    if not n or n.val in (p, q): return n
    l, r = lca(n.left, p, q), lca(n.right, p, q)
    if l and r: return n
    return l or r

root = build_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])
print(lca(root, 5, 1).val, lca(root, 5, 4).val)`),
        o('3 5'),
        'LCA(5, 4) = 5 kyunki node 5 khud apne descendant 4 ka ancestor ho sakta hai. O(n).',
        '## Diameter (sabse lamba raasta)',
        'Kisi bhi do nodes ke beech sabse lamba path (edges me). Har node par: us node se guzarne wale path ki lambai = left height + right height. Height nikalte hue hi best update kar lo.',
        c(TREE + `

def diameter(root):
    best = 0
    def h(n):
        nonlocal best
        if not n: return 0
        l, r = h(n.left), h(n.right)
        best = max(best, l + r)          # is node se guzarta hua path
        return 1 + max(l, r)
    h(root)
    return best
print(diameter(build_tree([1, 2, 3, 4, 5])))`),
        o('3'),
        'Raasta 4-2-1-3 (3 edges). Ye **"height return karo, answer alag variable me rakho"** pattern bahut baar aata hai (max path sum me bhi).',
        '## Path sum',
        'Kya root se kisi leaf tak ka raasta hai jiska sum target ho? Target me se node ka value ghatate jao, leaf par 0 bache to True.',
        c(TREE + `

def has_path(n, t):
    if not n: return False
    t -= n.val
    if not n.left and not n.right: return t == 0
    return has_path(n.left, t) or has_path(n.right, t)
root = build_tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, None, 1])
print(has_path(root, 22), has_path(root, 100))`),
        o('True False'),
        '`5 -> 4 -> 11 -> 2` ka sum 22 hai.',
        '## Invert binary tree',
        'Har node ke left aur right swap karo (recursively). Ek line ka solution, par interview me famous.',
        c(TREE + `

def invert(n):
    if n:
        n.left, n.right = invert(n.right), invert(n.left)
    return n

def level(root):
    out, q = [], deque([root])
    while q:
        row = []
        for _ in range(len(q)):
            x = q.popleft(); row.append(x.val)
            if x.left: q.append(x.left)
            if x.right: q.append(x.right)
        out.append(row)
    return out
print(level(invert(build_tree([4, 2, 7, 1, 3, 6, 9]))))`),
        o('[[4], [7, 2], [9, 6, 3, 1]]'),
        '## Isi family ke sawal',
        '- **Same tree / symmetric tree:** do trees ko saath saath recurse karo.',
        '- **Balanced check:** height nikalte hue farak > 1 mile to -1 return karo.',
        '- **Max path sum, serialize/deserialize, build tree from traversals.**',
        '> Trick: jab sawal "poore tree ka answer" maange aur har node ka kuch contribution ho, to **postorder + global best variable** socho.',
      ],
      quiz: [
        ['LCA me agar left aur right dono se non-None aaye to?', 'Current node LCA hai', 'Left wala', 'Right wala', 'None', 'p aur q alag subtrees me hain, split yahin hua.'],
        ['Diameter me har node par path length kya hoti hai?', 'left height + right height', 'max(left, right)', 'left * right', 'Sirf height', 'Us node se guzarne wala sabse lamba path dono taraf ki height jodta hai.'],
        ['Invert tree me kya swap karte hain?', 'Har node ke left aur right children', 'Sirf root ke', 'Values', 'Leaf nodes', 'Recursively sab jagah.'],
        ['Path sum me leaf par kya check karte hain?', 'Bacha hua target 0 hai ya nahi', 'Height', 'Node count', 'Parent', 'Root se leaf tak ka sum target ke barabar hona chahiye.'],
      ],
    },
  ],
};
