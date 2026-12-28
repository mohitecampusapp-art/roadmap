import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm24',
  title: 'Math aur geometry',
  blurb: 'Modular arithmetic, GCD/LCM, prime sieve, combinatorics, matrix exponentiation aur geometry basics.',
  lessons: [
    {
      id: 'm24l1', title: 'Modular Arithmetic: bade numbers ko mod me sambhalna', mins: 14,
      def: 'Modular arithmetic keeps numbers small by working with remainders: (a + b) % m, (a - b) % m and (a * b) % m can each be taken at every step, powers are computed in O(log b) by repeated squaring, and division becomes multiplication by a modular inverse, which for a prime m is a^(m-2) % m.',
      lines: [
        '## Mod kyun chahiye',
        'Kai sawal kehte hain "answer bahut bada ho sakta hai, isliye `10^9 + 7` se mod karke batao". Matlab asli answer (jaise `2^1000000`) store hi nahi ho sakta, par uska **remainder** ho sakta hai. Mod ko ghadi ki tarah socho: 12 ke baad 1 aata hai, yaani `13 % 12 = 1`.',
        c(`
MOD = 10**9 + 7          # sabse common prime modulus
print((10**18 + 5) % MOD)
print(17 % 5, -3 % 5)    # Python me negative ka mod bhi 0..m-1 me aata hai`),
        o('54'),
        o('2 2'),
        '## Teen jaadui rules',
        'Jodna, ghatana aur guna karte waqt **har step par mod le sakte ho**, final answer wahi aata hai.',
        d(`
(a + b) % m = ((a % m) + (b % m)) % m
(a - b) % m = ((a % m) - (b % m) + m) % m     # +m, C++/Java me negative se bachne ke liye
(a * b) % m = ((a % m) * (b % m)) % m

Bhaag (a / b) % m ke liye ye rule NAHI chalta. Uska tareeka neeche (inverse).
`),
        '**Overflow:** Java/C++ me do `~10^9` ke numbers ka product `~10^18` hota hai, jo `long` me aata hai par teen numbers ka nahi. Isliye har guna ke baad turant `% MOD` karo.',
        '## Fast power: a^b mod m, O(log b) me',
        'Seedha `a` ko `b` baar guna karna `O(b)` hai. **Repeated squaring** me exponent ke bits dekhte hain: bit 1 ho to result me guna, aur har step `a` ka square.',
        c(`
MOD = 10**9 + 7
def power_mod(a, b, m=MOD):
    result = 1
    a %= m
    while b > 0:
        if b & 1:
            result = result * a % m
        a = a * a % m
        b >>= 1
    return result
print(power_mod(2, 10), power_mod(3, 200, 13), pow(3, 200, 13))`),
        o('1024 9 9'),
        d(`
power_mod(3, 200, 13): 200 = 11001000 (binary)
3^1 = 3, 3^2 = 9, 3^4 = 81 % 13 = 3, 3^8 = 9, 3^16 = 3, 3^32 = 9, 3^64 = 3, 3^128 = 9
200 = 128 + 64 + 8  ->  3^128 * 3^64 * 3^8 = 9 * 3 * 9 = 243 % 13 = 9
Sirf ~8 steps, 200 nahi. Python me built-in: pow(a, b, m)
`),
        'Cycle ka observation: `3^3 = 27 = 1 (mod 13)`, to `3^200 = 3^(3 x 66 + 2) = 3^2 = 9`. Isi se "last digit" wale sawal hote hain: `pow(7, 100, 10)` = 1 (7, 9, 3, 1 ka cycle, 100 % 4 = 0).',
        '## Modular inverse: mod me bhaag',
        'Mod me `a / b` ka matlab `a x inverse(b)`, jahan `b x inverse(b) = 1 (mod m)`. Agar `m` **prime** hai to **Fermat**: `inverse(b) = b^(m-2) % m`.',
        c(`
MOD = 10**9 + 7
inv5 = pow(5, MOD - 2, MOD)
print(5 * inv5 % MOD)          # 1 aana chahiye
print(10 * inv5 % MOD)         # (10 / 5) mod MOD`),
        o('1'),
        o('2'),
        'Isi se `nCr` jaise formulas mod me nikalte hain (combinatorics lesson me). Agar `m` prime nahi hai to extended GCD se inverse nikalte hain (GCD lesson).',
        g({ title: 'Mod me kaun sa operation', n: [['q', 'Answer bahut bada / "mod 10^9+7"', 0, 1, 'client'], ['a', 'Jodna, ghatana, guna', 1, 0, 'svc'], ['b', 'Power a^b', 1, 1, 'svc'], ['c', 'Bhaag a / b', 1, 2, 'svc'], ['a2', 'Har step par % m', 2, 0, 'hl'], ['b2', 'Repeated squaring O(log b)', 2, 1, 'hl'], ['c2', 'Inverse: pow(b, m-2, m)', 2, 2, 'hl']], e: [['q', 'a', ''], ['q', 'b', ''], ['q', 'c', ''], ['a', 'a2', ''], ['b', 'b2', ''], ['c', 'c2', '']] }),
        '## Interview ke sawal',
        '- **Pow(x, n), Super Pow:** fast power.',
        '- **Count of ways (DP) mod 10^9+7:** har dp update ke baad `% MOD`.',
        '- **Hash functions** (rolling hash): `(h * base + c) % mod`.',
        '## Common galtiyan',
        '- Sirf final answer par mod lena. Beech me numbers bade ho jate hain (C++/Java me overflow).',
        '- Subtraction me `+ m` bhoolna.',
        '- Bhaag ko seedha `//` se karke phir mod lena (galat).',
        '- Prime na hone par Fermat inverse lagana.',
        '- `MOD = 10^9 + 7` ko `10**9 + 7` ki jagah `10**9 ^ 7` (XOR) likh dena.',
      ],
      quiz: [
        ['(a * b) % m ko kaise nikalte hain?', '((a % m) * (b % m)) % m', '(a % m) + (b % m)', 'a % (b * m)', '(a * b) // m', 'Har factor ko pehle mod karke guna kar sakte hain.'],
        ['Fast power ki complexity?', 'O(log b)', 'O(b)', 'O(1)', 'O(b log b)', 'Exponent ke bits ke hisaab se.'],
        ['Mod me a / b kaise?', 'a x inverse(b)', 'a // b', 'a - b', 'a % b', 'Inverse wo number hai jo b se guna karke 1 deta hai.'],
        ['Prime m par b ka inverse?', 'pow(b, m - 2, m)', 'b % m', 'm - b', 'b / m', 'Fermat ka little theorem.'],
        ['C++/Java me (a - b) % m me kya jodte hain?', '+ m', '- m', '* m', 'Kuch nahi', 'Negative remainder se bachne ke liye.'],
        ['pow(3, 200, 13) ka jawab?', '9', '3', '1', '12', '3^3 = 1 mod 13, 200 % 3 = 2, 3^2 = 9.'],
        ['Beech me mod kyun lete hain?', 'Numbers chhote rakhne aur overflow se bachne ke liye', 'Sorting ke liye', 'Speed kam karne ke liye', 'Rule hai', 'Mod properties ke karan answer nahi badalta.'],
      ],
    },
    {
      id: 'm24l2', title: 'GCD aur LCM: Euclid ka algorithm', mins: 13,
      def: 'The greatest common divisor of two numbers can be found in O(log min(a, b)) by Euclid\'s algorithm, repeatedly replacing (a, b) with (b, a % b) until b is zero; the least common multiple is a / gcd(a, b) * b, and the extended version also returns x and y with a*x + b*y = gcd.',
      lines: [
        '## GCD aur LCM kya hain',
        '- **GCD (HCF):** dono numbers ko poora bhaag dene wala sabse bada number. `gcd(48, 18) = 6`.',
        '- **LCM:** dono ka sabse chhota common multiple. `lcm(4, 6) = 12`.',
        '- **Rishta:** `gcd(a, b) x lcm(a, b) = a x b`, isliye `lcm = a / gcd x b`.',
        '## Euclid ka algorithm',
        'Idea: `gcd(a, b) = gcd(b, a % b)`. Jab tak `b` zero na ho, `(a, b)` ko `(b, a % b)` se badalte jao. Jab `b = 0`, jawab `a`. Kyun sahi? `a` aur `b` ko jo bhaagta hai wo `a % b` ko bhi bhaagta hai.',
        c(`
def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def lcm(a, b):
    return a // gcd(a, b) * b        # pehle bhaag, taaki overflow na ho

print(gcd(48, 18), lcm(4, 6), gcd(0, 5))`),
        o('6 12 5'),
        d(`
gcd(48, 18):
 (48, 18) -> 48 % 18 = 12 -> (18, 12)
 (18, 12) -> 18 % 12 = 6  -> (12, 6)
 (12, 6)  -> 12 % 6  = 0  -> (6, 0)
 b = 0, jawab 6
Har 2 step me numbers lagbhag aadhe: complexity O(log min(a, b))
`),
        'Python me built-in: `math.gcd(a, b)` aur (3.9+) `math.lcm(a, b)`. Interview me khud likh ke dikhao, aur `gcd(0, x) = x` ka dhyan rakho.',
        '## Array ka GCD / LCM',
        'Do numbers ka formula baar-baar lagao. Order se fark nahi padta.',
        c(`
from functools import reduce
def gcd_list(a):
    return reduce(gcd, a)
def lcm_list(a):
    return reduce(lcm, a)
print(gcd_list([12, 18, 24]), lcm_list(range(1, 11)))`),
        o('6 2520'),
        '`lcm(1..10) = 2520`. LCM bahut tezi se bada hota hai, isliye bade arrays me mod ya BigInt ka dhyan rakho.',
        '## Extended Euclid: ax + by = gcd',
        'Bezout identity: kisi bhi `a, b` ke liye aise integers `x, y` hote hain ki `a x + b y = gcd(a, b)`. Ye **modular inverse** (jab modulus prime nahi) aur linear Diophantine equations me kaam aata hai.',
        c(`
def ext_gcd(a, b):
    if b == 0:
        return a, 1, 0
    g, x, y = ext_gcd(b, a % b)
    return g, y, x - (a // b) * y
print(ext_gcd(30, 18), ext_gcd(35, 15))`),
        o('(6, -1, 2) (5, 1, -2)'),
        d(`
30*(-1) + 18*2 = -30 + 36 = 6   = gcd(30, 18)
35*1 + 15*(-2) = 35 - 30 = 5    = gcd(35, 15)
Inverse: agar gcd(a, m) = 1 to ext_gcd(a, m) ka x, mod m me, a ka inverse hai.
`),
        '## Kahan kaam aata hai',
        '- **Fraction ko simplify karna:** numerator aur denominator ko gcd se bhaag do.',
        '- **Water and Jug Problem:** target `z` tabhi banta hai jab `z` gcd(x, y) ka multiple ho aur `z <= x + y`.',
        '- **Greatest Common Divisor of Strings:** `gcd(len1, len2)` se candidate length.',
        '- **Max Points on a Line:** slope `(dy, dx)` ko gcd se normalise karte hain (geometry lesson).',
        '- **Events jo har a aur b din baad hote hain** kab ek saath honge: lcm.',
        '## Complexity',
        '- **gcd:** O(log min(a, b)). **lcm:** wahi + ek guna.',
        '- **Naive tareeka** (1 se min tak sab check) `O(min(a, b))`, bahut slow.',
        '## Common galtiyan',
        '- `a * b // gcd` likhna: `a * b` bade numbers par overflow. `a // gcd * b` likho.',
        '- `gcd(0, 0)` ka khayal na rakhna (0).',
        '- Negative numbers par gcd (sign ka dhyan: `abs` lo).',
        '- LCM me recursion se array ko do-do karke combine karte waqt overflow ko ignore karna.',
        '- Extended Euclid me `x, y` ko swap karna bhoolna.',
      ],
      quiz: [
        ['Euclid ka rule?', 'gcd(a, b) = gcd(b, a % b)', 'gcd(a, b) = gcd(a - 1, b)', 'gcd(a, b) = a x b', 'gcd(a, b) = a + b', 'Common bhaajak a % b ko bhi bhaagta hai.'],
        ['gcd(48, 18)?', '6', '12', '3', '18', 'Euclid: (48,18) -> (18,12) -> (12,6) -> (6,0).'],
        ['lcm ka formula?', 'a // gcd(a, b) * b', 'a + b', 'gcd(a, b) * gcd(a, b)', 'a * b * gcd', 'gcd x lcm = a x b.'],
        ['Euclid ki complexity?', 'O(log min(a, b))', 'O(min(a, b))', 'O(1)', 'O(a x b)', 'Har do step me numbers lagbhag aadhe.'],
        ['Extended Euclid kya deta hai?', 'x, y jahan ax + by = gcd', 'Sirf gcd', 'LCM', 'Prime factors', 'Bezout identity se inverse bhi milta hai.'],
        ['gcd(0, 5)?', '5', '0', '1', 'Error', 'b = 0 par jawab a, yaani (0,5) -> (5,0).'],
        ['Fraction simplify kaise?', 'Numerator aur denominator ko gcd se bhaago', 'Dono ko lcm se guna karo', 'Dono ko mod lo', 'Sort karo', 'Wo bhaagta hi dono ko sabse bade number se hai.'],
      ],
    },
    {
      id: 'm24l3', title: 'Prime Sieve: primes aur prime factors', mins: 14,
      def: 'The Sieve of Eratosthenes finds all primes up to n in O(n log log n) by marking multiples of each prime starting from its square, and a smallest-prime-factor sieve lets you factorise any number up to n in O(log n) by repeatedly dividing by its smallest prime.',
      lines: [
        '## Prime kya hai aur check kaise',
        '**Prime** wo number jo sirf 1 aur khud se bhaaga jaye (`n >= 2`). Ek number prime hai ya nahi, ye dekhne ke liye **sqrt(n) tak** check karna kaafi hai, kyunki agar `n = a x b` hai to unme se ek `sqrt(n)` ya usse chhota hoga.',
        c(`
def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True
print([x for x in range(20) if is_prime(x)])`),
        o('[2, 3, 5, 7, 11, 13, 17, 19]'),
        'Ek number ke liye `O(sqrt n)`. Par "n tak ke **saare** primes" chahiye ya bahut baar check karna ho to sieve use karo.',
        '## Sieve of Eratosthenes',
        'Idea: 2 se shuru, jo number abhi bhi unmarked hai wo prime hai; uske **saare multiples ko mark** (composite) kar do. Marking `p x p` se shuru karo (isse chhote multiples pehle kisi chhote prime se mark ho chuke).',
        c(`
def sieve(n):
    is_p = [True] * (n + 1)
    is_p[0] = is_p[1] = False
    i = 2
    while i * i <= n:
        if is_p[i]:
            for j in range(i * i, n + 1, i):
                is_p[j] = False
        i += 1
    return [x for x in range(n + 1) if is_p[x]]
print(sieve(30))`),
        o('[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]'),
        d(`
n = 30
i=2 (prime): 4,6,8,...,30 mark   (4 se shuru)
i=3 (prime): 9,12,15,...,30 mark (9 se shuru, 6 pehle hi mark)
i=4: pehle se mark (composite), skip
i=5 (prime): 25, 30 mark  (5*5 = 25 se shuru)
i*i = 36 > 30, ruk jao
Bache: 2 3 5 7 11 13 17 19 23 29
`),
        '## Complexity',
        d(`
is_prime(n)         O(sqrt n)           ek number ke liye
Sieve(n)            O(n log log n)      n tak ke saare primes, lagbhag linear
Space               O(n)                boolean array
n = 10^7 tak Python me bhi aaram se chalta hai
`),
        'Count Primes (n se chhote primes ki ginti) seedha `sum(sieve)` hai: `n = 10` ke liye 2, 3, 5, 7 = 4.',
        '## Smallest Prime Factor (SPF) sieve: factorization',
        'Har number ke liye uska **sabse chhota prime factor** store karo. Phir kisi bhi number ko `x` -> `x / spf[x]` karke tezi se factors milte hain.',
        c(`
def spf_sieve(n):
    spf = list(range(n + 1))
    i = 2
    while i * i <= n:
        if spf[i] == i:
            for j in range(i * i, n + 1, i):
                if spf[j] == j:
                    spf[j] = i
        i += 1
    return spf

def factorize(x, spf):
    out = []
    while x > 1:
        out.append(spf[x])
        x //= spf[x]
    return out
print(factorize(84, spf_sieve(100)))`),
        o('[2, 2, 3, 7]'),
        d(`
84: spf[84] = 2 -> x = 42
42: spf = 2 -> x = 21
21: spf = 3 -> x = 7
7 : spf = 7 -> x = 1
Factors: 2 x 2 x 3 x 7 = 84   (har number O(log n) me, sieve ek baar O(n log log n))
`),
        '**Ek hi number ko factorize karna ho** to trial division (`2` se `sqrt(x)` tak) kaafi hai, `O(sqrt x)`. **Bahut saare numbers** ho to SPF sieve.',
        '## Kahan kaam aata hai',
        '- **Count Primes:** seedha sieve.',
        '- **Distinct prime factors / divisors ki ginti:** factorization se (`(a+1)(b+1)...`).',
        '- **GCD se mila ke:** `gcd` ko factors ke min exponents se samajh sakte ho.',
        '- **Ugly numbers** (sirf 2, 3, 5 ke factors), **square-free** checks.',
        '## Common galtiyan',
        '- Marking `2 x i` se shuru karna (kaam dugna). `i x i` se shuru karo.',
        '- Loop me `i <= sqrt(n)` ki jagah `i < sqrt(n)` (perfect squares miss).',
        '- `0` aur `1` ko prime maan lena.',
        '- Bahut bade `n` (10^9) par sieve lagana (memory khatam). Tab segmented sieve ya trial division.',
        '- `sqrt` float se lena aur precision error. `i * i <= n` likhna safe hai.',
      ],
      quiz: [
        ['Prime check me sqrt(n) tak kyun kaafi hai?', 'Agar n = a x b hai to ek factor sqrt(n) tak hota hai', 'Python ka rule', 'Speed ke liye random', 'Kaafi nahi hai', 'a aur b dono sqrt(n) se bade nahi ho sakte.'],
        ['Sieve me marking kahan se shuru karte hain?', 'p x p se', '2p se', 'p + 1 se', '0 se', 'p se chhote multiples pehle hi mark ho chuke.'],
        ['Sieve of Eratosthenes ki complexity?', 'O(n log log n)', 'O(n^2)', 'O(sqrt n)', 'O(n log n)', 'Lagbhag linear.'],
        ['SPF sieve ka faayda?', 'Har number ko O(log n) me factorize', 'Primes ki ginti', 'Sorting', 'GCD', 'x -> x / spf[x] baar-baar.'],
        ['84 ke prime factors?', '2, 2, 3, 7', '2, 3, 14', '4, 21', '2, 42', '2 x 2 x 3 x 7 = 84.'],
        ['Ek hi bade number ko factorize karne ke liye?', 'Trial division sqrt(x) tak', 'Poora sieve 10^9 tak', 'Sorting', 'Hash map', 'Ek number ke liye sieve overkill hai.'],
        ['0 aur 1 prime hain?', 'Nahi', 'Haan', 'Sirf 1', 'Sirf 0', 'Prime n >= 2 ke liye define hai.'],
      ],
    },
    {
      id: 'm24l4', title: 'Combinatorics: nCr, paths aur Catalan', mins: 15,
      def: 'Combinatorics counts arrangements: nCr = n! / (r! (n-r)!) counts unordered selections, can be built from Pascal\'s triangle in O(n^2) or from precomputed factorials and modular inverses in O(1) per query, and underlies grid path counts C(m+n-2, m-1) and Catalan numbers C(2n, n)/(n+1).',
      lines: [
        '## Gine kaise (basic)',
        '- **Permutation:** order matter karta hai. `n` me se `r` ko line me lagana: `nPr = n! / (n-r)!`.',
        '- **Combination:** order matter nahi karta. `n` me se `r` chunna: `nCr = n! / (r! x (n-r)!)`.',
        '- **Gunak ka niyam:** do independent kaam `a` aur `b` tareeke se ho sakte hain to dono `a x b` tareeke.',
        '- **Joda ka niyam:** ya to ye ya wo (overlap nahi) to `a + b` tareeke.',
        d(`
5 me se 2 chunna (order nahi):  5C2 = 5*4 / (2*1) = 10
5 me se 2 line me (order):      5P2 = 5*4 = 20
Dono me 2 guna farak: 2! tareeke se 2 ko line me lagate hain
`),
        '## Tareeka 1: Pascal ka triangle (chhote n)',
        '`nCr = (n-1)C(r-1) + (n-1)Cr`. Har number apne upar wale do numbers ka jod. `O(n^2)` time aur space, aur **bina division** ke, isliye overflow aur inverse ki dikkat nahi.',
        d(`
row 0:        1
row 1:       1 1
row 2:      1 2 1
row 3:     1 3 3 1
row 4:    1 4 6 4 1        4C2 = 6
`),
        c(`
def pascal(n):
    rows = [[1]]
    for i in range(1, n + 1):
        prev = rows[-1]
        rows.append([1] + [prev[j] + prev[j + 1] for j in range(i - 1)] + [1])
    return rows
print(pascal(4)[4])`),
        o('[1, 4, 6, 4, 1]'),
        '## Tareeka 2: Factorial + inverse (bade n, mod ke saath)',
        'Jab `n` 10^5-10^6 tak ho aur mod 10^9+7 chahiye: factorials aur unke inverses **ek baar** nikal lo, phir har `nCr` O(1) me.',
        c(`
MOD = 10**9 + 7
def build(n):
    fact = [1] * (n + 1)
    for i in range(1, n + 1):
        fact[i] = fact[i - 1] * i % MOD
    inv = [1] * (n + 1)
    inv[n] = pow(fact[n], MOD - 2, MOD)
    for i in range(n, 0, -1):
        inv[i - 1] = inv[i] * i % MOD
    return fact, inv

def nCr(n, r, fact, inv):
    if r < 0 or r > n:
        return 0
    return fact[n] * inv[r] % MOD * inv[n - r] % MOD

fact, inv = build(1000)
print(nCr(5, 2, fact, inv), nCr(8, 2, fact, inv))`),
        o('10 28'),
        'Trick: sirf `inv[n]` ek baar Fermat se nikalo, baaki **peeche se** `inv[i-1] = inv[i] x i`, isse O(n) me saare inverse. Query me bas 2 guna.',
        '## Grid me raaste (Unique Paths)',
        '`m x n` grid me top-left se bottom-right, sirf right ya down. Kul `(m-1)` neeche aur `(n-1)` right chaal, total `m+n-2` chaal, unme se kaun si `m-1` chaal "neeche" ho: **`C(m+n-2, m-1)`**.',
        c(`
from math import comb
print(comb(3 + 7 - 2, 3 - 1))            # 3 x 7 grid
print(comb(6, 3) // 4)                    # Catalan(3)`),
        o('28'),
        o('5'),
        '3 x 7 grid me **28** raaste (DP ke jawab jaisa hi). Seedha formula `O(min(m, n))` me.',
        '## Catalan numbers',
        '`Catalan(n) = C(2n, n) / (n + 1)`. Sequence: `1, 1, 2, 5, 14, 42...`. Ye hota hai jab **balanced** cheezein ginni ho.',
        d(`
n = 3  ->  Catalan = 5
Valid parentheses ke 3 jode:  ((())) (()()) (())() ()(()) ()()()   = 5
Aur: n+1 leaves wale binary trees ki shape, BST ki ginti (n nodes) = Catalan(n)
`),
        '## Stars and bars',
        '`n` identical cheezein `k` dibbon me baanti hain (khali dibba allowed): **`C(n + k - 1, k - 1)`**. Jaise 5 chocolate 3 bachhon me: `C(7, 2) = 21`.',
        '## Kaun sa tareeka kab',
        d(`
Chhota n (<= 1000), mod nahi         Pascal ya math.comb
Bade n (10^5+), mod 10^9+7           fact + inverse fact, O(1) query
Bahut query, alag (n, r)             precompute karo, loop bahar
Sirf ek nCr, chhota r                nCr = nCr-1 * (n-r+1) / r  (loop r baar)
`),
        '## Common galtiyan',
        '- Seedha `fact(n) // (fact(r) * fact(n - r))` bade n par (overflow, slow).',
        '- Mod me `/` ka use. Inverse chahiye.',
        '- `r > n` ya `r < 0` ka case bhoolna (answer 0).',
        '- `inv[n]` nikalna par peeche se loop bhoolna (har baar pow lagana, slow).',
        '- Permutation aur combination mix kar dena (order matter karta hai ya nahi).',
      ],
      quiz: [
        ['nCr me order matter karta hai?', 'Nahi', 'Haan', 'Sirf r > n/2 par', 'Sirf n even par', 'Order wale ko permutation kehte hain.'],
        ['5C2?', '10', '20', '5', '25', '5 x 4 / 2 = 10.'],
        ['Pascal me nCr kaise bante hain?', '(n-1)C(r-1) + (n-1)Cr', 'nC(r-1) x 2', '(n+1)Cr', 'n x r', 'Har entry upar ke do entries ka jod.'],
        ['3 x 7 grid me unique paths?', 'C(8, 2) = 28', 'C(10, 3)', '21', '3 x 7', 'Total 8 chaal, unme 2 neeche.'],
        ['Catalan(3)?', '5', '3', '14', '6', 'C(6,3) / 4 = 20/4 = 5.'],
        ['Bade n par nCr mod ke liye?', 'fact aur inverse fact precompute', 'Seedha factorial divide', 'Recursion', 'Sorting', 'Mod me division inverse se hota hai.'],
        ['Stars and bars ka formula?', 'C(n + k - 1, k - 1)', 'n x k', 'C(n, k)', 'k^n', 'n cheezein k dibbon me.'],
      ],
    },
    {
      id: 'm24l5', title: 'Matrix Exponentiation: recurrence ko O(log n) me', mins: 15,
      def: 'Matrix exponentiation computes the n-th term of a linear recurrence (like Fibonacci) by writing the step as a k x k matrix M and raising it to the n-th power with repeated squaring, in O(k^3 log n) time, which makes n up to 10^18 possible.',
      lines: [
        '## Problem: n bahut bada',
        'Fibonacci `F(n) = F(n-1) + F(n-2)`. DP se `O(n)`. Par agar `n = 10^18` ho (mod ke saath), `O(n)` impossible hai. **Linear recurrence** ko **matrix ke guna** me badal kar `O(log n)` steps me nikal sakte hain, kyunki matrix ka power repeated squaring se tez nikalta hai.',
        '## Fibonacci ko matrix me likhna',
        d(`
[ F(n+1) ]   [ 1 1 ]   [ F(n)   ]
[ F(n)   ] = [ 1 0 ] x [ F(n-1) ]

Isliye   [ F(n+1)  F(n)   ]   [ 1 1 ]^n
         [ F(n)    F(n-1) ] = [ 1 0 ]

F(n) = (M^(n-1))[0][0]   jahan M = [[1, 1], [1, 0]]
`),
        '**Trick:** ek step ko jo matrix kar de, use `n` baar lagana = us matrix ka `n`-th power. Aur power ko **fast power** (repeated squaring) se nikalo, matrix ke guna ke saath.',
        c(`
def mat_mul(A, B, m=None):
    n, k, inner = len(A), len(B[0]), len(B)
    C = [[0] * k for _ in range(n)]
    for i in range(n):
        for j in range(k):
            s = 0
            for t in range(inner):
                s += A[i][t] * B[t][j]
            C[i][j] = s % m if m else s
    return C

def mat_pow(M, p, m=None):
    n = len(M)
    R = [[int(i == j) for j in range(n)] for i in range(n)]    # identity
    while p:
        if p & 1:
            R = mat_mul(R, M, m)
        M = mat_mul(M, M, m)
        p >>= 1
    return R

def fib(n, m=None):
    if n == 0:
        return 0
    return mat_pow([[1, 1], [1, 0]], n - 1, m)[0][0]

print(fib(10), fib(90), fib(10**18, 10**9 + 7))`),
        o('55 2880067194370816120 209783453'),
        d(`
fib(10): M^9 chahiye.   9 = 1001 (binary)
 p=9 (bit 1): R = I x M = M          M = M^2
 p=4 (bit 0):                        M = M^4
 p=2 (bit 0):                        M = M^8
 p=1 (bit 1): R = M x M^8 = M^9      -> [0][0] = 55
4 matrix multiplications, 9 nahi. n = 10^18 me ~60 multiplications.
`),
        'Teen cheezein: **identity matrix** se result shuru, `p & 1` par result me guna, har step `M` ka square. Ye bilkul `power_mod` jaisa hai, bas number ki jagah matrix.',
        '## Complexity',
        d(`
k x k matrix ka guna      O(k^3)
power n tak               O(log n) guna
Total                     O(k^3 log n)       Fibonacci me k = 2: bahut tez
DP seedha                 O(n)               n <= 10^7 tak theek
`),
        '## Aur recurrences',
        'Koi bhi **fixed length ki linear recurrence** matrix me aati hai. Tribonacci `T(n) = T(n-1) + T(n-2) + T(n-3)` ke liye 3 x 3 matrix. Agar recurrence me constant term bhi ho to ek extra row.',
        d(`
Tribonacci:  [ T(n+1) ]   [ 1 1 1 ]   [ T(n)   ]
             [ T(n)   ] = [ 1 0 0 ] x [ T(n-1) ]
             [ T(n-1) ]   [ 0 1 0 ]   [ T(n-2) ]
`),
        '## Graph me length-k raaste',
        'Adjacency matrix `A` ka `k`-th power batata hai ki `i` se `j` tak **exactly `k` edges** ke kitne raaste hain.',
        c(`
A = [[0, 1, 1],
     [0, 0, 1],
     [0, 0, 0]]               # 0->1, 0->2, 1->2
print(mat_pow(A, 2))`),
        o('[[0, 0, 1], [0, 0, 0], [0, 0, 0]]'),
        '`A^2[0][2] = 1`: 0 se 2 tak exactly 2 edges ka ek raasta (`0 -> 1 -> 2`). Shortest path nahi, **ginti** nikalti hai.',
        g({ title: 'Matrix exponent ka flow', n: [['r', 'Linear recurrence', 0, 0, 'client'], ['m', 'Ek step ko matrix M banao', 1, 0, 'svc'], ['p', 'M^n repeated squaring se|O(k^3 log n)', 2, 0, 'hl'], ['a', 'Answer: M^n ke kisi entry me', 3, 0, 'db']], e: [['r', 'm', ''], ['m', 'p', ''], ['p', 'a', '']] }),
        '## Kab use karein',
        '- `n` 10^9 se bada aur recurrence linear (Fibonacci, tribonacci, kuch DP jaise tiling).',
        '- "Exactly k steps me kitne tareeke" jab graph chhota ho (nodes kam).',
        '- Agar `n` chhota (<= 10^6) hai to seedha DP likho, simple aur tez.',
        '## Common galtiyan',
        '- Result ko identity se shuru na karna (0 matrix se shuru karna).',
        '- Matrix guna ke baad mod lena bhool jana.',
        '- `fib(n)` ke liye `M^n` ke `[0][1]` aur `M^(n-1)` ke `[0][0]` ko confuse karna.',
        '- Ek 2D list ko `[[0]*k]*k` se banana (alias bug).',
        '- Matrix ka size zyada (k bada) rakhna: `k^3` bhaari padta hai.',
      ],
      quiz: [
        ['Matrix exponentiation kis kaam aata hai?', 'Linear recurrence ka n-th term, n bahut bada', 'Sorting', 'Graph traversal', 'String matching', 'Recurrence ek matrix ke power me badal jati hai.'],
        ['Fibonacci ka matrix?', '[[1, 1], [1, 0]]', '[[1, 0], [0, 1]]', '[[0, 0], [1, 1]]', '[[2, 1], [1, 2]]', 'Isse (F(n+1), F(n)) agle step me jata hai.'],
        ['Fast power me result kis se shuru hota hai?', 'Identity matrix', 'Zero matrix', 'M', 'Koi bhi', 'Identity guna ka neutral element hai.'],
        ['k x k matrix power n ki complexity?', 'O(k^3 log n)', 'O(k n)', 'O(n)', 'O(k^2)', 'Har guna k^3 aur log n guna.'],
        ['Tribonacci ke liye matrix size?', '3 x 3', '2 x 2', '4 x 4', '1 x 1', 'Teen pichhle terms ka state.'],
        ['Adjacency matrix ka A^k kya batata hai?', 'Exactly k edges ke raaston ki ginti', 'Shortest path', 'Cycle', 'Components', 'A^k[i][j] = i se j tak k edges ke raaste.'],
        ['n <= 10^5 ho to?', 'Seedha DP kaafi hai', 'Matrix hi zaroori', 'Impossible', 'Sieve', 'Matrix power bade n ke liye hai.'],
      ],
    },
    {
      id: 'm24l6', title: 'Geometry basics: cross product, area aur points', mins: 14,
      def: 'Most interview geometry is done with integer coordinates: the cross product of (b - a) and (c - a) tells whether a, b, c turn left, right or are collinear, the shoelace formula gives polygon area, rectangle overlap is a pair of interval comparisons, and slopes are compared as gcd-reduced integer pairs to avoid floating point errors.',
      lines: [
        '## Geometry ko integers me rakho',
        'Interview ki geometry me points aksar `(x, y)` integers hote hain. **Floating point (sqrt, division) se bacho**, kyunki `0.1 + 0.2 != 0.3` jaisi galtiyan aati hain. Do points ki doori compare karni ho to **doori ka square** (`dx*dx + dy*dy`) compare karo, `sqrt` mat lo.',
        c(`
def dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
print(dist2((0, 0), (3, 4)))           # sqrt(25) = 5, par hum 25 hi rakhte hain`),
        o('25'),
        '## Cross product: left, right ya seedhi line',
        'Teen points `o, a, b` ke liye `cross(o, a, b) = (a - o) x (b - o)`. Iska **sign** batata hai ki `o -> a -> b` kaisa mudta hai.',
        c(`
def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
print(cross((0, 0), (1, 0), (0, 1)),
      cross((0, 0), (1, 1), (2, 2)),
      cross((0, 0), (1, 0), (0, -1)))`),
        o('1 0 -1'),
        d(`
cross > 0   ulte ghadi ki taraf mudta hai (counter-clockwise, left turn)
cross < 0   ghadi ki taraf (clockwise, right turn)
cross = 0   teeno ek hi seedhi line par (collinear)
Use: "Check If It Is a Straight Line", convex hull, kya point andar hai
`),
        '## Polygon ka area: shoelace formula',
        'Polygon ke vertices order se (ghadi ya ulte ghadi) do. Har edge `(x1, y1) -> (x2, y2)` ke liye `x1*y2 - x2*y1` jodo. Poora sum ka **absolute value / 2** area hai.',
        c(`
def polygon_area2(pts):
    s = 0
    for i in range(len(pts)):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % len(pts)]
        s += x1 * y2 - x2 * y1
    return abs(s)                 # DOUBLE area (integer rehta hai)
print(polygon_area2([(0, 0), (4, 0), (4, 3), (0, 3)]) / 2)`),
        o('12.0'),
        d(`
rectangle (0,0) (4,0) (4,3) (0,3):
 (0,0)->(4,0): 0*0 - 4*0 = 0
 (4,0)->(4,3): 4*3 - 4*0 = 12
 (4,3)->(0,3): 4*3 - 0*3 = 12
 (0,3)->(0,0): 0*0 - 0*3 = 0
Sum = 24  ->  area = 24 / 2 = 12
Double area (24) integer hai, isliye comparisons me /2 mat karo.
`),
        '## Rectangle overlap',
        'Rectangle `[x1, y1, x2, y2]` (neeche-left, upar-right). Do rectangles tabhi overlap karte hain jab **x ke segments aur y ke segments dono overlap karein**. Sirf kinara chhoona (touch) overlap nahi maante, to `<` use karo `<=` nahi.',
        c(`
def overlap(a, b):
    return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
print(overlap([0, 0, 2, 2], [1, 1, 3, 3]), overlap([0, 0, 1, 1], [1, 0, 2, 1]))`),
        o('True False'),
        'Dusre example me dono sirf `x = 1` par chhoote hain, area 0, isliye False. Ye "Rectangle Overlap" ka jawab hai. Overlap ka area `max(0, min(x2) - max(x1)) x max(0, min(y2) - max(y1))`.',
        '## Slope ko integer me normalise karna (GCD se judta hai)',
        '"Ek seedhi line par sabse zyada points" me slope `dy / dx` ko float na banao. `(dy, dx)` ko **gcd se reduce** karo aur sign normalise karo, phir dict ki key banao.',
        c(`
from math import gcd
from collections import defaultdict

def max_points(pts):
    best = 1 if pts else 0
    for i in range(len(pts)):
        cnt = defaultdict(int)
        for j in range(i + 1, len(pts)):
            dx = pts[j][0] - pts[i][0]
            dy = pts[j][1] - pts[i][1]
            g = gcd(dx, dy)
            dx //= g
            dy //= g
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy              # sign normalise
            cnt[(dx, dy)] += 1
            best = max(best, cnt[(dx, dy)] + 1)
    return best
print(max_points([(1, 1), (2, 2), (3, 3)]), max_points([(1, 1), (3, 2), (5, 3), (4, 1), (2, 3), (1, 4)]))`),
        o('3 4'),
        'Time `O(n^2)`, har point ko "anchor" maanke baaki ke slopes ginte hain. Pehle example me `(1,1)`, `(2,2)`, `(3,3)` ek line par hain (3). Doosre me `(4,1)`, `(3,2)`, `(2,3)`, `(1,4)` ek hi line (slope -1) par aate hain, isliye 4.',
        g({ title: 'Geometry sawal me kya', n: [['q', 'Geometry ka sawal', 0, 1, 'client'], ['a', 'Seedhi line / collinear', 1, 0, 'svc'], ['b', 'Area / polygon', 1, 1, 'svc'], ['c', 'Overlap / andar-bahar', 1, 2, 'svc'], ['a2', 'cross == 0, ya reduced slope', 2, 0, 'hl'], ['b2', 'Shoelace', 2, 1, 'hl'], ['c2', 'Interval comparisons', 2, 2, 'hl']], e: [['q', 'a', ''], ['q', 'b', ''], ['q', 'c', ''], ['a', 'a2', ''], ['b', 'b2', ''], ['c', 'c2', '']] }),
        '## Aur famous sawal',
        '- **Valid Square:** 4 points, 6 doorion (squared) me 4 barabar chhote aur 2 barabar bade.',
        '- **Largest Triangle Area, Rectangle Area, Minimum Time Visiting All Points** (Chebyshev doori `max(|dx|, |dy|)`).',
        '- **Convex Hull (Erect the Fence):** cross product se.',
        '## Common galtiyan',
        '- Float aur `==` se compare karna (slope/area me).',
        '- Slope me `dx = 0` par zero se bhaag.',
        '- Slope ke sign ko normalise na karna (`(1, 2)` aur `(-1, -2)` alag keys).',
        '- Overlap me `<=` lagana jab touch ko overlap nahi maanna.',
        '- Shoelace me vertices ko beech-beech me order se na dena (self-crossing polygon galat area).',
      ],
      quiz: [
        ['Cross product ka sign 0 matlab?', 'Teeno points ek seedhi line par', 'Ulte ghadi ka mod', 'Ghadi ka mod', 'Points same', 'Collinear points ka cross zero hota hai.'],
        ['Doori compare karne ke liye sqrt kyun nahi lete?', 'Float galtiyon se bachne ke liye squared doori kaafi hai', 'sqrt slow hai sirf', 'Python me nahi hota', 'Zaroori hai lena', 'Order wahi rehta hai aur integers exact rehte hain.'],
        ['Shoelace formula kya nikalta hai?', 'Polygon ka area', 'Perimeter', 'Centroid', 'Angle', 'Edges ke x1*y2 - x2*y1 ka sum, /2.'],
        ['Rectangle overlap me kya check karte hain?', 'x aur y dono segments overlap', 'Sirf x', 'Sirf corners', 'Area > 0', 'Dono axes par intervals overlap hone chahiye.'],
        ['Slope ko key banane se pehle kya karte hain?', 'gcd se reduce aur sign normalise', 'Float me badalte hain', 'Round karte hain', 'Sort karte hain', 'Warna (1,2) aur (2,4) alag keys ban jate hain.'],
        ['Touching rectangles overlap hain?', 'Nahi (area 0), isliye strict < use karo', 'Haan', 'Sirf x me', 'Sirf y me', 'Kinaara chhoone se area nahi banta.'],
        ['Max Points on a Line ki complexity?', 'O(n^2)', 'O(n)', 'O(n log n)', 'O(n^3)', 'Har point ko anchor maanke baaki ke slopes.'],
      ],
    },
  ],
};
