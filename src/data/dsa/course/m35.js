import { c, o } from '../h.js';
import { d } from '../../deep/h.js';

export default {
  id: 'm35',
  title: 'Language crash courses: Java, C++, C#, Go, JavaScript, TypeScript',
  blurb: 'DSA likhne ke liye har language me kya aana zaroori hai: boilerplate, collections, heap, comparator aur gotchas.',
  lessons: [
    {
      id: 'm35l1', title: 'Java for DSA', mins: 18,
      def: 'For DSA, Java needs a class with a main method, strongly typed collections from java.util (ArrayList, HashMap, HashSet, ArrayDeque, PriorityQueue), comparators for custom ordering, StringBuilder for string building, and awareness that int overflows silently at 2^31 - 1 and that strings and boxed integers must be compared with equals, not ==.',
      lines: [
        '## Java kyun',
        'Java interviews me bahut common hai (Android, enterprise, big tech). Static typing aur rich `java.util` library hai. Python se zyada **likhna** padta hai, par type errors compile time par pakde jaate hain. Ek hi language chun ke us me DSA karo: ye course Python me hai, aur ye lesson batata hai ki wahi cheezein Java me kaise likhte hain.',
        '## Boilerplate',
        c(`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = 5;
        long big = 1L << 40;
        double avg = 7 / 2.0;
        String s = "hello";
        System.out.println(n + " " + big + " " + avg + " " + s.length());
    }
}`),
        o('5 1099511627776 3.5 5'),
        'File ka naam `Main.java`. Interview platforms (LeetCode) me sirf ek `class Solution` ka method likhna hota hai, `main` nahi.',
        '## Types aur overflow',
        d(`
byte 8-bit | short 16 | int 32 | long 64 | float 32 | double 64 | char 16 (unsigned) | boolean
int range: -2,147,483,648 .. 2,147,483,647  (-2^31 .. 2^31 - 1)
Integer.MAX_VALUE + 1  ->  -2147483648   (chup-chap wrap, error nahi)
Integer.MAX_VALUE, Integer.MIN_VALUE, Long.MAX_VALUE constants
`),
        c(`
int x = Integer.MAX_VALUE;
System.out.println(x + 1);
long y = (long) x + 1;
System.out.println(y);
int lo = 0, hi = 2000000000;
int mid = lo + (hi - lo) / 2;
System.out.println(mid);
System.out.println(-7 / 2 + " " + (-7 % 3) + " " + Math.floorMod(-7, 3));`),
        o('-2147483648'),
        o('2147483648'),
        o('1000000000'),
        o('-3 -1 2'),
        'Do baatein: sum/product bada ho sakta ho to `long` lo, aur `(lo + hi) / 2` ki jagah `lo + (hi - lo) / 2` likho. Division zero ki taraf round hota hai (`-7 / 2 = -3`), aur `%` negative de sakta hai; hamesha non-negative chahiye to `Math.floorMod`.',
        '## Python se Java ka naqsha',
        d(`
Python                     Java
-------------------------  ----------------------------------------------
list                       ArrayList<Integer>  /  int[] (fixed size)
dict                       HashMap<K, V>       (sorted: TreeMap)
set                        HashSet<T>          (sorted: TreeSet)
deque                      ArrayDeque<T>       (stack bhi, queue bhi)
heapq (min-heap)           PriorityQueue<T>    (default min-heap)
list.append(x)             list.add(x)
len(a)                     a.length (array) / list.size() / s.length()
a[i]                       a[i] (array) / list.get(i)
d.get(k, 0)                map.getOrDefault(k, 0)
d[k] += 1                  map.merge(k, 1, Integer::sum)
sorted(a)                  Arrays.sort(a) (in-place) / Collections.sort(list)
"".join(parts)             StringBuilder sb; sb.append(...); sb.toString()
`),
        '## Worked example: Two Sum',
        c(`
import java.util.*;

public class Main {
    static int[] twoSum(int[] a, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < a.length; i++) {
            int need = target - a[i];
            if (seen.containsKey(need)) {
                return new int[]{seen.get(need), i};
            }
            seen.put(a[i], i);
        }
        return new int[]{};
    }
    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));
    }
}`),
        o('[0, 1]'),
        '## Frequency count aur custom sort',
        c(`
Map<Character, Integer> freq = new HashMap<>();
for (char ch : "banana".toCharArray()) {
    freq.merge(ch, 1, Integer::sum);
}
List<Map.Entry<Character, Integer>> list = new ArrayList<>(freq.entrySet());
list.sort((x, y) -> Integer.compare(y.getValue(), x.getValue()));
StringBuilder sb = new StringBuilder();
for (Map.Entry<Character, Integer> e : list) {
    sb.append(e.getKey()).append(":").append(e.getValue()).append(" ");
}
System.out.println(sb.toString().trim());`),
        o('a:3 n:2 b:1'),
        'Comparator me `y - x` mat likho (bade values par overflow ho sakta hai). `Integer.compare(y, x)` safe hai. 2D array sort: `Arrays.sort(intervals, (p, q) -> Integer.compare(p[0], q[0]));`.',
        '## Heap, stack aur queue',
        c(`
PriorityQueue<Integer> minH = new PriorityQueue<>();
PriorityQueue<Integer> maxH = new PriorityQueue<>(Collections.reverseOrder());
for (int v : new int[]{5, 1, 9}) {
    minH.add(v);
    maxH.add(v);
}
System.out.println(minH.poll() + " " + maxH.poll());
Deque<Integer> dq = new ArrayDeque<>();
dq.push(1);
dq.push(2);
System.out.println(dq.pop());
Deque<Integer> queue = new ArrayDeque<>();
queue.offer(1);
queue.offer(2);
System.out.println(queue.poll());`),
        o('1 9'),
        o('2'),
        o('1'),
        '`Stack` class purani hai; `ArrayDeque` use karo (stack: `push/pop`, queue: `offer/poll`). `PriorityQueue` me `add/poll` `O(log n)`, `peek` `O(1)`. Pair par heap: `new PriorityQueue<>((p, q) -> p[0] - q[0])` (chhote numbers ke liye; bade ke liye `Integer.compare`).',
        '## Linked list aur tree node',
        c(`
class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}
class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int val) { this.val = val; }
}`),
        '## Strings',
        c(`
String s = "banana";
System.out.println(s.charAt(1) + " " + s.substring(1, 4) + " " + s.indexOf("nan"));
System.out.println(s.equals("banana") + " " + new String("banana").equals(s));
char c = 'a';
System.out.println((char) (c + 2) + " " + (c - 'a'));
int[] count = new int[26];
for (char ch : s.toCharArray()) count[ch - 'a']++;
System.out.println(count[0] + " " + count[1] + " " + count[13]);`),
        o('a ana 2'),
        o('true true'),
        o('c 0'),
        o('3 1 2'),
        '`String` immutable hai: loop me `s += x` `O(n^2)`; `StringBuilder` use karo. **Strings ko `==` se compare mat karo**, `.equals` use karo.',
        '## Common Java galtiyan',
        '- `int` overflow (sum, product, mid). `long` ya `Math.addExact`.',
        '- `==` se strings aur `Integer` compare karna (`Integer a = 1000, b = 1000; a == b` false; `-128..127` cache hone ki wajah se chhote par true).',
        '- `list.remove(int index)` vs `list.remove(Object o)`: `List<Integer>` par `remove(1)` index 1 hatata hai, value 1 nahi (`remove(Integer.valueOf(1))`).',
        '- Array par `.length`, list par `.size()`, string par `.length()`.',
        '- `int[]` ko directly `Arrays.asList` me daalna (wo `List<int[]>` ban jaata hai, `Integer[]` chahiye).',
        '- Comparator me `a - b` (overflow).',
        '- `HashMap` ka iteration order guaranteed nahi; order chahiye to `LinkedHashMap` ya `TreeMap`.',
      ],
      quiz: [
        ['Integer.MAX_VALUE + 1 Java me?', '-2147483648 (wrap)', 'Exception', '2147483648', '0', 'int chup-chap overflow hota hai.'],
        ['Java me strings compare kaise karte hain?', '.equals()', '==', '<', 'is', '== reference compare karta hai.'],
        ['Java me default PriorityQueue kaisa hai?', 'Min-heap', 'Max-heap', 'Sorted list', 'Stack', 'Max ke liye Collections.reverseOrder().'],
        ['Stack/queue ke liye recommended class?', 'ArrayDeque', 'Stack', 'Vector', 'LinkedHashSet', 'Fast aur modern.'],
        ['mid nikalne ka safe tareeka?', 'lo + (hi - lo) / 2', '(lo + hi) / 2 hamesha', 'lo * hi / 2', 'hi - lo', 'Overflow se bachata hai.'],
        ['-7 % 3 Java me?', '-1', '2', '1', '-2', 'Remainder dividend ka sign rakhta hai.'],
        ['Python dict ka Java equivalent?', 'HashMap', 'ArrayList', 'ArrayDeque', 'TreeSet', 'Key-value, average O(1).'],
      ],
    },
    {
      id: 'm35l2', title: 'C++ for DSA', mins: 19,
      def: 'C++ is the most common language for competitive programming because the STL provides vector, unordered_map, set, priority_queue and algorithms like sort and lower_bound with excellent speed; DSA code needs the standard includes and fast IO, careful use of long long to avoid signed overflow, references to avoid copies, and awareness of unsigned size() arithmetic.',
      lines: [
        '## C++ kyun',
        'Sabse tez aur competitive programming ki pasand. **STL** (Standard Template Library) me almost har data structure ready hai. Python se alag: type declare karna padta hai, memory aur references ka dhyaan, aur overflow undefined behaviour hota hai.',
        '## Boilerplate',
        c(`
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n = 5;
    long long big = 1LL << 40;
    double avg = 7 / 2.0;
    string s = "hello";
    cout << n << " " << big << " " << avg << " " << s.size() << endl;
    return 0;
}`),
        o('5 1099511627776 3.5 5'),
        '`bits/stdc++.h` sab standard headers ek saath (GCC par). `sync_with_stdio(false)` aur `cin.tie(nullptr)` input/output tez karte hain (bade input par zaroori).',
        '## Types aur overflow',
        d(`
int       32-bit   (~ +-2.1 x 10^9)
long long 64-bit   (~ +-9.2 x 10^18)   <- sum/product ke liye default lo
size_t / s.size()   UNSIGNED  (negative nahi ho sakta!)
Signed overflow = UNDEFINED BEHAVIOUR (Java ki tarah chup-chap wrap ki guarantee nahi)
`),
        c(`
long long a = 1000000, b = 1000000;
cout << a * b << endl;
int x = 1000000;
cout << (long long)x * x << endl;
cout << -7 / 2 << " " << -7 % 3 << endl;
vector<int> empty;
cout << (int)empty.size() - 1 << endl;`),
        o('1000000000000'),
        o('1000000000000'),
        o('-3 -1'),
        o('-1'),
        '`empty.size() - 1` bina cast ke `unsigned` me wrap ho kar bahut bada number ban jata hai. Isliye `(int)v.size() - 1`.',
        '## Python se C++ ka naqsha',
        d(`
Python                     C++ (STL)
-------------------------  -----------------------------------------------
list                       vector<int>
dict                       unordered_map<K, V>  (sorted: map<K, V>)
set                        unordered_set<T>     (sorted: set<T>)
deque                      deque<T>
queue / stack              queue<T> / stack<T>
heapq (min)                priority_queue<T, vector<T>, greater<T>>
heap (max, default)        priority_queue<T>
sorted(a)                  sort(a.begin(), a.end())
bisect_left / right        lower_bound / upper_bound
a[::-1]                    reverse(a.begin(), a.end())
max / min                  *max_element(...), max(a, b)
`),
        'Dhyan: C++ ka `priority_queue` **default max-heap** hai (Python/Java ka ulta).',
        '## Worked example: Two Sum',
        c(`
#include <bits/stdc++.h>
using namespace std;

vector<int> twoSum(vector<int>& a, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)a.size(); i++) {
        int need = target - a[i];
        auto it = seen.find(need);
        if (it != seen.end()) return {it->second, i};
        seen[a[i]] = i;
    }
    return {};
}

int main() {
    vector<int> a = {2, 7, 11, 15};
    vector<int> r = twoSum(a, 9);
    cout << r[0] << " " << r[1] << endl;
    return 0;
}`),
        o('0 1'),
        '`vector<int>& a` **reference** hai: copy nahi hota. Bina `&` ke poora vector copy hota hai (`O(n)`) har function call par.',
        '## Frequency count aur custom sort',
        c(`
map<char, int> freq;
for (char ch : string("banana")) freq[ch]++;
vector<pair<char, int>> v(freq.begin(), freq.end());
sort(v.begin(), v.end(), [](const pair<char, int>& x, const pair<char, int>& y) {
    return x.second > y.second;
});
for (auto& p : v) cout << p.first << ":" << p.second << " ";
cout << endl;`),
        o('a:3 n:2 b:1'),
        '`freq[ch]++` missing key ko 0 se bana deta hai. Lambda comparator `sort` ko custom order deta hai. 2D intervals: `sort(iv.begin(), iv.end());` vector ko lexicographic sort karta hai (pehle start).',
        '## Heap, stack aur queue',
        c(`
priority_queue<int> maxH;
priority_queue<int, vector<int>, greater<int>> minH;
for (int v : {5, 1, 9}) {
    maxH.push(v);
    minH.push(v);
}
cout << maxH.top() << " " << minH.top() << endl;
stack<int> st;
st.push(1);
st.push(2);
cout << st.top() << endl;
queue<int> q;
q.push(1);
q.push(2);
cout << q.front() << endl;
vector<int> sorted_v = {1, 3, 3, 5};
cout << (lower_bound(sorted_v.begin(), sorted_v.end(), 3) - sorted_v.begin()) << " ";
cout << (upper_bound(sorted_v.begin(), sorted_v.end(), 3) - sorted_v.begin()) << endl;`),
        o('9 1'),
        o('2'),
        o('1'),
        o('1 3'),
        '`pop()` value return **nahi** karta (sirf hatata hai); pehle `top()/front()` lo, phir `pop()`. Pair par min-heap: `priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>>`.',
        '## Linked list aur tree node',
        c(`
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};
struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};`),
        'Pointer (`*`) aur `->` se access. Interview me aksar `nullptr` check karna padta hai. `new` se banaye node ko `delete` karna chahiye (competitive me aksar chhod dete hain).',
        '## 2D vector aur graph',
        c(`
int n = 4;
vector<vector<int>> graph(n);
graph[0].push_back(1);
graph[0].push_back(2);
vector<vector<int>> dp(3, vector<int>(4, 0));
cout << graph[0].size() << " " << dp.size() << " " << dp[0].size() << endl;`),
        o('2 3 4'),
        '## Common C++ galtiyan',
        '- `int` overflow (UB). Product/sum ke liye `long long`, aur multiply se pehle cast (`(long long)a * b`).',
        '- `v.size() - 1` jab `v` khaali ho (unsigned wrap).',
        '- Function ko vector value se dena (copy), `const vector<int>&` use karo.',
        '- `unordered_map` ko custom type key banana (hash chahiye) ya adversarial inputs par slow hona. `map` safe `O(log n)`.',
        '- `map[key]` se missing key bina chahe insert ho jata hai.',
        '- Out-of-range index par crash/garbage (`.at(i)` exception deta hai, `[]` nahi).',
        '- `priority_queue` default max-heap bhool jana.',
      ],
      quiz: [
        ['C++ priority_queue default?', 'Max-heap', 'Min-heap', 'Sorted vector', 'Queue', 'Min ke liye greater<int> chahiye.'],
        ['v.size() ka type?', 'Unsigned (size_t)', 'int', 'long long', 'char', 'Isliye v.size() - 1 khaali par wrap.'],
        ['Signed int overflow C++ me?', 'Undefined behaviour', 'Hamesha wrap', 'Exception', 'Compile error', 'Standard guarantee nahi deta.'],
        ['Function ko vector bina & ke dene par?', 'Poori copy banti hai', 'Reference jaata hai', 'Move hota hai', 'Error', 'Large input par slow.'],
        ['lower_bound kya deta hai?', 'Pehla element >= value ka iterator', 'Pehla element > value', 'Count', 'Max', 'upper_bound pehla > value deta hai.'],
        ['Python dict ka sorted C++ equivalent?', 'map', 'vector', 'stack', 'queue', 'Red-black tree, O(log n).'],
        ['cin ko tez karne ke liye?', 'sync_with_stdio(false); cin.tie(nullptr)', 'Kuch nahi', 'endl lagana', 'printf hata dena', 'Bade input par zaroori.'],
      ],
    },
    {
      id: 'm35l3', title: 'C# for DSA', mins: 17,
      def: 'C# for DSA uses System.Collections.Generic types (List, Dictionary, HashSet, Stack, Queue, PriorityQueue), LINQ and lambdas for sorting and transformation, TryGetValue for safe dictionary lookup, StringBuilder for repeated string building, and has silent int overflow by default unless a checked context is used.',
      lines: [
        '## C# kyun',
        '.NET, Unity (games) aur enterprise me. Java se milti-julti, par thodi zyada concise (properties, lambdas, LINQ, `var`). Interviews me dhyaan: generic collections aur `Dictionary` ka safe access.',
        '## Boilerplate',
        c(`
using System;
using System.Collections.Generic;

class Program
{
    static void Main()
    {
        int n = 5;
        long big = 1L << 40;
        double avg = 7 / 2.0;
        string s = "hello";
        Console.WriteLine(n + " " + big + " " + avg + " " + s.Length);
    }
}`),
        o('5 1099511627776 3.5 5'),
        '`using System.Linq;` bhi aksar chahiye (sorting, `ToList`, `Sum`). Top-level statements (.NET 6+) me `Main` likhna zaroori nahi, par interview me class/method wala roop hi chalta hai.',
        '## Types aur overflow',
        c(`
int x = int.MaxValue;
Console.WriteLine(x + 1);
Console.WriteLine(checked(0));
long y = (long)x + 1;
Console.WriteLine(y);
Console.WriteLine(-7 / 2 + " " + (-7 % 3));`),
        o('-2147483648'),
        o('0'),
        o('2147483648'),
        o('-3 -1'),
        'Default me `int` overflow **chup-chap wrap** hota hai (`unchecked`). `checked(a + b)` overflow par `OverflowException` fenkta hai. `long` lo jab `10^9` se upar ki sum/product ho sakti hai.',
        '## Python se C# ka naqsha',
        d(`
Python                     C#
-------------------------  ------------------------------------------------
list                       List<int>  /  int[]
dict                       Dictionary<K, V>   (sorted: SortedDictionary)
set                        HashSet<T>         (sorted: SortedSet<T>)
deque / queue              Queue<T>   (dono sire: LinkedList<T>)
stack                      Stack<T>
heapq (min)                PriorityQueue<TElement, TPriority>  (.NET 6+)
len(a)                     a.Length (array) / list.Count
d.get(k, 0)                dict.GetValueOrDefault(k, 0)
sorted(a)                  Array.Sort(a) / list.Sort() / LINQ OrderBy
"".join(parts)             string.Join("", parts) / StringBuilder
`),
        '## Worked example: Two Sum',
        c(`
using System;
using System.Collections.Generic;

class Program
{
    static int[] TwoSum(int[] a, int target)
    {
        var seen = new Dictionary<int, int>();
        for (int i = 0; i < a.Length; i++)
        {
            int need = target - a[i];
            if (seen.TryGetValue(need, out int j))
            {
                return new[] { j, i };
            }
            seen[a[i]] = i;
        }
        return new int[0];
    }

    static void Main()
    {
        Console.WriteLine(string.Join(",", TwoSum(new[] { 2, 7, 11, 15 }, 9)));
    }
}`),
        o('0,1'),
        '`dict[key]` missing key par `KeyNotFoundException` deta hai. Isliye `TryGetValue` ya `ContainsKey`/`GetValueOrDefault` use karo.',
        '## Frequency count aur custom sort',
        c(`
var freq = new Dictionary<char, int>();
foreach (char ch in "banana")
{
    freq[ch] = freq.GetValueOrDefault(ch) + 1;
}
var list = new List<KeyValuePair<char, int>>(freq);
list.Sort((x, y) => y.Value.CompareTo(x.Value));
foreach (var e in list)
{
    Console.Write(e.Key + ":" + e.Value + " ");
}
Console.WriteLine();`),
        o('a:3 n:2 b:1 '),
        '`List.Sort` **unstable** hai (barabar elements ka order badal sakta hai). Stable sort chahiye to LINQ `OrderBy` (stable) use karo: `freq.OrderByDescending(e => e.Value)`. Comparison me `CompareTo` (ya `Comparer<T>`), `-` nahi.',
        '## Heap, stack aur queue',
        c(`
var minH = new PriorityQueue<int, int>();
foreach (int v in new[] { 5, 1, 9 })
{
    minH.Enqueue(v, v);
}
Console.WriteLine(minH.Dequeue());
var maxH = new PriorityQueue<int, int>();
foreach (int v in new[] { 5, 1, 9 })
{
    maxH.Enqueue(v, -v);
}
Console.WriteLine(maxH.Dequeue());
var st = new Stack<int>();
st.Push(1);
st.Push(2);
Console.WriteLine(st.Pop());
var q = new Queue<int>();
q.Enqueue(1);
q.Enqueue(2);
Console.WriteLine(q.Dequeue());`),
        o('1'),
        o('9'),
        o('2'),
        o('1'),
        '`PriorityQueue<TElement, TPriority>` **min-heap** hai **priority** par. Max ke liye priority negative ya custom `Comparer<int>.Create((a, b) => b.CompareTo(a))` do. Ye .NET 6 se hai; purane version me khud heap likhna padta hai.',
        '## Linked list aur tree node',
        c(`
public class ListNode
{
    public int val;
    public ListNode next;
    public ListNode(int val = 0, ListNode next = null)
    {
        this.val = val;
        this.next = next;
    }
}
public class TreeNode
{
    public int val;
    public TreeNode left, right;
    public TreeNode(int val = 0) { this.val = val; }
}`),
        '## Strings aur arrays',
        c(`
string s = "banana";
Console.WriteLine(s[1] + " " + s.Substring(1, 3) + " " + s.IndexOf("nan"));
var sb = new System.Text.StringBuilder();
for (int i = 0; i < 3; i++) sb.Append(i);
Console.WriteLine(sb.ToString());
int[] count = new int[26];
foreach (char ch in s) count[ch - 'a']++;
Console.WriteLine(count[0] + " " + count[13]);
var grid = new int[3, 4];
Console.WriteLine(grid.GetLength(0) + " " + grid.GetLength(1));`),
        o('a ana 2'),
        o('012'),
        o('3 2'),
        o('3 4'),
        'Strings `==` se value-compare hoti hain (Java se alag). `int[,]` rectangular 2D array hai, `int[][]` jagged (array of arrays) hai; DSA me aksar jagged ya `List<List<int>>`.',
        '## Common C# galtiyan',
        '- `dict[key]` missing key par exception (`TryGetValue` use karo).',
        '- `List.Sort` ko stable maan lena.',
        '- `int` overflow chup-chap (`long` ya `checked`).',
        '- `string +=` loop me `O(n^2)` (`StringBuilder`).',
        '- `PriorityQueue` ko max-heap maan lena; ye min-heap hai.',
        '- `list.Count` aur `array.Length` ka fark, aur `string.Length`.',
        '- `Queue` me `Peek/Dequeue` khaali par exception.',
      ],
      quiz: [
        ['C# PriorityQueue default order?', 'Min-heap (priority chhota pehle)', 'Max-heap', 'FIFO', 'Random', 'Max ke liye negative priority.'],
        ['Dictionary me missing key par dict[key]?', 'KeyNotFoundException', 'null deta hai', '0 deta hai', 'Auto insert', 'TryGetValue use karo.'],
        ['int overflow C# me default?', 'Chup-chap wrap', 'Exception', 'Compile error', 'Long ban jata hai', 'checked context me exception.'],
        ['List.Sort stable hai?', 'Nahi', 'Haan', 'Sirf ints par', 'Sirf strings par', 'Stable ke liye LINQ OrderBy.'],
        ['List ki lambai?', 'Count', 'Length', 'Size()', 'len', 'Array par Length, List par Count.'],
        ['String loop me jodne ka sahi tareeka?', 'StringBuilder', 's += x', 'Array', 'Dictionary', 'Immutable string copy se bachne ko.'],
        ['C# me strings ka ==?', 'Value compare karta hai', 'Reference compare', 'Error', 'Hamesha false', 'Java se alag.'],
      ],
    },
    {
      id: 'm35l4', title: 'Go for DSA', mins: 17,
      def: 'Go for DSA relies on slices and maps as the main data structures, a single for loop construct, explicit error-free type conversions, the sort and container/heap packages (heap needs an interface with Len, Less, Swap, Push, Pop), and requires care with slice aliasing, nil maps, unused variables or imports (compile errors), and 64-bit int.',
      lines: [
        '## Go kyun',
        'Simple, compile hone me tez, concurrency ke liye mashhoor (cloud, backend). Interviews me kam hai par kuch companies me chalta hai. Language chhoti hai, par **generic data structures kam** hain: heap ke liye interface likhna padta hai, aur `Set` nahi hota (map se banate hain).',
        '## Boilerplate',
        c(`
package main

import "fmt"

func main() {
    n := 5
    var big int64 = 1 << 40
    avg := 7 / 2.0
    s := "hello"
    fmt.Println(n, big, avg, len(s))
}`),
        o('5 1099511627776 3.5 5'),
        'Go me **unused variable ya unused import compile error** hai. `:=` se declare+assign. `for` hi ek loop hai (`while` ki jagah `for cond {}`).',
        '## Types',
        d(`
int        platform ke hisaab se 64-bit (64-bit machine par) | int32, int64, uint, ...
float64    default decimal | string immutable bytes | rune = Unicode code point (int32) | byte = uint8
math.MaxInt64, math.MinInt64, math.MaxInt32 (package "math")
Integer overflow wrap hota hai (error nahi); divide: -7 / 2 = -3, -7 % 3 = -1
`),
        '## Python se Go ka naqsha',
        d(`
Python                     Go
-------------------------  ---------------------------------------------
list                       slice []int  (append se badhta hai)
dict                       map[K]V
set                        map[T]bool  ya  map[T]struct{}
deque / queue              slice + head index (q = q[1:])
stack                      slice (append / s = s[:len(s)-1])
heapq                      container/heap (interface likhna padta hai)
sorted(a)                  sort.Ints(a)  /  sort.Slice(a, less)
"".join(parts)             strings.Join(parts, "") / strings.Builder
len(a)                     len(a)
`),
        '## Worked example: Two Sum',
        c(`
package main

import "fmt"

func twoSum(a []int, target int) []int {
    seen := make(map[int]int)
    for i, x := range a {
        if j, ok := seen[target-x]; ok {
            return []int{j, i}
        }
        seen[x] = i
    }
    return nil
}

func main() {
    fmt.Println(twoSum([]int{2, 7, 11, 15}, 9))
}`),
        o('[0 1]'),
        '`value, ok := m[key]` pattern se missing key pata chalti hai. Missing key par seedha `m[key]` zero value (`0`) deta hai.',
        '## Frequency count aur custom sort',
        c(`
freq := map[rune]int{}
for _, ch := range "banana" {
    freq[ch]++
}
keys := make([]rune, 0, len(freq))
for k := range freq {
    keys = append(keys, k)
}
sort.Slice(keys, func(i, j int) bool {
    return freq[keys[i]] > freq[keys[j]]
})
for _, k := range keys {
    fmt.Printf("%c:%d ", k, freq[k])
}
fmt.Println()`),
        o('a:3 n:2 b:1 '),
        '`map` ka iteration order **random** hota hai, isliye keys nikaal ke sort karte hain. Is snippet ke liye `import ("fmt"; "sort")` chahiye. `sort.Slice` stable nahi hai (`sort.SliceStable` stable hai).',
        '## Heap (container/heap)',
        c(`
import "container/heap"

type IntHeap []int

func (h IntHeap) Len() int           { return len(h) }
func (h IntHeap) Less(i, j int) bool { return h[i] < h[j] }
func (h IntHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *IntHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *IntHeap) Pop() any {
    old := *h
    n := len(old)
    x := old[n-1]
    *h = old[:n-1]
    return x
}

func main() {
    h := &IntHeap{5, 1, 9}
    heap.Init(h)
    heap.Push(h, 0)
    fmt.Println(heap.Pop(h), heap.Pop(h))
}`),
        o('0 1'),
        'Min-heap ke liye `Less` me `<`; max-heap ke liye `>`. `heap.Push/Pop` use karo (seedha `h.Push` nahi). `any` Go 1.18+ me `interface{}` ka naya naam.',
        '## Stack aur queue (slice se)',
        c(`
stack := []int{}
stack = append(stack, 1)
stack = append(stack, 2)
top := stack[len(stack)-1]
stack = stack[:len(stack)-1]
fmt.Println(top, len(stack))

queue := []int{1, 2, 3}
front := queue[0]
queue = queue[1:]
fmt.Println(front, len(queue))`),
        o('2 1'),
        o('1 2'),
        'Queue me `queue[1:]` naya slice header banata hai (`O(1)`), par purani memory tab tak rehti hai jab tak poora slice free na ho. Bahut lambe BFS me ye theek hai.',
        '## Linked list aur tree node',
        c(`
type ListNode struct {
    Val  int
    Next *ListNode
}

type TreeNode struct {
    Val   int
    Left  *TreeNode
    Right *TreeNode
}`),
        '## 2D slice',
        c(`
dp := make([][]int, 3)
for i := range dp {
    dp[i] = make([]int, 4)
}
fmt.Println(len(dp), len(dp[0]))`),
        o('3 4'),
        '2D ke liye har row alag `make` karni padti hai.',
        '## Common Go galtiyan',
        '- **Slice aliasing:** `b := a[:2]` aur `a` ek hi backing array share karte hain. `append` kabhi doosre ko bhi badal deta hai. Copy chahiye to `copy(dst, src)` ya `append([]int(nil), a...)`.',
        '- **nil map** me likhna panic hai (`var m map[int]int; m[1] = 2`). `make(map[int]int)` karo.',
        '- Unused variable/import compile error.',
        '- `string` ko index karne par byte milti hai, rune nahi (Unicode ke liye `[]rune(s)`).',
        '- Map iteration order random.',
        '- Recursion me closure: `var dfs func(int)` pehle declare karke phir assign karna padta hai.',
        '- `for i := range n` (Go 1.22+) aur purane version me `for i := 0; i < n; i++`.',
      ],
      quiz: [
        ['Go me while loop?', 'for condition { }', 'while', 'loop', 'repeat', 'Sirf for hai.'],
        ['Go me heap ke liye kya chahiye?', 'container/heap ka interface (Len, Less, Swap, Push, Pop)', 'Built-in heap type', 'Sirf sort', 'Kuch nahi', 'Khud type bana ke methods likhte hain.'],
        ['nil map me likhne par?', 'Panic', 'Auto banta hai', '0 return', 'Compile error', 'make se banana padta hai.'],
        ['Map iteration order?', 'Random', 'Sorted', 'Insertion order', 'Reverse', 'Isliye keys sort karte hain.'],
        ['Unused variable Go me?', 'Compile error', 'Warning', 'Chalta hai', 'Runtime error', 'Go strict hai.'],
        ['Set Go me kaise?', 'map[T]bool / map[T]struct{}', 'set[T]', 'HashSet', 'Built-in set', 'Built-in set nahi hota.'],
        ['Slice aliasing ka matlab?', 'Do slices same backing array share kar sakte hain', 'Slice copy hota hai', 'Slice immutable hai', 'Slice fixed size', 'Isliye copy chahiye to explicit copy.'],
      ],
    },
    {
      id: 'm35l5', title: 'JavaScript for DSA', mins: 17,
      def: 'JavaScript for DSA uses arrays as lists, stacks and (with an index pointer) queues, Map and Set for hashing, a hand-written heap because the language has none, and requires knowing that Array.sort without a comparator sorts as strings, that numbers are 64-bit floats (safe integers up to 2^53 - 1, BigInt beyond), and that Array(n).fill([]) shares one reference.',
      lines: [
        '## JavaScript kyun',
        'Frontend/full-stack interviews me aur browser-based coding rounds me. Syntax simple, par **kuch gotchas** hain (sort, number precision, reference sharing). Built-in **heap nahi hai** (khud likhna padta hai).',
        '## Boilerplate aur types',
        c(`
const n = 5;
let big = 2 ** 40;
const avg = 7 / 2;
const s = "hello";
console.log(n, big, avg, s.length);
console.log(Number.MAX_SAFE_INTEGER);
console.log(9007199254740993n, 2 ** 53 === 2 ** 53 + 1);`),
        o('5 1099511627776 3.5 5'),
        o('9007199254740991'),
        o('9007199254740993n true'),
        'Saare numbers `double` hain. `2^53 - 1` tak integers safe. Usse bade (jaise factorial, big product) ke liye `BigInt` (`123n`), jo `Number` ke saath mix nahi hota. `/` integer division nahi karta: `Math.floor(a / b)` ya `(a / b) | 0` (32-bit ke andar).',
        '## Gotcha 1: sort() default string hai',
        c(`
console.log([10, 2, 1].sort());
console.log([10, 2, 1].sort((a, b) => a - b));
console.log((-7) % 3, Math.floor(-7 / 2), Math.trunc(-7 / 2));`),
        o('[ 1, 10, 2 ]'),
        o('[ 1, 2, 10 ]'),
        o('-1 -4 -3'),
        '`sort()` bina comparator ke elements ko **string** maan ke sort karta hai (`10` < `2`). Hamesha `(a, b) => a - b`. `%` negative de sakta hai. `Math.floor` aur `Math.trunc` negative par alag hain.',
        '## Gotcha 2: Array(n).fill([]) same reference',
        c(`
const bad = Array(3).fill([]);
bad[0].push(1);
console.log(JSON.stringify(bad));
const good = Array.from({ length: 3 }, () => []);
good[0].push(1);
console.log(JSON.stringify(good));
const grid = Array.from({ length: 2 }, () => Array(3).fill(0));
console.log(JSON.stringify(grid));`),
        o('[[1],[1],[1]]'),
        o('[[1],[],[]]'),
        o('[[0,0,0],[0,0,0]]'),
        'Graph adjacency list ya 2D DP banate waqt yehi galti sabse zyada hoti hai. Har row ke liye **alag** array (`Array.from` ya loop).',
        '## Python se JS ka naqsha',
        d(`
Python                     JavaScript
-------------------------  ---------------------------------------------
list                       Array
dict                       Map (ya plain object, par Map behtar)
set                        Set
deque / queue              Array + head index (shift() O(n))
stack                      Array push / pop
heapq                      khud likho (MinHeap class) ya library
sorted(a)                  [...a].sort((x, y) => x - y)  (a.sort in-place)
a[::-1]                    [...a].reverse()
len(a)                     a.length
"".join(parts)             parts.join("")
`),
        '## Worked example: Two Sum',
        c(`
function twoSum(a, target) {
  const seen = new Map();
  for (let i = 0; i < a.length; i++) {
    const need = target - a[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(a[i], i);
  }
  return [];
}
console.log(twoSum([2, 7, 11, 15], 9));`),
        o('[ 0, 1 ]'),
        '## Frequency count aur sort',
        c(`
const freq = {};
for (const ch of "banana") freq[ch] = (freq[ch] || 0) + 1;
const sorted = Object.entries(freq).sort((x, y) => y[1] - x[1]);
console.log(sorted.map(e => e[0] + ":" + e[1]).join(" "));
const m = new Map();
m.set("a", 1);
m.set("b", (m.get("b") ?? 0) + 1);
console.log(m.size, [...m.keys()].join());
const st = new Set([1, 2, 2, 3]);
console.log(st.size);`),
        o('a:3 n:2 b:1'),
        o('2 a,b'),
        o('3'),
        '`Map` keys kisi bhi type ki ho sakti hain aur insertion order yaad rakhta hai. Plain object me keys string ban jaati hain (number keys alag order me aati hain).',
        '## Heap khud likho',
        c(`
class MinHeap {
  constructor(cmp = (a, b) => a - b) {
    this.a = [];
    this.cmp = cmp;
  }
  size() { return this.a.length; }
  push(x) {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.cmp(a[i], a[p]) >= 0) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && this.cmp(a[l], a[m]) < 0) m = l;
        if (r < a.length && this.cmp(a[r], a[m]) < 0) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}
const h = new MinHeap();
[5, 1, 9, 3].forEach(x => h.push(x));
console.log(h.pop(), h.pop(), h.size());
const mx = new MinHeap((a, b) => b - a);
[5, 1, 9, 3].forEach(x => mx.push(x));
console.log(mx.pop());`),
        o('1 3 2'),
        o('9'),
        'Comparator `cmp` se max-heap ya pair/object heap bana sakte ho (`(a, b) => a[0] - b[0]`). `push/pop` `O(log n)`.',
        '## Queue',
        c(`
const q = [1, 2, 3];
let head = 0;
console.log(q[head++], q.length - head);`),
        o('1 2'),
        '`q.shift()` `O(n)` ho sakta hai (bade arrays par). BFS me `head` pointer rakho (ya `[...]` ke saath level-by-level loop). Deque chahiye to do-pointer ya linked list.',
        '## Linked list aur tree node',
        c(`
class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}
class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}
const list = new ListNode(1, new ListNode(2));
console.log(list.next.val);`),
        o('2'),
        '## Common JavaScript galtiyan',
        '- `sort()` bina comparator (string order).',
        '- `fill([])` / `fill({})` shared reference.',
        '- `==` (type coercion: `"5" == 5` true) ki jagah hamesha `===`.',
        '- Floating point: `0.1 + 0.2 !== 0.3`. Integers me raho ya epsilon.',
        '- 2^53 se bade integers (`BigInt`).',
        '- Bahut gehri recursion par `Maximum call stack size exceeded` (~10^4 frames). Iterative likho.',
        '- `for...in` array par indexes (strings) deta hai; `for...of` values deta hai.',
        '- `typeof null === "object"`, `NaN !== NaN` (`Number.isNaN` use karo).',
      ],
      quiz: [
        ['[10, 2, 1].sort() ka result?', '[1, 10, 2]', '[1, 2, 10]', '[10, 2, 1]', '[2, 1, 10]', 'Bina comparator ke string order.'],
        ['Array(3).fill([]) ki dikkat?', 'Teeno same array reference', 'Error deta hai', 'Khaali nahi bana', 'Slow hai', 'Ek ko badlo to sab badal jaate hain.'],
        ['JS me built-in heap?', 'Nahi hota', 'Haan MinHeap', 'Sirf Map me', 'Sirf Set me', 'Khud likhna padta hai.'],
        ['Safe integer limit?', '2^53 - 1', '2^31 - 1', '2^64', '10^9', 'Uske upar BigInt.'],
        ['== aur === me fark?', '== type coercion karta hai', 'Koi fark nahi', '=== slow hai', '== strict hai', '"5" == 5 true, "5" === 5 false.'],
        ['Queue ke liye shift() ki dikkat?', 'O(n) ho sakta hai', 'O(1) hamesha', 'Error', 'Order badalta hai', 'Head index pointer behtar.'],
        ['-7 % 3 JS me?', '-1', '2', '1', '-2', 'Remainder dividend ka sign.'],
      ],
    },
    {
      id: 'm35l6', title: 'TypeScript for DSA', mins: 16,
      def: 'TypeScript for DSA is JavaScript with static types: annotate arrays as number[], maps as Map<K, V>, node shapes with interfaces or classes (ListNode | null), generics for reusable structures such as a heap, and handle undefined results of Map.get and array access explicitly, since the types are erased at runtime and the algorithms behave exactly like JavaScript.',
      lines: [
        '## TypeScript kyun',
        'Jo log JS jaante hain unke liye safest upgrade. LeetCode me TS option hai, aur real projects me types bugs pehle hi pakad lete hain. **Runtime behaviour JavaScript jaisa hi hai**: sort, number precision, shared references sab wahi gotchas. Farak sirf **types** ka hai (compile time par check hote hain, chalte waqt hat jaate hain).',
        '## Types ki basic cheezein',
        c(`
const n: number = 5;
const s: string = "hello";
const flag: boolean = true;
const a: number[] = [3, 1, 2];
const pair: [number, string] = [1, "a"];
const m: Map<number, number> = new Map();
const st: Set<string> = new Set(["x"]);
console.log(n, s, flag, a.length, pair[1], m.size, st.size);`),
        o('5 hello true 3 a 0 1'),
        'Python ki tarah `int` aur `float` alag nahi: sab `number`. Bade integers ke liye `bigint`. Function ka return type likhna achhi aadat hai.',
        '## Interface aur nullable nodes',
        c(`
interface ListNode {
  val: number;
  next: ListNode | null;
}
const list: ListNode = { val: 1, next: { val: 2, next: null } };
console.log(list.next!.val);
let cur: ListNode | null = list;
let count = 0;
while (cur !== null) {
  count++;
  cur = cur.next;
}
console.log(count);`),
        o('2'),
        o('2'),
        '`ListNode | null` ka matlab "node ya null". Use karne se pehle `!== null` check karna padta hai (TS khud rok deta hai). `list.next!.val` me `!` (non-null assertion) bolta hai "mujhe pata hai null nahi hai", par galat ho to runtime crash hoga; kam use karo.',
        '## Map.get ka undefined',
        c(`
function twoSum(a: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < a.length; i++) {
    const need = target - a[i];
    const j = seen.get(need);
    if (j !== undefined) return [j, i];
    seen.set(a[i], i);
  }
  return [];
}
console.log(twoSum([2, 7, 11, 15], 9));`),
        o('[ 0, 1 ]'),
        '`seen.get(need)` ka type `number | undefined` hai. **`if (j)` mat likho**, kyunki `j = 0` falsy hai aur galat jawab milega. Hamesha `j !== undefined`.',
        '## Generic heap',
        c(`
class MinHeap<T> {
  private a: T[] = [];
  private cmp: (x: T, y: T) => number;
  constructor(cmp: (x: T, y: T) => number) {
    this.cmp = cmp;
  }
  size(): number {
    return this.a.length;
  }
  push(x: T): void {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.cmp(a[i], a[p]) >= 0) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop(): T | undefined {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop() as T;
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && this.cmp(a[l], a[m]) < 0) m = l;
        if (r < a.length && this.cmp(a[r], a[m]) < 0) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}
const h = new MinHeap<[number, string]>((x, y) => x[0] - y[0]);
h.push([3, "c"]);
h.push([1, "a"]);
h.push([2, "b"]);
console.log(h.pop(), h.size());`),
        o("[ 1, 'a' ] 2"),
        '`MinHeap<T>` kisi bhi type ke liye chalta hai; comparator `T` ke do values leta hai. `pop()` ka type `T | undefined` hai (khaali heap). **Dhyan:** `constructor(private cmp...)` (parameter properties) Node ke "type stripping" mode me nahi chalta; upar jaisa alag field declare karo.',
        '## Frequency, sort, comparator',
        c(`
const freq: Record<string, number> = {};
for (const ch of "banana") freq[ch] = (freq[ch] ?? 0) + 1;
const sorted: [string, number][] = Object.entries(freq).sort((x, y) => y[1] - x[1]);
console.log(sorted.map(e => e[0] + ":" + e[1]).join(" "));
const nums: number[] = [10, 2, 1];
nums.sort((a: number, b: number) => a - b);
console.log(nums);`),
        o('a:3 n:2 b:1'),
        o('[ 1, 2, 10 ]'),
        '`Record<string, number>` ek dict jaisa object type hai. `sort` ka default string order yahan bhi hai, isliye comparator zaroori.',
        '## TypeScript kaise chalayen',
        d(`
Node (naya version):   node file.ts         (types hata ke chalata hai; enum, parameter property jaise syntax nahi)
tsx:                   npx tsx file.ts      (sab kuch support)
tsc:                   npx tsc file.ts && node file.js   (type errors bhi dikhata hai)
Online:                TypeScript Playground, LeetCode (TypeScript option)
tsconfig me "strict": true rakho: undefined/null ki galtiyan pakadta hai
`),
        '## Python / JS se fark',
        d(`
Python                     TypeScript
-------------------------  ---------------------------------------------
List[int]                  number[]
Dict[int, int]             Map<number, number>   /  Record<string, number>
Optional[Node]             Node | null
def f(x: int) -> int       function f(x: number): number
(types sirf hint)          (compile time par enforce, runtime par hat jaate hain)
`),
        '## Common TypeScript galtiyan',
        '- `if (map.get(k))` jab value `0` ho sakti hai. `!== undefined` likho.',
        '- Har jagah `!` (non-null assertion) laga dena (runtime crash).',
        '- `any` se type safety hata dena. `unknown` ya sahi type do.',
        '- `number` ko integer maan lena (`7 / 2 = 3.5`).',
        '- JS ke saare gotchas yahan bhi hain: `sort()` comparator, `fill([])` shared reference, `==` vs `===`.',
        '- Parameter properties (`constructor(private x)`) / enum ko type-stripping mode me chalana.',
      ],
      quiz: [
        ['TypeScript ke types runtime par?', 'Hat jaate hain (erased)', 'Chalte rehte hain', 'Memory badhate hain', 'Sort karte hain', 'Sirf compile time par check.'],
        ['Map.get ka return type?', 'V | undefined', 'V', 'null', 'boolean', 'Isliye undefined check zaroori.'],
        ['if (map.get(k)) kyun galat ho sakta hai?', 'Value 0 falsy hoti hai', 'Syntax error', 'Slow hai', 'Map empty hota hai', '!== undefined likho.'],
        ['ListNode | null ka matlab?', 'Node ya null', 'Sirf node', 'Sirf null', 'Array', 'Use karne se pehle null check.'],
        ['Generic MinHeap<T> ka faayda?', 'Ek hi class kisi bhi type ke liye', 'Tez sort', 'Memory kam', 'Auto sort', 'Comparator T ke values leta hai.'],
        ['Python List[int] ka TS equivalent?', 'number[]', 'Map<number>', 'Set<number>', 'string[]', 'Array of numbers.'],
        ['Strict mode me kya pakda jata hai?', 'null / undefined ki galtiyan', 'Syntax', 'Logic bugs', 'Slow code', 'Compile time par type errors.'],
      ],
    },
  ],
};
