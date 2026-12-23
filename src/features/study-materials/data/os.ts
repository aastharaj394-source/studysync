import type { ExternalResource, StudySubject } from "@/features/study-materials/types";

const OS_OVERVIEW_RESOURCES: readonly ExternalResource[] = [
  {
    id: "os-res-ostep",
    title: "Operating Systems: Three Easy Pieces (OSTEP)",
    url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
    source: "Remzi & Andrea Arpaci-Dusseau (UW-Madison)",
    kind: "book",
    description:
      "The gold-standard free textbook covering virtualization, concurrency, and persistence in plain English.",
    isFree: true,
  },
  {
    id: "os-res-mit",
    title: "MIT 6.1810: Operating System Engineering",
    url: "https://pdos.csail.mit.edu/6.1810/",
    source: "MIT PDOS",
    kind: "docs",
    description: "Free university course schedule, lecture notes, labs, and the xv6 textbook.",
    isFree: true,
  },
  {
    id: "os-res-man",
    title: "Linux man-pages Project",
    url: "https://man7.org/linux/man-pages/",
    source: "man7.org",
    kind: "docs",
    description:
      "Authoritative free documentation for Linux system calls, POSIX threads, and C library interfaces.",
    isFree: true,
  },
  {
    id: "os-res-osdev",
    title: "OSDev Wiki",
    url: "https://wiki.osdev.org/Main_Page",
    source: "OSDev Community",
    kind: "article",
    description: "Community-maintained free reference for low-level OS concepts and internals.",
    isFree: true,
  },
];

