import type { CareerTrack } from "@/features/career/types";

export const CAREER_TRACKS: readonly CareerTrack[] = [
  {
    id: "sde-placement",
    title: "Software Development Engineer (SDE)",
    tagline: "Core CS + DSA + System Design Fundamentals",
    summary:
      "Classic campus placement and product-company engineering path focused on strong problem solving, OOP design, OS fundamentals, and clean coding.",
    accent: "royal",
    coreSubjects: ["dsa", "oopd", "os", "cpp"],
    requiredSkills: [
      { id: "sk-dsa", name: "Data Structures & Algorithms", linkedSubject: "dsa" },
      { id: "sk-oop", name: "Object-Oriented Design & SOLID", linkedSubject: "oopd" },
      { id: "sk-os", name: "Operating Systems & Concurrency", linkedSubject: "os" },
      { id: "sk-cpp", name: "C++ STL / Problem Solving", linkedSubject: "cpp" },
      { id: "sk-git", name: "Git, GitHub & Code Reviews" },
      { id: "sk-sql", name: "SQL & Relational Modeling" },
      { id: "sk-web", name: "REST APIs & HTTP Basics" },
    ],
    roadmaps: {
      "Year 1": [
        {
          id: "sde-y1-1",
          title: "Master C programming fundamentals",
          detail: "Pointers, memory, functions, and clean debugging.",
          linkTo: "/resources/c",
        },
        {
          id: "sde-y1-2",
          title: "Start Big-O, Arrays & Strings",
          detail: "Complete DSA Unit 1 and trace time complexity.",
          linkTo: "/resources/dsa",
        },
        {
          id: "sde-y1-3",
          title: "Learn Git & publish 1 mini project",
          detail: "Push structured code with a clear README to GitHub.",
        },
      ],
      "Year 2": [
        {
          id: "sde-y2-1",
          title: "Complete DSA Units 2–3 (Lists, Trees, Graphs)",
          detail: "Solve BFS/DFS, BST, and heap problems regularly.",
          linkTo: "/resources/dsa",
        },
        {
          id: "sde-y2-2",
          title: "Build OOPD & Design Patterns fluency",
          detail: "Practice SOLID principles and clean class modeling.",
          linkTo: "/resources/oopd",
        },
        {
          id: "sde-y2-3",
          title: "Build a full-featured portfolio project",
          detail: "Include authentication, real database schema, and tests.",
        },
      ],
      "Year 3": [
        {
          id: "sde-y3-1",
          title: "Master OS scheduling, deadlocks & paging",
          detail: "Core technical interview staple for product roles.",
          linkTo: "/resources/os",
        },
        {
          id: "sde-y3-2",
          title: "Draft ATS-ready resume & apply for internships",
          detail: "Quantify impact and tailor keywords to job descriptions.",
          linkTo: "/resume",
        },
        {
          id: "sde-y3-3",
          title: "Run mock technical & HR interviews weekly",
          detail: "Practice STAR stories and explain trade-offs aloud.",
          linkTo: "/interviews",
        },
      ],
      "Final Year": [
        {
          id: "sde-y4-1",
          title: "Tighten DP, Graph & CS revision notes",
          detail: "Focus on medium-hard interview patterns and speed.",
          linkTo: "/resources/dsa",
        },
        {
          id: "sde-y4-2",
          title: "Track every campus & off-campus application",
          detail: "Follow up on OAs and interviews systematically.",
          linkTo: "/placements",
        },
        {
          id: "sde-y4-3",
          title: "Ship capstone project with live deployment",
          detail: "Prepare a crisp 2-minute architecture walkthrough.",
        },
      ],
    },
  },
  {
    id: "fullstack-web",
    title: "Full-Stack Web Developer",
    tagline: "React + TypeScript + APIs + Databases",
    summary:
      "End-to-end product engineering building polished interfaces, secure REST/GraphQL backends, relational databases, and automated deployments.",
    accent: "lavender",
    coreSubjects: ["dsa", "oopd", "os"],
    requiredSkills: [
      { id: "sk-ts", name: "TypeScript & Modern JavaScript" },
      { id: "sk-react", name: "React, State & Accessibility" },
      { id: "sk-api", name: "REST APIs & Authentication" },
      { id: "sk-sql", name: "PostgreSQL & RLS Security" },
      { id: "sk-dsa", name: "Core DSA & Complexity", linkedSubject: "dsa" },
      { id: "sk-oop", name: "Clean Architecture & Patterns", linkedSubject: "oopd" },
      { id: "sk-git", name: "Git, CI/CD & Cloud Hosting" },
    ],
    roadmaps: {
      "Year 1": [
        {
          id: "fs-y1-1",
          title: "Learn HTML, CSS, responsive layouts & JS",
          detail: "Build 2 accessible static sites without frameworks.",
        },
        {
          id: "fs-y1-2",
          title: "Complete DSA Unit 1 basics",
          detail: "Arrays, hash maps, and Big-O intuition.",
          linkTo: "/resources/dsa",
        },
      ],
      "Year 2": [
        {
          id: "fs-y2-1",
          title: "Master React, TypeScript & Tailwind CSS",
          detail: "Build reusable components with proper form validation.",
        },
        {
          id: "fs-y2-2",
          title: "Connect a real Postgres backend with auth",
          detail: "Learn migrations, foreign keys, and Row Level Security.",
        },
      ],
      "Year 3": [
        {
          id: "fs-y3-1",
          title: "Add testing (Vitest) & performance tuning",
          detail: "Code-splitting, lazy loading, and accessible UX.",
        },
        {
          id: "fs-y3-2",
          title: "Apply for web engineering internships",
          detail: "Highlight deployed live links in your resume.",
          linkTo: "/resume",
        },
      ],
      "Final Year": [
        {
          id: "fs-y4-1",
          title: "Learn caching, queues & observability basics",
          detail: "Understand end-to-end latency and error monitoring.",
        },
        {
          id: "fs-y4-2",
          title: "Track applications & polish system design stories",
          detail: "Practice explaining your capstone architecture.",
          linkTo: "/placements",
        },
      ],
    },
  },
  {
    id: "systems-cpp",
    title: "Systems / C & C++ Engineer",
    tagline: "Low-Level Memory + OS Internals + Performance",
    summary:
      "Ideal for students excited by compilers, operating systems, databases, game engines, embedded systems, and high-frequency performance engineering.",
    accent: "teal",
    coreSubjects: ["c", "cpp", "os", "dsa"],
    requiredSkills: [
      { id: "sk-c", name: "C Pointers, Memory & Debugging", linkedSubject: "c" },
      { id: "sk-cpp", name: "Modern C++17/20, RAII & Moves", linkedSubject: "cpp" },
      { id: "sk-os", name: "Processes, Locks & Virtual Memory", linkedSubject: "os" },
      { id: "sk-dsa", name: "Cache-Friendly Data Structures", linkedSubject: "dsa" },
      { id: "sk-linux", name: "Linux CLI, GDB & Sanitizers" },
    ],
    roadmaps: {
      "Year 1": [
        {
          id: "sys-y1-1",
          title: "Complete C Programming Units 1–3",
          detail: "Master pointers, malloc/free, and ASan.",
          linkTo: "/resources/c",
        },
        {
          id: "sys-y1-2",
          title: "Get comfortable with Linux terminal & gcc",
          detail: "Build multi-file C projects with Makefiles.",
        },
      ],
      "Year 2": [
        {
          id: "sys-y2-1",
          title: "Complete Modern C++17/20 Units 1–4",
          detail: "Smart pointers, STL, move semantics, and threads.",
          linkTo: "/resources/cpp",
        },
        {
          id: "sys-y2-2",
          title: "Dive deep into OS Units 1–3",
          detail: "Processes, mutexes, deadlocks, and paging.",
          linkTo: "/resources/os",
        },
      ],
      "Year 3": [
        {
          id: "sys-y3-1",
          title: "Build a shell, allocator, or mini HTTP server",
          detail: "Show real systems mastery on GitHub.",
        },
        {
          id: "sys-y3-2",
          title: "Practice OS + C++ interview questions",
          detail: "Memory layout, virtual tables, lock-free intuition.",
          linkTo: "/interviews",
        },
      ],
      "Final Year": [
        {
          id: "sys-y4-1",
          title: "Target systems, embedded & infrastructure roles",
          detail: "Log applications and tailor project metrics.",
          linkTo: "/placements",
        },
      ],
    },
  },
  {
    id: "data-ml",
    title: "Data & Machine Learning Engineer",
    tagline: "Python + Statistics + SQL + Applied ML",
    summary:
      "Turn raw datasets into reliable predictions and analytics pipelines using strong math foundations, SQL mastery, and reproducible ML workflows.",
    accent: "navy",
    coreSubjects: ["dsa", "os"],
    requiredSkills: [
      { id: "sk-py", name: "Python, NumPy & Pandas" },
      { id: "sk-sql", name: "SQL & Data Modeling" },
      { id: "sk-stats", name: "Probability & Linear Algebra" },
      { id: "sk-ml", name: "Supervised ML & Evaluation" },
      { id: "sk-dsa", name: "Core DSA & Complexity", linkedSubject: "dsa" },
    ],
    roadmaps: {
      "Year 1": [
        {
          id: "ml-y1-1",
          title: "Build strong linear algebra & probability habits",
          detail: "Keep GPA strong in foundational math courses.",
          linkTo: "/academics",
        },
        {
          id: "ml-y1-2",
          title: "Learn Python data wrangling & SQL basics",
          detail: "Explore clean public datasets and visualize findings.",
        },
      ],
      "Year 2": [
        {
          id: "ml-y2-1",
          title: "Complete core DSA for coding rounds",
          detail: "Arrays, hash maps, trees, and DP intuition.",
          linkTo: "/resources/dsa",
        },
        {
          id: "ml-y2-2",
          title: "Build 2 end-to-end ML notebooks with evaluation",
          detail: "Focus on clean validation splits and metrics.",
        },
      ],
      "Year 3": [
        {
          id: "ml-y3-1",
          title: "Deploy a small ML API with clear model cards",
          detail: "Document data sources, limits, and accuracy honestly.",
        },
        {
          id: "ml-y3-2",
          title: "Apply for Data / ML internships",
          detail: "Prepare project deep-dives & SQL drills.",
          linkTo: "/resume",
        },
      ],
      "Final Year": [
        {
          id: "ml-y4-1",
          title: "Study MLOps, monitoring & system trade-offs",
          detail: "Track applications systematically.",
          linkTo: "/placements",
        },
      ],
    },
  },
];

