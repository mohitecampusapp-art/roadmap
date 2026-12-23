import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

// Module 1: Foundations. Quiz row: [sawal, sahi, galat1, galat2, galat3, explanation]
export default {
  id: 'm1',
  title: 'Foundations: programming jo DSA ke liye chahiye',
  blurb: 'Variables, loops, functions, built-in structures aur problem padhne ka tareeka. Python use kar rahe hain.',
  lessons: [
    {
      id: 'm1l1', title: 'Variables, memory aur data types', mins: 10,
      def: 'A variable is a named reference to a value stored in memory; its data type decides what values it can hold and which operations are allowed.',
      lines: [
        '## Computer data kaise rakhta hai',
        'Computer ki memory (RAM) ko ek bahut lambi almari samjho jisme har khane ka ek address hota hai. Jab tum `x = 5` likhte ho to Python kahin memory me 5 rakhta hai aur `x` naam ko us jagah se jod deta hai. Isi naam ko **variable** kehte hain. Variable dabba nahi hai jisme value bandh hai; wo ek **label** hai jo ek value ki taraf point karta hai. Ye farak aage linked list aur references samajhne me bahut kaam aayega.',
        g({ title: 'Variable = naam jo memory ki value ko point karta hai', n: [['x', 'x', 0, 0, 'client'], ['y', 'y', 0, 1, 'client'], ['v', 'value 5|(memory me)', 1, 0, 'db'], ['w', 'value 7', 1, 1, 'db']], e: [['x', 'v', 'points to'], ['y', 'w', 'points to']] }),
        c(`
x = 5
y = x          # y bhi usi 5 ko point karta hai
y = 7          # ab y naye 7 ko point karta hai, x par asar nahi
print(x, y)`),
        o('5 7'),
        '## Basic data types',
        '- **int:** poore number (`42`, `-3`). Python me int ki koi limit nahi, bahut bade number bhi chalte hain.',
        '- **float:** decimal number (`3.14`). Dhyan: floats exact nahi hote, `0.1 + 0.2` ka answer `0.30000000000000004` aata hai. Isliye floats ko `==` se compare mat karo.',
        '- **str:** text (`"hello"`). String **immutable** hai: ek baar ban gayi to uske characters badle nahi ja sakte, naya string banana padta hai.',
        '- **bool:** `True` ya `False`. Conditions yahi hain.',
        '- **None:** "kuch nahi" ka matlab, jaise khali jawab.',
        c(`
a = 10 // 3     # integer division
b = 10 % 3      # remainder (modulo)
c2 = 10 / 3     # true division (float)
d = 2 ** 10     # power
print(a, b, round(c2, 2), d)`),
        o('3 1 3.33 1024'),
        '> Interview tip: `//` aur `%` DSA me bahut aate hain (digits nikalna, even/odd, circular index). `n % 10` last digit deta hai aur `n // 10` last digit hata deta hai.',
        '## Mutable vs immutable',
        'Kuch cheezein ban jane ke baad badli ja sakti hain (**mutable**: list, dict, set) aur kuch nahi (**immutable**: int, str, tuple). Jab tum ek list ko do variables se point karwate ho to dono ek hi list dekhte hain, ek me badlav doosre me bhi dikhta hai. Ye bugs ka bahut bada reason hai.',
        c(`
a = [1, 2, 3]
b = a            # copy nahi, same list
b.append(4)
print(a)         # a bhi badal gaya
c3 = a[:]        # sachchi copy
c3.append(5)
print(a, c3)`),
        o('[1, 2, 3, 4]\n[1, 2, 3, 4] [1, 2, 3, 4, 5]'),
        '## Isse DSA me kya fayda',
        'Jab hum linked list me `node.next = other` likhenge to wahi "label ko dusre object par point karna" ka khel hoga. Array copy ka time cost samajhne ke liye bhi yahi yaad rakhna: `b = a` free hai (O(1)), `a[:]` poori list copy karta hai (O(n)).',
      ],
      quiz: [
        ['`y = x` ke baad `y = 7` likhne par x ki value par kya asar hoga? (x = 5 tha)', 'Koi asar nahi, x ab bhi 5 hai', 'x bhi 7 ho jayega', 'Error aayega', 'x None ho jayega', 'int immutable hai aur y = 7 sirf label y ko naye 7 par point karta hai; x purane 5 ko hi point karta rehta hai.'],
        ['Python me `10 // 3` ka answer kya hai?', '3', '3.33', '1', '4', '`//` integer (floor) division hai, 10 me 3 teen baar jata hai.'],
        ['`a = [1,2]; b = a; b.append(3)` ke baad `a` kya hoga?', '[1, 2, 3]', '[1, 2]', '[3]', 'Error', 'b = a copy nahi banata, dono ek hi list ko point karte hain, to append dono me dikhta hai.'],
        ['Kaun sa type immutable hai?', 'str', 'list', 'dict', 'set', 'String immutable hai; list, dict aur set mutable hain.'],
        ['Number ka last digit nikalne ka sabse seedha tareeka?', 'n % 10', 'n // 10', 'n / 10', 'n ** 10', 'Modulo 10 se last digit milta hai; n // 10 last digit hata deta hai.'],
      ],
    },
    {
      id: 'm1l2', title: 'Conditions aur loops: flow control', mins: 12,
      def: 'Control flow decides which statements run and how many times: if/else branches on a condition, while repeats while a condition holds, and for iterates over a sequence.',
      lines: [
        '## if / elif / else',
        'Program ko decision lene ke liye **condition** chahiye jo True ya False deti hai. Python me indentation (4 spaces) hi code ka block batati hai. Conditions me `and`, `or`, `not` use hote hain aur comparison ke liye `==`, `!=`, `<`, `>`, `<=`, `>=`.',
        c(`
def grade(m):
    if m >= 90: return "A"
    elif m >= 75: return "B"
    elif m >= 50: return "C"
    else: return "F"
print(grade(92), grade(76), grade(30))`),
        o('A B F'),
        '## for loop',
        '`for` tab use karo jab pata ho ki kis cheez par ghoomna hai (list, string, range). `range(n)` 0 se n-1 tak deta hai, n khud nahi aata. Ye "off by one" error ka sabse common reason hai, isliye hamesha ek chhote example par check karo.',
        c(`
for i in range(3):          # 0, 1, 2
    print(i, end=" ")
print()
for i in range(2, 10, 3):   # start, stop, step
    print(i, end=" ")`),
        o('0 1 2 \n2 5 8 '),
        '## while loop',
        '`while` tab use karo jab nahi pata kitni baar chalega, bas ek condition tak chalana hai (jaise binary search me `lo <= hi`). Condition ko andar se badalna zaroori hai warna **infinite loop** ban jata hai.',
        c(`
n = 37
steps = 0
while n != 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    steps += 1
    if steps > 1000: break
print(steps)`),
        o('21'),
        '## break, continue aur nested loops',
        '`break` loop turant rok deta hai, `continue` sirf current round chhod kar agla shuru karta hai. Loop ke andar loop (**nested**) me total kaam multiply hota hai: bahar n baar aur andar n baar to andar ka code n x n = n squared baar chalega. Complexity ka pura dhancha yahi se banta hai.',
        c(`
count = 0
for i in range(4):
    for j in range(4):
        count += 1
print(count)`),
        o('16'),
        '## Loop likhne ka mental model',
        '1. **Kya repeat ho raha hai?** (har element par kaam, ya jab tak condition)',
        '2. **Kab rukna hai?** (end of data ya target mila)',
        '3. **Har round me kya badal raha hai?** (index, sum, pointer)',
        '4. **Loop ke baad answer kahan hai?** (variable jo accumulate kiya)',
        '> Tip: loop likhne ke baad ek chhote input (2-3 elements) par kagaz par dry run karo. 90% bugs yahin pakde jate hain.',
      ],
      quiz: [
        ['`range(2, 10, 3)` kaun se numbers deta hai?', '2, 5, 8', '2, 5, 8, 10', '3, 6, 9', '2, 3, 4', 'Start 2 se, step 3, stop 10 par ruk jata hai (10 shamil nahi): 2, 5, 8.'],
        ['`for i in range(4): for j in range(4): count += 1` ke baad count?', '16', '8', '4', '12', 'Bahar 4 baar, har baar andar 4 baar: 4 x 4 = 16.'],
        ['`while` loop me condition kabhi false na ho to kya hota hai?', 'Infinite loop', 'Loop ek baar chalta hai', 'Syntax error', 'Python khud rok deta hai', 'Condition ko badalne wala code na ho to loop kabhi nahi rukta.'],
        ['`continue` kya karta hai?', 'Current round chhod kar agla round shuru karta hai', 'Poora loop rok deta hai', 'Function se return karta hai', 'Program band karta hai', 'continue sirf us iteration ka baaki hissa skip karta hai.'],
        ['`range(5)` me last number kaun sa aata hai?', '4', '5', '6', '0', 'range stop value ko shamil nahi karta, isliye 0 se 4.'],
      ],
    },
    {
      id: 'm1l3', title: 'Functions, scope aur return', mins: 10,
      def: 'A function is a reusable named block of code that takes parameters and returns a value; variables created inside it live in its own local scope.',
      lines: [
        '## Function kyu',
        'Jab ek kaam baar-baar karna ho to usko ek naam de do. Isse code chhota, test karne layak aur samajhne layak ho jata hai. DSA me har algorithm ek function hi hota hai: input leta hai (parameters), kaam karta hai aur answer wapas deta hai (**return**).',
        c(`
def area(w, h=1):          # h ka default value 1
    return w * h

print(area(3, 4))
print(area(5))
print(area(h=2, w=6))      # naam se bhi bhej sakte ho`),
        o('12\n5\n12'),
        '## return vs print',
        'Sabse common galti: function me `print` kar dena aur sochna ki answer mil gaya. `print` sirf screen par dikhata hai, `return` value caller ko deta hai jise aage use kar sakte ho. Agar function me return nahi likha to wo `None` deta hai.',
        c(`
def bad(a, b):
    print(a + b)

def good(a, b):
    return a + b

x = bad(1, 2)      # screen par 3 dikhega, x = None
y = good(1, 2) * 10
print(x, y)`),
        o('3\nNone 30'),
        '## Scope: variable kahan dikhta hai',
        'Function ke andar bane variables sirf wahin dikhte hain (**local scope**). Bahar ke (**global**) variables ko andar se padh sakte ho par badalne ke liye `global` likhna padta hai. Achhi practice: global par mat nirbhar raho, jo chahiye wo parameter me bhejo.',
        c(`
total = 100
def f():
    total = 5          # naya local variable
    return total
print(f(), total)`),
        o('5 100'),
        '## Function call ka stack',
        'Jab ek function doosre ko call karta hai to Python ek **call stack** par naya frame rakhta hai jisme us call ke local variables hote hain. Function return hota hai to frame hat jata hai. Recursion (function ka khud ko call karna) isi stack par chalta hai, aur bahut gehri recursion par stack bhar jata hai (**RecursionError**).',
        g({ title: 'Call stack: f -> g -> h', n: [['m', 'main()', 0, 0, 'client'], ['f', 'f()', 1, 0, 'svc'], ['g', 'g()', 2, 0, 'svc'], ['h', 'h()', 3, 0, 'svc']], e: [['m', 'f', 'call'], ['f', 'g', 'call'], ['g', 'h', 'call']], note: 'h pehle khatam hota hai (return), phir g, phir f: last in, first out.' }),
        '## Chhote functions socho',
        'Ek function ek kaam kare. `is_prime(n)`, `reverse(s)`, `merge(a, b)` jaise chhote helper banao aur unhe jodkar bada algorithm likho. Interview me bhi helper functions likhna clean dikhta hai.',
      ],
      quiz: [
        ['`def f(a,b): print(a+b)` ke baad `x = f(1,2)` me x kya hoga?', 'None', '3', '0', 'Error', 'Function me return nahi hai to wo None return karta hai; print sirf screen par dikhata hai.'],
        ['Function ke andar bana variable kahan dikhta hai?', 'Sirf usi function me (local scope)', 'Poore program me', 'Sirf file ke top par', 'Kisi function me nahi', 'Local variable sirf apne function ke andar valid hota hai.'],
        ['Call stack kis order me functions ko khatam karta hai?', 'Last called pehle khatam (LIFO)', 'First called pehle khatam (FIFO)', 'Random', 'Alphabetical', 'Sabse andar wala call pehle return hota hai, ye stack ka LIFO behaviour hai.'],
        ['Bahut gehri recursion par kaun sa error aata hai?', 'RecursionError (stack overflow)', 'SyntaxError', 'ZeroDivisionError', 'KeyError', 'Har call ek frame lagata hai, limit paar hone par RecursionError aata hai.'],
        ['`def area(w, h=1)` me `area(5)` ka answer?', '5', '1', '6', 'Error', 'h ka default value 1 hai, isliye 5 * 1 = 5.'],
      ],
    },
    {
      id: 'm1l4', title: 'List, string, dict aur set: Python ke built-in tools', mins: 14,
      def: 'Python gives ready-made structures: list (ordered, mutable), tuple (ordered, immutable), dict (key-value hash map) and set (unique hash-based items); knowing their costs is the first step of DSA.',
      lines: [
        '## List: dynamic array',
        'List ordered hai aur index se access O(1) hota hai. End me `append` average O(1) hai. Beech me `insert` ya `pop(0)` O(n) hota hai kyunki baaki elements khiskane padte hain. `x in list` poori list scan karta hai: O(n).',
        c(`
a = [5, 3, 8]
a.append(1)          # O(1)
a.insert(0, 9)       # O(n)
print(a, a[2], a[-1], a[1:3], len(a))
a.sort()
print(a)`),
        o('[9, 5, 3, 8, 1] 3 1 [5, 3] 5\n[1, 3, 5, 8, 9]'),
        '## String',
        'String bhi characters ka sequence hai aur immutable hai. Isliye loop me `s += ch` baar-baar karna slow ho sakta hai (har baar naya string). Better: list me jama karke `"".join(parts)` karo.',
        c(`
s = "level"
print(s[0], s[-1], s[1:4], s[::-1])
print(s == s[::-1])          # palindrome check
print("a,b,c".split(","), "-".join(["x","y"]))
print(s.upper(), s.count("l"), s.find("v"))`),
        o('l l eve level\nTrue\n[\'a\', \'b\', \'c\'] x-y\nLEVEL 2 2'),
        '## Dict: hash map',
        'Dict me key se value O(1) average me milti hai. Frequency count, "ye pehle dekha tha kya", grouping jaise kaam dict se hote hain. Keys immutable honi chahiye (str, int, tuple).',
        c(`
cnt = {}
for ch in "banana":
    cnt[ch] = cnt.get(ch, 0) + 1
print(cnt)
print("a" in cnt, cnt.get("z", 0))
for k, v in cnt.items():
    print(k, v)`),
        o("{'b': 1, 'a': 3, 'n': 2}\nTrue 0\nb 1\na 3\nn 2"),
        '## Set: unique items',
        'Set me duplicates nahi hote aur `in` check O(1) average hota hai. Duplicate hatana, "pehle aaya kya" aur union/intersection ke liye perfect.',
        c(`
s = set([1, 2, 2, 3])
print(s, 2 in s, len(s))
print({1, 2, 3} & {2, 3, 4}, {1, 2} | {2, 5})`),
        o('{1, 2, 3} True 3\n{2, 3} {1, 2, 5}'),
        '## Tuple aur kuch useful tricks',
        '`tuple` list jaisa hai par immutable: dict ki key bana sakte ho. Swap ek line me: `a, b = b, a`. `enumerate` index aur value dono deta hai, `zip` do lists ko saath chalata hai, `sorted` nayi sorted list deta hai.',
        c(`
a, b = 1, 2
a, b = b, a
print(a, b)
for i, v in enumerate(["x", "y"]):
    print(i, v, end="; ")
print(list(zip([1, 2], ["a", "b"])))`),
        o("2 1\n0 x; 1 y; [(1, 'a'), (2, 'b')]"),
        '## Cost table (yaad kar lo)',
        '- list: index O(1), append O(1), insert/delete beech me O(n), search O(n).',
        '- dict/set: insert, delete, search O(1) average.',
        '- string: immutable, slicing O(k) naya string banata hai.',
        '> Ye table interview ka favourite hai: "isko dict me kyu rakha, list me kyu nahi?" ka jawab yahi cost hai.',
      ],
      quiz: [
        ['List me `x in lst` ki complexity?', 'O(n)', 'O(1)', 'O(log n)', 'O(n log n)', 'List sequential scan karti hai, isliye worst case poori list dekhni padti hai.'],
        ['Set me `x in s` ki average complexity?', 'O(1)', 'O(n)', 'O(log n)', 'O(n^2)', 'Set hash table par bana hai, isliye membership check average O(1) hai.'],
        ['`"level"[::-1]` ka output?', 'level', 'levle', 'leve', 'Error', 'Slice [::-1] string ko ulta karta hai; level palindrome hai.'],
        ['Dict ki key ke roop me kya use nahi ho sakta?', 'list', 'tuple', 'str', 'int', 'Keys hashable (immutable) honi chahiye; list mutable hai isliye key nahi ban sakti.'],
        ['List ke shuru me `insert(0, x)` kitna costly hai?', 'O(n)', 'O(1)', 'O(log n)', 'O(n^2)', 'Saare existing elements ek jagah aage khiskane padte hain.'],
        ['`cnt.get(ch, 0) + 1` me 0 kya karta hai?', 'Key na mile to default value', 'Index', 'Count reset', 'Error rokta hai', 'get(key, default) missing key par default deta hai, isse frequency count ek line me ho jata hai.'],
      ],
    },
    {
      id: 'm1l5', title: 'Problem solving ka tareeka: padho, socho, dry run karo', mins: 12,
      def: 'A reliable problem-solving routine is: understand the problem, work examples and edge cases, find a brute-force solution, optimise it, code it, then dry-run and analyse its complexity.',
      lines: [
        '## Sabse badi galti: seedha code likhna',
        'Beginners sawal padhte hi code likhna shuru kar dete hain aur beech me atak jate hain. Interviewer **soch** dekhna chahta hai, sirf code nahi. Ek fixed routine follow karo, aur har naya sawal usi par solve karo.',
        g({ title: 'Problem solving ke 7 steps', n: [['a', '1. Samjho|(restate)', 0, 0, 'client'], ['b', '2. Examples +|edge cases', 1, 0, 'svc'], ['c', '3. Brute force', 2, 0, 'svc'], ['d', '4. Optimise', 3, 0, 'lb'], ['e', '5. Code', 4, 0, 'svc'], ['f', '6. Dry run', 5, 0, 'cache'], ['h', '7. Complexity', 6, 0, 'db']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', ''], ['d', 'e', ''], ['e', 'f', ''], ['f', 'h', '']] }),
        '## Step 1: Samjho',
        'Sawal ko apne shabdon me wapas bolo. Pucho: input kya hai (type, size), output kya, constraints (n kitna bada), duplicates allowed? sorted hai? negative numbers? Interview me ye sawal poochna good sign hai.',
        '## Step 2: Examples aur edge cases',
        'Ek chhota example khud banao aur haath se solve karo. Phir edge cases socho: **khali input**, **ek element**, **sab same**, **sabse bada/chhota**, **negative**, **duplicates**. Zyada tar bugs yahin chhupe hote hain.',
        '## Step 3: Brute force',
        'Pehle sabse seedha, shayad slow, par correct tareeka batao. Isse tumhe ek working base milta hai aur interviewer ko dikhta hai ki tum problem samajhte ho. Fir bolo: "Iski complexity O(n^2) hai, ise behtar bana sakte hain."',
        '## Step 4: Optimise',
        'Pucho: kaun sa kaam baar-baar ho raha hai? Kya hash map se lookup O(1) ho sakta hai? Kya sort karne se two pointers lag sakte hain? Kya koi pattern (sliding window, stack, binary search) fit hota hai? Ye course ke baaki modules isi sawal ke jawab sikhate hain.',
        '## Ek poora example: Two Sum',
        '**Sawal:** array `nums` aur `target` diye hain. Do alag indices dhoondo jinke values ka sum target ho.',
        '**Brute force:** har pair check karo, O(n^2).',
        c(`
def two_sum_slow(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`),
        '**Optimise:** har number x ke liye hume `target - x` chahiye. Agar pehle dekhe numbers me wo mil jaye to jawab mil gaya. Dekhe hue numbers dict me rakho (value -> index).',
        c(`
def two_sum(nums, target):
    seen = {}                      # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []

print(two_sum([2, 7, 11, 15], 9))`),
        o('[0, 1]'),
        '## Dry run (table se)',
        'nums = [2, 7, 11, 15], target = 9.',
        '- i=0, x=2: need=7, seen khali hai, seen = {2: 0}.',
        '- i=1, x=7: need=2, seen me hai (index 0), return [0, 1].',
        '## Complexity',
        'Ek hi loop = O(n) time. Dict me n tak items = O(n) extra space. Brute force se time O(n^2) se O(n) hua, aur price extra memory ki di. Ye **time-space trade-off** DSA ka dil hai.',
        '> Interview tip: code likhne se pehle zor se bolo ki tum kya karne wale ho. Atak jao to examples par wapas jao.',
      ],
      quiz: [
        ['Interview me code likhne se pehle sabse pehle kya karna chahiye?', 'Sawal samajhna aur clarifying questions poochna', 'Seedha code likhna', 'Optimal solution ratta lagana', 'Complexity bolna', 'Sahi soch sahi sawal se shuru hoti hai: input, output, constraints aur edge cases pucho.'],
        ['Two Sum ka hash map wala solution kitni time complexity ka hai?', 'O(n)', 'O(n^2)', 'O(log n)', 'O(1)', 'Ek pass me har number par O(1) dict lookup, total O(n).'],
        ['Brute force pehle batane ka fayda?', 'Correct base milta hai aur approach clear hoti hai', 'Interviewer ko impress karne ke liye ye hamesha final answer hota hai', 'Isse complexity badh jati hai', 'Isse code nahi likhna padta', 'Pehle working solution, phir uska bottleneck dhoondh kar optimise karte hain.'],
        ['Kaun sa edge case nahi hai?', 'Input me bahut achha sorted data', 'Khali array', 'Sab elements same', 'Single element', 'Khali, single, aur duplicates classic edge cases hain.'],
        ['Hash map se time kam karne ki kimat kya hoti hai?', 'Extra space', 'Extra time', 'Accuracy', 'Readability', 'Time-space trade-off: lookup tez karne ke liye O(n) extra memory chahiye.'],
      ],
    },
  ],
};
