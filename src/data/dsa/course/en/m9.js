import { c, d, g } from '../../../deep/h.js';

// English version of module m9. Positional: order = tools/en-dump.mjs m9. null = keep original.
const T = () => g({ title: 'Example tree (all dry runs in this lesson use this one)', n: [['n1', '1', 1, 0, 'client'], ['n2', '2', 0, 1, 'svc'], ['n3', '3', 2, 1, 'svc'], ['n4', '4', 0, 2, 'db'], ['n5', '5', 1, 2, 'db']], e: [['n1', 'n2', 'left', ''], ['n1', 'n3', 'right', ''], ['n2', 'n4', '', ''], ['n2', 'n5', '', '']] });

export default [
  /* 0 */ 'Trees: binary tree and BST',
  /* 1 */ 'Terminology, DFS traversals, BFS level order, BST operations and classic tree problems (LCA, diameter, path sum).',
  /* 2 */ 'What is a tree: terminology, height and recursion',
  /* 3 */ '## Precise definition',
  /* 4 */ '- **Tree:** a **connected, acyclic** structure of nodes and edges; one **root**, and every other node has exactly one **parent**.',
  /* 5 */ '- **Binary tree:** every node has **at most 2 children** (left, right).',
  /* 6 */ '- **Height:** edges (or nodes; check the problem) from the root to the farthest leaf. **Depth:** from the root to that node. **Leaf:** a node with no children.',
  /* 7 */ 'A tree has one **root**, every node has **children**, and a node with no child is a **leaf**. There is no cycle. The file system, the HTML DOM, a company org chart and database indexes are all trees.',
  /* 8 */ '- **Depth** (of a node): edges from the root to it. **Height** (of the tree): the path from the root to the farthest leaf.',
  /* 9 */ '- **Subtree:** any node and everything below it; it is a tree itself. This is what makes recursion work.',
  /* 10 */ '- **Binary tree:** at most 2 children per node (left, right). **Full:** 0 or 2 children. **Complete:** every level filled except the last, and the last is filled from the left (used in heaps).',
  /* 11 */ '- **Balanced:** at every node the heights of the left and right subtrees differ by a small amount (<= 1); then the height is O(log n).',
  /* 12 */ 'Every tree problem has just three questions: (1) the **base case** (what to do at a None node?), (2) assume you already have the answers of the left and right subtrees, (3) how do those two build the answer for the current node?',
  /* 13 */ 'Time O(n) (each node once), space O(h) for the recursion stack. h = log n if balanced, h = n if skewed (a straight line).',
  /* 14 */ '> As soon as you see a tree problem say: "base case None, then combine from left and right." 70% of problems are solved this way.',
  /* 15 */ T(),
  /* 16 */ '## Common mistakes',
  /* 17 */ '- Counting height in edges vs nodes: check the problem\'s definition.',
  /* 18 */ '- On a skewed tree the recursion depth can be `n` (stack overflow).',
  /* 19 */ 'What is a leaf node?',
  /* 20 */ 'A node with no child',
  /* 21 */ 'The largest node',
  /* 22 */ 'Both left and right of a leaf are None.',
  /* 23 */ 'How many children can a node of a binary tree have at most?',
  /* 24 */ 'Binary = left and right.',
  /* 25 */ 'None',
  /* 26 */ 'We take the height of a None node as 0.',
  /* 27 */ 'Nodes double at every level, so there are log n levels.',
  /* 28 */ '## Precise definition',
  /* 29 */ '- **DFS traversal:** go as deep as you can along one branch, then come back. Three orders (depending on when you visit the root):',
  /* 30 */ 'In DFS you first go as deep as possible along one path, then return. The only difference is **when** you process the current node:',
  /* 31 */ '- **Preorder:** node, left, right (root first; tree copy/serialize).',
  /* 32 */ '- **Postorder:** left, right, node (children first; delete, height, evaluate).',
  /* 33 */ 'All three are **O(n)** time and **O(h)** stack space.',
  /* 34 */ 'Replace recursion with a stack: push as far down the left chain as you can, then pop to process and move to the right.',
  /* 35 */ 'If the tree is deep (10^5 depth) recursion can fail; this version helps then.',
  /* 36 */ '## Which one when',
  /* 37 */ '- Rebuilding a tree: from preorder + inorder.',
  /* 38 */ '- You need the children\'s answer first (size, height, delete): postorder.',
  /* 39 */ '> Mnemonic: **pre = node first**, **in = node in the middle**, **post = node after.**',
  /* 40 */ T(),
  /* 41 */ d(`
Preorder  (root first):  1 -> 2 -> 4 -> 5 -> 3
Inorder   (root middle): 4 -> 2 -> 5 -> 1 -> 3
Postorder (root last):   4 -> 5 -> 2 -> 3 -> 1

Call flow of inorder:
inorder(1): inorder(2): inorder(4): -  visit 4  -
                         visit 2
                         inorder(5): visit 5
            visit 1
            inorder(3): visit 3
`),
  /* 42 */ '## Common mistakes',
  /* 43 */ '- Iterative inorder with a stack: push as far left as you can, pop and visit, then go right.',
  /* 44 */ 'What does the inorder traversal of a BST look like?',
  /* 45 */ 'When is the node processed in postorder?',
  /* 46 */ 'First',
  /* 47 */ 'Never',
  /* 48 */ 'Left, right, then the node.',
  /* 49 */ 'Always O(log n)',
  /* 50 */ 'How is inorder different from preorder?',
  /* 51 */ 'The node is processed after the left',
  /* 52 */ 'Right goes first',
  /* 53 */ 'A queue is used',
  /* 54 */ 'Different complexity',
  /* 55 */ 'Only the position of the node changes.',
  /* 56 */ '## Precise definition',
  /* 57 */ '- **BFS / level-order:** visit the tree **level by level** (top to bottom, each level left to right) with a **queue**.',
  /* 58 */ '- **Trick:** at the start of each level take `size = len(queue)` and pop exactly that many nodes; that is one level.',
  /* 59 */ 'In BFS first comes the root, then all its children, then their children. A **queue** is used: pop a node and append its children at the back. To separate levels, loop `len(q)` times each round.',
  /* 60 */ c(`
from collections import deque

class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build_tree(vals):                 # tree from a level-order list (None = empty)
    if not vals or vals[0] is None: return None
    root = TreeNode(vals[0]); q = deque([root]); i = 1
    while q and i < len(vals):
        node = q.popleft()
        for side in ("left", "right"):
            if i >= len(vals): break
            v = vals[i]; i += 1
            if v is not None:
                child = TreeNode(v); setattr(node, side, child); q.append(child)
    return root

def level_order(root):
    if not root: return []
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):         # only the nodes of this level
            n = q.popleft()
            level.append(n.val)
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        res.append(level)
    return res
print(level_order(build_tree([3, 9, 20, None, None, 15, 7])))
`),
  /* 61 */ 'Time O(n), space O(w) (w = the widest level), sometimes O(n).',
  /* 62 */ 'The **last node** of every level is the one visible from the right. Take the last element in level order.',
  /* 63 */ '## Min depth and zigzag',
  /* 64 */ '- **Minimum depth:** with BFS, the level of the first leaf you meet is the answer. (DFS has to look at the whole tree, BFS stops early.)',
  /* 65 */ '- **Zigzag:** level order, but reverse every second level.',
  /* 66 */ '- **BFS:** level problems, shortest path (unweighted), "nearest" things. Memory depends on the width.',
  /* 67 */ '- **DFS:** full path problems, backtracking, height. Memory depends on the depth.',
  /* 68 */ '> The same BFS template works on graphs too (module 11); you only add a visited set.',
  /* 69 */ T(),
  /* 70 */ d(`
queue = [1]
Level 1: size=1  pop 1 -> children 2,3 into queue    level=[1]       queue=[2,3]
Level 2: size=2  pop 2 -> add 4,5 | pop 3 -> -       level=[2,3]     queue=[4,5]
Level 3: size=2  pop 4 | pop 5                       level=[4,5]     queue=[]
Answer [[1], [2,3], [4,5]]      Time O(n), space O(w) (w = widest level)
`),
  /* 71 */ '## Common mistakes',
  /* 72 */ '- Take the level size **before** the loop starts (the queue keeps changing inside the loop).',
  /* 73 */ '- Right side view = the last node of each level; zigzag = reverse alternate levels.',
  /* 74 */ 'Which structure is used in BFS?',
  /* 75 */ 'FIFO gives the level-wise order.',
  /* 76 */ 'What do you do each round to separate levels?',
  /* 77 */ 'Loop len(q) times',
  /* 78 */ 'At the start of a round the queue holds only that one level.',
  /* 79 */ 'Why is BFS better for min depth?',
  /* 80 */ 'It can stop as soon as it meets the first leaf',
  /* 81 */ 'Less memory',
  /* 82 */ 'No recursion',
  /* 83 */ 'DFS has to look at the whole tree.',
  /* 84 */ 'Each node once.',
  /* 85 */ '## Precise definition',
  /* 86 */ '- **BST (Binary Search Tree):** for every node, **all values in the left subtree < node < all values in the right subtree**.',
  /* 87 */ '- **Validate BST:** comparing only with the children is not enough; pass a `(low, high)` range for every node.',
  /* 88 */ 'For every node: **the whole left subtree is smaller** and **the whole right subtree is larger**. This makes search like binary search: if smaller go left, if larger go right.',
  /* 89 */ '## Complexity and balance',
  /* 90 */ 'Search/insert/delete are all **O(h)**. If you insert in random order, h ~ log n. But if you insert in sorted order (1,2,3,4...) the tree becomes a straight line and h = n, that is O(n). That is why **self-balancing trees** (AVL, Red-Black) keep the height O(log n) with rotations. Python\'s `sortedcontainers` and Java\'s `TreeMap` are based on this idea.',
  /* 91 */ '## Validate BST (the famous mistake)',
  /* 92 */ 'Checking only "left child < node < right child" is **not enough** (the entire subtree must be smaller/larger). Pass the allowed range (lo, hi) for every node.',
  /* 93 */ 'In the first tree, 3 is in the right subtree of root 5 but 3 < 5, so it is invalid, even though 4\'s children 3 and 6 look fine by the local rule.',
  /* 94 */ 'The inorder of a BST is sorted, so the k-th smallest = the k-th element of the inorder. In iterative inorder stop at the k-th pop: O(h + k).',
  /* 95 */ 'Leaf: just remove it. One child: bring the child up. Two children: replace the value with the **inorder successor** (min of the right subtree), then remove the successor.',
  /* 96 */ '## Dry run: insert 5, 3, 7, 2, 4 and search 4',
  /* 97 */ d(`
leaf (2):           remove it directly
one child:          replace the node with its child
two children (5):   replace the value with the minimum of the right subtree (inorder successor) or the max of the left,
                    then delete that successor
`),
  /* 98 */ '## Common mistakes',
  /* 99 */ '- `left.val < node.val` is not enough in validate: the range must not break at deeper levels either.',
  /* 100 */ '- Decide the rule for duplicates first (left, right or a count).',
  /* 101 */ 'Each step goes one level down; in a balanced tree h = log n.',
  /* 102 */ 'What does the BST look like if you insert in sorted order?',
  /* 103 */ 'A straight line (skewed), O(n) operations',
  /* 104 */ 'Every new element goes to the right.',
  /* 105 */ 'What do you pass when validating a BST?',
  /* 106 */ 'Only the parent',
  /* 107 */ 'Only the level',
  /* 108 */ 'Only the count',
  /* 109 */ 'You have to check the constraint of the whole subtree.',
  /* 110 */ 'How do you get the k-th smallest in a BST?',
  /* 111 */ 'Inorder gives sorted order.',
  /* 112 */ 'Keeping the height O(log n)',
  /* 113 */ 'Keeping duplicates',
  /* 114 */ 'Rotations prevent skew.',
  /* 115 */ '## Precise definition',
  /* 116 */ '- **Recursive tree thinking:** at every node ask "what comes from my left and right, and what should I return?". Most problems finish in one `dfs(node)`.',
  /* 117 */ '- **LCA (lowest common ancestor):** the lowest common ancestor of two nodes.',
  /* 118 */ '- **Diameter:** the longest path in the tree (in edges). The max of `left_height + right_height` over every node.',
  /* 119 */ 'The lowest common ancestor of nodes p and q. Recursion: if the current node is p or q return it; ask left and right for their answers; if **both sides are non-None** the current node is the LCA; otherwise return whichever side is non-None.',
  /* 120 */ 'LCA(5, 4) = 5 because node 5 can itself be an ancestor of its descendant 4. O(n).',
  /* 121 */ '## Diameter (the longest path)',
  /* 122 */ 'The longest path between any two nodes (in edges). At each node: the length of the path through that node = left height + right height. Update the best while computing the height.',
  /* 123 */ 'The path 4-2-1-3 (3 edges). This **"return the height, keep the answer in a separate variable"** pattern comes up very often (also in max path sum).',
  /* 124 */ 'Is there a root-to-leaf path whose sum equals the target? Keep subtracting the node value from the target; if 0 is left at a leaf, return True.',
  /* 125 */ 'The sum of `5 -> 4 -> 11 -> 2` is 22.',
  /* 126 */ 'Swap the left and right of every node (recursively). A one-line solution, but famous in interviews.',
  /* 127 */ '## Problems of this family',
  /* 128 */ '- **Same tree / symmetric tree:** recurse on two trees together.',
  /* 129 */ '- **Balanced check:** while computing the height, if the difference is > 1 return -1.',
  /* 130 */ '> Trick: when the problem asks for an "answer of the whole tree" and every node contributes something, think **postorder + a global best variable**.',
  /* 131 */ T(),
  /* 132 */ d(`
lca(1): left = lca(2), right = lca(3)
  lca(2): left = lca(4) -> found 4,  right = lca(5) -> found 5
          found on both sides => 2 itself is the LCA   (return 2)
  lca(3): nothing -> None
lca(1): left = 2, right = None => return whatever was found -> 2
Answer 2
`),
  /* 133 */ d(`
node 4: h=1   node 5: h=1   node 3: h=1
node 2: left=1 right=1  -> path of 2 edges (4-2-5)   h = 2
node 1: left=2 right=1  -> path of 3 edges (4-2-1-3) best = 3   h = 3
Answer 3
(The diameter may not pass through the root; that is why we update best at every node.)
`),
  /* 134 */ '## Common mistakes',
  /* 135 */ '- In diameter, return the `height` but update the answer in a separate variable.',
  /* 136 */ '- In LCA write "if the node is found return the node" first, then combine left/right.',
  /* 137 */ 'In LCA, what if both left and right return non-None?',
  /* 138 */ 'The current node is the LCA',
  /* 139 */ 'The left one',
  /* 140 */ 'The right one',
  /* 141 */ 'p and q are in different subtrees, the split happened here.',
  /* 142 */ 'What is the path length at each node in diameter?',
  /* 143 */ 'Only the height',
  /* 144 */ 'The longest path through that node adds the heights of both sides.',
  /* 145 */ 'What is swapped in invert tree?',
  /* 146 */ 'The left and right children of every node',
  /* 147 */ 'Only the root\'s',
  /* 148 */ 'Everywhere, recursively.',
  /* 149 */ 'What do you check at a leaf in path sum?',
  /* 150 */ 'Whether the remaining target is 0',
  /* 151 */ 'The sum from the root to a leaf must equal the target.',
];
