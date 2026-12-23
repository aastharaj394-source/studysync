import type { ExternalResource, StudySubject } from "@/features/study-materials/types";

const DSA_OVERVIEW_RESOURCES: readonly ExternalResource[] = [
  {
    id: "dsa-res-visualgo",
    title: "VisuAlgo — Interactive Algorithm Visualizations",
    url: "https://visualgo.net/en",
    source: "VisuAlgo (NUS)",
    kind: "interactive",
    description:
      "Step-by-step animated visualizations for sorting, linked lists, trees, heaps, and graphs.",
    isFree: true,
  },
  {
    id: "dsa-res-mit-6006",
    title: "MIT OpenCourseWare 6.006: Introduction to Algorithms",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
    source: "MIT OpenCourseWare",
    kind: "video",
    description:
      "Free full university lecture videos, notes, and problem sets covering core algorithms.",
    isFree: true,
  },
  {
    id: "dsa-res-cp-alg",
    title: "CP-Algorithms — Open Reference Library",
    url: "https://cp-algorithms.com/",
    source: "CP-Algorithms",
    kind: "docs",
    description:
      "Clear explanations and implementations of classic data structures and graph algorithms.",
    isFree: true,
  },
  {
    id: "dsa-res-khan",
    title: "Khan Academy — Algorithms Course",
    url: "https://www.khanacademy.org/computing/computer-science/algorithms",
    source: "Khan Academy",
    kind: "interactive",
    description:
      "Beginner-friendly walkthroughs for asymptotic notation, recursion, binary search, and sorting.",
    isFree: true,
  },
];

