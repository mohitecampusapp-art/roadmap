import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm25',
  title: 'String matching: KMP, Rabin-Karp, Z aur suffix array',
  blurb: 'Text me pattern dhundhne ke tez tareeke, aur unse bante interview sawal.',
  lessons: [
    {
      id: 'm25l1', title: 'Pattern Matching: problem aur brute force', mins: 12,
      def: 'Pattern matching finds every position where a pattern of length m occurs in a text of length n; the brute force compares the pattern at each of the n - m + 1 starting positions in O(n x m) worst case, and the faster algorithms (KMP, Z, Rabin-Karp) reach O(n + m) by never re-comparing characters they have already matched.',
      lines: [
        '## Problem kya hai',
        'Ek lamba **text** (`n` characters) aur ek chhota **pattern** (`m` characters) diya hai. Batao pattern text me **kahan kahan** aata hai (kis index se shuru). Ye `strStr`, "Find in page" aur `grep` ka kaam hai.',
        d(`
text    = "abracadabra"
pattern = "abra"
mile    : index 0  ("abra" cadabra)   aur   index 7  (abracad "abra")
jawab   = [0, 7]
`),
        '## Brute force',
        'Text ke har starting index `i` par pattern ko character-by-character compare karo. Pura mil gaya to `i` jodo. Mismatch par agle `i` par jao.',
        c(`
def naive_search(text, pat):
    n, m = len(text), len(pat)
    res = []
    for i in range(n - m + 1):
        j = 0
        while j < m and text[i + j] == pat[j]:
            j += 1
        if j == m:
            res.append(i)
    return res
print(naive_search("abracadabra", "abra"), naive_search("aaaaab", "aab"))`),
        o('[0, 7] [3]'),
        'Simple hai aur zyadatar real text me kaafi tez (pehle hi character par mismatch ho jata hai). Par **worst case** me bahut slow.',
        '## Worst case: baar-baar wahi compare',
        c(`
def compares(text, pat):
    count = 0
    for i in range(len(text) - len(pat) + 1):
        j = 0
        while j < len(pat):
            count += 1
            if text[i + j] != pat[j]:
                break
            j += 1
    return count
print(compares("a" * 20, "aaaaab"), compares("abcdefghijklmnopqrst", "xyz"))`),
        o('90 18'),
        d(`
text = "aaaaaaaaaaaaaaaaaaaa" (20 a),  pattern = "aaaaab"
Har index par pattern ke 5 'a' match hote hain, phir 'b' par fail:
   6 comparisons x 15 positions = 90
Doosre case (koi akshar match nahi): har position par 1 compare = 18 (best case)

Worst: O(n x m)    jaise n = 10^6, m = 10^3 -> 10^9 compares, bahut slow
`),
        'Problem ye hai ki `i` par fail hone par hum `i + 1` par **phir se shuru** karte hain aur jo characters pehle hi match dekh chuke the unhe dobara compare karte hain. Tez algorithms ka poora idea: **match ho chuki jaankari ko reuse karo.**',
        g({ title: 'Brute force ka kharcha', n: [['a', 'i par compare|j = 0..m', 0, 0, 'svc'], ['b', 'Mismatch j par', 1, 0, 'hl'], ['c', 'i + 1 par PHIR SE j = 0|purani jaankari bekaar', 2, 0, 'ext'], ['d', 'Tez algorithm|jaankari reuse', 1, 1, 'db']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'a', 'repeat'], ['c', 'd', 'sudhar']] }),
        '## Ye course kaun se algorithm sikhayega',
        d(`
Algorithm        Idea                                   Time              Kab
---------------  -------------------------------------  ----------------  -------------------------
Brute force      har index par compare                  O(n x m) worst    chhota input
KMP              pattern ka "prefix = suffix" table     O(n + m)          ek pattern, guaranteed
Z-algorithm      har index par prefix se match length   O(n + m)          prefix/period sawal
Rabin-Karp       rolling hash se window compare         O(n + m) average  kai patterns ek hi length
Suffix array     saare suffixes sort                    O(n log n) build  baar baar query, repeats
`),
        '## Python me built-in',
        c(`
t = "abracadabra"
print(t.find("abra"), t.find("abra", 1), t.find("xyz"), "cad" in t)
print(t.count("a"), "aaaa".count("aa"))`),
        o('0 7 -1 True'),
        o('5 2'),
        '`find` pehla index deta hai (ya `-1`), `in` sirf haan/na. **Dhyan:** `count` **non-overlapping** ginta hai: `"aaaa".count("aa")` = 2, jabki overlapping matches 3 hain. Sab overlapping occurrences chahiye to `find` ko `start` badha ke loop me chalao.',
        '## Pattern matching ke prakar',
        '- **Pehla occurrence / sab / ginti:** isi lesson ke algorithms.',
        '- **Ek saath kai patterns:** Aho-Corasick (trie + failure links), ya Rabin-Karp me hash set.',
        '- **Approximate match (kuch galtiyan allowed):** edit distance DP.',
        '- **Wildcard ya regex:** DP ya automata.',
        '## Interview me kab kaun sa',
        '- "Implement strStr" me pehle brute force batao, phir KMP ka idea. Seedha KMP likhna zaroori nahi par complexity ka farak bolna chahiye.',
        '- "Repeated substring", "shortest palindrome", "longest happy prefix": KMP / Z.',
        '- "Repeated DNA sequences", "longest duplicate substring": rolling hash.',
        '## Common galtiyan',
        '- `range(n - m)` likhna (aakhri position miss). `range(n - m + 1)` chahiye.',
        '- Khaali pattern ka case sochna (`m = 0`): aksar index 0 return karte hain.',
        '- `count` ko overlapping maan lena.',
        '- Pattern text se lamba ho to seedha khaali answer (`m > n`).',
        '- Case-sensitive/insensitive ko pehle clear na karna.',
      ],
      quiz: [
        ['Brute force pattern matching ki worst case complexity?', 'O(n x m)', 'O(n + m)', 'O(n)', 'O(log n)', 'Har position par poora pattern compare ho sakta hai.'],
        ['Tez algorithms ka main idea?', 'Match ho chuki jaankari ko reuse karna', 'Text ko sort karna', 'Pattern ko ulta karna', 'Random sampling', 'Baar-baar wahi characters compare nahi karte.'],
        ['"aaaa".count("aa") kitna deta hai?', '2 (non-overlapping)', '3', '4', '1', 'Python count overlapping nahi ginta.'],
        ['Starting positions ki ginti?', 'n - m + 1', 'n x m', 'n + m', 'm', 'Pattern ko n - m + 1 jagah rakh sakte hain.'],
        ['Ek saath bahut saare patterns ke liye?', 'Aho-Corasick', 'Brute force', 'Binary search', 'Heap sort', 'Trie aur failure links se ek pass me.'],
        ['KMP aur Z ki complexity?', 'O(n + m)', 'O(n x m)', 'O(n^2)', 'O(m^2)', 'Har character ek hi baar process hota hai (amortized).'],
        ['Brute force kab theek hai?', 'Chhote input par', 'Bahut bade text par worst case me', 'Kabhi nahi', 'Sirf sorted par', 'Practical me aksar tez hota hai par guarantee nahi.'],
      ],
    },
    {
      id: 'm25l2', title: 'KMP Algorithm: failure function se linear search', mins: 17,
      def: 'The Knuth-Morris-Pratt algorithm precomputes for every prefix of the pattern the length of its longest proper prefix that is also a suffix (the LPS array), and on a mismatch jumps the pattern pointer to that length instead of restarting, so the text pointer never moves backward and the search runs in O(n + m).',
      lines: [
        '## Idea: mismatch par peeche mat jao',
        'Maan lo pattern `ababc` hai aur text me `abab` tak match hua par agla character `c` nahi aaya. Brute force text me `i + 1` par jaakar phir shuru karta. Par humne jo `abab` dekha usme **pichhle `ab` ka prefix `ab` hi** hai, isliye hum jaante hain ki pattern ke pehle 2 characters pehle se match hain. Bas `j = 2` par jaakar aage badho, text ka pointer **peeche nahi** jata.',
        d(`
text:     a b a b a b c
pattern:  a b a b c
                  ^ mismatch (a != c) j = 4 par
Brute force: text me peeche jaake i+1 par j = 0 se.
KMP: j = lps[3] = 2  ("ab" pehle se match) -> text wahin rahe, pattern aage slide.
`),
        '## LPS array (failure function)',
        '`lps[i]` = pattern ke `p[0..i]` ka **sabse lamba proper prefix jo suffix bhi ho** ki length. "Proper" matlab poora string khud nahi.',
        d(`
p = "ababaca"
idx  0 1 2 3 4 5 6
ch   a b a b a c a
lps  0 0 1 2 3 0 1

lps[3] = 2 : "abab" ka prefix "ab" = suffix "ab"
lps[4] = 3 : "ababa" ka prefix "aba" = suffix "aba"
lps[5] = 0 : "ababac" ka koi prefix-suffix nahi (c ki wajah se)
lps[6] = 1 : "ababaca" ka prefix "a" = suffix "a"
`),
        '## LPS banana (aur ye khud ek mini-KMP hai)',
        'Pointer `k` = abhi tak ka prefix-suffix length. Naya character `p[i]` aaya: agar `p[i] == p[k]` to `k` badhao. Nahi to `k` ko chhota karke (`k = lps[k-1]`) phir try karo, jab tak match na ho ya `k = 0`.',
        c(`
def build_lps(p):
    lps = [0] * len(p)
    k = 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = lps[k - 1]
        if p[i] == p[k]:
            k += 1
        lps[i] = k
    return lps
print(build_lps("ababaca"), build_lps("aabaaab"))`),
        o('[0, 0, 1, 2, 3, 0, 1] [0, 1, 0, 1, 2, 2, 3]'),
        d(`
p = "ababaca"
i=1 b: k=0, b != a  -> lps[1] = 0
i=2 a: k=0, a == a  -> k=1, lps[2] = 1
i=3 b: p[1]=b == b  -> k=2, lps[3] = 2
i=4 a: p[2]=a == a  -> k=3, lps[4] = 3
i=5 c: p[3]=b != c  -> k = lps[2] = 1 ; p[1]=b != c -> k = lps[0] = 0 ; c != a -> lps[5] = 0
i=6 a: k=0, a == a  -> k=1, lps[6] = 1
`),
        '## Search',
        'Text par ek pointer `i` (kabhi peeche nahi), pattern par `k`. Match par `k++`. Mismatch par `k = lps[k-1]`. `k == m` par occurrence mila (shuru `i - m + 1`), phir `k = lps[k-1]` karke overlapping matches bhi dhoondho.',
        c(`
def kmp_search(t, p):
    if not p:
        return []
    lps = build_lps(p)
    res = []
    k = 0
    for i, ch in enumerate(t):
        while k and ch != p[k]:
            k = lps[k - 1]
        if ch == p[k]:
            k += 1
        if k == len(p):
            res.append(i - k + 1)
            k = lps[k - 1]
    return res
print(kmp_search("abababcabab", "abab"))`),
        o('[0, 2, 7]'),
        d(`
t = "abababcabab", p = "abab", lps = [0, 0, 1, 2]
i=0 a k=1 | i=1 b k=2 | i=2 a k=3 | i=3 b k=4 -> MATCH @0, k = lps[3] = 2
i=4 a (p[2]=a) k=3 | i=5 b k=4 -> MATCH @2, k = 2
i=6 c: p[2]=a != c -> k = lps[1] = 0 ; c != a -> k = 0
i=7 a k=1 | i=8 b k=2 | i=9 a k=3 | i=10 b k=4 -> MATCH @7
Jawab [0, 2, 7]   (0 aur 2 overlapping hain)
`),
        g({ title: 'KMP search ka flow', n: [['c', 'Text ka agla char', 0, 0, 'client'], ['m', 'p[k] se match?', 1, 0, 'hl'], ['y', 'Haan: k += 1', 2, 0, 'db'], ['n', 'Nahi: k = lps[k-1]|text pointer wahi', 1, 1, 'ext'], ['f', 'k == m: MATCH|k = lps[k-1]', 3, 0, 'svc']], e: [['c', 'm', ''], ['m', 'y', 'haan'], ['m', 'n', 'nahi'], ['n', 'm', 'dobara'], ['y', 'f', 'k == m'], ['y', 'c', 'agla']] }),
        '## Complexity (O(n + m) kyun)',
        '`k` har character par **maximum 1** badhta hai, aur `while` me sirf ghat-ta hai. Total badhna `n` se zyada nahi, to total ghatna bhi `n` se zyada nahi. Isliye search `O(n)`, LPS `O(m)`, space `O(m)`.',
        '## Use 1: Repeated Substring Pattern',
        'Kya string ek chhote tukde ko kai baar dohrane se bani hai? `lps[-1]` ke hisaab se period `n - lps[-1]`, aur agar wo `n` ko poora bhaage (aur `lps[-1] > 0`) to haan.',
        c(`
def repeated(s):
    l = build_lps(s)[-1]
    n = len(s)
    return l > 0 and n % (n - l) == 0
print(repeated("abcabcabc"), repeated("abac"), repeated("abab"))`),
        o('True False True'),
        '`abcabcabc`: `lps[-1] = 6`, period `9 - 6 = 3`, `9 % 3 == 0` to True. `abac`: `lps[-1] = 1`, period 3, `4 % 3 != 0` to False.',
        '## Use 2: Longest Happy Prefix',
        'Sabse lamba prefix jo suffix bhi ho (poori string nahi): seedha `lps[-1]`. Aur **Shortest Palindrome**: `s + "#" + reverse(s)` ka LPS dekho, kitna prefix palindrome hai.',
        '## Common galtiyan',
        '- Match ke baad `k = 0` kar dena. `k = lps[k-1]` karo, warna overlapping match miss.',
        '- LPS me `while` ki jagah `if` likhna (ek hi baar peeche jaana).',
        '- Search me `ch != p[k]` check ke waqt `k == len(p)` ho jana (IndexError). Match ke baad turant `k` ghata do.',
        '- Khaali pattern par crash.',
        '- `lps[i]` ko "pehli baar prefix kab aaya" samajh lena. Ye lambai hai, index nahi.',
      ],
      quiz: [
        ['LPS array me lps[i] kya hai?', 'p[0..i] ka sabse lamba proper prefix jo suffix bhi ho', 'Pehle match ka index', 'Pattern ki lambai', 'Mismatch ka index', 'Isi se mismatch par k kitna chhota ho ye pata chalta hai.'],
        ['KMP me mismatch par kya hota hai?', 'k = lps[k-1], text pointer peeche nahi', 'i = i - k', 'Dobara poora shuru', 'Pattern reverse', 'Text pointer kabhi peeche nahi jata.'],
        ['KMP ki time complexity?', 'O(n + m)', 'O(n x m)', 'O(n log n)', 'O(m^2)', 'k amortized hota hai, har character O(1) me.'],
        ['Match milne ke baad kya karte hain?', 'k = lps[k-1]', 'k = 0', 'i = 0', 'Ruk jao', 'Overlapping matches bhi pakadne ke liye.'],
        ['lps("aabaaab")?', '[0, 1, 0, 1, 2, 2, 3]', '[0, 0, 0, 1, 1, 1, 2]', '[0, 1, 2, 3, 4, 5, 6]', '[1, 1, 0, 1, 2, 2, 3]', 'a, aa, aab, aaba (1), aabaa (2), aabaaa (2), aabaaab (3).'],
        ['Repeated Substring Pattern me period?', 'n - lps[-1]', 'lps[-1]', 'n / 2', 'n + lps[-1]', 'Agar wo n ko poora bhaage to string dohrai gayi hai.'],
        ['Longest Happy Prefix ka jawab?', 'lps[-1]', 'n // 2', 'len(set(s))', 'lps[0]', 'Sabse lamba prefix jo suffix bhi ho.'],
      ],
    },
    {
      id: 'm25l3', title: 'Rabin-Karp: rolling hash se pattern matching', mins: 15,
      def: 'Rabin-Karp turns each window of the text into a number with a polynomial rolling hash that updates in O(1) when the window slides one character, compares it with the pattern hash, and verifies the characters only on a hash match, giving O(n + m) average time and making many equal-length pattern searches easy.',
      lines: [
        '## Idea: string ko number banao',
        'Do strings compare karne ki jagah unka **hash (ek number)** compare karo. Hash barabar to strings (shayad) barabar. Ek number compare karna **O(1)** hai. Asli chalaki: window ko ek character aage khiskane par hash **O(1) me update** ho jata hai (rolling hash), poora dobara nahi nikalna padta.',
        '## Polynomial hash',
        'String ko ek number system me padho: `hash(s) = s[0]*B^(m-1) + s[1]*B^(m-2) + ... + s[m-1]` (mod `M`). `B` base hai (jaise 131 ya 256), `M` bada prime. Digits wale example se samjho (base 10):',
        d(`
text = "31415", window = 3 digits (base 10)
window "314" -> hash 314
slide: "314" -> "141"
   naya = (puraana - pehla_digit * 10^(m-1)) * 10 + naya_digit
        = (314 - 3 * 100) * 10 + 1
        = 14 * 10 + 1 = 141     (O(1) me)
Akshar hon to har char ka ord() digit ki tarah, aur base 10 ki jagah B, sab kuch % M.
`),
        c(`
def rabin_karp(t, p, base=131, mod=1_000_000_007):
    n, m = len(t), len(p)
    if m > n:
        return []
    high = pow(base, m - 1, mod)          # B^(m-1) % M
    hp = ht = 0
    for i in range(m):
        hp = (hp * base + ord(p[i])) % mod
        ht = (ht * base + ord(t[i])) % mod
    res = []
    for i in range(n - m + 1):
        if hp == ht and t[i:i + m] == p:     # hash match par asli compare
            res.append(i)
        if i < n - m:                        # window ek aage
            ht = ((ht - ord(t[i]) * high) * base + ord(t[i + m])) % mod
    return res
print(rabin_karp("abracadabra", "abra"), rabin_karp("aaaaab", "aab"))`),
        o('[0, 7] [3]'),
        d(`
rolling update ka formula:
  ht = ( (ht - ord(purana_pehla) * B^(m-1)) * B + ord(naya_aakhri) ) % M
  1) purana pehla akshar hata do
  2) baaki ko B se guna (ek jagah left shift)
  3) naya akshar jodo
Python me % ka result hamesha non-negative, isliye bracket ke andar negative bhi theek.
`),
        '## Collision: hash barabar par strings alag',
        'Do alag strings ka hash same ho sakta hai (**collision**), kyunki bahut saari strings ko kam numbers me map karte hain. Isliye **hash match par asli compare** (`t[i:i+m] == p`) zaroori hai. Bada prime `M` (jaise `10^9 + 7`) aur achha `B` lene se collision bahut kam hote hain.',
        '## Complexity',
        d(`
Average / expected     O(n + m)     collision bahut kam, verify kabhi-kabhi
Worst case             O(n x m)     agar har window par collision ho (bahut unlikely)
Space                  O(1)         sirf kuch numbers
Double hashing         do (B, M) joda hash se collision lagbhag khatam
`),
        'Interview me ye bolna kaafi hai: "Average linear, worst case quadratic agar bahut collisions ho, par achhe mod se practically nahi hota."',
        '## Rabin-Karp kab KMP se behtar',
        '- **Kai patterns, sab ki lambai same:** unke hashes ek set me rakho, window ka hash set me dekho. Ek pass.',
        '- **Substring ke hash chahiye** (hashing + binary search wale sawal).',
        '- **2D pattern matching** (matrix me chhota matrix dhundhna).',
        '## Use: Repeated DNA Sequences',
        'DNA string me **10 lambai** ke wo tukde batao jo ek se zyada baar aate hain. Har window ko hash karke set me dekho (ya seedha substring set me, kyunki length fixed 10 hai).',
        c(`
def repeated_dna(s):
    seen, out = set(), set()
    for i in range(len(s) - 9):
        chunk = s[i:i + 10]
        if chunk in seen:
            out.add(chunk)
        seen.add(chunk)
    return sorted(out)
print(repeated_dna("AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT"))`),
        o("['AAAAACCCCC', 'CCCCCAAAAA']"),
        'Seedha substring set me rakhna `O(10 x n)` hai. Bahut lamba window ho to rolling hash se `O(1)` per window milta hai.',
        '## Use: Longest Duplicate Substring (idea)',
        'Sabse lamba substring jo do baar aaye: **binary search on length** + har length ke liye rolling hash se dekho koi hash repeat hota hai. `O(n log n)` expected. Ye Rabin-Karp ka hi bada upyog hai.',
        g({ title: 'Rabin-Karp flow', n: [['h', 'Pattern ka hash', 0, 0, 'client'], ['w', 'Pehli window ka hash', 1, 0, 'svc'], ['c', 'Hash barabar?', 2, 0, 'hl'], ['v', 'Haan: asli compare', 3, 0, 'db'], ['s', 'Window ek aage|rolling update', 2, 1, 'ext']], e: [['h', 'w', ''], ['w', 'c', ''], ['c', 'v', 'haan'], ['c', 's', 'nahi'], ['v', 's', ''], ['s', 'c', 'agli window']] }),
        '## Common galtiyan',
        '- Hash match par verify na karna (collision par galat answer).',
        '- Rolling update me purana akshar hatana bhool jana, ya `B^(m-1)` galat nikalna.',
        '- Mod me negative value (C++/Java me) ko theek na karna. `+ mod` lagao.',
        '- Chhota mod (jaise 101) lena, jisse collisions bahut hote hain.',
        '- Base ko akshar ke range se chhota rakhna (alag strings ka same hash bahut jaldi).',
      ],
      quiz: [
        ['Rolling hash ka faayda?', 'Window sarakne par hash O(1) me update', 'Hash kabhi collide nahi hota', 'Sorting', 'Memory zero', 'Poora hash dobara nahi nikalna padta.'],
        ['Hash match par kya karte hain?', 'Asli strings compare karke verify', 'Seedha match maan lete', 'Ignore', 'Dobara hash', 'Collision se bachne ke liye.'],
        ['Rabin-Karp ki average complexity?', 'O(n + m)', 'O(n x m)', 'O(n^2)', 'O(log n)', 'Hash compare O(1), verify kabhi-kabhi.'],
        ['Worst case kab?', 'Har window par collision', 'Pattern chhota', 'Text sorted', 'Pattern nahi mila', 'Tab har baar verify me O(m) lagta hai.'],
        ['Kai equal-length patterns ke liye?', 'Hashes set me rakho', 'KMP har baar', 'Sort karo', 'Brute force', 'Window ka hash set me dekhna O(1).'],
        ['Rolling update ka pehla step?', 'Purane pehle akshar ko hatana', 'Naya akshar jodna', 'Base badalna', 'Mod hatana', 'Phir B se guna aur naya akshar jodo.'],
        ['Longest Duplicate Substring kaise?', 'Binary search on length + rolling hash', 'Sirf KMP', 'Sirf sorting', 'Brute force hi', 'Length par binary search, har length par rolling hash.'],
      ],
    },
    {
      id: 'm25l4', title: 'Z-Algorithm: har position par prefix match', mins: 15,
      def: 'The Z-array stores for every index i the length of the longest substring starting at i that is also a prefix of the string; it is built in O(n) by reusing a window [l, r) of the rightmost match so far, and searching a pattern reduces to computing Z on pattern + separator + text and reading off positions where z equals the pattern length.',
      lines: [
        '## Z-array kya hai',
        '`z[i]` = string ke `i` se shuru hone wale **sabse lambe substring ki lambai jo string ke prefix se match karta hai.** Matlab: `s[i:]` aur `s` ka **common prefix**.',
        d(`
s = "aabxaab"
idx  0 1 2 3 4 5 6
ch   a a b x a a b
z    - 1 0 0 3 1 0     (z[0] ko 0 maan lete hain)

z[1] = 1 : s[1:] = "abxaab" aur s = "aabxaab" ka common prefix "a" = 1
z[4] = 3 : s[4:] = "aab"    aur s = "aabxaab" ka common prefix "aab" = 3
`),
        '## O(n) me kaise banta hai',
        'Ek window `[l, r)` rakho: ab tak ka **sabse right tak jaane wala match** (`s[l..r-1]` prefix ke barabar hai). Naye `i` par agar `i < r`, to `s[i]` window ke andar hai aur uska prefix match `z[i - l]` jaisa hi hoga (kyunki window = prefix ki copy), bas `r - i` se zyada nahi. Phir sirf **zaroorat ho to** aage compare karo.',
        c(`
def z_function(s):
    n = len(s)
    z = [0] * n
    l = r = 0
    for i in range(1, n):
        if i < r:
            z[i] = min(r - i, z[i - l])
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] > r:
            l, r = i, i + z[i]
    return z
print(z_function("aabxaab"), z_function("aaaaa"))`),
        o('[0, 1, 0, 0, 3, 1, 0] [0, 4, 3, 2, 1]'),
        d(`
s = "aabxaab"
i=1: window nahi (r=0). s[0]=a == s[1]=a -> z=1 ; s[1]=a vs s[2]=b stop. l=1, r=2
i=2: i<r? 2<2 nahi. s[0]=a vs s[2]=b -> z=0
i=3: x vs a -> 0
i=4: s[0..2]="aab" == s[4..6]="aab" -> z=3. l=4, r=7
i=5: i<r: z = min(r-i=2, z[i-l]=z[1]=1) = 1. Aage s[1]=a vs s[6]=b -> stop. z=1
i=6: z = min(1, z[2]=0) = 0. s[0]=a vs s[6]=b -> 0
z = [0, 1, 0, 0, 3, 1, 0]
`),
        'Har `i` par `r` sirf aage badhta hai aur kabhi peeche nahi jata, isliye total compare `O(n)`. Ye KMP wale argument jaisa hi hai.',
        '## Pattern matching Z se',
        'Pattern `p` aur text `t` ko jodo: `s = p + "#" + t`. `#` ek aisa character jo dono me nahi hota, taaki match `p` ki lambai se zyada na jaye. Jahan `z[i] == len(p)`, wahan text me pattern mila.',
        c(`
def z_search(t, p):
    s = p + "#" + t
    z = z_function(s)
    m = len(p)
    return [i - m - 1 for i in range(m + 1, len(s)) if z[i] == m]
print(z_search("abracadabra", "abra"))`),
        o('[0, 7]'),
        d(`
s = "abra#abracadabra"   m = 4
Text wale hisse me (index 5 se aage) jahan z[i] == 4:
   i = 5  -> text index 5 - 4 - 1 = 0
   i = 12 -> text index 12 - 5 = 7
Jawab [0, 7]
`),
        '## Z aur KMP: kab kaun sa',
        d(`
                 KMP                         Z-algorithm
Table            lps (prefix = suffix)       z (prefix match har position par)
Samajhna         thoda tricky                seedha, "prefix match length"
Pattern search   seedha text par             p + "#" + t banana padta
Period / prefix  lps[-1] se                  z[i] + i == n wale i se
Dono             O(n + m)                    O(n + m)
Jo yaad ho wahi likho, dono ka kaam lagbhag same hai.
`),
        '## Use 1: String ka period',
        'Sabse chhota `p` jahan `s` = `p` ka dohrav (poora na bhi ho). `i` jahan `z[i] + i == n` ho, aur `i` `n` ko bhaage, aisa pehla `i` period hai.',
        c(`
def smallest_period(s):
    z = z_function(s)
    n = len(s)
    for i in range(1, n):
        if n % i == 0 and z[i] + i == n:
            return i
    return n
print(smallest_period("abcabcabc"), smallest_period("abcab"), smallest_period("aaaa"))`),
        o('3 5 1'),
        '## Use 2: Sum of Scores of Built Strings',
        'String `s` ke har suffix ka "score" = us suffix ka `s` ke saath common prefix. Total score = `n + sum(z)`. Seedha Z-array ka istemal.',
        c(`
def sum_scores(s):
    return len(s) + sum(z_function(s))
print(sum_scores("babab"), sum_scores("azbazbzaz"))`),
        o('9 14'),
        'Pehle example me `babab`: z = [0, 0, 3, 0, 1], to `5 + 4 = 9`. Doosre me `azbazbzaz`: sirf z[3] = 3 aur z[7] = 2 non-zero hain, to `9 + 5 = 14`.',
        '## Common galtiyan',
        '- `z[0]` ko `n` maan lena aur sum me jodna (sawal ke hisaab se alag).',
        '- Separator `#` na lagana: match `p` se aage nikal jata hai.',
        '- Window update (`l, r`) me `r` ko `i + z[i]` ki jagah `i + z[i] - 1` likhna (half-open vs closed confusion).',
        '- `min(r - i, z[i - l])` ki jagah sirf `z[i - l]` lena (window se bahar chala jata).',
        '- Separator aisa lena jo text me ho sakta hai.',
      ],
      quiz: [
        ['z[i] kya hota hai?', 'i se shuru substring aur poori string ka common prefix ki lambai', 'i ka character', 'Pichhla match', 'Suffix ka index', 'Prefix match length har position par.'],
        ['Z-array ki build complexity?', 'O(n)', 'O(n^2)', 'O(n log n)', 'O(n x m)', 'Window [l, r) reuse karke har character O(1) amortized.'],
        ['Pattern search me separator kyun?', 'Match pattern ki lambai se aage na jaye', 'Speed ke liye', 'Memory ke liye', 'Rule hai', 'p # t me z kabhi len(p) se bada nahi hoga.'],
        ['Z se pattern kab mila maante hain?', 'z[i] == len(pattern)', 'z[i] == 0', 'z[i] > n', 'z[i] == i', 'Pattern ka poora prefix match hua.'],
        ['z_function("aaaaa")?', '[0, 4, 3, 2, 1]', '[0, 0, 0, 0, 0]', '[0, 1, 2, 3, 4]', '[5, 4, 3, 2, 1]', 'Har i se bacha hua poora hissa prefix jaisa.'],
        ['String ka period kaise nikalte hain?', 'Pehla i jahan n % i == 0 aur z[i] + i == n', 'n // 2', 'z[1]', 'max(z)', 'Suffix i se shuru hokar end tak prefix ke barabar.'],
        ['Z aur KMP ki complexity?', 'Dono O(n + m)', 'Z O(n^2)', 'KMP O(n^2)', 'Dono O(n x m)', 'Dono linear hain.'],
      ],
    },
    {
      id: 'm25l5', title: 'Suffix Array: saare suffixes ko sort karke', mins: 17,
      def: 'A suffix array lists the starting indices of all suffixes of a string in sorted order; it supports binary-search pattern queries in O(m log n), and together with the LCP array (longest common prefix of neighbouring suffixes, built by Kasai in O(n)) it answers longest repeated substring and distinct-substring-count problems.',
      lines: [
        '## Suffix aur Suffix Array',
        'Ek string ka **suffix** wo hissa jo kisi index se aakhir tak jaye. `"banana"` ke 6 suffix hain. **Suffix array** in sabko **dictionary order me sort** karke sirf unke **starting indices** rakhta hai.',
        d(`
s = "banana"
index  suffix
  0    banana
  1    anana
  2    nana
  3    ana
  4    na
  5    a

sort karo (dictionary order):
  a        (5)
  ana      (3)
  anana    (1)
  banana   (0)
  na       (4)
  nana     (2)
Suffix array = [5, 3, 1, 0, 4, 2]
`),
        '## Sabse seedha tareeka',
        'Python me ek line me. Time `O(n^2 log n)` (har comparison `O(n)` aur slicing me bhi `O(n)` memory), chhote strings aur interview ke liye theek.',
        c(`
def suffix_array(s):
    return sorted(range(len(s)), key=lambda i: s[i:])
print(suffix_array("banana"))`),
        o('[5, 3, 1, 0, 4, 2]'),
        '## Tez tareeka: prefix doubling (O(n log^2 n))',
        'Idea: pehle har suffix ko sirf pehle `1` character se sort karo, phir `2`, `4`, `8`... Har round me suffix `i` ko **do rank ki jodi** `(rank[i], rank[i + k])` se compare karte hain (pehla aadha, doosra aadha), kyunki pichhle round me wo ranks pehle hi nikal chuke hain.',
        c(`
def suffix_array_doubling(s):
    n = len(s)
    sa = list(range(n))
    rank = [ord(ch) for ch in s]
    k = 1
    while True:
        key = lambda i: (rank[i], rank[i + k] if i + k < n else -1)
        sa.sort(key=key)
        tmp = [0] * n
        for idx in range(1, n):
            tmp[sa[idx]] = tmp[sa[idx - 1]] + (key(sa[idx - 1]) < key(sa[idx]))
        rank = tmp
        if rank[sa[-1]] == n - 1:
            break
        k *= 2
    return sa
print(suffix_array_doubling("banana"), suffix_array_doubling("mississippi"))`),
        o('[5, 3, 1, 0, 4, 2] [10, 7, 4, 1, 0, 9, 8, 6, 3, 5, 2]'),
        '`rank[sa[-1]] == n - 1` ka matlab sab suffixes ke ranks alag-alag ho chuke, sorting poori. Rounds `log n`, har round me sort `O(n log n)`, to `O(n log^2 n)`. (Radix sort se `O(n log n)` aur SA-IS se `O(n)` hota hai, par interview me ye zaroori nahi.)',
        '## Pattern search: binary search',
        'Suffix sorted hain, isliye pattern `p` se shuru hone wale saare suffix ek **continuous block** me hote hain. Binary search se block ki start aur end dhundho.',
        c(`
def sa_find(s, sa, p):
    lo, hi = 0, len(sa)
    while lo < hi:
        mid = (lo + hi) // 2
        if s[sa[mid]:sa[mid] + len(p)] < p:
            lo = mid + 1
        else:
            hi = mid
    start = lo
    hi = len(sa)
    while lo < hi:
        mid = (lo + hi) // 2
        if s[sa[mid]:sa[mid] + len(p)] <= p:
            lo = mid + 1
        else:
            hi = mid
    return sorted(sa[start:lo])
sa = suffix_array("banana")
print(sa_find("banana", sa, "ana"), sa_find("banana", sa, "x"))`),
        o('[1, 3] []'),
        d(`
sa = [5, 3, 1, 0, 4, 2]   p = "ana"
Pehla binary search: pehla suffix jiska pehle 3 akshar >= "ana"  -> sa ka index 1 (3: "ana")
Doosra: pehla suffix jiska pehle 3 akshar > "ana"             -> sa ka index 3 (0: "ban")
Block sa[1:3] = [3, 1]  -> sorted [1, 3]  ("ana" index 1 aur 3 par)
Time O(m log n) per query, preprocessing ek baar.
`),
        '## LCP array: padosi suffixes ka common prefix',
        '`lcp[r]` = `sa[r]` aur `sa[r+1]` (sorted me padosi) suffixes ka **sabse lamba common prefix**. **Kasai ka algorithm** ise `O(n)` me banata hai: agar suffix `i` ka LCP `h` tha to suffix `i + 1` ka LCP kam se kam `h - 1` hoga, isliye `h` ko sirf ek se ghata kar aage badhate hain.',
        c(`
def kasai(s, sa):
    n = len(s)
    rank = [0] * n
    for i, p in enumerate(sa):
        rank[p] = i
    lcp = [0] * max(n - 1, 0)
    h = 0
    for i in range(n):
        if rank[i] > 0:
            j = sa[rank[i] - 1]
            while i + h < n and j + h < n and s[i + h] == s[j + h]:
                h += 1
            lcp[rank[i] - 1] = h
            if h > 0:
                h -= 1
        else:
            h = 0
    return lcp
print(kasai("banana", suffix_array("banana")))`),
        o('[1, 3, 0, 0, 2]'),
        d(`
sa     suffix     padosi ka LCP
5      a
3      ana        lcp = LCP(a, ana)       = 1
1      anana      lcp = LCP(ana, anana)   = 3
0      banana     lcp = LCP(anana, banana)= 0
4      na         lcp = LCP(banana, na)   = 0
2      nana       lcp = LCP(na, nana)     = 2
lcp = [1, 3, 0, 0, 2]
`),
        '## Suffix array + LCP se kya milta hai',
        d(`
Longest repeated substring   max(lcp)                    = 3  ("ana")
Distinct substrings ki ginti n(n+1)/2 - sum(lcp)         = 21 - 6 = 15
Pattern ginti (occurrences)  block ki lambai (binary search)
Do strings ka longest common substring    s + "#" + t ka SA/LCP
`),
        'Ye teeno `banana` par: "ana" do baar aata hai (lamba repeat), kul 15 alag substrings hain. **Distinct substrings** ka formula yaad rakhne layak: har suffix ke `len` prefixes hain, aur padosi ke saath jitna common hai wo pehle ginte ja chuke.',
        g({ title: 'Suffix array ka istemal', n: [['s', 'String s', 0, 1, 'client'], ['sa', 'Suffix array|sorted suffix ke indices', 1, 1, 'svc'], ['l', 'LCP array (Kasai)', 2, 0, 'svc'], ['q', 'Pattern search|binary search O(m log n)', 2, 2, 'hl'], ['r', 'Longest repeat, distinct substrings', 3, 0, 'db']], e: [['s', 'sa', ''], ['sa', 'l', ''], ['sa', 'q', ''], ['l', 'r', '']] }),
        '## Suffix array vs baaki',
        d(`
                    KMP / Z / RK            Suffix array
Ek pattern ek baar  O(n + m)  (behtar)      build mehnga
Baar baar queries   har query O(n + m)      har query O(m log n), build ek baar
Repeats/substrings  mushkil                  LCP se aasaan
Implementation      chhota                  bada (aur Python me slow)
`),
        '**Suffix tree** ek aur structure hai jo wahi kaam karta hai par zyada memory leta hai. Interview me aksar suffix array (ya trie) ka idea bolna kaafi hota hai; poora SA-IS likhne ko koi nahi kehta.',
        '## Common galtiyan',
        '- Dictionary order me compare karte waqt chhote suffix (prefix wale) ko pehle rakhna bhool jana (`a` pehle `ana` se).',
        '- Doubling me alag-alag lambai ke suffix ke liye `rank[i + k]` na hone par `-1` na dena.',
        '- LCP ko `n` lambai ka banana (`n - 1` hona chahiye).',
        '- Kasai me `h` ko har baar 0 kar dena (complexity `O(n^2)` ban jati hai).',
        '- Bahut lambe string par `s[i:]` slicing wala `O(n^2 log n)` tareeka use karna.',
      ],
      quiz: [
        ['Suffix array kya store karta hai?', 'Sorted suffixes ke starting indices', 'Saare substrings', 'Prefixes', 'Characters ki ginti', 'Indices dictionary order me.'],
        ['"banana" ka suffix array?', '[5, 3, 1, 0, 4, 2]', '[0, 1, 2, 3, 4, 5]', '[5, 4, 3, 2, 1, 0]', '[0, 5, 3, 1, 4, 2]', 'Suffix: a, ana, anana, banana, na, nana.'],
        ['Suffix array me pattern search kaise?', 'Binary search O(m log n)', 'Linear scan', 'Hashing', 'DFS', 'Matching suffixes ek continuous block me hote hain.'],
        ['LCP array kya hai?', 'Sorted padosi suffixes ka common prefix', 'Suffix ki lambai', 'Pattern ka index', 'Rank', 'lcp[r] = LCP(sa[r], sa[r + 1]).'],
        ['Longest repeated substring kahan se?', 'max(lcp)', 'sum(lcp)', 'len(sa)', 'lcp[0]', 'Do alag jagah repeat hone wale suffixes ka sabse bada common prefix.'],
        ['Distinct substrings ki ginti?', 'n(n+1)/2 - sum(lcp)', 'sum(lcp)', 'n^2', 'n - max(lcp)', 'Har suffix ke prefixes me se padosi ke common wale dobara ginte.'],
        ['Prefix doubling ki complexity?', 'O(n log^2 n)', 'O(n)', 'O(n^2)', 'O(log n)', 'log n rounds, har round me sort O(n log n).'],
      ],
    },
  ],
};
