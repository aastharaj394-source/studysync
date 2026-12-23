import type { StudySubject, SubjectMeta, SubjectSlug } from "@/features/study-materials/types";

/**
 * Lightweight subject registry metadata (loaded eagerly without pulling full notes).
 * Subject note modules are dynamically imported on demand to preserve small bundles.
 *
 * All five core subjects ready: DSA, OOPD, OS, C Programming, C++ Programming.
 */
export const AVAILABLE_SUBJECT_SLUGS: readonly SubjectSlug[] = ["dsa", "oopd", "os", "c", "cpp"];

const SUBJECT_LOADERS: Record<SubjectSlug, () => Promise<StudySubject>> = {
  dsa: async () => (await import("@/features/study-materials/data/dsa")).dsaSubject,
  oopd: async () => (await import("@/features/study-materials/data/oopd")).oopdSubject,
  os: async () => (await import("@/features/study-materials/data/os")).osSubject,
  c: async () => (await import("@/features/study-materials/data/c")).cSubject,
  cpp: async () => (await import("@/features/study-materials/data/cpp")).cppSubject,
};

export const SUBJECT_META_REGISTRY: readonly SubjectMeta[] = [
  {
    slug: "dsa",
    code: "DSA",
    title: "Data Structures and Algorithms",
    shortTitle: "DSA",
    description:
      "Build strong problem-solving fundamentals with complexity analysis, core linear and non-linear structures, searching, sorting, and dynamic programming.",
    accent: "royal",
    unitCount: 4,
    topicCount: 14,
    overviewResources: [
      {
        id: "dsa-meta-visualgo",
        title: "VisuAlgo — Interactive Algorithm Visualizations",
        url: "https://visualgo.net/en",
        source: "VisuAlgo (NUS)",
        kind: "interactive",
        description: "Step-by-step animated visualizations for core data structures.",
        isFree: true,
      },
      {
        id: "dsa-meta-mit",
        title: "MIT OCW 6.006: Introduction to Algorithms",
        url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
        source: "MIT OpenCourseWare",
        kind: "video",
        description: "Free university lecture videos, notes, and problem sets.",
        isFree: true,
      },
    ],
  },
  {
    slug: "oopd",
    code: "OOPD",
    title: "Object-Oriented Programming and Design",
    shortTitle: "OOPD",
    description:
      "Design clean, maintainable software using objects, encapsulation, polymorphism, SOLID principles, and practical GoF design patterns.",
    accent: "lavender",
    unitCount: 4,
    topicCount: 13,
    overviewResources: [
      {
        id: "oopd-meta-rg",
        title: "Refactoring.Guru — Design Patterns Catalog",
        url: "https://refactoring.guru/design-patterns",
        source: "Refactoring.Guru",
        kind: "docs",
        description: "Free visual guides and examples for classic GoF design patterns.",
        isFree: true,
      },
      {
        id: "oopd-meta-oracle",
        title: "Oracle Java Tutorials — OOP Concepts",
        url: "https://docs.oracle.com/javase/tutorial/java/concepts/index.html",
        source: "Oracle",
        kind: "article",
        description: "Classic beginner walkthrough of OOP fundamentals.",
        isFree: true,
      },
    ],
  },
  {
    slug: "os",
    code: "OS",
    title: "Operating Systems",
    shortTitle: "OS",
    description:
      "Understand how modern operating systems manage processes, threads, CPU scheduling, synchronization, virtual memory, file systems, and hardware I/O.",
    accent: "teal",
    unitCount: 4,
    topicCount: 13,
    overviewResources: [
      {
        id: "os-meta-ostep",
        title: "Operating Systems: Three Easy Pieces (OSTEP)",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
        source: "Remzi & Andrea Arpaci-Dusseau (UW-Madison)",
        kind: "book",
        description:
          "Free textbook covering virtualization, concurrency, and persistence in plain English.",
        isFree: true,
      },
      {
        id: "os-meta-mit",
        title: "MIT 6.1810: Operating System Engineering",
        url: "https://pdos.csail.mit.edu/6.1810/",
        source: "MIT PDOS",
        kind: "docs",
        description: "Free lecture notes, labs, and the xv6 operating system textbook.",
        isFree: true,
      },
    ],
  },
  {
    slug: "c",
    code: "C",
    title: "C Programming",
    shortTitle: "C",
    description:
      "Master foundational systems programming in C — compilation, control flow, pointers, dynamic memory, structs, file I/O, and safe debugging.",
    accent: "navy",
    unitCount: 4,
    topicCount: 13,
    overviewResources: [
      {
        id: "c-meta-beej",
        title: "Beej's Guide to C Programming",
        url: "https://beej.us/guide/bgc/",
        source: "Brian 'Beej' Hall",
        kind: "book",
        description:
          "Friendly, thorough, free textbook covering C from basics through pointers and memory.",
        isFree: true,
      },
      {
        id: "c-meta-cppref",
        title: "cppreference — C Standard Library Reference",
        url: "https://en.cppreference.com/w/c",
        source: "cppreference",
        kind: "docs",
        description: "Accurate free reference for C headers, syntax, and standard functions.",
        isFree: true,
      },
    ],
  },
  {
    slug: "cpp",
    code: "C++",
    title: "C++ Programming",
    shortTitle: "C++",
    description:
      "Write clean, high-performance modern C++17/20 — references, RAII, smart pointers, move semantics, STL containers and algorithms, lambdas, templates, and concurrency.",
    accent: "royal",
    unitCount: 4,
    topicCount: 13,
    overviewResources: [
      {
        id: "cpp-meta-learncpp",
        title: "LearnCpp.com — Free Modern C++ Tutorial",
        url: "https://www.learncpp.com/",
        source: "LearnCpp",
        kind: "book",
        description:
          "Free step-by-step curriculum teaching modern C++17/20 best practices from scratch.",
        isFree: true,
      },
      {
        id: "cpp-meta-guidelines",
        title: "C++ Core Guidelines",
        url: "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines",
        source: "ISO C++ (Stroustrup & Sutter)",
        kind: "docs",
        description: "Official free guidelines for safe, fast, idiomatic modern C++.",
        isFree: true,
      },
    ],
  },
];

export function isSubjectAvailable(slug: string): slug is SubjectSlug {
  return slug in SUBJECT_LOADERS;
}

export async function loadStudySubject(slug: SubjectSlug): Promise<StudySubject | null> {
  const loader = SUBJECT_LOADERS[slug];
  if (!loader) {
    return null;
  }
  return loader();
}

export async function loadAllAvailableSubjects(): Promise<StudySubject[]> {
  const loaders = AVAILABLE_SUBJECT_SLUGS.map((slug) => loadStudySubject(slug));
  const results = await Promise.all(loaders);
  return results.filter((subject): subject is StudySubject => subject !== null);
}
