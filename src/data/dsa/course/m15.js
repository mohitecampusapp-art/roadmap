import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm15',
  title: 'Matrix: 2D grid ke sawal',
  blurb: 'Indexing, directions, diagonals, transpose, rotate, spiral, set zeroes aur sorted matrix search.',
  lessons: [
    {
      id: 'm15l1', title: 'Matrix basics: indexing, directions aur traversal', mins: 14,
      def: 'A matrix is a 2D array accessed as m[row][col]; most matrix problems reduce to visiting cells in some order with correct bounds checks, using direction arrays for neighbours and the r+c or r-c invariants for diagonals, in O(rows x cols) time.',
      lines: [
        '## Matrix kya hai',
        'Matrix matlab **array ka array**. `m[r][c]` me `r` row number hai aur `c` column number, dono **0 se shuru**. `rows = len(m)` aur `cols = len(m[0])`. Memory me ye row-by-row (row-major) rakha jata hai, isliye row ke andar chalna cache-friendly hai.',
        c(`
m = [[1, 2, 3],
     [4, 5, 6],
     [7, 8, 9]]
print(len(m), len(m[0]), m[1][2])`),
        o('3 3 6'),
        'Poora matrix ek baar dekhne ki cost hamesha **O(rows x cols)**. Isse kam me jawab tabhi milta hai jab matrix sorted ho (staircase search) ya sirf ek row/column chahiye.',
        '## Pehla jaal: matrix banane ka galat tareeka',
        'Python me `[[0]*3]*3` likhne se **teen row ek hi list ke alias** ban jate hain. Ek cell badlo to teeno row badal jaati hain.',
        c(`
bad = [[0] * 3] * 3
bad[0][0] = 1
print(bad)
good = [[0] * 3 for _ in range(3)]
good[0][0] = 1
print(good)`),
        o('[[1, 0, 0], [1, 0, 0], [1, 0, 0]]'),
        o('[[1, 0, 0], [0, 0, 0], [0, 0, 0]]'),
        'Hamesha `[[0]*cols for _ in range(rows)]` use karo. Ye bug interview me bahut milta hai.',
        '## Traversal ke 3 basic tareeke',
        '- **Row by row:** `for r in range(rows): for c in range(cols)`. Sabse common.',
        '- **Column by column:** loops ulte kar do. Column ka sum ya max nikalna ho to.',
        '- **Reverse ya boundary:** `range(cols - 1, -1, -1)` se peeche chalo. Spiral me yahi kaam aata hai.',
        '## Neighbours: direction array',
        'Grid ke sawalon me ek cell se uske upar, neeche, left, right jaana padta hai. Har baar 4 `if` likhne ke bajay **direction array** banao.',
        c(`
dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]   # up, down, left, right
def neighbours(m, r, c):
    out = []
    for dr, dc in dirs:
        nr, nc = r + dr, c + dc
        if 0 <= nr < len(m) and 0 <= nc < len(m[0]):
            out.append(m[nr][nc])
    return out
m = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
print(neighbours(m, 1, 1), neighbours(m, 0, 0))`),
        o('[2, 8, 4, 6] [4, 2]'),
        'Center cell (1,1) ke 4 neighbours milte hain, corner (0,0) ke sirf 2, kyunki baaki do bounds ke bahar the. **Bounds check hamesha pehle**, tabhi `m[nr][nc]` padho, warna IndexError (ya negative index se chupchap galat value).',
        d(`
Bounds check ka order:
   0 <= nr < rows   AND   0 <= nc < cols
Negative index Python me peeche se padhta hai:
   m[-1][0] = last row ka pehla element  (galat cell, error bhi nahi!)
8 directions (diagonal bhi) ke liye:
   dirs8 = dirs + [(-1,-1), (-1,1), (1,-1), (1,1)]
`),
        '## Diagonals ke 2 invariants',
        'Ek diagonal ke saare cells me ek cheez **same** rehti hai. Yaad kar lo, bahut sawal isse hal ho jate hain.',
        d(`
        c0  c1  c2
   r0 [ 1   2   3 ]
   r1 [ 4   5   6 ]
   r2 [ 7   8   9 ]

"\\" diagonal (upar-left se neeche-right): r - c same
     main diagonal = (0,0),(1,1),(2,2)  -> r == c
"/" anti-diagonal (upar-right se neeche-left): r + c same
     anti diagonal = (0,2),(1,1),(2,0)  -> r + c == n - 1
`),
        c(`
from collections import defaultdict
def diag_groups(m):
    g = defaultdict(list)
    for r in range(len(m)):
        for c in range(len(m[0])):
            g[r + c].append(m[r][c])
    return [g[k] for k in sorted(g)]
print(diag_groups([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))`),
        o('[[1], [2, 4], [3, 5, 7], [6, 8], [9]]'),
        'Ye "Diagonal Traverse" jaise sawal ka base hai: `r + c` ke hisaab se group karo, phir har group ko alternate direction me padho.',
        g({ title: 'Matrix sawal dekhte hi kya socho', n: [['q', 'Matrix ka sawal', 0, 0, 'client'], ['a', 'Har cell dekhna hai?|double loop O(r x c)', 1, 0, 'svc'], ['b', 'Neighbours chahiye?|direction array', 1, 1, 'hl'], ['c', 'Sorted rows/cols?|staircase search', 1, 2, 'db'], ['d', 'In-place + O(1)?|transpose / markers', 2, 1, 'ext']], e: [['q', 'a', ''], ['q', 'b', ''], ['q', 'c', ''], ['b', 'd', '']] }),
        '## Complexity ka hisaab',
        '- Poora scan: time **O(R x C)**, extra space O(1).',
        '- Result ke liye naya matrix banaya to space O(R x C). In-place maange to dhyan se (rotate, set zeroes).',
        '- Interview me `n x n` square matrix ho to complexity **O(n^2)** likhte hain, jo input size ke hisaab se linear hai.',
        '## Common galtiyan',
        '- `[[0]*c]*r` se matrix banana (alias bug).',
        '- Rows aur cols ulta likhna: `len(m)` rows hai, `len(m[0])` cols. Non-square matrix par pakda jata hai.',
        '- Empty matrix (`[]` ya `[[]]`) par `len(m[0])` crash karta hai. Pehle `if not m or not m[0]: return` likho.',
        '- Neighbour padhne ke baad bounds check karna.',
      ],
      quiz: [
        ['`m[r][c]` me `r` kya hai?', 'Row number', 'Column number', 'Value', 'Diagonal number', 'Pehla index row hai, doosra column.'],
        ['Non-empty matrix me columns ki ginti?', 'len(m[0])', 'len(m)', 'len(m) * len(m[0])', 'm.size', 'len(m) rows deta hai, len(m[0]) pehli row ki length yaani columns.'],
        ['`[[0]*3]*3` me problem?', 'Teeno rows ek hi list hain', 'Syntax error', 'Sirf 2 rows banti hain', 'Values float ban jaati hain', 'Multiply se list ka reference copy hota hai, nayi list nahi banti.'],
        ['Ek anti-diagonal ("/") ke cells me kya same rehta hai?', 'r + c', 'r - c', 'r * c', 'Sirf r', 'Upar-right se neeche-left jaate hue r badhta hai aur c ghatta hai, to sum same.'],
        ['Poore RxC matrix ko ek baar dekhne ki time complexity?', 'O(R x C)', 'O(R + C)', 'O(log R)', 'O(R)', 'Har cell ek baar.'],
        ['Neighbour cell padhne se pehle kya zaroori hai?', 'Bounds check', 'Matrix sort karna', 'Recursion', 'Copy banana', 'Warna IndexError ya negative index se galat cell padh jaata hai.'],
        ['4 directions ke liye kya use karte hain?', 'Direction array [(−1,0),(1,0),(0,−1),(0,1)]', 'Har cell ke liye alag function', 'Hash map', 'Heap', 'Loop me dr, dc add karke code chhota aur bug-free rehta hai.'],
      ],
    },
    {
      id: 'm15l2', title: 'Matrix ke classic sawal: transpose, rotate, spiral, set zeroes', mins: 16,
      def: 'Classic matrix problems combine a few reusable moves: transpose plus row reversal rotates an n x n matrix by 90 degrees in place, four shrinking boundaries produce a spiral order, row and column markers implement set-zeroes, and a staircase walk searches a row- and column-sorted matrix in O(R + C).',
      lines: [
        '## 1) Transpose aur Rotate Image',
        '**Transpose** matlab rows ko columns bana do: `m[i][j]` aur `m[j][i]` swap. Square matrix me ye in-place ho jata hai, bas sirf diagonal ke upar wale cells (`j > i`) swap karo, warna do baar swap karke wapas wahi aa jaoge.',
        '**90 degree clockwise rotate = transpose + har row ko reverse**. Ye ek hi trick hai, rotation ka formula yaad nahi rakhna.',
        d(`
Start          Transpose        Har row reverse
1 2 3          1 4 7            7 4 1
4 5 6   --->   2 5 8   --->     8 5 2
7 8 9          3 6 9            9 6 3
Counter-clockwise chahiye? Pehle har row reverse, phir transpose
(ya transpose ke baad columns upar-neeche ulte).
`),
        c(`
def rotate(m):
    n = len(m)
    for i in range(n):
        for j in range(i + 1, n):
            m[i][j], m[j][i] = m[j][i], m[i][j]
    for row in m:
        row.reverse()
    return m
print(rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))`),
        o('[[7, 4, 1], [8, 5, 2], [9, 6, 3]]'),
        'Time O(n^2), space O(1). Interviewer "in-place" bole to naya matrix mat banao.',
        '## 2) Spiral order',
        'Chaar boundary rakho: `top`, `bottom`, `left`, `right`. Har round me upar ki row (left se right), phir right column (upar se neeche), phir neeche ki row (right se left), phir left column (neeche se upar) padho, aur har side ke baad boundary andar kar do.',
        c(`
def spiral(m):
    res = []
    top, bot, left, right = 0, len(m) - 1, 0, len(m[0]) - 1
    while top <= bot and left <= right:
        for j in range(left, right + 1): res.append(m[top][j])
        top += 1
        for i in range(top, bot + 1): res.append(m[i][right])
        right -= 1
        if top <= bot:
            for j in range(right, left - 1, -1): res.append(m[bot][j])
            bot -= 1
        if left <= right:
            for i in range(bot, top - 1, -1): res.append(m[i][left])
            left += 1
    return res
print(spiral([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))`),
        o('[1, 2, 3, 6, 9, 8, 7, 4, 5]'),
        d(`
Dry run 3x3: top=0 bot=2 left=0 right=2
 upar row   : 1 2 3        top=1
 right col  : 6 9          right=1
 neeche row : 8 7          bot=1   (top<=bot ok)
 left col   : 4            left=1  (left<=right ok)
Round 2: top=1 bot=1 left=1 right=1
 upar row   : 5            top=2
 right col  : (khali)      right=0
 top<=bot? 2<=1 nahi  -> neeche row skip
 left<=right? 1<=0 nahi -> left col skip
Result: 1 2 3 6 9 8 7 4 5
`),
        'Wo do `if` (`top <= bot`, `left <= right`) hi asli trick hain. Inke bina ek hi row ya ek hi column wale matrix me elements **do baar** aa jate hain. Time O(R x C), space O(1) (output chhodkar).',
        '## 3) Set Matrix Zeroes',
        'Agar `m[i][j] == 0` to poori row i aur column j zero karo. Dikkat: zero karte hue naye zero ban gaye to unhe dobara zero ki tarah mat gino. Isliye **pehle pass me sirf zero ki jagah note karo, doosre pass me badlo.**',
        c(`
def set_zeroes(m):
    rows, cols = set(), set()
    for i, row in enumerate(m):
        for j, x in enumerate(row):
            if x == 0:
                rows.add(i)
                cols.add(j)
    for i in range(len(m)):
        for j in range(len(m[0])):
            if i in rows or j in cols:
                m[i][j] = 0
    return m
print(set_zeroes([[1, 1, 1], [1, 0, 1], [1, 1, 1]]))`),
        o('[[1, 0, 1], [0, 0, 0], [1, 0, 1]]'),
        'Ye O(R x C) time aur O(R + C) space hai. **O(1) space version:** `rows`/`cols` sets ki jagah matrix ki **pehli row aur pehli column ko hi markers** bana lo, aur pehli row/col khud zero honi chahiye ya nahi, iske liye do alag boolean rakho. Pehle simple version likho, phir interviewer maange to optimize karo.',
        '## 4) Sorted matrix me search (staircase)',
        'Matrix me har row left se right sorted aur har column upar se neeche sorted hai. **Top-right corner se shuru karo.** Agar value target se bada hai to column chhodo (left jao), chhota hai to row chhodo (neeche jao). Har step me ek row ya column kat jaati hai.',
        c(`
def search(m, t):
    r, c = 0, len(m[0]) - 1
    while r < len(m) and c >= 0:
        if m[r][c] == t: return True
        if m[r][c] > t: c -= 1
        else: r += 1
    return False
M = [[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]]
print(search(M, 5), search(M, 15))`),
        o('True False'),
        d(`
target = 5, start (0,3)=11
 11 > 5  -> left   (0,2)=7
  7 > 5  -> left   (0,1)=4
  4 < 5  -> neeche (1,1)=5   mil gaya
Time O(R + C): har step par ek row ya column khatam.
Top-left se shuru mat karna: wahan se dono taraf values badhti hain, decision nahi ban pata.
`),
        '## Kaun sa tareeka kab',
        '- Poora matrix ghumaana ya group karna: double loop (+ `r + c` ya `r - c`).',
        '- In-place square rotate: transpose + reverse.',
        '- Kisi bhi order (spiral/snake) me padhna: boundaries ya direction change ka state.',
        '- Cells ko ek saath badalna: pehle mark, baad me apply (do-pass).',
        '- Row+column sorted: staircase.',
        '## Common galtiyan',
        '- Rotate me transpose karte hue `j` ko 0 se chalana (do baar swap, matrix wapas wahi).',
        '- Spiral me last wale do `if` bhool jana: single row/column me duplicates.',
        '- Set zeroes me kaam karte-karte hi zero karna, naye zeroes se poori matrix zero ho jaati hai.',
        '- Staircase me galat corner se shuru karna (top-left ya bottom-right).',
      ],
      quiz: [
        ['n x n matrix ko 90 degree clockwise in-place rotate kaise karte hain?', 'Transpose, phir har row reverse', 'Har row reverse, phir koi swap nahi', 'Sort karke', 'Sirf diagonal swap', 'Transpose ke baad rows reverse karne se clockwise rotation milta hai.'],
        ['Transpose me inner loop `j` kahan se chalta hai?', 'i + 1 se', '0 se', 'n se', 'i - 1 se', '0 se chalaoge to har pair do baar swap hoga aur matrix wapas original ho jaayega.'],
        ['Spiral order me last wale do `if` (top <= bot, left <= right) kis liye?', 'Single row/column me duplicate elements rokne ke liye', 'Speed badhane ke liye', 'Memory bachane ke liye', 'Sorting ke liye', 'Boundary cross hone ke baad bhi loop poora chal jata to elements do baar jodte.'],
        ['Spiral ki time complexity?', 'O(R x C)', 'O(R + C)', 'O(R^2 x C)', 'O(log(R x C))', 'Har cell ek hi baar visit hota hai.'],
        ['Set Zeroes me pehle zero ki jagah note karke baad me badalte hain kyun?', 'Naye bane zeroes ko dobara zero na maan baithe', 'Python ka rule hai', 'Matrix sorted rakhne ke liye', 'Recursion ke liye', 'Chalte-chalte badloge to bahut cells galat tarah se zero ho jaayenge.'],
        ['Row-column dono sorted matrix me search kahan se shuru karte hain?', 'Top-right ya bottom-left corner', 'Top-left corner', 'Bottom-right corner', 'Center', 'In corners par ek taraf values badhti aur doosri taraf ghatti hain, to har step me decision ban jaata hai.'],
        ['Staircase search ki complexity?', 'O(R + C)', 'O(R x C)', 'O(log R x log C)', 'O(1)', 'Har comparison se ek row ya ek column hat jaati hai.'],
      ],
    },
  ],
};
