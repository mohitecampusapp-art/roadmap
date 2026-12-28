// Algomaster jaisa course outline: phase -> module -> items.
// Item: ['L', rowTitle, 'm3.1']  = hamara real lesson (module id . lesson index)
//       ['S', rowTitle]          = lesson abhi likha nahi gaya (Soon)
//       ['P', 'm3', [idx...]]    = practice list (PRACTICE[m3] ke ye indices)
//       ['G', title]             = group heading
export const OUTLINE = [
  { id: 'p0', title: 'Phase 0: Start Here', mods: [
    { t: 'Welcome', items: [['L', 'DSA Roadmap', 'm19.0']], intro: true },
    { t: 'Introduction to DSA', items: [['L', 'What is DSA', 'm18.0'], ['L', 'How Coding Interviews Work', 'm18.1'], ['L', 'Problem Solving Framework', 'm18.2'],
      ['G', 'Programming foundations'], ['L', 'Variables, memory aur data types', 'm1.0'], ['L', 'Conditions aur loops: flow control', 'm1.1'], ['L', 'Functions, scope aur return', 'm1.2'], ['L', 'Problem solving ka tareeka', 'm1.4']] },
    { t: 'Big O Notation', items: [['L', 'Introduction to Big O', 'm2.0'], ['L', 'Time Complexity Patterns', 'm2.1'], ['L', 'Space Complexity Patterns', 'm2.2'], ['L', 'Logarithmic Complexity', 'm19.1'],
      ['L', 'Best, worst, average, Big-Omega aur Theta', 'm2.3'], ['G', 'Complexity Drills'], ['L', 'Drills: Easy', 'm33.0'], ['L', 'Drills: Medium', 'm33.1'], ['L', 'Drills: Hard', 'm33.2']] },
    { t: 'Must-Know Topics', items: [['L', 'Recursion Basics', 'm7.0'], ['L', 'Recursion tree aur complexity', 'm7.1'], ['L', 'Data Structures', 'm34.0'], ['L', 'Patterns', 'm34.1']] },
  ] },
  { id: 'p05', title: 'Phase 0.5: Programming Basics', mods: [
    { t: 'Language Crash Course: Pick One', opt: true, items: [['L', 'Java for DSA', 'm35.0'], ['L', 'Python for DSA', 'm1.3'], ['L', 'C++ for DSA', 'm35.1'], ['L', 'C# for DSA', 'm35.2'], ['L', 'Go for DSA', 'm35.3'], ['L', 'JavaScript for DSA', 'm35.4'], ['L', 'TypeScript for DSA', 'm35.5']] },
    { t: 'Beginner On-Ramp', opt: true, items: [['P', 'm1']] },
  ] },
  { id: 'p1', title: 'Phase 1: Array and String Patterns', mods: [
    { t: 'Arrays and Strings Basics', items: [['L', 'Introduction to Arrays', 'm3.0'], ['L', 'String problems: palindrome, anagram, prefix', 'm3.4'], ['P', 'm3', [13, 14, 2, 11, 12]]] },
    { t: 'Hashing and Frequency Counting', items: [['L', 'Introduction to Hash Tables', 'm6.0'], ['L', 'Frequency Counting', 'm6.1'], ['L', 'Sets aur design: longest consecutive, happy number', 'm6.3'], ['P', 'm6']] },
    { t: 'Sorting', items: [['L', 'Introduction to Sorting', 'm26.0'], ['L', 'Counting Sort', 'm26.1'], ['L', 'Bucket Sort', 'm26.2'], ['P', 'm8', [2, 3, 7]],
      ['G', 'Sorting Reference (Optional)'], ['L', 'Simple sorts: bubble, selection, insertion', 'm8.0'], ['L', 'Shell Sort', 'm26.4'], ['L', 'Radix Sort', 'm26.3'], ['L', 'Tim Sort', 'm26.5'], ['L', 'External Sort', 'm26.6'], ['P', 'm26']] },
    { t: 'Two Pointers', items: [['L', 'Introduction to Two Pointers', 'm3.2'], ['P', 'm3', [4, 5, 6, 7]]] },
    { t: 'Sliding Window', items: [['L', 'Introduction to Sliding Window', 'm3.3'], ['P', 'm3', [8, 9, 10]]] },
    { t: 'Prefix Sum', items: [['L', 'Introduction to Prefix Sum', 'm3.1'], ['L', 'Prefix sum + hash map: subarray sum', 'm6.2'], ['P', 'm3', [2, 3]]] },
    { t: "Kadane's Algorithm", items: [['L', "Introduction to Kadane's Algorithm", 'm3.1'], ['P', 'm3', [0, 1]]] },
    { t: 'Binary Search', items: [['L', 'Introduction to Binary Search', 'm8.3'], ['L', 'Binary Search Patterns', 'm8.4'], ['P', 'm8', [0, 1, 4, 5, 6, 8, 9, 10, 11, 12]]] },
    { t: 'Cyclic Sort', items: [['L', 'Cyclic Sort', 'm16.0'], ['L', 'Cyclic Sort ke patterns', 'm16.1'], ['P', 'm16']] },
    { t: 'Bit Manipulation', items: [['L', 'Introduction to Bit Manipulation', 'm13.2'], ['P', 'm13', [9, 10, 11, 12, 13]]] },
    { t: 'Matrix', items: [['L', 'Introduction to Matrix', 'm15.0'], ['L', 'Matrix ke classic sawal', 'm15.1'], ['P', 'm15']] },
  ] },
  { id: 'p2', title: 'Phase 2: Linear Data Structures', mods: [
    { t: 'Linked List', items: [['L', 'Introduction to Linked List', 'm4.0'], ['L', 'Merge, doubly linked list aur LRU cache', 'm4.3'], ['P', 'm4', [1, 8, 9, 10, 11]],
      ['G', 'Fast and Slow Pointers Pattern'], ['L', 'Fast and Slow Pointers', 'm4.2'], ['P', 'm4', [2, 3, 4, 5]],
      ['G', 'In-Place Reversal Pattern'], ['L', 'In-Place Reversal', 'm4.1'], ['P', 'm4', [0, 6, 7, 12]]] },
    { t: 'Stacks', items: [['L', 'Introduction to Stack', 'm5.0'], ['L', 'Stack ke design aur decode sawal', 'm5.3'], ['P', 'm5', [0, 1, 3, 6, 9]],
      ['G', 'Monotonic Stack Pattern'], ['L', 'Monotonic Stack', 'm5.1'], ['P', 'm5', [4, 5, 7]]] },
    { t: 'Queues', items: [['L', 'Introduction to Queue and Deque', 'm5.2'], ['P', 'm5', [2, 10]], ['G', 'Monotonic Deque Pattern'], ['P', 'm5', [8]]] },
  ] },
  { id: 'p3', title: 'Phase 3: Recursion and Trees', mods: [
    { t: 'Backtracking', items: [['L', 'Introduction to Backtracking', 'm7.2'], ['L', 'Permutations, N-Queens aur Word Search', 'm7.3'], ['P', 'm7', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]]] },
    { t: 'Divide and Conquer', items: [['L', 'Introduction to Divide and Conquer', 'm27.0'], ['L', 'Recurrence Relations', 'm27.1'], ['L', 'Merge Sort', 'm8.1'], ['L', 'Quick Sort', 'm8.2'], ['P', 'm8', [2, 11]], ['P', 'm27']] },
    { t: 'Binary Tree', items: [['L', 'Introduction to Binary Tree', 'm9.0'], ['L', 'DFS traversals', 'm9.1'], ['L', 'BFS: level order traversal', 'm9.2'], ['L', 'Classic tree problems', 'm9.4'], ['P', 'm9', [0, 1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13]],
      ['G', 'Binary Search Tree'], ['L', 'Introduction to BST', 'm9.3'], ['P', 'm9', [5, 6]]] },
    { t: 'Tries', items: [['L', 'Introduction to Trie', 'm14.0'], ['P', 'm14', [0, 1, 2, 8]]] },
  ] },
  { id: 'p4', title: 'Phase 4: Heaps, Greedy and Design', mods: [
    { t: 'Heaps and Priority Queues', items: [['L', 'Introduction to Heaps', 'm10.0'], ['L', 'Heap Sort', 'm20.0'], ['L', 'Top K Elements Pattern', 'm10.1'], ['L', 'Two heaps: running median aur meeting rooms', 'm10.2'], ['P', 'm10']] },
    { t: 'Intervals', items: [['L', 'Introduction to Intervals', 'm13.1'], ['P', 'm13', [4, 5, 6, 7]]] },
    { t: 'Greedy', items: [['L', 'Introduction to Greedy Algorithm', 'm13.0'], ['P', 'm13', [0, 1, 2, 3, 8]]] },
    { t: 'Data Structure Design', items: [['L', 'Design approach: RandomizedSet aur TimeMap', 'm32.0'], ['L', 'LFU Cache', 'm32.1'], ['L', 'SnapshotArray, HitCounter aur Twitter', 'm32.2'], ['P', 'm32']] },
  ] },
  { id: 'p5', title: 'Phase 5: Graph Patterns', mods: [
    { t: 'Graphs I: Traversal', items: [['L', 'Introduction to Graphs', 'm11.0'], ['L', 'Depth-First Search', 'm19.2'], ['L', 'Breadth-First Search', 'm11.1'], ['L', 'Matrix Traversal', 'm20.1'], ['P', 'm11', [0, 1, 2, 3, 7, 8, 12, 13]],
      ['G', 'Multi-Source BFS Pattern'], ['P', 'm11', [4, 9]], ['G', 'Cycle and Bipartite'], ['L', 'Cycle Detection in Undirected Graphs', 'm21.0'], ['L', 'Cycle Detection in Directed Graphs', 'm21.1'], ['L', 'Bipartite Graph Detection', 'm31.0'], ['L', 'Bipartite ke use: Possible Bipartition aur Matching', 'm31.1'], ['P', 'm31']] },
    { t: 'Graphs II: Paths and Connectivity', items: [['L', 'Topological Sort Pattern', 'm11.3'], ['P', 'm11', [5, 6]],
      ['G', 'Union Find Pattern'], ['L', 'Union-Find (Disjoint Set)', 'm14.1'], ['P', 'm14', [3, 4, 5]],
      ['G', 'Shortest Path Pattern'], ['L', "Dijkstra's Algorithm", 'm11.4'], ['L', 'Bellman-Ford Algorithm', 'm20.2'], ['P', 'm11', [10, 11]],
      ['G', 'Minimum Spanning Tree'], ['L', "Kruskal's Algorithm", 'm21.2'], ['L', "Prim's Algorithm", 'm21.3']] },
    { t: 'Graphs III: Advanced', items: [['L', 'Euler and Hamiltonian Paths', 'm28.0'], ['L', "Tarjan's Algorithm", 'm28.1'], ['L', "Kosaraju's Algorithm", 'm28.2'], ['G', 'Other Algorithms'], ['L', 'Floyd-Warshall Algorithm', 'm28.3'], ['L', 'A* Search Algorithm', 'm28.4'], ['P', 'm28']] },
  ] },
  { id: 'p6', title: 'Phase 6: Dynamic Programming Patterns', mods: [
    { t: 'DP Foundations and 1-D DP', items: [['L', 'Introduction to Dynamic Programming', 'm12.0'], ['L', 'Introduction to 1-D DP', 'm12.1'], ['P', 'm12', [0, 1, 2, 3, 4, 10, 12]]] },
    { t: 'Knapsack', items: [['L', '0/1 Knapsack Pattern', 'm12.3'], ['P', 'm12', [9, 14]], ['G', 'Unbounded Knapsack Pattern'], ['P', 'm12', [3]]] },
    { t: 'State Machine DP', items: [['L', 'Introduction to State Machine DP', 'm22.0'], ['P', 'm22', [0, 1, 2, 3, 4]]] },
    { t: 'Longest Increasing Subsequence', items: [['P', 'm12', [8]]] },
    { t: 'String DP', items: [['L', 'Introduction to String DP (LIS, edit distance)', 'm12.4'], ['P', 'm12', [7, 11]]] },
    { t: 'Grid DP', items: [['L', 'Introduction to 2-D DP', 'm12.2'], ['P', 'm12', [5, 6, 13]]] },
    { t: 'Interval and Partition DP', items: [['L', 'Interval DP', 'm22.1'], ['P', 'm22', [5, 6, 7, 8, 12]], ['G', 'Partition DP'], ['L', 'Partition DP', 'm22.2'], ['P', 'm22', [9, 10, 11]]] },
    { t: 'Advanced DP', items: [['L', 'Tree DP Pattern', 'm23.0'], ['P', 'm23', [0, 1, 2, 3]], ['G', 'Bitmask DP Pattern'], ['L', 'Bitmask DP Pattern', 'm23.1'], ['P', 'm23', [4, 5, 6, 7]], ['G', 'Digit DP Pattern'], ['L', 'Digit DP Pattern', 'm23.2'], ['P', 'm23', [8, 9, 10, 11]], ['G', 'Probability DP Pattern'], ['L', 'Probability DP Pattern', 'm23.3'], ['P', 'm23', [12, 13, 14, 15]]] },
  ] },
  { id: 'p7', title: 'Phase 7: Extras', mods: [
    { t: 'Math and Geometry', items: [['L', 'Modular Arithmetic', 'm24.0'], ['L', 'GCD and LCM', 'm24.1'], ['L', 'Prime Sieve', 'm24.2'], ['L', 'Combinatorics', 'm24.3'], ['L', 'Matrix Exponentiation', 'm24.4'], ['L', 'Geometry Basics', 'm24.5'], ['P', 'm24']] },
    { t: 'String Matching', opt: true, items: [['L', 'Introduction to Pattern Matching', 'm25.0'], ['L', 'KMP Algorithm', 'm25.1'], ['L', 'Rabin-Karp Algorithm', 'm25.2'], ['L', 'Z-Algorithm', 'm25.3'], ['L', 'Suffix Arrays', 'm25.4'], ['P', 'm25']] },
    { t: 'Advanced Data Structures', opt: true, items: [['L', 'AVL Tree', 'm29.0'], ['L', 'Red Black Tree', 'm29.1'], ['P', 'm29'], ['L', 'Fenwick Tree and Segment Tree', 'm14.2'], ['P', 'm14', [6, 7]]] },
    { t: 'Advanced Algorithms', opt: true, items: [['L', 'Line Sweep Pattern', 'm30.0'], ['L', 'Line Sweep: Skyline, Rectangle Area aur Full Bloom', 'm30.1'], ['P', 'm30']] },
  ] },
  { id: 'p8', title: 'Phase 8: Interview Readiness', mods: [
    { t: 'Interview Skills', items: [['L', 'Interview ki taiyari: 8-week plan aur aadatein', 'm14.3'], ['L', 'How to Communicate During Interviews', 'm17.0'], ['L', 'Time Management in Coding Interviews', 'm17.1'], ['L', 'Edge Case Checklist', 'm17.2']] },
  ] },
];
