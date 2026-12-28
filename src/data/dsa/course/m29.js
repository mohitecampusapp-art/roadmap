import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm29',
  title: 'Self-balancing trees: AVL aur Red-Black',
  blurb: 'BST ko hamesha balanced rakhne ke do mashhoor tareeke, rotations ke saath.',
  lessons: [
    {
      id: 'm29l1', title: 'AVL Tree: height balanced BST', mins: 18,
      def: 'An AVL tree is a binary search tree in which every node keeps the heights of its left and right subtrees within 1 of each other (balance factor in {-1, 0, 1}); after each insert or delete it restores this with single or double rotations (LL, RR, LR, RL) on the path back to the root, which keeps the height at most about 1.44 log2 n and makes search, insert and delete O(log n).',
      lines: [
        '## Plain BST ki problem',
        'Sorted order me insert karo (`1, 2, 3, 4, 5`) to BST ek **lambi chain** ban jata hai: height `n`, search `O(n)`. Self-balancing tree har insert/delete ke baad khud ko theek karta hai taaki height hamesha `O(log n)` rahe.',
        d(`
Plain BST, insert 1,2,3,4,5:        AVL tree, wahi insert:
1                                         2
 \\                                       / \\
  2                                     1   4
   \\                                       / \\
    3                                     3   5
     \\
      4              height 5            height 3
       \\
        5
`),
        '## Balance factor',
        'Har node par `balance = height(left) - height(right)`. AVL me ye hamesha `-1, 0, +1` me rehna chahiye. `+2` ya `-2` ho gaya to **rotation** se theek karo.',
        d(`
height(None) = 0,  height(leaf) = 1
balance(n) = height(n.left) - height(n.right)
   +2  -> left bhaari      -2  -> right bhaari
`),
        '## Rotations (BST order bacha ke shape badalna)',
        'Rotation ek **O(1)** operation hai: ek bachhe ko upar kheench ke parent ko neeche kar do. In-order (sorted) sequence **nahi badalta**, sirf shape aur heights.',
        d(`
Right rotation (y ke left child x ko upar laao)      Left rotation (x ke right child y ko upar laao)

      y                x                                x                  y
     / \\              / \\                              / \\                / \\
    x   C    -->     A   y                            A   y     -->      x   C
   / \\                  / \\                              / \\            / \\
  A   B                B   C                            B   C          A   B
`),
        '## Chaar imbalance cases',
        d(`
Case   Kaise bana                           Fix
-----  -----------------------------------  -----------------------------------
LL     left child ke LEFT me naya node      right rotate (node par)
RR     right child ke RIGHT me naya node    left rotate (node par)
LR     left child ke RIGHT me naya node     pehle left child par left rotate, phir node par right rotate
RL     right child ke LEFT me naya node     pehle right child par right rotate, phir node par left rotate
`),
        'Pehchaan: unbalanced node `z` par balance `+2` ho aur `z.left` ka balance `>= 0` to LL, `< 0` to LR. `-2` ho aur `z.right` ka balance `<= 0` to RR, `> 0` to RL.',
        g({ title: 'Imbalance ke cases', n: [['z', 'Unbalanced node z', 1, 0, 'hl'], ['ll', 'LL|right rotate', 0, 1, 'svc'], ['lr', 'LR|left(child), right', 0, 2, 'svc'], ['rr', 'RR|left rotate', 2, 1, 'db'], ['rl', 'RL|right(child), left', 2, 2, 'db']], e: [['z', 'll', 'bal +2, child >= 0'], ['z', 'lr', 'bal +2, child < 0'], ['z', 'rr', 'bal -2, child <= 0'], ['z', 'rl', 'bal -2, child > 0']] }),
        '## Code: insert + delete',
        c(`
class Node:
    def __init__(self, key):
        self.key = key
        self.left = self.right = None
        self.h = 1

def h(n):
    return n.h if n else 0

def update(n):
    n.h = 1 + max(h(n.left), h(n.right))

def balance(n):
    return h(n.left) - h(n.right) if n else 0

def rotate_right(y):
    x = y.left
    y.left = x.right
    x.right = y
    update(y)
    update(x)
    return x

def rotate_left(x):
    y = x.right
    x.right = y.left
    y.left = x
    update(x)
    update(y)
    return y

def rebalance(n):
    update(n)
    b = balance(n)
    if b > 1:
        if balance(n.left) < 0:
            n.left = rotate_left(n.left)
        return rotate_right(n)
    if b < -1:
        if balance(n.right) > 0:
            n.right = rotate_right(n.right)
        return rotate_left(n)
    return n

def insert(n, key):
    if not n:
        return Node(key)
    if key < n.key:
        n.left = insert(n.left, key)
    elif key > n.key:
        n.right = insert(n.right, key)
    else:
        return n
    return rebalance(n)

def min_node(n):
    while n.left:
        n = n.left
    return n

def delete(n, key):
    if not n:
        return None
    if key < n.key:
        n.left = delete(n.left, key)
    elif key > n.key:
        n.right = delete(n.right, key)
    else:
        if not n.left:
            return n.right
        if not n.right:
            return n.left
        s = min_node(n.right)
        n.key = s.key
        n.right = delete(n.right, s.key)
    return rebalance(n)

def preorder(n):
    return [n.key] + preorder(n.left) + preorder(n.right) if n else []

root = None
for k in [10, 20, 30, 40, 50, 25]:
    root = insert(root, k)
print(preorder(root), h(root))
root = delete(root, 40)
print(preorder(root))`),
        o('[30, 20, 10, 25, 40, 50] 3'),
        o('[30, 20, 10, 25, 50]'),
        d(`
Insert 10, 20, 30:   10                     20
                       \\       RR fix      /  \\
                        20      ------>   10   30
                         \\
                          30
Insert 40, 50:  30 par imbalance (RR) -> left rotate -> 40(30, 50)
        20
       /  \\
     10    40
          /  \\
        30    50
Insert 25:  30 ke left me aaya. 20 par balance -2, right child 40 ka balance +1 -> RL case
   40 par right rotate:  20 ( 10, 30(25, 40(-, 50)) )
   20 par left rotate :  30 ( 20(10, 25), 40(-, 50) )
Preorder = [30, 20, 10, 25, 40, 50], height 3.
`),
        'Delete me wapas upar jaate hue **har ancestor** par `rebalance` chalta hai, kyunki ek hi delete se kai ancestors unbalanced ho sakte hain (insert me sirf ek jagah fix chahiye hoti hai, delete me `O(log n)` tak rotations). `40` delete hone par uska ek hi bachha `50` hai, to seedha upar aa jata hai.',
        '## Height ka guarantee',
        c(`
root = None
for i in range(1, 1024):
    root = insert(root, i)
print(h(root))
r2 = None
for k in [1, 2, 3, 4, 5, 6, 7]:
    r2 = insert(r2, k)
print(preorder(r2))`),
        o('10'),
        o('[4, 2, 1, 3, 6, 5, 7]'),
        'Sorted order me `1023` keys daalne par bhi height sirf `10` (plain BST me `1023` hoti). Aur `1..7` ka perfect balanced tree ban gaya: root 4, bachhe 2 aur 6.',
        '## Complexity',
        d(`
Search   O(log n)
Insert   O(log n)   ek (ya double) rotation tak
Delete   O(log n)   O(log n) rotations tak
Space    O(n)       har node me height (ya balance) extra
Height   <= 1.44 log2(n + 2)    (Fibonacci tree sabse kharab case)
`),
        '## AVL kab use karein',
        'Jab **search zyada** aur insert/delete kam hon (lookup-heavy), kyunki AVL **zyada strict balanced** hai, isliye search thoda tez. Insert/delete me rotations zyada ho sakte hain. Real libraries (C++ `std::map`, Java `TreeMap`) aksar **Red-Black** use karti hain (agla lesson).',
        '## Interview me',
        'Poora AVL code likhne ko aksar nahi kehte. Rotations, balance factor, aur AVL vs Red-Black fark batao. Related sawal: **Balance a BST** (sorted list banake dobara build), **Convert Sorted Array to BST**, **Balanced Binary Tree** check.',
        '## Common galtiyan',
        '- Rotation ke baad heights update na karna, aur wo bhi **pehle neeche wale node ki, phir upar wale ki**.',
        '- LR/RL me double rotation ki jagah single rotation lagana.',
        '- Rotation ke baad naye subtree root ko parent se wapas jodna bhool jana (return value `n.left = rotate...`).',
        '- Delete me sirf ek ancestor par rebalance karna.',
        '- Duplicate keys ka behaviour define na karna (yahan ignore kiye).',
      ],
      quiz: [
        ['AVL tree me balance factor kya hona chahiye?', '-1, 0 ya +1', 'Sirf 0', 'Koi bhi', '2 se kam negative', 'Left aur right height ka fark 1 se zyada nahi.'],
        ['LL case ka fix?', 'Right rotation', 'Left rotation', 'Do rotations', 'Koi nahi', 'Left-left imbalance ko right rotate karte hain.'],
        ['LR case ka fix?', 'Left child par left rotate, phir node par right rotate', 'Sirf right rotate', 'Sirf left rotate', 'Recolor', 'Double rotation.'],
        ['AVL ki search/insert/delete complexity?', 'O(log n)', 'O(n)', 'O(1)', 'O(n log n)', 'Height hamesha O(log n).'],
        ['Sorted order me insert karne par plain BST aur AVL?', 'BST chain (height n), AVL balanced (log n)', 'Dono chain', 'Dono balanced', 'AVL chain', 'AVL rotations se balance rakhta hai.'],
        ['Rotation ke baad kya nahi badalta?', 'In-order sequence', 'Height', 'Root', 'Balance factor', 'BST property bachi rehti hai.'],
        ['Delete me kitne ancestors rebalance ho sakte hain?', 'Poore path ke (O(log n))', 'Sirf ek', 'Sirf root', 'Koi nahi', 'Delete ek se zyada jagah imbalance bana sakta hai.'],
      ],
    },
    {
      id: 'm29l2', title: 'Red-Black Tree: colors se balance', mins: 18,
      def: 'A red-black tree is a binary search tree whose nodes are colored red or black so that the root is black, no red node has a red child, and every path from a node to its descendant leaves has the same number of black nodes; these rules force the longest path to be at most twice the shortest, giving height at most 2 log2(n + 1) and O(log n) operations with at most two rotations per insert.',
      lines: [
        '## AVL se alag soch',
        'AVL heights ko strict rakhta hai. **Red-Black tree** kam strict hai: wo sirf **colors ke niyam** nibhata hai, aur unse apne aap height `O(log n)` rehti hai. Fayda: insert/delete me **kam rotations** lagte hain, isliye bahut si libraries (Java `TreeMap`, C++ `std::map`/`std::set`, Linux kernel) isi ko use karti hain.',
        '## Paanch niyam (properties)',
        d(`
1. Har node RED ya BLACK hai
2. Root hamesha BLACK
3. Har None (leaf/nil) BLACK maana jata hai
4. RED node ka koi bachha RED nahi ho sakta (do red lagatar nahi)
5. Kisi bhi node se uske neeche ke har None tak ke path me BLACK nodes ki ginti BARABAR (black-height)
`),
        '## Height kyun O(log n)',
        'Niyam 5 se har root-to-leaf path me black nodes barabar hain (`bh`). Niyam 4 se red nodes kabhi lagatar nahi, to ek path me red nodes ki ginti **kam se kam black se adhi** nahi, zyada se zyada black ke barabar. Isliye sabse lamba path <= **2 x** sabse chhota path. Aur n nodes ka height `<= 2 log2(n + 1)`. Ye AVL (`~1.44 log n`) se thoda bada ho sakta hai, par kaafi hai.',
        d(`
Sabse chhota path (sab black):          B-B-B         length bh
Sabse lamba path (black-red alternate): B-R-B-R-B-R   length 2 x bh
`),
        '## Insert ka tareeka',
        'Naya node hamesha **RED** daalo (isse black-height nahi bigadti, niyam 5 safe). Phir sirf niyam 4 (red-red) toot sakta hai, jab parent bhi red ho. Fix **uncle** (parent ka bhai) ke color par depend karta hai:',
        d(`
Naya node N (red), parent P (red), grandparent G (black), uncle U

Case 1: U RED          -> P aur U ko BLACK, G ko RED, phir G ko naya N maan ke upar check
                          (sirf recolor, rotation nahi)
Case 2: U BLACK, N andar ka bachha (triangle: P left child aur N right child, ya ulta)
                       -> P par rotate karke case 3 jaisa bana do
Case 3: U BLACK, N bahar ka bachha (line)
                       -> P ko BLACK, G ko RED, G par rotate (ulti taraf)
Aakhir me root ko hamesha BLACK kar do.
`),
        g({ title: 'Insert fix-up ka faisla', n: [['n', 'Naya node RED|parent RED?', 0, 0, 'client'], ['u', 'Uncle ka color?', 1, 0, 'hl'], ['r', 'RED: recolor P, U, G|G par upar jao', 2, 0, 'svc'], ['b', 'BLACK: rotation', 1, 1, 'db'], ['t', 'Triangle: pehle P par rotate', 0, 2, 'ext'], ['l', 'Line: G par rotate + recolor', 2, 2, 'ext']], e: [['n', 'u', ''], ['u', 'r', 'red'], ['u', 'b', 'black'], ['b', 't', 'andar ka'], ['b', 'l', 'bahar ka'], ['t', 'l', '']] }),
        c(`
RED, BLACK = 0, 1
class RB:
    def __init__(self, key):
        self.key = key
        self.color = RED
        self.left = self.right = self.parent = None

class RBTree:
    def __init__(self):
        self.root = None

    def _rot_left(self, x):
        y = x.right
        x.right = y.left
        if y.left:
            y.left.parent = x
        y.parent = x.parent
        if not x.parent:
            self.root = y
        elif x is x.parent.left:
            x.parent.left = y
        else:
            x.parent.right = y
        y.left = x
        x.parent = y

    def _rot_right(self, x):
        y = x.left
        x.left = y.right
        if y.right:
            y.right.parent = x
        y.parent = x.parent
        if not x.parent:
            self.root = y
        elif x is x.parent.right:
            x.parent.right = y
        else:
            x.parent.left = y
        y.right = x
        x.parent = y

    def insert(self, key):
        p, cur = None, self.root
        while cur:
            p = cur
            cur = cur.left if key < cur.key else cur.right
        z = RB(key)
        z.parent = p
        if not p:
            self.root = z
        elif key < p.key:
            p.left = z
        else:
            p.right = z
        self._fix(z)

    def _fix(self, n):
        while n.parent and n.parent.color == RED:
            g = n.parent.parent
            if n.parent is g.left:
                u = g.right
                if u and u.color == RED:
                    n.parent.color = u.color = BLACK
                    g.color = RED
                    n = g
                else:
                    if n is n.parent.right:
                        n = n.parent
                        self._rot_left(n)
                    n.parent.color = BLACK
                    n.parent.parent.color = RED
                    self._rot_right(n.parent.parent)
            else:
                u = g.left
                if u and u.color == RED:
                    n.parent.color = u.color = BLACK
                    g.color = RED
                    n = g
                else:
                    if n is n.parent.left:
                        n = n.parent
                        self._rot_right(n)
                    n.parent.color = BLACK
                    n.parent.parent.color = RED
                    self._rot_left(n.parent.parent)
        self.root.color = BLACK

def show(n):
    if not n:
        return []
    return [str(n.key) + ("B" if n.color else "R")] + show(n.left) + show(n.right)

t = RBTree()
for k in [10, 20, 30, 15, 25, 5, 1]:
    t.insert(k)
print(show(t.root))`),
        o("['20B', '10R', '5B', '1R', '15B', '30B', '25R']"),
        d(`
Insert 10: root, black.                       10B
Insert 20: red bachha, parent black, theek.   10B -> 20R
Insert 30: parent 20 RED, uncle (none) = BLACK, line (RR)
           -> 20 ko black, 10 ko red, 10 par left rotate:   20B ( 10R, 30R )
Insert 15: parent 10 RED, uncle 30 RED -> RECOLOR: 10B, 30B, 20R, upar jaao,
           20 root hai -> root ko BLACK kar do:  20B ( 10B(-,15R), 30B )
Insert 25: parent 30 BLACK, theek.            30B ke left me 25R
Insert 5 : parent 10 BLACK, theek.            10B ke left me 5R
Insert 1 : parent 5 RED, uncle 15 RED -> RECOLOR: 5B, 15B, 10R ; 10 ka parent 20 black, ruk gaye
Final: 20B ( 10R( 5B(1R), 15B ), 30B( 25R ) )
Black-height har path par 3 (None ko gin ke), koi do red lagatar nahi.
`),
        'Is example me do baar sirf recolor hua aur ek baar rotation. Ye RB ki khaasiyat hai: kai insertions me **koi rotation nahi** lagti, aur worst case me bhi **2 rotations** se zyada nahi.',
        '## Delete (sankshep)',
        'Delete mushkil hai, kyunki **black node** hatane se black-height bigadti hai. Standard tareeka: BST ki tarah hatao (successor ke saath swap), agar hataya gaya node RED tha to kuch nahi bigda. Agar BLACK tha to uski jagah lene wala node "double black" ka bojh uthata hai, aur bhai (sibling) ke color/bachhon ke hisaab se **4 cases** (sibling red, sibling black + dono bachhe black, ek bachha red (near/far)) me recolor ya rotations se theek hota hai. Maximum **3 rotations**. Interview me iska poora code nahi poochte; sirf insert ka concept aur niyam kaafi hain.',
        '## AVL vs Red-Black',
        d(`
                    AVL                         Red-Black
Balance             strict (height fark <= 1)   dheela (lamba <= 2 x chhota)
Height              ~1.44 log n                 <= 2 log n
Search              thoda tez                   thoda dheema
Insert rotations    <= 2                        <= 2
Delete rotations    O(log n) tak                <= 3
Extra data          height/balance factor       1 bit color
Kahan               lookup-heavy                insert/delete bhi bahut: std::map, TreeMap
`),
        '## Aur ye bhi dekho',
        '- **Left-leaning Red-Black (LLRB)**: ek simple variant jo code chhota karta hai.',
        '- **B-Tree / B+ Tree**: databases aur file systems me, jahan disk blocks ke hisaab se bahut chaude nodes hote hain. Red-Black tree ka 2-3-4 tree se seedha sambandh hai.',
        '- **Treap, Splay tree, Skip list**: randomized/amortized alternatives.',
        '- Python me built-in balanced tree nahi hai; `sortedcontainers.SortedList` ya `bisect` use hota hai. Interview me chaho to **heap + lazy delete** ya sorted list bata sakte ho.',
        '## Interview me kaise aata hai',
        '"Red-Black tree me niyam kya hain?", "AVL aur RB me fark?", "TreeMap ke andar kya hai?" Ye conceptual sawal hain. Coding me aksar sirf BST + balance ke concept par aate hain (jaise **Balanced Binary Tree**, **Convert Sorted Array to BST**).',
        '## Common galtiyan',
        '- Naya node black daalna (black-height toot jati hai).',
        '- Rotation ke baad grandparent/parent ke colors swap karna bhool jana.',
        '- Root ko aakhir me black na karna.',
        '- Uncle None ho to use "red" maan lena (None black hai).',
        '- AVL aur Red-Black ke rotations ka criteria mix kar dena (AVL height se, RB color se).',
      ],
      quiz: [
        ['Red-Black tree me root ka color?', 'Hamesha black', 'Hamesha red', 'Koi bhi', 'Naye insert par red', 'Niyam 2.'],
        ['Kya red node ka bachha red ho sakta hai?', 'Nahi', 'Haan', 'Sirf root par', 'Sirf leaf par', 'Do red lagatar nahi aa sakte.'],
        ['Black-height ka matlab?', 'Kisi node se leaf tak ke har path me black nodes ki ginti barabar', 'Tree ki height', 'Red nodes ki ginti', 'Nodes ki kul ginti', 'Niyam 5.'],
        ['Naya node kis color me insert hota hai?', 'Red', 'Black', 'Parent jaisa', 'Random', 'Black-height safe rehti hai.'],
        ['Uncle red ho to insert fix?', 'Parent aur uncle ko black, grandparent ko red', 'Rotation', 'Delete', 'Kuch nahi', 'Sirf recolor, phir grandparent par check.'],
        ['Red-Black tree ki height?', '<= 2 log2(n + 1)', '<= log2 n exactly', 'n', 'sqrt(n)', 'Lamba path <= 2 x chhota path.'],
        ['AVL ke muqable Red-Black ka faayda?', 'Insert/delete me kam rotations', 'Search hamesha tez', 'Height chhoti', 'Koi color nahi', 'Kam strict balance hone se updates sasti hoti hain.'],
      ],
    },
  ],
};