export const dsaSubject: StudySubject = {
  slug: "dsa",
  code: "DSA",
  title: "Data Structures and Algorithms",
  shortTitle: "DSA",
  description:
    "Build strong problem-solving fundamentals with complexity analysis, core linear and non-linear structures, searching, sorting, and dynamic programming.",
  accent: "royal",
  unitCount: 4,
  topicCount: 14,
  overviewResources: DSA_OVERVIEW_RESOURCES,
  units: [
    // =========================================================================
    // UNIT 1: Foundations & Linear Basics (4 topics)
    // =========================================================================
    {
      id: "dsa-u1",
      number: 1,
      title: "Foundations & Linear Basics",
      description:
        "Learn how to measure efficiency, work with contiguous arrays, master two-pointer patterns, and trace recursion confidently.",
      topics: [
        {
          id: "dsa-big-o",
          slug: "big-o-complexity",
          subjectSlug: "dsa",
          unitId: "dsa-u1",
          unitNumber: 1,
          unitTitle: "Foundations & Linear Basics",
          title: "Big-O, Time & Space Complexity",
          summary:
            "Measure how an algorithm's runtime and memory grow as input size increases, independent of hardware speed.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["big-o", "time-complexity", "space-complexity", "foundations"],
          blocks: [
            {
              type: "paragraph",
              text: "Two programs can solve the same problem, yet one finishes in 1 millisecond and the other freezes on a million items. Big-O notation describes the worst-case growth rate of operations (time) or extra memory (space) relative to input size n.",
            },
            {
              type: "example",
              title: "Everyday analogy: Looking up a word in a dictionary",
              scenario:
                "If you read every page from page 1, time grows linearly with pages — O(n). If you keep opening to the middle and discarding half, time grows logarithmically — O(log n).",
              explanation:
                "For 1,000,000 entries, linear search takes up to 1,000,000 checks, while binary search takes at most 20 checks.",
            },
            {
              type: "table",
              caption: "Common Big-O classes from fastest to slowest growth",
              headers: ["Notation", "Name", "Example", "n = 1,000 ops (approx.)"],
              rows: [
                ["O(1)", "Constant", "Array index lookup", "1"],
                ["O(log n)", "Logarithmic", "Binary search", "10"],
                ["O(n)", "Linear", "Single loop over array", "1,000"],
                ["O(n log n)", "Linearithmic", "Merge sort / Heap sort", "10,000"],
                ["O(n²)", "Quadratic", "Nested loops comparing pairs", "1,000,000"],
                ["O(2ⁿ)", "Exponential", "Naive recursive Fibonacci", "Astronomical"],
              ],
            },
            {
              type: "code",
              language: "cpp",
              caption: "Comparing O(1), O(n), and O(n²) in C++17",
              code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> nums = {4, 7, 1, 9, 3};

    // O(1) time, O(1) extra space
    std::cout << "First: " << nums[0] << "\\n";

    // O(n) time, O(1) extra space
    int sum = 0;
    for (int x : nums) {
        sum += x;
    }
    std::cout << "Sum: " << sum << "\\n";

    // O(n^2) time, O(1) extra space: print all pairs
    for (std::size_t i = 0; i < nums.size(); ++i) {
        for (std::size_t j = i + 1; j < nums.size(); ++j) {
            std::cout << "(" << nums[i] << "," << nums[j] << ") ";
        }
    }
    std::cout << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Common Beginner Mistake",
              text: "Do not keep constants or lower-order terms. O(2n + 15) simplifies to O(n), and O(n² + n) simplifies to O(n²). Also remember to count recursion stack frames in space complexity.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Always drop constant factors and smaller terms when writing Big-O.",
                "Space complexity counts extra auxiliary memory, including recursion stack depth.",
                "Compare algorithms asymptotically before micro-optimizing syntax.",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-big-o-khan",
              title: "Asymptotic Notation (Big-O)",
              url: "https://www.khanacademy.org/computing/computer-science/algorithms/asymptotic-notation/a/big-o-notation",
              source: "Khan Academy",
              kind: "article",
              description: "Visual, beginner-first guide to Big-O, Big-Theta, and Big-Omega.",
              isFree: true,
            },
          ],
        },
        {
          id: "dsa-arrays-strings",
          slug: "arrays-dynamic-arrays",
          subjectSlug: "dsa",
          unitId: "dsa-u1",
          unitNumber: 1,
          unitTitle: "Foundations & Linear Basics",
          title: "Arrays & Dynamic Arrays",
          summary:
            "Understand contiguous memory layout, constant-time indexing, and why std::vector resizing achieves amortized O(1) push_back.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["arrays", "vector", "memory", "amortized"],
          blocks: [
            {
              type: "paragraph",
              text: "An array stores elements of the same type side-by-side in memory. Because every slot has the exact same byte size, the computer calculates the address of element i directly using base + i × sizeof(element), giving instant O(1) random access.",
            },
            {
              type: "code",
              language: "text",
              caption: "Contiguous memory layout of int arr[4] = {10, 20, 30, 40}",
              code: `Index:    [ 0 ]   [ 1 ]   [ 2 ]   [ 3 ]
Value:    | 10 |  | 20 |  | 30 |  | 40 |
Address:  0x100   0x104   0x108   0x10C   (4 bytes per int)`,
            },
            {
              type: "table",
              caption: "Static array & dynamic array (std::vector) complexity",
              headers: ["Operation", "Time", "Notes"],
              rows: [
                ["Access by index arr[i]", "O(1)", "Direct address math"],
                ["Update arr[i] = val", "O(1)", "Direct overwrite"],
                ["Search unsorted", "O(n)", "Must inspect elements"],
                ["Insert / delete at middle", "O(n)", "Requires shifting elements"],
                ["push_back (vector)", "Amortized O(1)", "Doubles capacity when full"],
              ],
            },
            {
              type: "code",
              language: "cpp",
              caption: "Prefix sum pattern for O(1) range sum queries in C++17",
              code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> nums = {2, 4, 1, 7, 3};
    std::vector<int> prefix(nums.size() + 1, 0);

    // Build prefix sums in O(n) time, O(n) space
    for (std::size_t i = 0; i < nums.size(); ++i) {
        prefix[i + 1] = prefix[i] + nums[i];
    }

    // Sum of subarray [1..3] = 4 + 1 + 7 = 12 in O(1)
    int l = 1, r = 3;
    std::cout << "Range sum [1..3]: " << (prefix[r + 1] - prefix[l]) << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Why Prefix Sums Matter",
              text: "Whenever a problem asks for the sum of many subarrays on a static array, precomputing prefix sums once turns repeated O(n) scans into instant O(1) subtractions.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Contiguous layout makes arrays super cache-friendly and gives O(1) indexing.",
                "Inserting or deleting in the middle shifts elements, costing O(n).",
                "Dynamic arrays grow geometrically (usually 2x) so appending averages O(1).",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-arr-cppref",
              title: "std::vector Reference",
              url: "https://en.cppreference.com/w/cpp/container/vector",
              source: "cppreference",
              kind: "docs",
              description:
                "Official C++ reference covering vector complexity guarantees and methods.",
              isFree: true,
            },
          ],
        },
        {
          id: "dsa-strings-two-pointers",
          slug: "two-pointers-sliding-window",
          subjectSlug: "dsa",
          unitId: "dsa-u1",
          unitNumber: 1,
          unitTitle: "Foundations & Linear Basics",
          title: "Strings, Two Pointers & Sliding Window",
          summary:
            "Replace slow O(n²) nested loops with clean O(n) index pairs for palindromes, pair sums, and contiguous subarrays.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["strings", "two-pointers", "sliding-window"],
          blocks: [
            {
              type: "paragraph",
              text: "Many array and string problems look like they need two nested loops, costing O(n²). Two pointers move two indices toward or alongside each other, visiting each element at most once for O(n) time and O(1) extra space.",
            },
            {
              type: "code",
              language: "text",
              caption: "Two-pointer inward scan on a palindrome",
              code: `  L -->                   <-- R
[ r ] [ a ] [ c ] [ e ] [ c ] [ a ] [ r ]
  Compare s[L] and s[R], then L++, R--`,
            },
            {
              type: "code",
              language: "cpp",
              caption: "Fixed-size sliding window: maximum sum of k consecutive elements",
              code: `#include <algorithm>
#include <iostream>
#include <vector>

int maxWindowSum(const std::vector<int>& nums, int k) {
    if (k <= 0 || static_cast<std::size_t>(k) > nums.size()) {
        return 0;
    }

    int windowSum = 0;
    for (int i = 0; i < k; ++i) {
        windowSum += nums[i];
    }

    int best = windowSum;
    for (std::size_t right = k; right < nums.size(); ++right) {
        windowSum += nums[right] - nums[right - k]; // slide right
        best = std::max(best, windowSum);
    }
    return best;
}

int main() {
    std::vector<int> nums = {2, 1, 5, 1, 3, 2};
    std::cout << "Max sum (k=3): " << maxWindowSum(nums, 3) << "\\n"; // 9
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Watch Out for Integer Underflow & Non-Sorted Input",
              text: "Pair-sum two pointers only work when the array is sorted. In sliding window problems, check if negative numbers break the shrinking rule before assuming a variable window works.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Opposite-end two pointers solve palindromes and sorted two-sum in O(n).",
                "Sliding window reuses previous window work by adding the new item and removing the old one.",
                "Always guard edge cases: empty string, k > n, or k <= 0.",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-tp-cp",
              title: "CP-Algorithms Fundamentals",
              url: "https://cp-algorithms.com/",
              source: "CP-Algorithms",
              kind: "docs",
              description: "Reference index for linear-time array, string, and pointer techniques.",
              isFree: true,
            },
          ],
        },
        {
          id: "dsa-recursion",
          slug: "recursion-call-stack",
          subjectSlug: "dsa",
          unitId: "dsa-u1",
          unitNumber: 1,
          unitTitle: "Foundations & Linear Basics",
          title: "Recursion & the Call Stack",
          summary:
            "Break large problems into smaller identical subproblems using clear base cases and safe stack traces.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["recursion", "call-stack", "base-case"],
          blocks: [
            {
              type: "paragraph",
              text: "Recursion is when a function solves a big problem by calling itself on a smaller version of the same problem. Every working recursive function needs two parts: a base case that stops the calls, and a recursive case that moves closer to that base case.",
            },
            {
              type: "code",
              language: "text",
              caption: "Call stack unwinding for factorial(3)",
              code: `Call phase:          Return phase:
factorial(3)         factorial(3) -> 3 * 2 = 6
  -> factorial(2)      -> factorial(2) -> 2 * 1 = 2
    -> factorial(1)      -> factorial(1) -> 1 (base case)`,
            },
            {
              type: "code",
              language: "cpp",
              caption: "Clean recursive factorial and sum in C++17",
              code: `#include <iostream>

// Time: O(n), Auxiliary Space: O(n) call stack frames
long long factorial(int n) {
    if (n <= 1) {
        return 1; // base case
    }
    return n * factorial(n - 1);
}

int main() {
    std::cout << "5! = " << factorial(5) << "\\n"; // 120
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Avoid Stack Overflow",
              text: "Missing a base case or calling with n that never shrinks causes infinite recursion and crashes with a stack overflow. Prefer iterative loops when recursion depth could exceed tens of thousands of frames.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Always write the base case first.",
                "Every recursive call occupies a frame on the call stack (memory cost matters).",
                "Draw a small recursion tree for n = 3 or n = 4 to verify correctness.",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-rec-khan",
              title: "Recursion Tutorial",
              url: "https://www.khanacademy.org/computing/computer-science/algorithms/recursive-algorithms/a/recursion",
              source: "Khan Academy",
              kind: "article",
              description: "Step-by-step interactive explanation of recursion and base cases.",
              isFree: true,
            },
          ],
        },
      ],
    },

    // =========================================================================
    // UNIT 2: Linked Lists, Stacks, Queues & Hashing (4 topics)
    // =========================================================================
    {
      id: "dsa-u2",
      number: 2,
      title: "Linked Lists, Stacks, Queues & Hashing",
      description:
        "Move beyond contiguous arrays to pointer-based structures, LIFO/FIFO discipline, and O(1) average lookup tables.",
      topics: [
        {
          id: "dsa-linked-lists",
          slug: "linked-lists",
          subjectSlug: "dsa",
          unitId: "dsa-u2",
          unitNumber: 2,
          unitTitle: "Linked Lists, Stacks, Queues & Hashing",
          title: "Singly & Doubly Linked Lists",
          summary:
            "Store nodes dynamically with pointers for O(1) insertions at known positions, and learn in-place reversal.",
          difficulty: "Beginner",
          estimatedMinutes: 14,
          tags: ["linked-list", "pointers", "reversal"],
          blocks: [
            {
              type: "paragraph",
              text: "Unlike arrays, a linked list does not store elements side-by-side. Each node holds a value and a pointer to the next node (and to the previous node in a doubly linked list). That lets you insert or delete at the head in O(1) without shifting.",
            },
            {
              type: "code",
              language: "text",
              caption: "Singly Linked List structure",
              code: `HEAD -> [10 | *] -> [20 | *] -> [30 | NULL]`,
            },
            {
              type: "table",
              caption: "Linked list vs. dynamic array trade-offs",
              headers: ["Operation", "Linked List", "Array / Vector"],
              rows: [
                ["Access index i", "O(n)", "O(1)"],
                ["Insert at head", "O(1)", "O(n)"],
                ["Delete given node ptr", "O(1) (doubly)", "O(n)"],
                ["Memory overhead", "Extra pointer(s)/node", "Compact contiguous"],
              ],
            },
            {
              type: "code",
              language: "cpp",
              caption: "Iterative in-place linked list reversal (O(n) time, O(1) space)",
              code: `#include <iostream>

struct Node {
    int data;
    Node* next;
};

Node* reverseList(Node* head) {
    Node* prev = nullptr;
    Node* curr = head;
    while (curr != nullptr) {
        Node* nextTemp = curr->next; // save next before breaking link
        curr->next = prev;           // flip pointer
        prev = curr;                 // advance prev
        curr = nextTemp;             // advance curr
    }
    return prev;
}

int main() {
    Node n3{30, nullptr};
    Node n2{20, &n3};
    Node n1{10, &n2};

    for (Node* p = reverseList(&n1); p != nullptr; p = p->next) {
        std::cout << p->data << " "; // 30 20 10
    }
    std::cout << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Pointer Safety First",
              text: "Always check for nullptr before accessing curr->next. When modifying links, save curr->next in a temporary pointer first so you never lose the rest of the list.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Great for frequent head/middle splices when you already hold a node reference.",
                "Poor random access and weaker CPU cache locality than arrays.",
                "Slow/fast pointers (Floyd's algorithm) detect cycles in O(n) time and O(1) space.",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-ll-visualgo",
              title: "Linked List Visualizer",
              url: "https://visualgo.net/en/list",
              source: "VisuAlgo",
              kind: "interactive",
              description: "Animate insert, remove, and traversal operations on linked lists.",
              isFree: true,
            },
          ],
        },
        {
          id: "dsa-stacks",
          slug: "stacks-applications",
          subjectSlug: "dsa",
          unitId: "dsa-u2",
          unitNumber: 2,
          unitTitle: "Linked Lists, Stacks, Queues & Hashing",
          title: "Stacks & Practical Applications",
          summary:
            "Apply Last-In First-Out (LIFO) discipline to bracket matching, undo history, and expression parsing.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["stack", "lifo", "parentheses"],
          blocks: [
            {
              type: "paragraph",
              text: "A stack works like a pile of plates: the last item placed on top is the first one removed (LIFO). Every core operation — push, pop, and top — runs in O(1) time.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Balanced brackets check using std::stack in C++17",
              code: `#include <iostream>
#include <stack>
#include <string>

bool isBalanced(const std::string& expr) {
    std::stack<char> st;
    for (char ch : expr) {
        if (ch == '(' || ch == '[' || ch == '{') {
            st.push(ch);
        } else if (ch == ')' || ch == ']' || ch == '}') {
            if (st.empty()) return false;
            char top = st.top();
            st.pop();
            bool match = (ch == ')' && top == '(') ||
                         (ch == ']' && top == '[') ||
                         (ch == '}' && top == '{');
            if (!match) return false;
        }
    }
    return st.empty();
}

int main() {
    std::cout << std::boolalpha << isBalanced("{[()]}") << "\\n"; // true
    std::cout << std::boolalpha << isBalanced("([)]") << "\\n";   // false
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Always Check st.empty() Before top() or pop()",
              text: "Calling top() or pop() on an empty std::stack is undefined behavior in C++. Always guard with !st.empty(), and return st.empty() at the end so unclosed openers fail.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "LIFO order powers function call stacks, browser back buttons, and undo stacks.",
                "Push, pop, and peek are all O(1).",
                "Monotonic stacks solve 'next greater element' problems in O(n).",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-stack-cppref",
              title: "std::stack Reference",
              url: "https://en.cppreference.com/w/cpp/container/stack",
              source: "cppreference",
              kind: "docs",
              description: "Official C++ stack adapter interface and complexity notes.",
              isFree: true,
            },
          ],
        },
        {
          id: "dsa-queues",
          slug: "queues-deques",
          subjectSlug: "dsa",
          unitId: "dsa-u2",
          unitNumber: 2,
          unitTitle: "Linked Lists, Stacks, Queues & Hashing",
          title: "Queues, Circular Queues & Deques",
          summary:
            "Manage First-In First-Out (FIFO) workflows for scheduling, buffering, and breadth-first search.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["queue", "fifo", "deque", "bfs"],
          blocks: [
            {
              type: "paragraph",
              text: "A queue behaves like a line at a ticket counter: the first item added is the first item served (FIFO). A deque (double-ended queue) allows O(1) push and pop at both ends.",
            },
            {
              type: "code",
              language: "text",
              caption: "Queue FIFO flow",
              code: `Dequeue (front) <-- [ A ] [ B ] [ C ] <-- Enqueue (back)`,
            },
            {
              type: "code",
              language: "cpp",
              caption: "Using std::queue in C++17 (O(1) push/pop/front)",
              code: `#include <iostream>
#include <queue>
#include <string>

int main() {
    std::queue<std::string> tasks;
    tasks.push("Read notes");
    tasks.push("Solve 2 problems");
    tasks.push("Revise complexity");

    while (!tasks.empty()) {
        std::cout << "Serving: " << tasks.front() << "\\n";
        tasks.pop();
    }
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "note",
              title: "Why Circular Queues Exist",
              text: "In a fixed array queue, moving the front pointer forward wastes earlier slots. Using modulo arithmetic — (index + 1) % capacity — wraps pointers around cleanly to reuse freed slots.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Queues preserve arrival order — ideal for BFS, printer spools, and OS task queues.",
                "Circular queues eliminate wasted space in fixed-capacity array buffers.",
                "Deques generalize both stacks and queues and power sliding-window maximum.",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-queue-cppref",
              title: "std::queue Reference",
              url: "https://en.cppreference.com/w/cpp/container/queue",
              source: "cppreference",
              kind: "docs",
              description: "Official C++ queue container adapter reference.",
              isFree: true,
            },
          ],
        },
        {
          id: "dsa-hash-tables",
          slug: "hash-tables-collisions",
          subjectSlug: "dsa",
          unitId: "dsa-u2",
          unitNumber: 2,
          unitTitle: "Linked Lists, Stacks, Queues & Hashing",
          title: "Hash Tables & Collision Handling",
          summary:
            "Achieve average O(1) lookups using hash functions, chaining, open addressing, and load-factor resizing.",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["hashing", "unordered_map", "collisions"],
          blocks: [
            {
              type: "paragraph",
              text: "A hash table converts a key (like a username) into an array index using a hash function. When two keys land on the same slot (a collision), the table resolves it via chaining (linked list/bucket per slot) or open addressing (probing the next free slot).",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Two-Sum solved in O(n) average time using std::unordered_map",
              code: `#include <iostream>
#include <unordered_map>
#include <utility>
#include <vector>

std::pair<int, int> twoSum(const std::vector<int>& nums, int target) {
    std::unordered_map<int, int> seen; // value -> index
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        int needed = target - nums[i];
        auto it = seen.find(needed);
        if (it != seen.end()) {
            return {it->second, i};
        }
        seen[nums[i]] = i;
    }
    return {-1, -1};
}

int main() {
    auto [a, b] = twoSum({2, 7, 11, 15}, 9);
    std::cout << "Indices: " << a << ", " << b << "\\n"; // 0, 1
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Average O(1) Is Not Guaranteed Worst-Case O(1)",
              text: "Heavy collisions degrade a hash table toward O(n). Keeping the load factor (items / buckets) low and choosing a good hash function preserves near-constant performance.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Use unordered_map / hash sets for frequency counts, duplicates, and complement lookups.",
                "Use std::map (balanced BST) when you need keys kept in sorted order (O(log n)).",
                "Check .find() instead of operator[] when reading so you don't accidentally insert default keys.",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-hash-visualgo",
              title: "Hash Table Visualizer",
              url: "https://visualgo.net/en/hashtable",
              source: "VisuAlgo",
              kind: "interactive",
              description: "Explore chaining vs. linear/quadratic probing visually.",
              isFree: true,
            },
          ],
        },
      ],
    },

    // =========================================================================
    // UNIT 3: Trees, Heaps & Graphs (3 topics)
    // =========================================================================
    {
      id: "dsa-u3",
      number: 3,
      title: "Trees, Heaps & Graphs",
      description:
        "Model hierarchies, priority ordering, and real-world networks using traversals, balanced BST intuition, heaps, BFS, and DFS.",
      topics: [
        {
          id: "dsa-binary-trees-bst",
          slug: "binary-trees-bst",
          subjectSlug: "dsa",
          unitId: "dsa-u3",
          unitNumber: 3,
          unitTitle: "Trees, Heaps & Graphs",
          title: "Binary Trees, Traversals & BSTs",
          summary:
            "Traverse hierarchical data with preorder, inorder, postorder, and level-order, and understand Binary Search Tree ordering.",
          difficulty: "Intermediate",
          estimatedMinutes: 16,
          tags: ["trees", "bst", "traversal"],
          blocks: [
            {
              type: "paragraph",
              text: "A binary tree connects nodes in a parent-child hierarchy where every node has at most two children (left and right). A Binary Search Tree (BST) adds one rule: left subtree values are smaller than the node, and right subtree values are larger.",
            },
            {
              type: "code",
              language: "text",
              caption: "Sample BST — Inorder traversal produces sorted order: 2 5 7 10 15",
              code: `        10
       /  \\
      5    15
     / \\
    2   7`,
            },
            {
              type: "code",
              language: "cpp",
              caption: "Inorder traversal and BST search (O(h) time, where h = height)",
              code: `#include <iostream>

struct TreeNode {
    int val;
    TreeNode* left = nullptr;
    TreeNode* right = nullptr;
};

void inorder(const TreeNode* root) {
    if (!root) return;
    inorder(root->left);
    std::cout << root->val << " ";
    inorder(root->right);
}

bool bstSearch(const TreeNode* root, int target) {
    while (root) {
        if (root->val == target) return true;
        root = (target < root->val) ? root->left : root->right;
    }
    return false;
}

int main() {
    TreeNode n2{2}, n7{7}, n15{15};
    TreeNode n5{5, &n2, &n7};
    TreeNode root{10, &n5, &n15};

    inorder(&root); // 2 5 7 10 15
    std::cout << "\\nFound 7: " << std::boolalpha << bstSearch(&root, 7) << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Skewed BST Trap",
              text: "Inserting already-sorted numbers into a plain BST produces a chain of height n, degrading search from O(log n) to O(n). Self-balancing trees (AVL, Red-Black) guarantee O(log n) height.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Preorder (Root-L-R), Inorder (L-Root-R), Postorder (L-R-Root) all visit each node once: O(n).",
                "Inorder traversal of a BST always outputs values in ascending sorted order.",
                "Level-order traversal (BFS) uses a queue to process nodes layer by layer.",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-bst-visualgo",
              title: "Binary Search Tree Visualizer",
              url: "https://visualgo.net/en/bst",
              source: "VisuAlgo",
              kind: "interactive",
              description: "Interactive BST insertion, deletion, and traversal animations.",
              isFree: true,
            },
          ],
        },
        {
          id: "dsa-heaps",
          slug: "heaps-priority-queues",
          subjectSlug: "dsa",
          unitId: "dsa-u3",
          unitNumber: 3,
          unitTitle: "Trees, Heaps & Graphs",
          title: "Heaps & Priority Queues",
          summary:
            "Keep instant access to the smallest or largest item using complete binary trees stored inside a flat array.",
          difficulty: "Intermediate",
          estimatedMinutes: 13,
          tags: ["heap", "priority-queue", "top-k"],
          blocks: [
            {
              type: "paragraph",
              text: "A heap is a complete binary tree where every parent is greater than its children (Max-Heap) or smaller (Min-Heap). Because it is complete, it fits neatly inside a flat array with no child pointers: for index i, left = 2i + 1 and right = 2i + 2.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Finding the 3 largest numbers with a Min-Heap in O(n log k)",
              code: `#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::vector<int> scores = {42, 91, 67, 88, 73, 95, 58};
    const std::size_t k = 3;

    // Min-heap holds the k largest elements seen so far
    std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;
    for (int s : scores) {
        minHeap.push(s);
        if (minHeap.size() > k) {
            minHeap.pop(); // discard smallest
        }
    }

    std::cout << "Top 3 scores: ";
    while (!minHeap.empty()) {
        std::cout << minHeap.top() << " "; // 88 91 95
        minHeap.pop();
    }
    std::cout << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Top-K Rule of Thumb",
              text: "Use a Min-Heap of size k to find the k largest elements, and a Max-Heap of size k to find the k smallest. Each push/pop costs only O(log k).",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Peek top is O(1); push and pop are O(log n).",
                "std::priority_queue in C++ defaults to a Max-Heap.",
                "Heaps power Dijkstra's shortest path, task schedulers, and streaming medians.",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-heap-visualgo",
              title: "Binary Heap Visualizer",
              url: "https://visualgo.net/en/heap",
              source: "VisuAlgo",
              kind: "interactive",
              description: "Visualize sift-up, sift-down, and build-heap operations.",
              isFree: true,
            },
          ],
        },
        {
          id: "dsa-graphs",
          slug: "graphs-bfs-dfs",
          subjectSlug: "dsa",
          unitId: "dsa-u3",
          unitNumber: 3,
          unitTitle: "Trees, Heaps & Graphs",
          title: "Graphs, BFS & DFS",
          summary:
            "Represent networks using adjacency lists and traverse every reachable vertex safely in O(V + E) time.",
          difficulty: "Intermediate",
          estimatedMinutes: 16,
          tags: ["graphs", "bfs", "dfs", "adjacency-list"],
          blocks: [
            {
              type: "paragraph",
              text: "A graph is a set of vertices (V) connected by edges (E), which can be directed or undirected, weighted or unweighted. Adjacency lists store only existing edges, using O(V + E) memory — much better than an O(V²) matrix for sparse networks.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "BFS (shortest unweighted path) and DFS in C++17",
              code: `#include <iostream>
#include <queue>
#include <vector>

void bfs(int start, const std::vector<std::vector<int>>& adj) {
    std::vector<bool> visited(adj.size(), false);
    std::queue<int> q;
    visited[start] = true;
    q.push(start);

    while (!q.empty()) {
        int node = q.front();
        q.pop();
        std::cout << node << " ";
        for (int next : adj[node]) {
            if (!visited[next]) {
                visited[next] = true;
                q.push(next);
            }
        }
    }
}

int main() {
    std::vector<std::vector<int>> adj = {
        {1, 2},    // 0 -> 1, 2
        {0, 3},    // 1 -> 0, 3
        {0, 3},    // 2 -> 0, 3
        {1, 2, 4}, // 3 -> 1, 2, 4
        {3}        // 4 -> 3
    };
    bfs(0, adj); // 0 1 2 3 4
    std::cout << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Mark Visited When Enqueuing, Not When Popping",
              text: "In BFS, marking a node visited when popping allows the same neighbor to be pushed multiple times, wasting memory and time on dense graphs.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "BFS uses a queue and finds shortest paths in unweighted graphs.",
                "DFS uses recursion or a stack and excels at cycle checks, connected components, and topological sort.",
                "Both run in O(V + E) time with adjacency lists.",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-graph-cp",
              title: "Breadth-First Search Guide",
              url: "https://cp-algorithms.com/graph/breadth-first-search.html",
              source: "CP-Algorithms",
              kind: "docs",
              description:
                "Detailed BFS explanation, shortest-path reconstruction, and practice problems.",
              isFree: true,
            },
          ],
        },
      ],
    },

    // =========================================================================
    // UNIT 4: Searching, Sorting & Dynamic Programming (3 topics)
    // =========================================================================
    {
      id: "dsa-u4",
      number: 4,
      title: "Searching, Sorting & Dynamic Programming",
      description:
        "Master O(log n) binary search, compare core sorting strategies, and learn how memoization unlocks dynamic programming.",
      topics: [
        {
          id: "dsa-searching",
          slug: "linear-binary-search",
          subjectSlug: "dsa",
          unitId: "dsa-u4",
          unitNumber: 4,
          unitTitle: "Searching, Sorting & Dynamic Programming",
          title: "Linear & Binary Search",
          summary:
            "Use linear scan on unsorted data and bug-free binary search on sorted arrays or monotonic answer spaces.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["binary-search", "searching", "sorted"],
          blocks: [
            {
              type: "paragraph",
              text: "Linear search inspects elements one by one in O(n) and works on any array. Binary search requires sorted order, cutting the remaining search space in half each step for O(log n) time and O(1) space.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Overflow-safe iterative binary search in C++17",
              code: `#include <iostream>
#include <vector>

int binarySearch(const std::vector<int>& nums, int target) {
    int low = 0;
    int high = static_cast<int>(nums.size()) - 1;

    while (low <= high) {
        int mid = low + (high - low) / 2; // prevents (low + high) overflow
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}

int main() {
    std::vector<int> sorted = {3, 8, 15, 23, 42, 68};
    std::cout << "Index of 23: " << binarySearch(sorted, 23) << "\\n"; // 3
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Avoid Midpoint Overflow",
              text: "Always compute mid = low + (high - low) / 2 instead of (low + high) / 2 so large indices never overflow a 32-bit signed integer.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Use while (low <= high) for exact-match binary search.",
                "Binary search also works on 'answer spaces' (e.g., minimum feasible speed or capacity).",
                "Remember: sorting an unsorted array first costs O(n log n).",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-bs-khan",
              title: "Binary Search Guide",
              url: "https://www.khanacademy.org/computing/computer-science/algorithms/binary-search/a/binary-search",
              source: "Khan Academy",
              kind: "article",
              description: "Interactive step-by-step introduction to binary search.",
              isFree: true,
            },
          ],
        },
        {
          id: "dsa-sorting",
          slug: "sorting-algorithms",
          subjectSlug: "dsa",
          unitId: "dsa-u4",
          unitNumber: 4,
          unitTitle: "Searching, Sorting & Dynamic Programming",
          title: "Essential Sorting Algorithms",
          summary:
            "Compare Insertion, Merge, Quick, and Heap Sort across speed, memory, stability, and when to pick each.",
          difficulty: "Intermediate",
          estimatedMinutes: 16,
          tags: ["sorting", "merge-sort", "quick-sort"],
          blocks: [
            {
              type: "table",
              caption: "Complexity & stability comparison of core sorting algorithms",
              headers: ["Algorithm", "Best", "Average", "Worst", "Extra Space", "Stable?"],
              rows: [
                ["Insertion Sort", "O(n)", "O(n²)", "O(n²)", "O(1)", "Yes"],
                ["Merge Sort", "O(n log n)", "O(n log n)", "O(n log n)", "O(n)", "Yes"],
                ["Quick Sort", "O(n log n)", "O(n log n)", "O(n²)", "O(log n)", "No"],
                ["Heap Sort", "O(n log n)", "O(n log n)", "O(n log n)", "O(1)", "No"],
              ],
            },
            {
              type: "code",
              language: "cpp",
              caption: "Divide-and-conquer Merge Sort in C++17",
              code: `#include <iostream>
#include <vector>

void mergeRanges(std::vector<int>& arr, int left, int mid, int right) {
    std::vector<int> temp;
    int i = left, j = mid + 1;

    while (i <= mid && j <= right) {
        if (arr[i] <= arr[j]) temp.push_back(arr[i++]); // <= keeps stability
        else temp.push_back(arr[j++]);
    }
    while (i <= mid) temp.push_back(arr[i++]);
    while (j <= right) temp.push_back(arr[j++]);

    for (std::size_t k = 0; k < temp.size(); ++k) {
        arr[left + static_cast<int>(k)] = temp[k];
    }
}

void mergeSort(std::vector<int>& arr, int left, int right) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    mergeRanges(arr, left, mid, right);
}

int main() {
    std::vector<int> arr = {38, 27, 43, 3, 9, 82, 10};
    mergeSort(arr, 0, static_cast<int>(arr.size()) - 1);
    for (int x : arr) std::cout << x << " ";
    std::cout << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "note",
              title: "What Stability Means",
              text: "A stable sort keeps equal elements in their original relative order — crucial when sorting student records first by name, then by grade.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Merge Sort guarantees O(n log n) worst-case and preserves stability.",
                "Quick Sort is typically fastest in practice due to cache locality; pick randomized pivots to avoid O(n²).",
                "In production code, prefer std::sort (Introsort) or std::stable_sort.",
              ],
            },
          ],
          resources: [
            {
              id: "dsa-sort-visualgo",
              title: "Sorting Algorithm Visualizer",
              url: "https://visualgo.net/en/sorting",
              source: "VisuAlgo",
              kind: "interactive",
              description: "Watch Bubble, Insertion, Merge, Quick, and Counting Sort step by step.",
              isFree: true,
            },
          ],
        },
        {
          id: "dsa-dp-intro",
          slug: "dynamic-programming-intro",
          subjectSlug: "dsa",
          unitId: "dsa-u4",
          unitNumber: 4,
          unitTitle: "Searching, Sorting & Dynamic Programming",
          title: "Introduction to Dynamic Programming",
          summary:
            "Turn exponential recursion into fast polynomial solutions using memoization (top-down) and tabulation (bottom-up).",
          difficulty: "Advanced",
          estimatedMinutes: 18,
          tags: ["dp", "memoization", "tabulation"],
          blocks: [
            {
              type: "paragraph",
              text: "Dynamic Programming (DP) applies when a problem has two traits: overlapping subproblems (the same smaller calculation repeats many times) and optimal substructure (a big optimal answer builds from optimal smaller answers). Simply cache subproblem results so you never solve the same work twice.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Climbing Stairs: O(2ⁿ) recursion -> O(n) time, O(1) space DP",
              code: `#include <iostream>

// Ways to reach step n taking 1 or 2 steps at a time
int climbStairs(int n) {
    if (n <= 2) return n;
    int prev2 = 1; // ways(1)
    int prev1 = 2; // ways(2)

    for (int step = 3; step <= n; ++step) {
        int curr = prev1 + prev2;
        prev2 = prev1;
        prev1 = curr;
    }
    return prev1;
}

int main() {
    std::cout << "Ways for 6 steps: " << climbStairs(6) << "\\n"; // 13
    return 0;
}`,
            },
            {
              type: "bullets",
              title: "4-Step DP Recipe for Beginners",
              items: [
                "1. Define state clearly in English (e.g., dp[i] = ways to reach step i).",
                "2. Write the recurrence transition (dp[i] = dp[i-1] + dp[i-2]).",
                "3. Set base cases (dp[1] = 1, dp[2] = 2).",
                "4. Compute in topological order (or cache recursively) and optimize space if possible.",
              ],
            },
            {
              type: "tip",
              tone: "takeaway",
              title: "Start With Recursion, Then Memoize",
              text: "If DP tables feel confusing at first, write the clean recursive relation first, add a cache array (memoization), and only convert to bottom-up loops after the recurrence passes small tests.",
            },
          ],
          resources: [
            {
              id: "dsa-dp-cp",
              title: "Dynamic Programming Overview",
              url: "https://cp-algorithms.com/dynamic_programming/intro-to-dp.html",
              source: "CP-Algorithms",
              kind: "docs",
              description:
                "Clear beginner introduction to DP states, transitions, and classic problems.",
              isFree: true,
            },
          ],
        },
      ],
    },
  ],
};
