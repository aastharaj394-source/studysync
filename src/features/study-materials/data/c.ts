import type { ExternalResource, StudySubject } from "@/features/study-materials/types";

const C_OVERVIEW_RESOURCES: readonly ExternalResource[] = [
  {
    id: "c-res-beej",
    title: "Beej's Guide to C Programming",
    url: "https://beej.us/guide/bgc/",
    source: "Brian 'Beej' Hall",
    kind: "book",
    description:
      "Friendly, thorough, completely free textbook covering C from hello world to pointers and memory.",
    isFree: true,
  },
  {
    id: "c-res-cppref",
    title: "cppreference — C Standard Library Reference",
    url: "https://en.cppreference.com/w/c",
    source: "cppreference",
    kind: "docs",
    description: "Accurate, up-to-date reference for C syntax, headers, and standard functions.",
    isFree: true,
  },
  {
    id: "c-res-learnc",
    title: "Learn-C.org — Interactive C Tutorial",
    url: "https://www.learn-c.org/",
    source: "Learn-C.org",
    kind: "interactive",
    description: "Run short beginner C exercises directly in your browser without local setup.",
    isFree: true,
  },
  {
    id: "c-res-gnu",
    title: "GNU C Reference Manual",
    url: "https://www.gnu.org/software/gnu-c-manual/gnu-c-manual.html",
    source: "GNU Project",
    kind: "docs",
    description: "Free reference manual detailing C data types, operators, and language rules.",
    isFree: true,
  },
];