export const osSubject: StudySubject = {
  slug: "os",
  code: "OS",
  title: "Operating Systems",
  shortTitle: "OS",
  description:
    "Understand how modern operating systems manage processes, threads, CPU scheduling, synchronization, virtual memory, file systems, and hardware I/O.",
  accent: "teal",
  unitCount: 4,
  topicCount: 13,
  overviewResources: OS_OVERVIEW_RESOURCES,
  units: [
    // =========================================================================
    // UNIT 1: OS Architecture & Processes (4 topics)
    // =========================================================================
    {
      id: "os-u1",
      number: 1,
      title: "OS Architecture & Processes",
      description:
        "Learn what the kernel actually does, how programs become running processes, how threads share work, and how user code requests kernel services.",
      topics: [
        {
          id: "os-intro-kernel",
          slug: "os-role-user-kernel-mode",
          subjectSlug: "os",
          unitId: "os-u1",
          unitNumber: 1,
          unitTitle: "OS Architecture & Processes",
          title: "What an OS Does & User vs. Kernel Mode",
          summary:
            "See how an operating system acts as a resource manager and protector using CPU privilege rings.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["kernel", "user-mode", "architecture", "foundations"],
          blocks: [
            {
              type: "paragraph",
              text: "An operating system (OS) sits between your applications and the physical hardware. It has two core jobs: sharing hardware fairly (CPU time, RAM, disk, network) and isolating programs so one buggy app cannot crash the entire computer.",
            },
            {
              type: "example",
              title: "Everyday analogy: A hospital reception desk",
              scenario:
                "Visitors (user programs) stay in the waiting area (user mode). They cannot walk straight into the medicine vault or surgery room (hardware). They ask the receptionist (system call interface) to route requests to authorized staff (kernel mode).",
              explanation:
                "This separation keeps apps safe and fast: normal instructions run directly on the CPU, while sensitive operations must go through the kernel.",
            },
            {
              type: "table",
              caption: "User mode vs. Kernel mode at a glance",
              headers: ["Aspect", "User Mode", "Kernel Mode"],
              rows: [
                ["Who runs here", "Browsers, editors, student code", "OS kernel, device drivers"],
                ["Hardware access", "Indirect via system calls", "Direct full access"],
                ["Crash impact", "Only that process terminates", "Entire system can panic/crash"],
                [
                  "Memory view",
                  "Isolated virtual address space",
                  "Full physical and kernel memory",
                ],
              ],
            },
            {
              type: "tip",
              tone: "warning",
              title: "Common Misconception",
              text: "The OS is not a GUI or a shell. The desktop, terminal, and file explorer are user-mode programs running on top of the kernel.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "The OS provides three core abstractions: virtualization (CPU & memory), concurrency, and persistence (files).",
                "User mode restricts privileged instructions; kernel mode executes them on the app's behalf.",
                "A mode switch happens on system calls, hardware interrupts, and CPU exceptions (like division by zero).",
              ],
            },
          ],
          resources: [
            {
              id: "os-intro-ostep",
              title: "OSTEP — Chapter 4: The Abstraction: The Process",
              url: "https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-intro.pdf",
              source: "OSTEP (UW-Madison)",
              kind: "book",
              description: "Short, readable introduction to OS virtualization and CPU execution.",
              isFree: true,
            },
          ],
        },
        {
          id: "os-processes",
          slug: "processes-pcb-lifecycle",
          subjectSlug: "os",
          unitId: "os-u1",
          unitNumber: 1,
          unitTitle: "OS Architecture & Processes",
          title: "Processes, PCB & Lifecycle States",
          summary:
            "Distinguish a passive program on disk from an active process in memory, and trace its five lifecycle states.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["process", "pcb", "context-switch", "states"],
          blocks: [
            {
              type: "paragraph",
              text: "A program is just an executable file sitting on disk. The moment you launch it, the OS loads it into memory, assigns a Process ID (PID), sets up a stack and heap, and tracks it as a live process.",
            },
            {
              type: "code",
              language: "text",
              caption: "Classic 5-state process lifecycle",
              code: `[New] ---> [Ready] <====> [Running] ---> [Terminated]
              ^               |
              |  I/O done     | I/O wait / sleep
              +-- [Blocked] <-+`,
            },
            {
              type: "bullets",
              title: "What lives inside the Process Control Block (PCB)",
              items: [
                "PID, parent PID, and user/owner permissions.",
                "Process state (Ready, Running, Blocked/Waiting, etc.).",
                "Saved CPU registers and program counter (needed to resume after a context switch).",
                "Memory management info (page table pointer, stack/heap limits) and open file descriptors.",
              ],
            },
            {
              type: "paragraph",
              text: "When the OS switches the CPU from Process A to Process B, it performs a context switch: saving A's registers into A's PCB and loading B's registers from B's PCB. Context switches take microseconds and do no useful user work, so doing them too often hurts performance.",
            },
            {
              type: "tip",
              tone: "tip",
              title: "Exam & Interview Tip",
              text: "Know the difference between Ready and Blocked: a Ready process only needs the CPU, whereas a Blocked process is waiting for an external event (like disk I/O) and would waste CPU time if scheduled.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "One program can spawn many independent processes (e.g., multiple browser tabs).",
                "Each process has its own isolated virtual address space.",
                "Context switching saves and restores PCB state so processes appear to run simultaneously.",
              ],
            },
          ],
          resources: [
            {
              id: "os-proc-ostep",
              title: "OSTEP — Processes & State Transitions",
              url: "https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-intro.pdf",
              source: "OSTEP (UW-Madison)",
              kind: "book",
              description: "Covers process anatomy, states, and data structures clearly.",
              isFree: true,
            },
          ],
        },
        {
          id: "os-threads",
          slug: "threads-vs-processes",
          subjectSlug: "os",
          unitId: "os-u1",
          unitNumber: 1,
          unitTitle: "OS Architecture & Processes",
          title: "Threads vs. Processes & Multithreading",
          summary:
            "Understand why threads are lighter than processes, what they share, and what stays private to each thread.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["threads", "multithreading", "concurrency", "process"],
          blocks: [
            {
              type: "paragraph",
              text: "A thread is the smallest unit of execution inside a process. If a process is a workshop, threads are multiple workers inside that workshop sharing the same tools and workbench (memory and open files), while each worker keeps their own notebook (stack and registers).",
            },
            {
              type: "table",
              caption: "Comparing Processes and Threads",
              headers: ["Feature", "Process", "Thread"],
              rows: [
                ["Address space", "Separate & isolated", "Shared within parent process"],
                ["Private data", "Everything", "Registers, program counter, own stack"],
                ["Creation cost", "Higher (copies/sets up mappings)", "Much lower"],
                [
                  "Communication",
                  "Requires IPC (pipes, sockets, shm)",
                  "Direct via shared memory (needs sync!)",
                ],
                [
                  "Crash isolation",
                  "Contained to one process",
                  "One bad thread can crash whole process",
                ],
              ],
            },
            {
              type: "code",
              language: "c",
              caption: "Creating a POSIX thread in C (compile with: gcc -pthread main.c)",
              code: `#include <pthread.h>
#include <stdio.h>

void *worker(void *arg) {
    int id = *(int *)arg;
    printf("Hello from thread %d\\n", id);
    return NULL;
}

int main(void) {
    pthread_t t1, t2;
    int id1 = 1, id2 = 2;

    pthread_create(&t1, NULL, worker, &id1);
    pthread_create(&t2, NULL, worker, &id2);

    pthread_join(t1, NULL);
    pthread_join(t2, NULL);
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Common Beginner Mistake",
              text: "Never pass the address of a loop counter directly to `pthread_create`. By the time the worker thread dereferences it, the loop may have already incremented the variable.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Threads share code, heap, globals, and open files — each keeps its own stack and registers.",
                "Use threads for responsive UIs and parallel work across multiple CPU cores.",
                "Shared memory makes thread communication fast, but introduces race conditions without locks.",
              ],
            },
          ],
          resources: [
            {
              id: "os-threads-man",
              title: "POSIX Threads Overview — pthreads(7)",
              url: "https://man7.org/linux/man-pages/man7/pthreads.7.html",
              source: "Linux man-pages (man7.org)",
              kind: "docs",
              description: "Official reference overview of Linux POSIX threads behavior and APIs.",
              isFree: true,
            },
          ],
        },
        {
          id: "os-system-calls",
          slug: "system-calls-fork-exec",
          subjectSlug: "os",
          unitId: "os-u1",
          unitNumber: 1,
          unitTitle: "OS Architecture & Processes",
          title: "System Calls, fork(), exec() & wait()",
          summary:
            "Learn how Unix-like operating systems create and run new programs through system calls.",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["syscall", "fork", "exec", "wait", "posix"],
          blocks: [
            {
              type: "paragraph",
              text: "A system call is the controlled doorway into the kernel. When your code calls `open()`, `read()`, or `fork()`, the CPU executes a trap instruction, switches to kernel mode, validates your request, runs kernel code, and returns the result to user mode.",
            },
            {
              type: "bullets",
              title: "The Unix process trio",
              items: [
                "`fork()` duplicates the calling process. It returns `0` inside the child and the child's PID inside the parent.",
                "`exec()` replaces the current process's code and memory with a brand-new program.",
                "`wait()` pauses the parent until a child finishes, preventing zombie processes.",
              ],
            },
            {
              type: "code",
              language: "c",
              caption: "Classic fork() + wait() pattern on POSIX systems",
              code: `#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();
    if (pid < 0) {
        perror("fork failed");
        return 1;
    } else if (pid == 0) {
        printf("Child running (PID=%d, Parent=%d)\\n", getpid(), getppid());
    } else {
        wait(NULL); // Reap child so it does not become a zombie
        printf("Parent waited for child (PID=%d)\\n", pid);
    }
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "note",
              title: "Zombie vs. Orphan Processes",
              text: "A zombie has exited, but its parent hasn't called `wait()` yet so its PCB entry stays in the process table. An orphan's parent exited first, so the OS re-parents it to PID 1 (`init`/`systemd`).",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Modern OSes use Copy-On-Write (COW) during `fork()` so memory pages are only copied when modified.",
                "Always check the return value of `fork()`: `< 0` means error, `0` is child, `> 0` is parent.",
                "Calling `wait()` cleans up finished children and prevents process table leaks.",
              ],
            },
          ],
          resources: [
            {
              id: "os-fork-man",
              title: "Linux Manual — fork(2)",
              url: "https://man7.org/linux/man-pages/man2/fork.2.html",
              source: "Linux man-pages (man7.org)",
              kind: "docs",
              description: "Authoritative specification of `fork()` return values and edge cases.",
              isFree: true,
            },
          ],
        },
      ],
    },
    // =========================================================================
    // UNIT 2: CPU Scheduling & Synchronization (3 topics)
    // =========================================================================
    {
      id: "os-u2",
      number: 2,
      title: "CPU Scheduling & Synchronization",
      description:
        "See how the scheduler picks the next process to run, and how locks and semaphores keep concurrent code safe from corruption and deadlocks.",
      topics: [
        {
          id: "os-cpu-scheduling",
          slug: "cpu-scheduling-algorithms",
          subjectSlug: "os",
          unitId: "os-u2",
          unitNumber: 2,
          unitTitle: "CPU Scheduling & Synchronization",
          title: "CPU Scheduling Algorithms",
          summary:
            "Compare FCFS, SJF, Round Robin, and Priority scheduling using turnaround time, waiting time, and responsiveness.",
          difficulty: "Intermediate",
          estimatedMinutes: 15,
          tags: ["scheduling", "fcfs", "sjf", "round-robin", "os"],
          blocks: [
            {
              type: "paragraph",
              text: "When multiple processes are Ready, the CPU scheduler decides who runs next. Scheduling always balances competing goals: fast response time for interactive apps, high throughput for servers, and fairness so no process starves forever.",
            },
            {
              type: "table",
              caption: "Core CPU scheduling algorithms compared",
              headers: ["Algorithm", "Preemptive?", "Strength", "Main Weakness"],
              rows: [
                [
                  "FCFS (First-Come)",
                  "No",
                  "Simple queue, no starvation",
                  "Convoy effect (short jobs wait behind long ones)",
                ],
                [
                  "SJF (Shortest Job)",
                  "No (SRTF is)",
                  "Optimal average waiting time",
                  "Requires knowing burst time; long jobs can starve",
                ],
                [
                  "Round Robin (RR)",
                  "Yes",
                  "Great response time & fairness",
                  "Small time quantum causes high context-switch overhead",
                ],
                [
                  "Priority",
                  "Either",
                  "Urgent work finishes first",
                  "Low-priority starvation (fix with aging)",
                ],
              ],
            },
            {
              type: "example",
              title: "Key formulas for exam problems",
              scenario:
                "Suppose process P1 arrives at t = 0, needs 6 ms of CPU burst, and finishes at t = 10.",
              explanation:
                "Turnaround Time = Completion − Arrival = 10 − 0 = 10 ms. Waiting Time = Turnaround − Burst = 10 − 6 = 4 ms.",
            },
            {
              type: "tip",
              tone: "tip",
              title: "Preventing Starvation with Aging",
              text: "In Priority scheduling, gradually raise the priority of processes that have waited a long time. That guarantees every ready job eventually gets the CPU.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Always know both metrics: Turnaround Time (CT − AT) and Waiting Time (TAT − BT).",
                "Round Robin depends heavily on choosing a balanced time quantum (typically 10–100 ms).",
                "Real OSes like Linux combine ideas into multi-level feedback queues or fair schedulers (CFS/EEVDF).",
              ],
            },
          ],
          resources: [
            {
              id: "os-sched-ostep",
              title: "OSTEP — Chapter 7: CPU Scheduling Introduction",
              url: "https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf",
              source: "OSTEP (UW-Madison)",
              kind: "book",
              description: "Worked timeline examples for FIFO, SJF, STCF, and Round Robin.",
              isFree: true,
            },
          ],
        },
        {
          id: "os-race-conditions-mutex",
          slug: "race-conditions-and-mutexes",
          subjectSlug: "os",
          unitId: "os-u2",
          unitNumber: 2,
          unitTitle: "CPU Scheduling & Synchronization",
          title: "Race Conditions, Critical Sections & Mutexes",
          summary:
            "Spot subtle bugs caused by unsynchronized shared memory and protect critical sections cleanly with mutex locks.",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["mutex", "race-condition", "critical-section", "locks"],
          blocks: [
            {
              type: "paragraph",
              text: "A race condition happens when two or more threads read and write shared data without coordination, so the final outcome depends on unpredictable scheduling order. The lines of code that touch that shared data are called the critical section.",
            },
            {
              type: "example",
              title: "Why `counter++` is not atomic",
              scenario:
                "Even though `counter++` looks like one C statement, the CPU executes three steps: (1) load `counter` into a register, (2) add 1, (3) store it back.",
              explanation:
                "If Thread A and Thread B both load `10` before either stores `11`, both write back `11` — one increment is silently lost!",
            },
            {
              type: "code",
              language: "c",
              caption: "Protecting a shared counter with a POSIX mutex",
              code: `#include <pthread.h>
#include <stdio.h>

static int counter = 0;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;

void *increment(void *arg) {
    (void)arg;
    for (int i = 0; i < 100000; ++i) {
        pthread_mutex_lock(&lock);
        counter++; // Safe critical section
        pthread_mutex_unlock(&lock);
    }
    return NULL;
}

int main(void) {
    pthread_t a, b;
    pthread_create(&a, NULL, increment, NULL);
    pthread_create(&b, NULL, increment, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("Expected 200000, got %d\\n", counter);
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Keep Critical Sections Small",
              text: "Never do slow I/O, sleep, or unrelated math while holding a mutex. Hold the lock only for the exact shared-data update, and always unlock on every exit path.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "A good critical-section solution ensures mutual exclusion, progress, and bounded waiting.",
                "Mutexes enforce ownership: only the thread that locked a mutex should unlock it.",
                "For simple integer counters, atomic variables (`stdatomic.h` / `std::atomic`) avoid lock overhead.",
              ],
            },
          ],
          resources: [
            {
              id: "os-locks-ostep",
              title: "OSTEP — Chapter 28: Locks",
              url: "https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf",
              source: "OSTEP (UW-Madison)",
              kind: "book",
              description: "Explains hardware atomics, spinlocks, mutexes, and fairness.",
              isFree: true,
            },
          ],
        },
        {
          id: "os-semaphores-deadlocks",
          slug: "semaphores-and-deadlocks",
          subjectSlug: "os",
          unitId: "os-u2",
          unitNumber: 2,
          unitTitle: "CPU Scheduling & Synchronization",
          title: "Semaphores & Deadlock Prevention",
          summary:
            "Coordinate resource pools with semaphores and memorize the four Coffman conditions that cause deadlocks.",
          difficulty: "Advanced",
          estimatedMinutes: 16,
          tags: ["semaphore", "deadlock", "coffman", "synchronization"],
          blocks: [
            {
              type: "paragraph",
              text: "A semaphore is a synchronized integer counter supporting two atomic operations: `wait()`/`P()` (decrement; block if zero) and `signal()`/`V()` (increment; wake one waiter). A counting semaphore limits access to N identical resources (like a pool of 5 database connections), while a binary semaphore acts as a signal or lock.",
            },
            {
              type: "table",
              caption: "The 4 Coffman Conditions — ALL must hold for a deadlock",
              headers: ["Condition", "Plain-English Meaning", "How to Break It"],
              rows: [
                [
                  "Mutual Exclusion",
                  "Resource cannot be shared simultaneously",
                  "Use shareable/read-only resources when possible",
                ],
                [
                  "Hold and Wait",
                  "Thread holds one lock while waiting for another",
                  "Acquire all required locks atomically up front",
                ],
                [
                  "No Preemption",
                  "OS cannot forcibly take a held lock away",
                  "Release held locks if a later `trylock` fails",
                ],
                [
                  "Circular Wait",
                  "A waits for B, B waits for A (a cycle)",
                  "Always acquire locks in one strict global order",
                ],
              ],
            },
            {
              type: "example",
              title: "How to eliminate circular wait in 1 line of discipline",
              scenario:
                "Thread 1 needs Account A then Account B. Thread 2 needs Account B then Account A. Under unlucky timing, both freeze forever.",
              explanation:
                "If both threads always lock the smaller account ID first (`min(A, B)`, then `max(A, B)`), a cycle becomes mathematically impossible.",
            },
            {
              type: "tip",
              tone: "takeaway",
              title: "Prevention vs. Avoidance vs. Detection",
              text: "Breaking one Coffman condition prevents deadlocks structurally. Avoidance algorithms (like Banker's Algorithm) inspect safe states before granting requests. Detection finds cycles after they happen and aborts/rolls back a victim.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Use mutexes for exclusive ownership; use semaphores for signaling and counting resource pools.",
                "Breaking lock-ordering cycles is the most practical real-world deadlock prevention technique.",
                "Deadlock differs from livelock: in livelock, threads keep changing state politely without making progress.",
              ],
            },
          ],
          resources: [
            {
              id: "os-deadlock-ostep",
              title: "OSTEP — Chapter 32: Common Concurrency Problems",
              url: "https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf",
              source: "OSTEP (UW-Madison)",
              kind: "book",
              description:
                "Visual analysis of atomicity bugs, ordering bugs, and Coffman deadlocks.",
              isFree: true,
            },
          ],
        },
      ],
    },
    // =========================================================================
    // UNIT 3: Memory Management & Virtual Memory (3 topics)
    // =========================================================================
    {
      id: "os-u3",
      number: 3,
      title: "Memory Management & Virtual Memory",
      description:
        "Discover how the OS gives every program the illusion of private, spacious RAM through paging, TLBs, and page replacement.",
      topics: [
        {
          id: "os-memory-layout",
          slug: "address-space-fragmentation",
          subjectSlug: "os",
          unitId: "os-u3",
          unitNumber: 3,
          unitTitle: "Memory Management & Virtual Memory",
          title: "Process Address Space & Fragmentation",
          summary:
            "Learn how stack, heap, data, and code segments fit inside a process, and why fragmentation wastes RAM.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["memory", "stack", "heap", "fragmentation"],
          blocks: [
            {
              type: "paragraph",
              text: "Every process sees a clean, private virtual address space. The OS and MMU (Memory Management Unit) translate those virtual addresses into real physical RAM addresses behind the scenes, keeping processes safe from reading each other's memory.",
            },
            {
              type: "code",
              language: "text",
              caption: "Typical virtual address space layout of a running process",
              code: `High Address  +------------------------+
              |         Stack          |  (local vars, function frames; grows DOWN)
              |           v            |
              |      (free space)      |
              |           ^            |
              |          Heap          |  (malloc / new; grows UP)
              +------------------------+
              |   BSS / Global Data    |  (static & global variables)
              +------------------------+
Low Address   |   Text (Machine Code)  |  (read-only instructions)
              +------------------------+`,
            },
            {
              type: "table",
              caption: "Internal vs. External Fragmentation",
              headers: ["Type", "Cause", "Example"],
              rows: [
                [
                  "Internal",
                  "Allocated block is larger than requested",
                  "App asks for 100 bytes; allocator hands out a 4 KB page (3,996 B unused)",
                ],
                [
                  "External",
                  "Enough total free RAM, but split into tiny gaps",
                  "Two 50 MB holes exist, yet an 80 MB contiguous request fails",
                ],
              ],
            },
            {
              type: "tip",
              tone: "note",
              title: "Why Paging Solved External Fragmentation",
              text: "By slicing memory into equal fixed-size pages, any free physical frame can satisfy any page request — no contiguous gaps are left stranded.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Stack memory is fast and automatic; heap memory lives until explicitly freed.",
                "Virtual memory provides isolation, simplifies linking, and lets programs share read-only code libraries.",
                "Fixed-size blocks remove external fragmentation but introduce small internal fragmentation on the last page.",
              ],
            },
          ],
          resources: [
            {
              id: "os-mem-ostep",
              title: "OSTEP — Chapter 18: Paging Introduction",
              url: "https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf",
              source: "OSTEP (UW-Madison)",
              kind: "book",
              description:
                "Explains virtual-to-physical translation and how fragmentation is avoided.",
              isFree: true,
            },
          ],
        },
        {
          id: "os-paging-tlb",
          slug: "paging-page-tables-tlb",
          subjectSlug: "os",
          unitId: "os-u3",
          unitNumber: 3,
          unitTitle: "Memory Management & Virtual Memory",
          title: "Paging, Page Tables & the TLB",
          summary:
            "Trace virtual address translation step by step and see how the TLB cache keeps lookups blazing fast.",
          difficulty: "Intermediate",
          estimatedMinutes: 15,
          tags: ["paging", "page-table", "tlb", "virtual-memory"],
          blocks: [
            {
              type: "paragraph",
              text: "Paging divides each process's virtual address space into fixed-size chunks called pages (commonly 4 KB) and physical RAM into equal-sized frames. A page table maps each virtual page number (VPN) to its physical frame number (PFN).",
            },
            {
              type: "code",
              language: "text",
              caption: "Translating a virtual address into a physical address",
              code: `Virtual Address = [ Virtual Page Number (VPN) | Offset ]
                           |                      |
                           v                      |
                  [TLB Cache Lookup]              |
                   /              \\               |
              TLB Hit          TLB Miss           |
                 |                 v              |
                 |        [Page Table in RAM]     |
                 |                 |              |
                 +--------+--------+              |
                          v                       v
Physical Address = [ Physical Frame Number (PFN) | Offset ]`,
            },
            {
              type: "example",
              title: "Calculating Effective Memory Access Time (EMAT)",
              scenario:
                "Suppose TLB lookup takes 10 ns, RAM access takes 100 ns, and the TLB hit rate is 95%.",
              explanation:
                "On a hit (95%): 10 + 100 = 110 ns. On a miss (5%): 10 + 100 (page table) + 100 (data) = 210 ns. Average = 0.95×110 + 0.05×210 = 115 ns!",
            },
            {
              type: "tip",
              tone: "warning",
              title: "The Offset Never Changes",
              text: "Only the page number is translated into a frame number. The offset bits inside a 4 KB page (12 bits, since 2¹² = 4,096) are copied straight through unchanged.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Each process has its own page table (multi-level page tables avoid wasting RAM on unused ranges).",
                "The TLB (Translation Lookaside Buffer) is a fast hardware cache storing recent VPN → PFN entries.",
                "Spatial and temporal locality keep real-world TLB hit rates above 98%.",
              ],
            },
          ],
          resources: [
            {
              id: "os-tlb-ostep",
              title: "OSTEP — Paging & Hardware Translation",
              url: "https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf",
              source: "OSTEP (UW-Madison)",
              kind: "book",
              description:
                "Step-by-step walkthrough of page tables, PTE bits, and memory overhead.",
              isFree: true,
            },
          ],
        },
        {
          id: "os-page-replacement",
          slug: "page-faults-replacement",
          subjectSlug: "os",
          unitId: "os-u3",
          unitNumber: 3,
          unitTitle: "Memory Management & Virtual Memory",
          title: "Page Faults, Replacement & Thrashing",
          summary:
            "Compare FIFO, Optimal, and LRU replacement policies and recognize when virtual memory starts thrashing.",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["page-fault", "lru", "fifo", "thrashing"],
          blocks: [
            {
              type: "paragraph",
              text: "When a program accesses a page that is currently on disk instead of RAM (its valid/present bit is 0), the CPU triggers a page fault. The OS pauses the process, loads the page from disk into a free frame, updates the page table, and restarts the instruction.",
            },
            {
              type: "table",
              caption: "Comparing page replacement policies when RAM is full",
              headers: ["Policy", "Eviction Rule", "Pros / Cons"],
              rows: [
                [
                  "FIFO",
                  "Evict the oldest loaded page",
                  "Easy to build, but suffers from Belady's anomaly",
                ],
                [
                  "Optimal (Belady)",
                  "Evict page used farthest in the future",
                  "Lowest possible faults, but impossible in real time (benchmark only)",
                ],
                [
                  "LRU",
                  "Evict Least Recently Used page",
                  "Strong real-world locality; OSes approximate it with Clock/Second-Chance",
                ],
              ],
            },
            {
              type: "tip",
              tone: "warning",
              title: "What Causes Thrashing?",
              text: "When active processes need more RAM frames than physically exist (their working sets do not fit), the OS spends almost 100% of its time swapping pages to and from disk, and CPU utilization collapses. Fix it by adding RAM or reducing active processes.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Belady's anomaly means FIFO can occasionally cause more page faults when given more frames.",
                "LRU uses past recency to predict future need — real kernels approximate it with a reference bit.",
                "Dirty pages (modified in RAM) must be written back to disk before their frame can be reused.",
              ],
            },
          ],
          resources: [
            {
              id: "os-swap-ostep",
              title: "OSTEP — Chapter 22: Beyond Physical Memory Policies",
              url: "https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys.pdf",
              source: "OSTEP (UW-Madison)",
              kind: "book",
              description: "Deep dive into swapping, page faults, and replacement algorithms.",
              isFree: true,
            },
          ],
        },
      ],
    },
    // =========================================================================
    // UNIT 4: Storage, File Systems & I/O (3 topics)
    // =========================================================================
    {
      id: "os-u4",
      number: 4,
      title: "Storage, File Systems & I/O",
      description:
        "See how raw storage blocks become named folders and files, how disks schedule requests, and how hardware talks to the CPU efficiently.",
      topics: [
        {
          id: "os-file-systems",
          slug: "file-systems-inodes-directories",
          subjectSlug: "os",
          unitId: "os-u4",
          unitNumber: 4,
          unitTitle: "Storage, File Systems & I/O",
          title: "File Systems, Inodes & Directories",
          summary:
            "Learn how OSes organize raw disk blocks into files, metadata inodes, permissions, and directory trees.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["filesystem", "inode", "hard-link", "symlink"],
          blocks: [
            {
              type: "paragraph",
              text: "A storage drive only understands numbered blocks (like 4 KB sectors). A file system adds structure on top: names, folders, timestamps, permissions, and mappings telling the OS which blocks belong to each file.",
            },
            {
              type: "bullets",
              title: "What an inode stores (and what it does NOT)",
              items: [
                "Stores: file size, owner UID/GID, rwx permissions, timestamps, link count, and pointers to data blocks.",
                "Does NOT store: the file's human-readable name! Directories map filenames → inode numbers.",
                "Hard link: another directory entry pointing to the exact same inode. Symbolic link: a small file storing a path string.",
              ],
            },
            {
              type: "code",
              language: "text",
              caption: "How a directory maps filenames to inodes",
              code: `Directory: /notes
  "dsa.md"     ---> inode #412 ---> [Block 88, Block 91]
  "dsa-copy"   ---> inode #412  (hard link; shares data blocks)
  "latest.md"  ---> inode #509 ---> "/notes/dsa.md" (symlink)`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Why Journaling Matters",
              text: "Modern file systems (ext4, NTFS, APFS) write metadata changes to a small journal before applying them. If power fails mid-save, the OS replays the journal instead of corrupting the entire drive.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Separating filenames (directories) from metadata (inodes) makes renaming and hard links instant.",
                "A file's data blocks are freed only when both its link count and open file-descriptor count reach zero.",
                "Indexed allocation (used by Unix inodes) gives fast random access without giant contiguous blocks.",
              ],
            },
          ],
          resources: [
            {
              id: "os-fs-ostep",
              title: "OSTEP — Chapter 39: Files and Directories",
              url: "https://pages.cs.wisc.edu/~remzi/OSTEP/file-intro.pdf",
              source: "OSTEP (UW-Madison)",
              kind: "book",
              description: "Clear guide to file descriptors, inodes, hard links, and directories.",
              isFree: true,
            },
          ],
        },
        {
          id: "os-disk-scheduling",
          slug: "disk-scheduling-and-ssds",
          subjectSlug: "os",
          unitId: "os-u4",
          unitNumber: 4,
          unitTitle: "Storage, File Systems & I/O",
          title: "Disk Scheduling & SSD Basics",
          summary:
            "Compare HDD seek scheduling algorithms (FCFS, SSTF, SCAN, C-SCAN) and understand why SSDs behave differently.",
          difficulty: "Intermediate",
          estimatedMinutes: 12,
          tags: ["disk", "scan", "c-scan", "ssd"],
          blocks: [
            {
              type: "paragraph",
              text: "On spinning hard disk drives (HDDs), moving the mechanical read/write arm (seek time) is the slowest step. Disk schedulers reorder pending cylinder requests to cut total arm movement.",
            },
            {
              type: "table",
              caption: "Classic HDD scheduling algorithms",
              headers: ["Algorithm", "How It Moves", "Trade-off"],
              rows: [
                [
                  "FCFS",
                  "Services requests in arrival order",
                  "Fair, but arm jumps wildly across the platter",
                ],
                [
                  "SSTF",
                  "Always picks the closest cylinder",
                  "Low average seek, but outer tracks can starve",
                ],
                [
                  "SCAN (Elevator)",
                  "Sweeps end-to-end servicing along the way",
                  "Prevents starvation and keeps seeks low",
                ],
                [
                  "C-SCAN",
                  "Sweeps one direction, jumps back to start",
                  "More uniform wait times than SCAN",
                ],
              ],
            },
            {
              type: "tip",
              tone: "note",
              title: "What Changed With SSDs?",
              text: "SSDs have no moving arm, so random reads are nearly as fast as sequential reads. Instead, SSD controllers focus on wear leveling (spreading writes evenly across flash cells) and TRIM (helping garbage collection).",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "On HDDs, seek time + rotational latency dominate total I/O latency.",
                "SCAN and C-SCAN balance throughput with predictable wait times.",
                "Modern Linux uses lighter schedulers (like `none` or `kyber`) for fast NVMe SSDs.",
              ],
            },
          ],
          resources: [
            {
              id: "os-disk-mit",
              title: "MIT 6.1810 — Storage & File System Course Materials",
              url: "https://pdos.csail.mit.edu/6.1810/",
              source: "MIT PDOS",
              kind: "docs",
              description:
                "Free university lecture notes covering disk I/O, caching, and persistence.",
              isFree: true,
            },
          ],
        },
        {
          id: "os-io-protection",
          slug: "io-interrupts-dma-protection",
          subjectSlug: "os",
          unitId: "os-u4",
          unitNumber: 4,
          unitTitle: "Storage, File Systems & I/O",
          title: "I/O (Polling, Interrupts, DMA) & OS Protection",
          summary:
            "Compare the three ways CPUs talk to slow devices, and see how access control protects system resources.",
          difficulty: "Intermediate",
          estimatedMinutes: 13,
          tags: ["io", "interrupts", "dma", "protection"],
          blocks: [
            {
              type: "paragraph",
              text: "Keyboards, network cards, and disks are thousands of times slower than a CPU. Waiting idly for them wastes billions of clock cycles, so operating systems choose between polling, interrupts, and DMA.",
            },
            {
              type: "table",
              caption: "Comparing Polling, Interrupts, and DMA",
              headers: ["Method", "How It Works", "Best Used For"],
              rows: [
                [
                  "Polling",
                  "CPU loops repeatedly checking 'is device ready?'",
                  "Ultra-fast devices where interrupt overhead costs more",
                ],
                [
                  "Interrupts",
                  "Device sends a signal only when ready",
                  "Keyboards, mice, moderate network traffic",
                ],
                [
                  "DMA (Direct Memory Access)",
                  "Dedicated controller copies bulk data straight to RAM",
                  "Large disk reads, video frames, high-speed networking",
                ],
              ],
            },
            {
              type: "bullets",
              title: "Core protection basics",
              items: [
                "Principle of Least Privilege: give each process and user only the exact permissions they need.",
                "Access Control Lists (ACLs) attach allowed users/actions to each object (e.g., Unix `rwx` bits).",
                "Capabilities hand a process an unforgeable token granting access to a specific resource (like an open file descriptor).",
              ],
            },
            {
              type: "tip",
              tone: "takeaway",
              title: "Putting All 4 Units Together",
              text: "When you save a file: your app calls `write()` (system call) → scheduler runs your thread → page table maps the buffer → DMA moves bytes to SSD → file system updates inode metadata safely.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Interrupts free the CPU from busy-waiting; DMA frees the CPU from copying every single byte.",
                "Buffer/cache layers in RAM hide slow storage latency for repeated reads.",
                "Strong OS protection combines CPU mode isolation, virtual memory, and least-privilege permissions.",
              ],
            },
          ],
          resources: [
            {
              id: "os-io-osdev",
              title: "OSDev Wiki — Interrupts & Hardware I/O",
              url: "https://wiki.osdev.org/Main_Page",
              source: "OSDev Community",
              kind: "article",
              description:
                "Free community reference on interrupts, PIC/APIC, DMA, and device drivers.",
              isFree: true,
            },
          ],
        },
      ],
    },
  ],
};
