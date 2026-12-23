import type { ExternalResource, StudySubject } from "@/features/study-materials/types";

const CPP_OVERVIEW_RESOURCES: readonly ExternalResource[] = [
  {
    id: "cpp-res-learncpp",
    title: "LearnCpp.com — Free Modern C++ Tutorial",
    url: "https://www.learncpp.com/",
    source: "LearnCpp",
    kind: "book",
    description:
      "Comprehensive, beginner-friendly free curriculum teaching modern C++17/20 best practices from scratch.",
    isFree: true,
  },
  {
    id: "cpp-res-cppref",
    title: "cppreference — C++ Reference",
    url: "https://en.cppreference.com/w/cpp",
    source: "cppreference",
    kind: "docs",
    description:
      "The standard community-maintained reference for every C++ language feature and STL header.",
    isFree: true,
  },
  {
    id: "cpp-res-guidelines",
    title: "C++ Core Guidelines",
    url: "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines",
    source: "ISO C++ (Stroustrup & Sutter)",
    kind: "docs",
    description: "Official free rulebook for writing safe, fast, idiomatic modern C++.",
    isFree: true,
  },
];

export const cppSubject: StudySubject = {
  slug: "cpp",
  code: "C++",
  title: "C++ Programming",
  shortTitle: "C++",
  description:
    "Write clean, high-performance modern C++17/20 — references, RAII, smart pointers, move semantics, STL containers and algorithms, lambdas, templates, and concurrency.",
  accent: "royal",
  unitCount: 4,
  topicCount: 13,
  overviewResources: CPP_OVERVIEW_RESOURCES,
  units: [
    // =========================================================================
    // UNIT 1: Modern C++ Basics & Safety (4 topics)
    // =========================================================================
    {
      id: "cpp-u1",
      number: 1,
      title: "Modern C++ Basics & Safety",
      description:
        "Learn why modern C++ feels completely different from 'C with classes' using streams, references, `const`, `std::string`, and `std::vector`.",
      topics: [
        {
          id: "cpp-basics-io",
          slug: "modern-cpp-namespaces-streams",
          subjectSlug: "cpp",
          unitId: "cpp-u1",
          unitNumber: 1,
          unitTitle: "Modern C++ Basics & Safety",
          title: "Modern C++ Basics, Namespaces & Stream I/O",
          summary:
            "Use type-safe `std::cin` / `std::cout`, brace initialization, and explicit `std::` namespaces cleanly.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["iostream", "namespace", "init", "modern-cpp"],
          blocks: [
            {
              type: "paragraph",
              text: "C++ combines C's zero-overhead hardware speed with high-level safety features like type-safe streams, automatic cleanup, and generic containers. Always target at least C++17 (`-std=c++17`) when learning.",
            },
            {
              type: "code",
              language: "cpp",
              caption:
                "Clean modern C++17 starter (compile: g++ -std=c++17 -Wall -Wextra main.cpp)",
              code: `#include <iostream>
#include <string>

int main() {
    std::string name{};
    int year{2}; // Brace initialization catches narrowing bugs (e.g. {2.5})

    std::cout << "Enter first name: ";
    if (std::cin >> name) {
        std::cout << "Welcome, " << name << " (Year " << year << ")\\n";
    }
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Prefer `'\\n'` Over `std::endl`",
              text: "`std::endl` prints a newline AND forces an expensive output buffer flush every time. Use `'\\n'` in loops and competitive programming for much faster output.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Prefer explicit `std::` prefixes over `using namespace std;` in headers and real projects.",
                "Brace initialization (`int x{5};`) prevents accidental narrowing conversions like `double` → `int`.",
                "Compile with `-std=c++17 -Wall -Wextra` to catch warnings immediately.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-basics-learncpp",
              title: "LearnCpp — C++ Basics & Initialization",
              url: "https://www.learncpp.com/",
              source: "LearnCpp",
              kind: "book",
              description:
                "Step-by-step free lessons on setup, streams, and modern initialization.",
              isFree: true,
            },
          ],
        },
        {
          id: "cpp-references-const",
          slug: "references-const-auto",
          subjectSlug: "cpp",
          unitId: "cpp-u1",
          unitNumber: 1,
          unitTitle: "Modern C++ Basics & Safety",
          title: "References, const Correctness & auto",
          summary:
            "Avoid unnecessary copies with `const T&`, alias existing variables safely, and let `auto` reduce clutter.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["references", "const", "auto", "safety"],
          blocks: [
            {
              type: "paragraph",
              text: "A reference (`T&`) is a safe alias for an existing variable — it must be initialized when declared, cannot be null, and cannot be reseated to point elsewhere. Passing large objects by `const T&` gives zero-copy speed with read-only safety.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Passing by const reference vs. mutating reference",
              code: `#include <iostream>
#include <string>

void greet(const std::string& name) { // No copy, cannot modify caller's string
    std::cout << "Hello, " << name << "\\n";
}

void addBonus(int& score, int bonus) { // Mutates caller's variable directly
    score += bonus;
}

int main() {
    std::string student{"Ananya"};
    int marks = 88;
    addBonus(marks, 5);
    greet(student);
    std::cout << "Updated marks: " << marks << "\\n";
    return 0;
}`,
            },
            {
              type: "table",
              caption: "Quick parameter-passing guide",
              headers: ["Parameter Type", "Copies?", "Can Mutate?", "Best For"],
              rows: [
                ["T (by value)", "Yes", "Only local copy", "Small types (`int`, `double`, `char`)"],
                ["const T&", "No", "No", "Strings, vectors, structs you only read"],
                ["T&", "No", "Yes", "When the function must modify the caller's object"],
              ],
            },
            {
              type: "tip",
              tone: "warning",
              title: "Never Return a Reference to a Local Variable",
              text: "Just like returning a pointer to a local in C, returning `int&` to a local variable leaves a dangling reference after the function exits.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Use `const T&` by default for read-only non-trivial parameters.",
                "Use `auto` for long iterator or lambda types — not when it hides an unclear numeric type.",
                "Mark variables and methods `const` wherever mutation isn't intended.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-ref-guidelines",
              title: "C++ Core Guidelines — Parameter Passing",
              url: "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines",
              source: "ISO C++",
              kind: "docs",
              description: "Official advice on passing by value, `const&`, and references.",
              isFree: true,
            },
          ],
        },
        {
          id: "cpp-functions-overloading",
          slug: "function-overloading-default-args",
          subjectSlug: "cpp",
          unitId: "cpp-u1",
          unitNumber: 1,
          unitTitle: "Modern C++ Basics & Safety",
          title: "Function Overloading & Default Arguments",
          summary:
            "Reuse clean function names for different parameter types and supply sensible trailing defaults.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["overloading", "default-args", "constexpr"],
          blocks: [
            {
              type: "paragraph",
              text: "Unlike C, C++ lets multiple functions share the exact same name as long as their parameter lists differ in count or type. The compiler picks the right overload at compile time using overload resolution.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Function overloading + constexpr compile-time helper",
              code: `#include <iostream>
#include <string>

constexpr int area(int side) { return side * side; }
constexpr int area(int width, int height) { return width * height; }

void logMessage(const std::string& msg, const std::string& tag = "INFO") {
    std::cout << "[" << tag << "] " << msg << "\\n";
}

int main() {
    std::cout << "Square: " << area(5) << ", Rect: " << area(4, 6) << "\\n";
    logMessage("Server ready");
    logMessage("Low disk", "WARN");
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Return Type Alone Cannot Overload",
              text: "`int foo()` and `double foo()` in the same scope fail to compile because the caller might ignore the return value, leaving the call ambiguous.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Default arguments must appear at the right end of the parameter list.",
                "Define default arguments once (in the header declaration), not repeated in the `.cpp` file.",
                "Use `constexpr` for small pure functions that can be evaluated at compile time.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-ov-learncpp",
              title: "LearnCpp — Function Overloading & Default Arguments",
              url: "https://www.learncpp.com/",
              source: "LearnCpp",
              kind: "book",
              description: "Explains overload resolution rules and ambiguity pitfalls clearly.",
              isFree: true,
            },
          ],
        },
        {
          id: "cpp-strings-vectors",
          slug: "std-string-std-vector",
          subjectSlug: "cpp",
          unitId: "cpp-u1",
          unitNumber: 1,
          unitTitle: "Modern C++ Basics & Safety",
          title: "std::string, std::vector & Range-Based Loops",
          summary:
            "Replace fragile raw C arrays and manual `malloc` buffers with automatic, safe standard library types.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["vector", "string", "range-for", "stl"],
          blocks: [
            {
              type: "paragraph",
              text: "In modern C++, `std::string` and `std::vector<T>` replace 95% of raw arrays. They track their own length, grow dynamically, support bounds-checked `.at()`, and free their memory automatically when they go out of scope.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Using std::vector and range-based for cleanly",
              code: `#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> subjects{"DSA", "OOPD", "OS"};
    subjects.push_back("C++");

    for (const auto& s : subjects) {
        std::cout << "- " << s << "\\n";
    }
    std::cout << "Total: " << subjects.size() << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Range-Based For Loop Rule",
              text: "Use `for (const auto& item : list)` to read without copying, `for (auto& item : list)` to modify items in place, and `for (auto x : list)` only for tiny primitives like `int`.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "`vec[i]` is fast (no bounds check); `vec.at(i)` throws `std::out_of_range` if invalid.",
                "Use `vec.reserve(n)` when you know the rough size up front to avoid repeated reallocations.",
                "Use `std::getline(std::cin, text)` to read strings that contain spaces.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-vec-cppref",
              title: "cppreference — std::vector",
              url: "https://en.cppreference.com/w/cpp/container",
              source: "cppreference",
              kind: "docs",
              description:
                "Reference for `std::vector`, `std::string`, and STL container guarantees.",
              isFree: true,
            },
          ],
        },
      ],
    },
    // =========================================================================
    // UNIT 2: Resource Management & Value Semantics (3 topics)
    // =========================================================================
    {
      id: "cpp-u2",
      number: 2,
      title: "Resource Management & Value Semantics",
      description:
        "Master C++'s signature idea — RAII — so memory, files, and locks clean themselves up automatically even when errors happen.",
      topics: [
        {
          id: "cpp-raii-smart-pointers",
          slug: "raii-unique-ptr-shared-ptr",
          subjectSlug: "cpp",
          unitId: "cpp-u2",
          unitNumber: 2,
          unitTitle: "Resource Management & Value Semantics",
          title: "RAII & Smart Pointers (unique_ptr, shared_ptr)",
          summary:
            "Eliminate manual `new`/`delete` leaks by tying resource lifetime directly to object scope.",
          difficulty: "Intermediate",
          estimatedMinutes: 15,
          tags: ["raii", "unique_ptr", "shared_ptr", "memory"],
          blocks: [
            {
              type: "paragraph",
              text: "RAII (Resource Acquisition Is Initialization) means acquiring a resource (heap memory, file handle, mutex) inside a constructor and releasing it inside the destructor. Because C++ guarantees destructors run when leaving scope, leaks become structurally hard to create.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Using std::make_unique and std::make_shared safely",
              code: `#include <iostream>
#include <memory>
#include <string>

struct Note {
    std::string title;
    explicit Note(std::string t) : title(std::move(t)) {}
    ~Note() { std::cout << "Destroyed: " << title << "\\n"; }
};

int main() {
    // Exclusive ownership (zero overhead vs raw pointer)
    auto n1 = std::make_unique<Note>("RAII Guide");

    // Shared ownership (reference-counted)
    auto s1 = std::make_shared<Note>("Shared Syllabus");
    auto s2 = s1; // ref count is now 2
    std::cout << "Shared uses: " << s1.use_count() << "\\n";
    return 0; // Both Notes destroy automatically!
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Watch Out for `shared_ptr` Cycles",
              text: "If Object A holds a `shared_ptr` to B and B holds a `shared_ptr` to A, their reference counts never hit zero — leaking both! Break cycles with `std::weak_ptr`.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Default to stack objects or `std::vector` first; use `std::unique_ptr` when you need heap polymorphism.",
                "Use `std::make_unique` / `std::make_shared` instead of bare `new` and `delete`.",
                "Raw pointers (`T*`) in modern C++ should mean 'non-owning observer', never 'please remember to delete me'.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-smart-cppref",
              title: "cppreference — Smart Pointers (<memory>)",
              url: "https://en.cppreference.com/w/cpp/memory",
              source: "cppreference",
              kind: "docs",
              description: "Reference for `unique_ptr`, `shared_ptr`, and `weak_ptr`.",
              isFree: true,
            },
          ],
        },
        {
          id: "cpp-move-semantics",
          slug: "move-semantics-rule-of-zero",
          subjectSlug: "cpp",
          unitId: "cpp-u2",
          unitNumber: 2,
          unitTitle: "Resource Management & Value Semantics",
          title: "Copy vs. Move Semantics & Rule of Zero/Five",
          summary:
            "Transfer ownership of large heap buffers cheaply with moves instead of making expensive deep copies.",
          difficulty: "Advanced",
          estimatedMinutes: 16,
          tags: ["move-semantics", "rvalue", "rule-of-zero", "rule-of-five"],
          blocks: [
            {
              type: "paragraph",
              text: "Copying a `std::vector` of 1,000,000 integers allocates a brand-new buffer and copies every integer. Moving it simply steals the internal pointer and sets the old temporary vector to empty — O(1) time and zero new allocations!",
            },
            {
              type: "example",
              title: "Everyday analogy: Copying a book vs. handing it over",
              scenario:
                "Copy = photocopying all 500 pages so both people own identical books. Move = handing the physical book to your friend because you are done with it.",
              explanation:
                "The C++ compiler automatically moves temporary values (rvalues). `std::move(x)` casts an existing named variable (lvalue) to an rvalue to say 'you may steal from `x` now'.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Moving a std::vector without copying its elements",
              code: `#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::vector<int> a{1, 2, 3, 4, 5};
    std::vector<int> b = std::move(a); // O(1) pointer swap/transfer

    std::cout << "b size: " << b.size() << "\\n";
    std::cout << "a size (valid but unspecified): " << a.size() << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "takeaway",
              title: "Prefer the Rule of Zero",
              text: "If your class stores `std::string`, `std::vector`, and `std::unique_ptr`, write **zero** custom destructors, copy constructors, or move constructors. Only apply the Rule of Five when manually managing a raw handle or pointer.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "`std::move` itself moves nothing — it only casts to an rvalue reference so move constructors can run.",
                "A moved-from object remains valid to destroy or reassign, though its value shouldn't be assumed.",
                "Never `return std::move(local);` — it blocks compiler copy elision (NRVO).",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-rule5-cppref",
              title: "cppreference — Rule of Three / Five / Zero",
              url: "https://en.cppreference.com/w/cpp/language/rule_of_three",
              source: "cppreference",
              kind: "docs",
              description: "Definitive summary of special member functions and ownership safety.",
              isFree: true,
            },
          ],
        },
        {
          id: "cpp-exceptions",
          slug: "exceptions-noexcept-optional",
          subjectSlug: "cpp",
          unitId: "cpp-u2",
          unitNumber: 2,
          unitTitle: "Resource Management & Value Semantics",
          title: "Exceptions, noexcept & Error Handling",
          summary:
            "Handle exceptional failures cleanly by catching by `const&`, and represent expected 'missing' values with `std::optional`.",
          difficulty: "Intermediate",
          estimatedMinutes: 13,
          tags: ["exceptions", "noexcept", "optional", "errors"],
          blocks: [
            {
              type: "paragraph",
              text: "Exceptions separate normal logic from failure handling and automatically unwind the stack — calling RAII destructors along the way so resources don't leak. For expected 'not found' cases, prefer `std::optional<T>` instead of throwing.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Throwing standard exceptions and catching by const reference",
              code: `#include <iostream>
#include <stdexcept>

double divide(double a, double b) {
    if (b == 0.0) {
        throw std::invalid_argument("Division by zero");
    }
    return a / b;
}

int main() {
    try {
        std::cout << divide(10.0, 2.0) << "\\n";
        std::cout << divide(5.0, 0.0) << "\\n";
    } catch (const std::invalid_argument& e) {
        std::cerr << "Error: " << e.what() << "\\n";
    }
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Never Throw From a Destructor",
              text: "If a destructor throws while another exception is already unwinding the stack, C++ immediately calls `std::terminate()` and crashes the program.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Always throw by value and catch by `const&` to prevent object slicing and extra copies.",
                "Mark functions that cannot fail (like move constructors) as `noexcept`.",
                "Use exceptions for truly unexpected failures, not everyday loop control.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-err-guidelines",
              title: "C++ Core Guidelines — Error Handling",
              url: "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines",
              source: "ISO C++",
              kind: "docs",
              description: "Practical rules for exception safety and clean API error reporting.",
              isFree: true,
            },
          ],
        },
      ],
    },
    // =========================================================================
    // UNIT 3: Standard Template Library (STL) (3 topics)
    // =========================================================================
    {
      id: "cpp-u3",
      number: 3,
      title: "Standard Template Library (STL)",
      description:
        "Save hours of boilerplate in labs, interviews, and projects by choosing the right STL container, algorithms, and lambdas.",
      topics: [
        {
          id: "cpp-stl-containers",
          slug: "choosing-stl-containers",
          subjectSlug: "cpp",
          unitId: "cpp-u3",
          unitNumber: 3,
          unitTitle: "Standard Template Library (STL)",
          title: "Choosing the Right STL Container",
          summary:
            "Compare `vector`, `deque`, `set`, `map`, and `unordered_map` so you pick the fastest structure every time.",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["stl", "map", "unordered_map", "set", "vector"],
          blocks: [
            {
              type: "paragraph",
              text: "Most C++ performance bugs come from picking the wrong container. Understanding the backing data structure behind each STL container makes time complexities effortless to remember.",
            },
            {
              type: "table",
              caption: "STL container cheat sheet",
              headers: ["Container", "Underlying Structure", "Lookup", "Sorted?"],
              rows: [
                ["std::vector", "Contiguous dynamic array", "O(1) by index", "No (unless sorted)"],
                ["std::deque", "Segmented blocks", "O(1) push/pop both ends", "No"],
                [
                  "std::map / std::set",
                  "Balanced BST (Red-Black Tree)",
                  "O(log n)",
                  "Yes (by key)",
                ],
                ["std::unordered_map / set", "Hash table", "O(1) avg, O(n) worst", "No"],
                [
                  "std::priority_queue",
                  "Binary heap",
                  "O(1) top, O(log n) push/pop",
                  "Top is max (by default)",
                ],
              ],
            },
            {
              type: "code",
              language: "cpp",
              caption: "Word frequency counter using std::unordered_map",
              code: `#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>

int main() {
    std::vector<std::string> words{"dsa", "os", "dsa", "cpp", "os", "dsa"};
    std::unordered_map<std::string, int> freq;

    for (const auto& w : words) {
        freq[w]++; // Inserts 0 automatically if missing, then increments
    }

    for (const auto& [word, count] : freq) {
        std::cout << word << ": " << count << "\\n";
    }
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "`map[key]` Silently Inserts Missing Keys",
              text: "If you only want to check whether a key exists without modifying the map, use `map.find(key) != map.end()` (or `map.contains(key)` in C++20).",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Default to `std::vector` — contiguous memory gives unbeatable CPU cache locality.",
                "Use `unordered_map` for fast average lookup; use `map` when you need sorted keys or range queries.",
                "Always check key existence with `.find()` if you don't want accidental default insertion.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-cont-cppref",
              title: "cppreference — Containers Library",
              url: "https://en.cppreference.com/w/cpp/container",
              source: "cppreference",
              kind: "docs",
              description:
                "Complete complexity and iterator-invalidation tables for every STL container.",
              isFree: true,
            },
          ],
        },
        {
          id: "cpp-iterators-algorithms",
          slug: "iterators-and-stl-algorithms",
          subjectSlug: "cpp",
          unitId: "cpp-u3",
          unitNumber: 3,
          unitTitle: "Standard Template Library (STL)",
          title: "Iterators & `<algorithm>` Essentials",
          summary:
            "Write expressive, bug-free loops using `std::sort`, `std::binary_search`, `std::find`, and the erase-remove idiom.",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["algorithm", "iterators", "sort", "erase-remove"],
          blocks: [
            {
              type: "paragraph",
              text: "Iterators act like generalized pointers connecting containers to algorithms. Most `<algorithm>` functions work on half-open ranges `[first, last)` where `begin()` points to the first item and `end()` points one past the last.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Sorting, binary search, and erase-remove in C++17",
              code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> nums{5, 2, 8, 2, 9, 1};

    std::sort(nums.begin(), nums.end()); // O(n log n)
    bool found = std::binary_search(nums.begin(), nums.end(), 8);
    std::cout << "Contains 8? " << (found ? "Yes" : "No") << "\\n";

    // Remove all occurrences of 2 (erase-remove idiom)
    nums.erase(std::remove(nums.begin(), nums.end(), 2), nums.end());

    for (int x : nums) std::cout << x << " ";
    std::cout << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "`std::remove` Does NOT Shrink the Vector",
              text: "Algorithms operate on iterators, not containers directly. `std::remove` shifts kept elements forward and returns the new logical end — you must pass that iterator to `vec.erase(...)` to actually shrink the vector (or use `std::erase` in C++20).",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Always check `it != vec.end()` before dereferencing the iterator returned by `std::find`.",
                "`std::binary_search`, `std::lower_bound`, and `std::upper_bound` require a sorted range.",
                "Prefer tested `<algorithm>` functions over handwritten raw index loops.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-alg-cppref",
              title: "cppreference — Algorithms Library (<algorithm>)",
              url: "https://en.cppreference.com/w/cpp/algorithm",
              source: "cppreference",
              kind: "docs",
              description:
                "Full catalog of sorting, searching, transforming, and numeric STL algorithms.",
              isFree: true,
            },
          ],
        },
        {
          id: "cpp-lambdas-comparators",
          slug: "lambdas-custom-comparators",
          subjectSlug: "cpp",
          unitId: "cpp-u3",
          unitNumber: 3,
          unitTitle: "Standard Template Library (STL)",
          title: "Lambda Expressions & Custom Comparators",
          summary:
            "Define tiny inline functions right where you need them for custom sorting, filtering, and callbacks.",
          difficulty: "Intermediate",
          estimatedMinutes: 13,
          tags: ["lambda", "comparator", "captures", "stl"],
          blocks: [
            {
              type: "paragraph",
              text: "A lambda is an anonymous function written inline with the syntax `[captures](params) { body }`. The capture list `[...]` controls which outer variables the lambda can see — by value (`[x]`) or by reference (`[&x]`).",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Sorting structs by custom criteria and counting with a captured threshold",
              code: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Task {
    std::string name;
    int priority;
};

int main() {
    std::vector<Task> tasks{{"Lab", 2}, {"Exam", 1}, {"Quiz", 3}};

    std::sort(tasks.begin(), tasks.end(), [](const Task& a, const Task& b) {
        return a.priority < b.priority; // Strict weak ordering (<, never <=)
    });

    int minPriority = 2;
    auto countLow = std::count_if(tasks.begin(), tasks.end(), [minPriority](const Task& t) {
        return t.priority >= minPriority;
    });

    std::cout << "Top task: " << tasks.front().name << " | Low count: " << countLow << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Comparator Must Use `<`, Never `<=`",
              text: "`std::sort` requires *strict weak ordering*: comparing an element to itself must return `false`. Writing `a <= b` triggers undefined behavior and crashes on large inputs.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Use `[&]` only when the lambda won't outlive the current function scope.",
                "Prefer explicit captures like `[threshold]` when storing a lambda to avoid dangling references.",
                "Lambdas pair seamlessly with `std::sort`, `std::count_if`, `std::find_if`, and `std::for_each`.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-lam-cppref",
              title: "cppreference — Lambda Expressions",
              url: "https://en.cppreference.com/w/cpp/language/lambda",
              source: "cppreference",
              kind: "docs",
              description: "Detailed guide to lambda syntax, captures, and generic lambdas.",
              isFree: true,
            },
          ],
        },
      ],
    },
    // =========================================================================
    // UNIT 4: Templates, Concurrency & Modern Idioms (3 topics)
    // =========================================================================
    {
      id: "cpp-u4",
      number: 4,
      title: "Templates, Concurrency & Modern Idioms",
      description:
        "Write reusable generic code with templates, adopt expressive C++17 utilities, and guard shared state safely across threads.",
      topics: [
        {
          id: "cpp-templates",
          slug: "function-class-templates",
          subjectSlug: "cpp",
          unitId: "cpp-u4",
          unitNumber: 4,
          unitTitle: "Templates, Concurrency & Modern Idioms",
          title: "Function & Class Templates",
          summary:
            "Write a single type-safe blueprint that works for any type with zero runtime overhead.",
          difficulty: "Intermediate",
          estimatedMinutes: 15,
          tags: ["templates", "generics", "header-only"],
          blocks: [
            {
              type: "paragraph",
              text: "Templates are compile-time blueprints. Instead of duplicating `maxInt`, `maxDouble`, and `maxString`, you write one `template <typename T>` function — the compiler generates the exact machine code for each type you actually use.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Generic max function and a tiny Pair class template",
              code: `#include <iostream>
#include <string>

template <typename T>
T maxValue(const T& a, const T& b) {
    return (a < b) ? b : a;
}

template <typename K, typename V>
struct Entry {
    K key;
    V value;
};

int main() {
    std::cout << maxValue(10, 25) << "\\n";
    std::cout << maxValue(std::string{"alpha"}, std::string{"beta"}) << "\\n";

    Entry<std::string, int> score{"DSA", 96};
    std::cout << score.key << ": " << score.value << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "note",
              title: "Why Templates Usually Live in Header Files",
              text: "The compiler needs the full template definition when instantiating it for a concrete type like `Entry<string, int>`, so keep template implementations inside `.h`/`.hpp` files.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Templates deliver generics with zero runtime boxing or virtual-call cost.",
                "In C++20, *concepts* let you constrain template types for far cleaner error messages.",
                "All of STL (`vector<T>`, `map<K, V>`) is built with C++ templates.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-tpl-cppref",
              title: "cppreference — Templates",
              url: "https://en.cppreference.com/w/cpp/language/templates",
              source: "cppreference",
              kind: "docs",
              description: "Reference for function templates, class templates, and specialization.",
              isFree: true,
            },
          ],
        },
        {
          id: "cpp-modern-features",
          slug: "modern-cpp17-helpers",
          subjectSlug: "cpp",
          unitId: "cpp-u4",
          unitNumber: 4,
          unitTitle: "Templates, Concurrency & Modern Idioms",
          title: "Modern C++17 Helpers (optional, string_view, bindings)",
          summary:
            "Write cleaner, faster APIs with `std::optional`, `std::string_view`, and structured bindings.",
          difficulty: "Intermediate",
          estimatedMinutes: 13,
          tags: ["cpp17", "optional", "string_view", "structured-bindings"],
          blocks: [
            {
              type: "paragraph",
              text: "C++17 introduced small everyday tools that dramatically cut boilerplate and hidden string copies. Knowing these three idioms instantly makes your C++ code look modern and professional.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Three everyday C++17 helpers in one clean program",
              code: `#include <iostream>
#include <optional>
#include <string>
#include <string_view>
#include <utility>

std::optional<int> findIndex(std::string_view text, char target) {
    auto pos = text.find(target);
    if (pos == std::string_view::npos) return std::nullopt;
    return static_cast<int>(pos);
}

int main() {
    auto idx = findIndex("StudySync", 'S');
    if (idx.has_value()) {
        std::cout << "Found at index " << *idx << "\\n";
    }

    std::pair<std::string, int> module{"C++", 13};
    const auto& [name, topics] = module; // Structured binding
    std::cout << name << " has " << topics << " topics\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "`std::string_view` Does NOT Own Its Characters",
              text: "Never return a `std::string_view` pointing to a local `std::string` built inside a function — it becomes dangling immediately when the local string is destroyed.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "`std::optional<T>` makes 'may be absent' explicit — no more magic `-1` return codes.",
                "`std::string_view` accepts both string literals and `std::string` without allocating a copy.",
                "Structured bindings (`auto& [k, v]`) make iterating over maps remarkably readable.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-mod-learncpp",
              title: "LearnCpp — Modern C++ Idioms",
              url: "https://www.learncpp.com/",
              source: "LearnCpp",
              kind: "book",
              description:
                "Free lessons covering `std::string_view`, `std::optional`, and C++17/20 features.",
              isFree: true,
            },
          ],
        },
        {
          id: "cpp-concurrency-basics",
          slug: "cpp-threads-mutex-lock-guard",
          subjectSlug: "cpp",
          unitId: "cpp-u4",
          unitNumber: 4,
          unitTitle: "Templates, Concurrency & Modern Idioms",
          title: "Concurrency Basics (std::thread, mutex, lock_guard)",
          summary:
            "Launch portable threads in C++ and protect shared data with exception-safe RAII lock wrappers.",
          difficulty: "Advanced",
          estimatedMinutes: 16,
          tags: ["threads", "mutex", "lock_guard", "concurrency"],
          blocks: [
            {
              type: "paragraph",
              text: "Since C++11, concurrency is built directly into the standard library (`<thread>`, `<mutex>`, `<atomic>`). Combine `std::mutex` with RAII wrappers like `std::lock_guard` or `std::scoped_lock` so locks unlock automatically — even if an exception is thrown.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Thread-safe counter using std::thread + std::lock_guard",
              code: `#include <iostream>
#include <mutex>
#include <thread>

int main() {
    int counter = 0;
    std::mutex mtx;

    auto worker = [&]() {
        for (int i = 0; i < 100000; ++i) {
            std::lock_guard<std::mutex> guard(mtx); // Auto-unlocks at end of iteration
            ++counter;
        }
    };

    std::thread t1(worker);
    std::thread t2(worker);
    t1.join();
    t2.join();

    std::cout << "Final counter: " << counter << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Need to Lock Two Mutexes at Once?",
              text: "Use `std::scoped_lock lock(mtxA, mtxB);` (C++17). It uses a deadlock-avoidance algorithm automatically so locking order mistakes cannot freeze your threads.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Always `join()` (or `detach()`) a `std::thread` before it is destroyed, or `std::terminate()` is called.",
                "Never call raw `mtx.lock()`/`mtx.unlock()` manually — prefer `std::lock_guard` or `std::scoped_lock`.",
                "For simple numeric counters, `std::atomic<int>` is faster and lock-free.",
              ],
            },
          ],
          resources: [
            {
              id: "cpp-conc-cppref",
              title: "cppreference — Thread Support Library",
              url: "https://en.cppreference.com/w/cpp",
              source: "cppreference",
              kind: "docs",
              description:
                "Reference for `<thread>`, `<mutex>`, `<atomic>`, and `<condition_variable>`.",
              isFree: true,
            },
          ],
        },
      ],
    },
  ],
};