export const cSubject: StudySubject = {
  slug: "c",
  code: "C",
  title: "C Programming",
  shortTitle: "C",
  description:
    "Master foundational systems programming in C — compilation, control flow, pointers, dynamic memory, structs, file I/O, and safe debugging.",
  accent: "navy",
  unitCount: 4,
  topicCount: 13,
  overviewResources: C_OVERVIEW_RESOURCES,
  units: [
    // =========================================================================
    // UNIT 1: C Foundations & Control Flow (4 topics)
    // =========================================================================
    {
      id: "c-u1",
      number: 1,
      title: "C Foundations & Control Flow",
      description:
        "Understand how C turns text into machine code, master types and formatted I/O, and structure logic with loops and functions.",
      topics: [
        {
          id: "c-basics-compilation",
          slug: "compilation-types-variables",
          subjectSlug: "c",
          unitId: "c-u1",
          unitNumber: 1,
          unitTitle: "C Foundations & Control Flow",
          title: "Compilation Pipeline, Variables & Data Types",
          summary:
            "Follow a `.c` file through preprocessing, compiling, assembling, and linking, and pick the right C data types.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["compiler", "gcc", "types", "foundations"],
          blocks: [
            {
              type: "paragraph",
              text: "Unlike interpreted languages, C is compiled directly into fast native machine code before it runs. Learning the 4-stage pipeline makes compiler and linker error messages easy to decode.",
            },
            {
              type: "code",
              language: "text",
              caption: "From source code to executable binary",
              code: `main.c --(Preprocessor)--> main.i --(Compiler)--> main.s --(Assembler)--> main.o --(Linker)--> app`,
            },
            {
              type: "code",
              language: "c",
              caption: "First C program (compile with: gcc -Wall -Wextra -std=c11 main.c -o app)",
              code: `#include <stdio.h>

int main(void) {
    int semester = 3;
    double gpa = 8.95;
    char grade = 'A';

    printf("Semester %d | GPA: %.2f | Grade: %c\\n", semester, gpa, grade);
    printf("Size of int: %zu bytes\\n", sizeof(int));
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Always Compile With Warnings Enabled",
              text: "Make `-Wall -Wextra` a habit from day one. Compiler warnings catch uninitialized variables, wrong `printf` format specifiers, and subtle bugs before you even run the program.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Use `sizeof(type)` and `%zu` instead of assuming `int` is always 4 bytes on every machine.",
                "`return 0;` from `main` signals success to the operating system.",
                "Always initialize local variables — uninitialized local memory holds garbage values.",
              ],
            },
          ],
          resources: [
            {
              id: "c-basics-beej",
              title: "Beej's Guide — Hello World & Variables",
              url: "https://beej.us/guide/bgc/",
              source: "Beej's Guide to C",
              kind: "book",
              description: "Gentle introduction to compiling C programs and core types.",
              isFree: true,
            },
          ],
        },
        {
          id: "c-io-operators",
          slug: "formatted-io-and-operators",
          subjectSlug: "c",
          unitId: "c-u1",
          unitNumber: 1,
          unitTitle: "C Foundations & Control Flow",
          title: "Formatted I/O (printf/scanf) & Operators",
          summary:
            "Read user input safely with `scanf`, avoid integer division traps, and use short-circuit logic correctly.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["printf", "scanf", "operators", "io"],
          blocks: [
            {
              type: "paragraph",
              text: "`printf` formats values for output, while `scanf` reads input into memory addresses (which is why you must pass `&variable`). Matching format specifiers exactly is critical in C.",
            },
            {
              type: "table",
              caption: "Essential printf / scanf format specifiers",
              headers: ["Type", "Specifier", "Notes"],
              rows: [
                ["int", "%d", "Signed decimal integer"],
                ["double", "%f (printf) / %lf (scanf)", "Always use %lf in scanf for double!"],
                ["char", "%c", "Use ' %c' in scanf to skip leftover newline"],
                ["size_t", "%zu", "For sizeof() results and array lengths"],
                ["string (char*)", "%s", "Limit width in scanf (e.g. %31s) to prevent overflow"],
              ],
            },
            {
              type: "code",
              language: "c",
              caption: "Safe input check and avoiding integer division truncation",
              code: `#include <stdio.h>

int main(void) {
    int total = 0, count = 0;
    printf("Enter total marks and number of subjects: ");
    if (scanf("%d %d", &total, &count) != 2 || count <= 0) {
        fprintf(stderr, "Invalid input.\\n");
        return 1;
    }

    double average = (double)total / count; // Cast BEFORE dividing
    printf("Average: %.2f\\n", average);
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Two Classic Beginner Traps",
              text: "`5 / 2` evaluates to `2` (integer division), NOT `2.5` — cast at least one operand to `(double)`. Also, writing `if (x = 5)` assigns 5 instead of comparing `if (x == 5)`.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "`scanf` returns the count of successfully parsed items — always check it.",
                "Logical operators `&&` and `||` short-circuit (the right side only runs if needed).",
                "Prefix `++i` and postfix `i++` behave the same standalone, but differ inside expressions.",
              ],
            },
          ],
          resources: [
            {
              id: "c-io-cppref",
              title: "cppreference — C Input/Output (<stdio.h>)",
              url: "https://en.cppreference.com/w/c/io",
              source: "cppreference",
              kind: "docs",
              description: "Complete specification of `printf`, `scanf`, and stream helpers.",
              isFree: true,
            },
          ],
        },
        {
          id: "c-control-flow",
          slug: "conditionals-loops-switch",
          subjectSlug: "c",
          unitId: "c-u1",
          unitNumber: 1,
          unitTitle: "C Foundations & Control Flow",
          title: "Conditionals, Loops & switch Statements",
          summary:
            "Write clear branching logic and choose cleanly between `for`, `while`, `do-while`, and `switch`.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["loops", "if-else", "switch", "control-flow"],
          blocks: [
            {
              type: "paragraph",
              text: "In C, `0` is false and any non-zero value is true (including `-1`). Using `<stdbool.h>` gives you readable `bool`, `true`, and `false` keywords.",
            },
            {
              type: "code",
              language: "c",
              caption: "Menu-style switch and a clean for-loop",
              code: `#include <stdio.h>

int main(void) {
    char option = 'b';
    switch (option) {
        case 'a':
            printf("Selected: Add\\n");
            break;
        case 'b':
            printf("Selected: Browse\\n");
            break;
        default:
            printf("Unknown option\\n");
            break;
    }

    int sum = 0;
    for (int i = 1; i <= 5; ++i) {
        if (i == 3) continue; // Skip 3
        sum += i;
    }
    printf("Sum (skipping 3): %d\\n", sum);
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Watch Out for Missing `break` in `switch`",
              text: "Without `break`, execution falls through into the next `case` automatically. Only omit `break` when you intentionally want two labels to share the same code.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Use `for` when the iteration count is known; `while` when looping until a condition changes.",
                "`do-while` always executes its body at least once (handy for input prompts).",
                "Always use braces `{}` on `if` and loop bodies to prevent accidental dangling-line bugs.",
              ],
            },
          ],
          resources: [
            {
              id: "c-ctrl-learnc",
              title: "Learn-C.org — Conditions & Loops",
              url: "https://www.learn-c.org/",
              source: "Learn-C.org",
              kind: "interactive",
              description: "Hands-on browser exercises practicing C loops and conditionals.",
              isFree: true,
            },
          ],
        },
        {
          id: "c-functions-scope",
          slug: "functions-pass-by-value-scope",
          subjectSlug: "c",
          unitId: "c-u1",
          unitNumber: 1,
          unitTitle: "C Foundations & Control Flow",
          title: "Functions, Pass-by-Value & Scope",
          summary:
            "Break programs into reusable functions and understand why C always passes arguments by value.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["functions", "scope", "static", "prototypes"],
          blocks: [
            {
              type: "paragraph",
              text: "Functions keep C programs readable and testable. Every parameter in C is passed by value — the function receives a copy of the argument. To modify a caller's variable, you pass a pointer (its memory address).",
            },
            {
              type: "code",
              language: "c",
              caption: "Function prototype vs. modifying via pointer",
              code: `#include <stdio.h>

// Prototype (declaration) lets main() call swap() before its definition
void swap(int *a, int *b);

int main(void) {
    int x = 10, y = 25;
    swap(&x, &y);
    printf("After swap: x=%d, y=%d\\n", x, y);
    return 0;
}

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}`,
            },
            {
              type: "tip",
              tone: "note",
              title: "What `static` Means in C",
              text: "Inside a function, `static` keeps a local variable alive across calls. At file scope, `static` hides a global variable or function so only that `.c` file can access it.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Put function prototypes before `main()` or inside a shared `.h` header file.",
                "C passes copies by default; pass pointers when a function must mutate caller data.",
                "Prefer small, single-purpose functions over global variables.",
              ],
            },
          ],
          resources: [
            {
              id: "c-fn-gnu",
              title: "GNU C Reference Manual — Functions",
              url: "https://www.gnu.org/software/gnu-c-manual/gnu-c-manual.html",
              source: "GNU Project",
              kind: "docs",
              description: "Reference documentation on declarations, scope, and storage classes.",
              isFree: true,
            },
          ],
        },
      ],
    },
    // =========================================================================
    // UNIT 2: Arrays, Strings & Pointers (3 topics)
    // =========================================================================
    {
      id: "c-u2",
      number: 2,
      title: "Arrays, Strings & Pointers",
      description:
        "Learn C's defining superpower: working directly with contiguous arrays, null-terminated strings, memory addresses, and pointer arithmetic.",
      topics: [
        {
          id: "c-arrays-strings",
          slug: "arrays-and-c-strings",
          subjectSlug: "c",
          unitId: "c-u2",
          unitNumber: 2,
          unitTitle: "Arrays, Strings & Pointers",
          title: "Arrays & Null-Terminated Strings",
          summary:
            "Store collections in contiguous arrays and handle C strings safely with the trailing `'\\0'` terminator.",
          difficulty: "Beginner",
          estimatedMinutes: 13,
          tags: ["arrays", "strings", "null-terminator", "buffer"],
          blocks: [
            {
              type: "paragraph",
              text: "C has no built-in `string` type. A C string is simply a `char` array ending with the special null byte `'\\0'` (numeric zero). Functions like `strlen`, `strcpy`, and `printf(\"%s\")` keep reading until they hit `'\\0'`.",
            },
            {
              type: "code",
              language: "text",
              caption: 'How "Hi" sits in memory (needs 3 bytes, not 2!)',
              code: `Index:   [ 0 ] [ 1 ] [ 2 ]
Value:   [ 'H'] [ 'i'] ['\\0']`,
            },
            {
              type: "code",
              language: "c",
              caption: "Safe array length calculation and bounded string reading",
              code: `#include <stdio.h>
#include <string.h>

int main(void) {
    int scores[] = {85, 92, 78, 90};
    size_t n = sizeof(scores) / sizeof(scores[0]);
    printf("Number of scores: %zu\\n", n);

    char name[32];
    printf("Enter your name: ");
    if (fgets(name, sizeof(name), stdin) != NULL) {
        name[strcspn(name, "\\n")] = '\\0'; // Strip trailing newline safely
        printf("Hello, %s! (length %zu)\\n", name, strlen(name));
    }
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Never Use `gets()`",
              text: "`gets()` was removed from C11 because it cannot limit input length and causes severe buffer overflows. Always use `fgets(buf, sizeof(buf), stdin)`.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Always allocate `length + 1` bytes for a C string to hold `'\\0'`.",
                "C does not perform bounds checking — accessing `arr[n]` is undefined behavior.",
                "Arrays passed to functions decay into pointers, so always pass the array length as a separate parameter.",
              ],
            },
          ],
          resources: [
            {
              id: "c-str-cppref",
              title: "cppreference — Null-Terminated Byte Strings",
              url: "https://en.cppreference.com/w/c/string/byte",
              source: "cppreference",
              kind: "docs",
              description:
                "Reference for `<string.h>` functions including `strlen`, `strcspn`, and `strcmp`.",
              isFree: true,
            },
          ],
        },
        {
          id: "c-pointers-basics",
          slug: "pointers-address-dereference",
          subjectSlug: "c",
          unitId: "c-u2",
          unitNumber: 2,
          unitTitle: "Arrays, Strings & Pointers",
          title: "Pointers, `&` and `*` Demystified",
          summary:
            "Build a rock-solid mental model of pointers as variables that hold memory addresses.",
          difficulty: "Intermediate",
          estimatedMinutes: 15,
          tags: ["pointers", "address", "dereference", "null"],
          blocks: [
            {
              type: "paragraph",
              text: "Every variable lives at a numbered byte address in RAM. A pointer is simply another variable whose value is that address. `&x` means 'address of x', and `*p` means 'follow the address inside p to read or write the value stored there'.",
            },
            {
              type: "example",
              title: "Everyday analogy: A locker number on a sticky note",
              scenario:
                "`int score = 95;` puts `95` inside locker #4020. `int *ptr = &score;` writes `4020` on a sticky note.",
              explanation:
                "Printing `ptr` shows `4020`. Writing `*ptr = 100;` walks to locker #4020 and updates `score` directly to `100`.",
            },
            {
              type: "code",
              language: "c",
              caption: "Reading, modifying, and NULL-checking a pointer",
              code: `#include <stdio.h>

int main(void) {
    int score = 95;
    int *ptr = &score;

    printf("Value: %d\\n", score);
    printf("Address: %p\\n", (void *)ptr);

    *ptr = 100; // Modifies score through the pointer
    printf("Updated score: %d\\n", score);

    int *safe = NULL;
    if (safe != NULL) {
        printf("%d\\n", *safe);
    }
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Always Initialize Pointers",
              text: "Initialize pointers either to a valid address or to `NULL`. Dereferencing an uninitialized or `NULL` pointer causes a segmentation fault (or worse, silent corruption).",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "`&` gets an address; `*` dereferences a pointer (note: in declarations, `*` is part of the type).",
                "A pointer's type tells C how many bytes to read/write when dereferencing it.",
                "Use `const int *p` when a function only needs read-only access to the pointed-to data.",
              ],
            },
          ],
          resources: [
            {
              id: "c-ptr-beej",
              title: "Beej's Guide — Pointers Chapter",
              url: "https://beej.us/guide/bgc/",
              source: "Beej's Guide to C",
              kind: "book",
              description: "One of the clearest beginner explanations of C pointers ever written.",
              isFree: true,
            },
          ],
        },
        {
          id: "c-pointer-arithmetic",
          slug: "pointer-arithmetic-function-pointers",
          subjectSlug: "c",
          unitId: "c-u2",
          unitNumber: 2,
          unitTitle: "Arrays, Strings & Pointers",
          title: "Pointer Arithmetic & Function Pointers",
          summary:
            "See why `p + 1` jumps by `sizeof(*p)` bytes, and pass behavior as callbacks with function pointers.",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["pointer-arithmetic", "callbacks", "function-pointer"],
          blocks: [
            {
              type: "paragraph",
              text: "Adding `1` to an `int *` does NOT add 1 byte — it advances by `sizeof(int)` bytes so the pointer lands cleanly on the next array element. In fact, `arr[i]` is literally defined in C as `*(arr + i)`.",
            },
            {
              type: "code",
              language: "c",
              caption: "Walking an array with pointers + a simple callback function pointer",
              code: `#include <stdio.h>

int add(int a, int b) { return a + b; }
int mul(int a, int b) { return a * b; }

int apply(int x, int y, int (*op)(int, int)) {
    return op(x, y);
}

int main(void) {
    int arr[] = {10, 20, 30, 40};
    for (int *p = arr; p < arr + 4; ++p) {
        printf("%d ", *p);
    }
    printf("\\n");

    printf("Add: %d, Mul: %d\\n", apply(6, 7, add), apply(6, 7, mul));
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "How Standard `qsort()` Works",
              text: "C's built-in `qsort()` takes a comparator function pointer so one sorting routine can sort integers, strings, or custom structs.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Pointer arithmetic scales automatically by the size of the pointed-to type.",
                "Never subtract or compare pointers belonging to two different arrays.",
                "Function pointers let you write clean callbacks and pluggable behaviors in plain C.",
              ],
            },
          ],
          resources: [
            {
              id: "c-pa-cppref",
              title: "cppreference — C Language Reference",
              url: "https://en.cppreference.com/w/c",
              source: "cppreference",
              kind: "docs",
              description: "Authoritative rules for pointer arithmetic and declarator syntax.",
              isFree: true,
            },
          ],
        },
      ],
    },
    // =========================================================================
    // UNIT 3: Dynamic Memory & Custom Types (3 topics)
    // =========================================================================
    {
      id: "c-u3",
      number: 3,
      title: "Dynamic Memory & Custom Types",
      description:
        "Allocate runtime-sized memory on the heap, model structured records with structs and enums, and eliminate leaks and undefined behavior.",
      topics: [
        {
          id: "c-dynamic-memory",
          slug: "malloc-calloc-realloc-free",
          subjectSlug: "c",
          unitId: "c-u3",
          unitNumber: 3,
          unitTitle: "Dynamic Memory & Custom Types",
          title: "Dynamic Memory (malloc, calloc, realloc, free)",
          summary:
            "Request heap memory at runtime when sizes aren't known at compile time, and release every byte safely.",
          difficulty: "Intermediate",
          estimatedMinutes: 15,
          tags: ["malloc", "calloc", "realloc", "free", "heap"],
          blocks: [
            {
              type: "paragraph",
              text: "Stack arrays need a fixed size or stay tiny and disappear when a function returns. Dynamic allocation on the heap (from `<stdlib.h>`) lets you decide sizes at runtime and keep data alive until you explicitly call `free()`.",
            },
            {
              type: "table",
              caption: "The 4 heap functions in `<stdlib.h>`",
              headers: ["Function", "What It Does", "Initialized?"],
              rows: [
                ["malloc(bytes)", "Allocates raw bytes", "No (garbage values)"],
                ["calloc(n, size)", "Allocates array of n elements", "Yes (zero-filled)"],
                ["realloc(ptr, bytes)", "Resizes an existing heap block", "New area uninitialized"],
                ["free(ptr)", "Returns heap memory to allocator", "N/A (`free(NULL)` is safe)"],
              ],
            },
            {
              type: "code",
              language: "c",
              caption: "Safe dynamic array allocation, resize, and cleanup",
              code: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    size_t n = 3;
    int *nums = calloc(n, sizeof(*nums));
    if (!nums) {
        return 1;
    }

    nums[0] = 10;
    nums[1] = 20;
    nums[2] = 30;

    // Always store realloc result in a temp pointer first!
    int *grown = realloc(nums, 5 * sizeof(*nums));
    if (!grown) {
        free(nums);
        return 1;
    }
    nums = grown;
    nums[3] = 40;
    nums[4] = 50;

    printf("Last value: %d\\n", nums[4]);
    free(nums);
    nums = NULL;
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Never Write `ptr = realloc(ptr, ...)` Directly",
              text: "If `realloc` fails and returns `NULL`, overwriting `ptr` immediately loses the address of the original block — creating an instant memory leak.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Use `sizeof(*ptr)` inside `malloc`/`calloc` so allocations stay correct if the type changes.",
                "Always check if `malloc`/`calloc`/`realloc` returned `NULL` before using the memory.",
                "Setting `ptr = NULL;` right after `free(ptr);` prevents accidental double-free bugs.",
              ],
            },
          ],
          resources: [
            {
              id: "c-mem-cppref",
              title: "cppreference — Dynamic Memory Management",
              url: "https://en.cppreference.com/w/c/memory",
              source: "cppreference",
              kind: "docs",
              description: "Exact semantics of `malloc`, `calloc`, `realloc`, and `free`.",
              isFree: true,
            },
          ],
        },
        {
          id: "c-structs-unions-enums",
          slug: "structs-unions-enums-typedef",
          subjectSlug: "c",
          unitId: "c-u3",
          unitNumber: 3,
          unitTitle: "Dynamic Memory & Custom Types",
          title: "Structs, Unions, Enums & typedef",
          summary:
            "Group related fields into custom records with `struct`, share memory with `union`, and name constants with `enum`.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["struct", "union", "enum", "typedef"],
          blocks: [
            {
              type: "paragraph",
              text: "Real programs rarely store loose integers alone. A `struct` bundles fields of different types side-by-side in memory into a single record, like a student profile or a coordinate point.",
            },
            {
              type: "code",
              language: "c",
              caption: "Modeling a Course with enum, typedef struct, and arrow operator",
              code: `#include <stdio.h>

typedef enum {
    LEVEL_INTRO,
    LEVEL_CORE,
    LEVEL_ELECTIVE
} CourseLevel;

typedef struct {
    const char *code;
    int credits;
    CourseLevel level;
} Course;

void print_course(const Course *c) {
    printf("%s (%d credits)\\n", c->code, c->credits); // c->x == (*c).x
}

int main(void) {
    Course os = {"CS301", 4, LEVEL_CORE};
    print_course(&os);
    return 0;
}`,
            },
            {
              type: "table",
              caption: "struct vs. union vs. enum",
              headers: ["Construct", "Memory Layout", "Common Use Case"],
              rows: [
                [
                  "struct",
                  "Each member gets its own bytes (+ alignment padding)",
                  "Records (Student, Node, Point)",
                ],
                [
                  "union",
                  "All members overlap at the same address",
                  "Tagged variants, memory-constrained embedded code",
                ],
                ["enum", "Named integer constants", "States, error codes, menu options"],
              ],
            },
            {
              type: "tip",
              tone: "note",
              title: "Passing Large Structs by Pointer",
              text: "Passing `const Course *c` avoids copying the whole struct on every call and protects it from accidental modification.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Use `.` on a struct value and `->` on a pointer to a struct.",
                "`sizeof(struct)` may be larger than the sum of its fields because of CPU alignment padding.",
                "Pair a `union` with an `enum` tag so you always know which member is currently active.",
              ],
            },
          ],
          resources: [
            {
              id: "c-struct-beej",
              title: "Beej's Guide — Structs & Unions",
              url: "https://beej.us/guide/bgc/",
              source: "Beej's Guide to C",
              kind: "book",
              description: "Friendly walkthrough of structs, member access, and typedef idioms.",
              isFree: true,
            },
          ],
        },
        {
          id: "c-memory-bugs",
          slug: "common-memory-bugs-sanitizers",
          subjectSlug: "c",
          unitId: "c-u3",
          unitNumber: 3,
          unitTitle: "Dynamic Memory & Custom Types",
          title: "Common Memory Bugs & Catching Them Early",
          summary:
            "Recognize memory leaks, dangling pointers, buffer overflows, and catch them automatically with AddressSanitizer.",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["asan", "valgrind", "ub", "memory-safety"],
          blocks: [
            {
              type: "paragraph",
              text: "C trusts the programmer completely — it won't stop you from reading past an array or using freed memory. Learning the top 4 memory bugs and turning on sanitizers turns hours of guessing into instant diagnostics.",
            },
            {
              type: "table",
              caption: "The 4 classic C memory bugs",
              headers: ["Bug", "What Went Wrong", "Fix / Habit"],
              rows: [
                [
                  "Memory leak",
                  "`malloc` without matching `free`",
                  "Decide who 'owns' every allocation and frees it",
                ],
                [
                  "Dangling pointer",
                  "Using a pointer after `free()` or returning address of a local var",
                  "Set pointer to `NULL` after freeing; never return `&local`",
                ],
                [
                  "Buffer overflow",
                  "Writing past allocated array bounds",
                  "Always pass capacity alongside buffer pointers",
                ],
                [
                  "Double free",
                  "Calling `free(p)` twice on the same block",
                  "Clear pointer to `NULL` right after `free(p)`",
                ],
              ],
            },
            {
              type: "code",
              language: "bash",
              caption: "Compile with AddressSanitizer + UndefinedBehaviorSanitizer during testing",
              code: `gcc -Wall -Wextra -g -fsanitize=address,undefined main.c -o app
./app`,
            },
            {
              type: "tip",
              tone: "takeaway",
              title: "Sanitizers Are Your Superpower",
              text: "Whenever a C program crashes or behaves randomly, recompile with `-fsanitize=address,undefined`. It prints the exact file, line number, and memory mistake in milliseconds.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Never return a pointer to a local stack variable — its frame vanishes when the function returns.",
                "Undefined behavior (UB) may appear to 'work' today and fail after optimization or on another PC.",
                "Test student labs and DSA code with ASan/UBSan enabled before submitting.",
              ],
            },
          ],
          resources: [
            {
              id: "c-bugs-cppref",
              title: "cppreference — C Memory & Lifetime Rules",
              url: "https://en.cppreference.com/w/c/memory",
              source: "cppreference",
              kind: "docs",
              description: "Reference for safe allocation lifetimes and alignment requirements.",
              isFree: true,
            },
          ],
        },
      ],
    },
    // =========================================================================
    // UNIT 4: File I/O, Preprocessor & Modular C (3 topics)
    // =========================================================================
    {
      id: "c-u4",
      number: 4,
      title: "File I/O, Preprocessor & Modular C",
      description:
        "Persist data to files, split programs cleanly across headers and `.c` modules, and handle command-line arguments safely.",
      topics: [
        {
          id: "c-file-io",
          slug: "c-file-io-text-binary",
          subjectSlug: "c",
          unitId: "c-u4",
          unitNumber: 4,
          unitTitle: "File I/O, Preprocessor & Modular C",
          title: "File I/O (Text & Binary Streams)",
          summary:
            "Open, read, write, and close files reliably using `FILE *`, checking every operation for errors.",
          difficulty: "Intermediate",
          estimatedMinutes: 13,
          tags: ["file-io", "fopen", "fgets", "binary"],
          blocks: [
            {
              type: "paragraph",
              text: "C treats files as streams represented by a `FILE *` handle. You always follow the same 3-step rhythm: open (`fopen`), check for `NULL` and read/write, and close (`fclose`) so buffered data flushes cleanly to disk.",
            },
            {
              type: "code",
              language: "c",
              caption: "Writing and reading lines from a text file",
              code: `#include <stdio.h>

int main(void) {
    FILE *out = fopen("notes.txt", "w");
    if (!out) {
        perror("fopen write");
        return 1;
    }
    fprintf(out, "StudySync C Notes\\nUnit 4 complete\\n");
    fclose(out);

    FILE *in = fopen("notes.txt", "r");
    if (!in) {
        perror("fopen read");
        return 1;
    }
    char line[128];
    while (fgets(line, sizeof(line), in) != NULL) {
        printf("%s", line);
    }
    fclose(in);
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Avoid `while (!feof(fp))`",
              text: "`feof()` only becomes true *after* a read attempt has already hit EOF, so it often prints the last line twice. Loop directly on `fgets(...) != NULL` or `fread(...) > 0`.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                'Use mode `"r"` (read), `"w"` (overwrite/create), `"a"` (append); add `b` (`"rb"`/`"wb"`) for binary files.',
                "`fwrite()` and `fread()` transfer raw struct or array bytes much faster than text formatting.",
                "Always call `fclose()` — forgetting it can leave output buffered and unwritten.",
              ],
            },
          ],
          resources: [
            {
              id: "c-file-cppref",
              title: "cppreference — File Streams & Modes",
              url: "https://en.cppreference.com/w/c/io",
              source: "cppreference",
              kind: "docs",
              description: "Documentation for `fopen`, `fgets`, `fprintf`, `fread`, and `fwrite`.",
              isFree: true,
            },
          ],
        },
        {
          id: "c-preprocessor-headers",
          slug: "preprocessor-macros-header-guards",
          subjectSlug: "c",
          unitId: "c-u4",
          unitNumber: 4,
          unitTitle: "File I/O, Preprocessor & Modular C",
          title: "Preprocessor Directives, Macros & Header Guards",
          summary:
            "Organize multi-file C projects cleanly with `.h` declarations, include guards, and safe macro habits.",
          difficulty: "Beginner",
          estimatedMinutes: 11,
          tags: ["preprocessor", "headers", "macros", "modular"],
          blocks: [
            {
              type: "paragraph",
              text: "Before the compiler parses your C code, the preprocessor performs text substitutions for lines starting with `#` (`#include`, `#define`, `#ifdef`). Header files (`.h`) share declarations across multiple `.c` files.",
            },
            {
              type: "code",
              language: "c",
              caption: "A clean header file with include guards (math_utils.h)",
              code: `#ifndef MATH_UTILS_H
#define MATH_UTILS_H

// Put declarations in .h, definitions in math_utils.c
int clamp_int(int value, int min_val, int max_val);

#endif /* MATH_UTILS_H */`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "The Macro Parentheses Trap",
              text: "If you write `#define SQUARE(x) x * x`, then `SQUARE(1 + 2)` expands to `1 + 2 * 1 + 2` = `5` instead of `9`! Always wrap arguments and the whole expression — `#define SQUARE(x) ((x) * (x))` — or better yet, use a `static inline` function.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Always guard every `.h` file with `#ifndef / #define / #endif` to prevent duplicate-definition errors.",
                "Never put non-`inline` function definitions or mutable globals inside header files.",
                "Use `enum` or `const` instead of `#define` macros for typed constants when possible.",
              ],
            },
          ],
          resources: [
            {
              id: "c-prep-gnu",
              title: "GNU C Reference Manual — Directives & Macros",
              url: "https://www.gnu.org/software/gnu-c-manual/gnu-c-manual.html",
              source: "GNU Project",
              kind: "docs",
              description: "Explains header inclusion, macros, and conditional compilation.",
              isFree: true,
            },
          ],
        },
        {
          id: "c-cli-debugging",
          slug: "command-line-args-debugging",
          subjectSlug: "c",
          unitId: "c-u4",
          unitNumber: 4,
          unitTitle: "File I/O, Preprocessor & Modular C",
          title: "Command-Line Arguments (argc/argv) & Debugging",
          summary:
            "Build real CLI utilities in C using `argc` and `argv`, and debug multi-file builds cleanly.",
          difficulty: "Intermediate",
          estimatedMinutes: 12,
          tags: ["argc", "argv", "cli", "debugging"],
          blocks: [
            {
              type: "paragraph",
              text: "Most real C tools take inputs from the terminal instead of interactive prompts. Using `int main(int argc, char *argv[])` gives you the argument count (`argc`) and an array of argument strings (`argv`).",
            },
            {
              type: "code",
              language: "c",
              caption: "Parsing command-line flags and integers safely",
              code: `#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    if (argc < 2) {
        fprintf(stderr, "Usage: %s <repeat_count>\\n", argv[0]);
        return 1;
    }

    char *end = NULL;
    long count = strtol(argv[1], &end, 10);
    if (*end != '\\0' || count <= 0) {
        fprintf(stderr, "Error: enter a positive integer.\\n");
        return 1;
    }

    for (long i = 0; i < count; ++i) {
        printf("Run #%ld\\n", i + 1);
    }
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Prefer `strtol()` Over `atoi()`",
              text: '`atoi("abc")` silently returns `0`, so you cannot tell invalid input from the real number zero. `strtol()` lets you inspect `end` to catch bad arguments cleanly.',
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "`argv[0]` is the program name; user arguments start at `argv[1]` up to `argv[argc - 1]`.",
                "Send error messages to `stderr` so they don't corrupt piped program output on `stdout`.",
                "Compile multi-file projects with `gcc -Wall -Wextra -g main.c helper.c -o app`.",
              ],
            },
          ],
          resources: [
            {
              id: "c-cli-beej",
              title: "Beej's Guide — Multi-file Programs & CLI Args",
              url: "https://beej.us/guide/bgc/",
              source: "Beej's Guide to C",
              kind: "book",
              description:
                "Covers `argc`/`argv`, separate compilation, and practical C workflow habits.",
              isFree: true,
            },
          ],
        },
      ],
    },
  ],
};