export interface InterviewQuestion {
  id: string;
  category: "Technical" | "HR" | "Coding" | "Aptitude";
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  question: string;
  outline: string;
  linkTo?: string;
}

export const INTERVIEW_QUESTIONS: readonly InterviewQuestion[] = [
  {
    id: "iq-tech-1",
    category: "Technical",
    difficulty: "Beginner",
    question: "Explain the difference between a process and a thread.",
    outline:
      "Process: isolated virtual address space, heavier context switch, communicates via IPC. Thread: shares code/heap/files inside parent process, private stack & registers, lighter creation, needs synchronization (mutex/atomics).",
    linkTo: "/resources/os/threads-vs-processes",
  },
  {
    id: "iq-tech-2",
    category: "Technical",
    difficulty: "Intermediate",
    question: "What are the four Coffman conditions required for a deadlock?",
    outline:
      "Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Break Circular Wait in practice by enforcing a strict global lock-acquisition order.",
    linkTo: "/resources/os/semaphores-and-deadlocks",
  },
  {
    id: "iq-tech-3",
    category: "Technical",
    difficulty: "Beginner",
    question: "What is the difference between encapsulation and abstraction?",
    outline:
      "Encapsulation bundles data + methods and restricts direct access via private fields to protect invariants. Abstraction hides implementation complexity behind clean contracts/interfaces.",
    linkTo: "/resources/oopd/encapsulation-access-modifiers",
  },
  {
    id: "iq-tech-4",
    category: "Technical",
    difficulty: "Intermediate",
    question: "Why should a polymorphic C++ base class declare a virtual destructor?",
    outline:
      "Without a virtual destructor, deleting a derived object through a base pointer causes undefined behavior and leaks derived resources.",
    linkTo: "/resources/oopd/abstraction-interfaces",
  },
  {
    id: "iq-tech-5",
    category: "Technical",
    difficulty: "Intermediate",
    question: "Explain RAII and why modern C++ prefers unique_ptr over raw new/delete.",
    outline:
      "Tie resource lifetime to object scope so destructors always free memory/locks/files — even on early returns or exceptions. unique_ptr enforces single ownership with zero overhead.",
    linkTo: "/resources/cpp/raii-unique-ptr-shared-ptr",
  },
  {
    id: "iq-code-1",
    category: "Coding",
    difficulty: "Beginner",
    question: "Find if an array contains a pair summing to target K in O(n) time.",
    outline:
      "Hash set approach: for each x, check if (K - x) is already seen; otherwise insert x. Time O(n) avg, Space O(n). If sorted, use two pointers for O(1) extra space.",
    linkTo: "/resources/dsa/two-pointers-sliding-window",
  },
  {
    id: "iq-code-2",
    category: "Coding",
    difficulty: "Intermediate",
    question: "How do you reverse a singly linked list iteratively in O(1) extra space?",
    outline:
      "Maintain prev=nullptr, curr=head. Save next=curr->next, flip curr->next=prev, advance prev=curr and curr=next. Return prev.",
    linkTo: "/resources/dsa/linked-lists",
  },
  {
    id: "iq-code-3",
    category: "Coding",
    difficulty: "Intermediate",
    question: "When should you choose BFS over DFS on a graph?",
    outline:
      "Use BFS for shortest path in unweighted graphs or level-order traversal. Use DFS for cycle detection, topological sort, connected components, and backtracking.",
    linkTo: "/resources/dsa/graphs-bfs-dfs",
  },
  {
    id: "iq-hr-1",
    category: "HR",
    difficulty: "Beginner",
    question: "Tell me about a time you faced a difficult bug or tight project deadline.",
    outline:
      "Use STAR: Situation (context), Task (your responsibility), Action (debugging/planning steps you took), Result (measurable outcome + lesson learned).",
  },
  {
    id: "iq-hr-2",
    category: "HR",
    difficulty: "Beginner",
    question: "Walk me through a project you are most proud of.",
    outline:
      "Problem → Users → Tech choices & trade-offs → Hardest technical challenge → What you would improve next. Keep it under 2 minutes.",
  },
  {
    id: "iq-hr-3",
    category: "HR",
    difficulty: "Intermediate",
    question: "Why do you want to join our engineering team?",
    outline:
      "Connect one genuine fact about their product/engineering culture to your skills, recent coursework, and the impact you hope to contribute.",
  },
  {
    id: "iq-apt-1",
    category: "Aptitude",
    difficulty: "Beginner",
    question:
      "If a task runs 20% faster than yesterday and takes 40 min today, how long did it take yesterday?",
    outline:
      "Let yesterday's time be T. Faster by 20% means today = 0.8 × T → 0.8T = 40 → T = 50 minutes. Check: 50 − 20% (10) = 40.",
  },
  {
    id: "iq-apt-2",
    category: "Aptitude",
    difficulty: "Intermediate",
    question: "What is the probability of rolling a sum of 7 with two fair 6-sided dice?",
    outline:
      "6 favorable pairs: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) out of 36 total outcomes → 6/36 = 1/6 (~16.67%).",
  },
];
