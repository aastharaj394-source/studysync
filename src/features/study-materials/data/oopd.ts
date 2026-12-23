import type { ExternalResource, StudySubject } from "@/features/study-materials/types";

const OOPD_OVERVIEW_RESOURCES: readonly ExternalResource[] = [
  {
    id: "oopd-res-rg-patterns",
    title: "Refactoring.Guru — Design Patterns Catalog",
    url: "https://refactoring.guru/design-patterns",
    source: "Refactoring.Guru",
    kind: "docs",
    description:
      "Free visual explanations, UML diagrams, and multi-language examples for every classic design pattern.",
    isFree: true,
  },
  {
    id: "oopd-res-oracle",
    title: "Oracle Java Tutorials — OOP Concepts",
    url: "https://docs.oracle.com/javase/tutorial/java/concepts/index.html",
    source: "Oracle",
    kind: "article",
    description:
      "Beginner-friendly classic lesson introducing objects, classes, inheritance, and interfaces.",
    isFree: true,
  },
  {
    id: "oopd-res-devjava",
    title: "Dev.java — Object-Oriented Programming",
    url: "https://dev.java/learn/oop/",
    source: "Oracle (Dev.java)",
    kind: "docs",
    description: "Modern official guide covering OOP modeling and class design fundamentals.",
    isFree: true,
  },
  {
    id: "oopd-res-learncpp",
    title: "LearnCpp.com — Free Modern C++ Tutorial",
    url: "https://www.learncpp.com/",
    source: "LearnCpp",
    kind: "book",
    description:
      "In-depth free lessons covering classes, constructors, inheritance, and virtual functions in C++.",
    isFree: true,
  },
];

export const oopdSubject: StudySubject = {
  slug: "oopd",
  code: "OOPD",
  title: "Object-Oriented Programming and Design",
  shortTitle: "OOPD",
  description:
    "Design clean, maintainable software using objects, encapsulation, polymorphism, SOLID principles, and practical GoF design patterns.",
  accent: "lavender",
  unitCount: 4,
  topicCount: 13,
  overviewResources: OOPD_OVERVIEW_RESOURCES,
  units: [
    // =========================================================================
    // UNIT 1: Core Object-Oriented Foundations (4 topics)
    // =========================================================================
    {
      id: "oopd-u1",
      number: 1,
      title: "Core Object-Oriented Foundations",
      description:
        "Model real-world entities as classes and objects, initialize state safely, protect invariants, and define clean contracts.",
      topics: [
        {
          id: "oopd-classes-objects",
          slug: "classes-and-objects",
          subjectSlug: "oopd",
          unitId: "oopd-u1",
          unitNumber: 1,
          unitTitle: "Core Object-Oriented Foundations",
          title: "Classes, Objects & Real-World Modeling",
          summary:
            "Think of a class as a blueprint and an object as a concrete instance carrying its own state and behavior.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["class", "object", "oop", "blueprint"],
          blocks: [
            {
              type: "paragraph",
              text: "Procedural code groups loose variables and functions separately. Object-Oriented Programming (OOP) bundles related data (attributes/fields) and behavior (methods) together into a cohesive blueprint called a class. Each runtime copy built from that blueprint is an object.",
            },
            {
              type: "example",
              title: "Everyday analogy: A university Student blueprint",
              scenario:
                "The class `Student` defines what every student has (`name`, `gpa`) and can do (`displaySummary()`). Aarav and Diya are two independent objects created from that same class.",
              explanation:
                "Updating Aarav's GPA changes only Aarav's object — Diya's state stays completely untouched.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "A clean Student class with two independent objects (C++17)",
              code: `#include <iostream>
#include <string>

class Student {
public:
    std::string name;
    double gpa;

    void printSummary() const {
        std::cout << name << " | GPA: " << gpa << "\\n";
    }
};

int main() {
    Student s1{"Aarav", 8.7};
    Student s2{"Diya", 9.1};
    s1.printSummary();
    s2.printSummary();
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Name Classes After Nouns, Methods After Verbs",
              text: "Use singular nouns for classes (`Course`, `BankAccount`) and clear action verbs for methods (`enroll()`, `withdraw()`). Good naming makes design flaws immediately visible.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "A class occupies no runtime data memory until you create objects from it.",
                "Objects bundle state (fields) and behavior (methods) into one unit.",
                "Mark read-only C++ member functions `const` so they promise not to mutate object state.",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-co-oracle",
              title: "What Is a Class & Object?",
              url: "https://docs.oracle.com/javase/tutorial/java/concepts/class.html",
              source: "Oracle",
              kind: "article",
              description: "Beginner explanation of classes, instances, fields, and methods.",
              isFree: true,
            },
          ],
        },
        {
          id: "oopd-constructors",
          slug: "constructors-destructors",
          subjectSlug: "oopd",
          unitId: "oopd-u1",
          unitNumber: 1,
          unitTitle: "Core Object-Oriented Foundations",
          title: "Constructors, Destructors & Safe Initialization",
          summary:
            "Guarantee every object starts in a valid state and releases owned resources automatically when destroyed.",
          difficulty: "Beginner",
          estimatedMinutes: 12,
          tags: ["constructor", "destructor", "initialization", "raii"],
          blocks: [
            {
              type: "paragraph",
              text: "A constructor runs automatically the moment an object is created, ensuring fields never start with garbage values. A destructor runs automatically when the object leaves scope, making cleanup predictable.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Member initializer lists and destructor lifecycle in C++17",
              code: `#include <iostream>
#include <string>

class Course {
private:
    std::string code_;
    int credits_;

public:
    // Member initializer list initializes fields directly (fast & clean)
    Course(std::string code, int credits)
        : code_(std::move(code)), credits_(credits > 0 ? credits : 1) {
        std::cout << "Created " << code_ << "\\n";
    }

    ~Course() {
        std::cout << "Destroyed " << code_ << "\\n";
    }

    int credits() const { return credits_; }
};

int main() {
    Course os{"CS-309", 4};
    std::cout << "Credits: " << os.credits() << "\\n";
    return 0; // ~Course() runs automatically here
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Never Leave Objects Half-Initialized",
              text: "Avoid creating an empty object and relying on callers to remember to call `init()` afterward. Validate invariants right inside the constructor so invalid objects cannot exist.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Prefer member initializer lists over assigning inside the constructor body.",
                "Destructors run automatically in reverse order of construction when stack objects leave scope.",
                "Constructor validation enforces class invariants from the very first line of an object's life.",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-ctor-learncpp",
              title: "LearnCpp — Introduction to Constructors",
              url: "https://www.learncpp.com/",
              source: "LearnCpp",
              kind: "docs",
              description:
                "Comprehensive free lessons on constructors, initializers, and destructors.",
              isFree: true,
            },
          ],
        },
        {
          id: "oopd-encapsulation",
          slug: "encapsulation-access-modifiers",
          subjectSlug: "oopd",
          unitId: "oopd-u1",
          unitNumber: 1,
          unitTitle: "Core Object-Oriented Foundations",
          title: "Encapsulation & Access Modifiers",
          summary:
            "Hide internal state behind private fields and expose only safe, validated public methods.",
          difficulty: "Beginner",
          estimatedMinutes: 10,
          tags: ["encapsulation", "private", "public", "invariants"],
          blocks: [
            {
              type: "paragraph",
              text: "Encapsulation means keeping an object's sensitive internal data private and forcing outside code to interact through controlled public methods. That prevents accidental corruption — like someone setting a bank balance to -5000 directly.",
            },
            {
              type: "table",
              caption: "Access modifiers across typical OOP languages (C++ / Java)",
              headers: ["Modifier", "Accessible Inside Class", "Derived Classes", "Outside Code"],
              rows: [
                ["private", "Yes", "No", "No"],
                ["protected", "Yes", "Yes", "No"],
                ["public", "Yes", "Yes", "Yes"],
              ],
            },
            {
              type: "code",
              language: "cpp",
              caption: "Protecting a balance invariant via encapsulation",
              code: `#include <iostream>

class BankAccount {
private:
    double balance_ = 0.0; // hidden from direct external mutation

public:
    bool deposit(double amount) {
        if (amount <= 0.0) return false;
        balance_ += amount;
        return true;
    }

    bool withdraw(double amount) {
        if (amount <= 0.0 || amount > balance_) return false;
        balance_ -= amount;
        return true;
    }

    double balance() const { return balance_; }
};

int main() {
    BankAccount acct;
    acct.deposit(1000.0);
    std::cout << "Withdraw 1500 allowed? " << std::boolalpha << acct.withdraw(1500.0) << "\\n";
    std::cout << "Balance: " << acct.balance() << "\\n"; // 1000
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "note",
              title: "Encapsulation != Blind Getters & Setters",
              text: "If every private field gets a raw `getX()` and `setX()` with zero rules, you gained nothing over a public variable. Expose meaningful behavior (`deposit`, `withdraw`) instead.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Default fields to private; expose the smallest public surface possible.",
                "Validate every state change inside public methods.",
                "Encapsulation lets you change internal representation later without breaking callers.",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-enc-oracle",
              title: "What Is an Object & Data Hiding?",
              url: "https://docs.oracle.com/javase/tutorial/java/concepts/object.html",
              source: "Oracle",
              kind: "article",
              description:
                "Explains state, behavior, and why data encapsulation simplifies software.",
              isFree: true,
            },
          ],
        },
        {
          id: "oopd-abstraction",
          slug: "abstraction-interfaces",
          subjectSlug: "oopd",
          unitId: "oopd-u1",
          unitNumber: 1,
          unitTitle: "Core Object-Oriented Foundations",
          title: "Abstraction, Abstract Classes & Interfaces",
          summary:
            "Expose what an object does while hiding the messy details of how it accomplishes it.",
          difficulty: "Beginner",
          estimatedMinutes: 11,
          tags: ["abstraction", "interface", "pure-virtual"],
          blocks: [
            {
              type: "paragraph",
              text: "When you press a car's brake pedal, you rely on a simple interface (`slowDown()`), not hydraulic cylinder geometry. In software, abstraction separates the public contract (interface / abstract class) from the concrete implementation details.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Pure abstract interface in C++17 (NotificationChannel)",
              code: `#include <iostream>
#include <string>

class NotificationChannel {
public:
    virtual ~NotificationChannel() = default;
    virtual void send(const std::string& message) const = 0; // pure virtual contract
};

class EmailChannel : public NotificationChannel {
public:
    void send(const std::string& message) const override {
        std::cout << "[Email] " << message << "\\n";
    }
};

void notifyStudent(const NotificationChannel& channel, const std::string& msg) {
    channel.send(msg); // caller depends only on the abstraction
}

int main() {
    EmailChannel email;
    notifyStudent(email, "Exam starts in 2 hours.");
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "tip",
              title: "Always Declare a Virtual Destructor on Polymorphic Base Classes",
              text: "In C++, deleting a derived object through a base-class pointer without a `virtual` destructor causes undefined behavior and resource leaks.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Encapsulation hides data; abstraction hides implementation complexity.",
                "Interfaces define a 'can-do' contract with no state assumptions.",
                "Depending on abstractions makes testing and swapping providers effortless.",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-abs-oracle",
              title: "What Is an Interface?",
              url: "https://docs.oracle.com/javase/tutorial/java/concepts/interface.html",
              source: "Oracle",
              kind: "article",
              description: "Clear conceptual introduction to interface contracts in OOP.",
              isFree: true,
            },
          ],
        },
      ],
    },

    // =========================================================================
    // UNIT 2: Inheritance, Polymorphism & Relationships (3 topics)
    // =========================================================================
    {
      id: "oopd-u2",
      number: 2,
      title: "Inheritance, Polymorphism & Relationships",
      description:
        "Understand is-a vs. has-a relationships, avoid fragile inheritance hierarchies, and master dynamic dispatch.",
      topics: [
        {
          id: "oopd-inheritance",
          slug: "inheritance-vs-composition",
          subjectSlug: "oopd",
          unitId: "oopd-u2",
          unitNumber: 2,
          unitTitle: "Inheritance, Polymorphism & Relationships",
          title: "Inheritance & Composition vs. Inheritance",
          summary:
            "Reuse shared behavior cleanly with inheritance when true 'is-a' applies, and prefer composition for flexible 'has-a' reuse.",
          difficulty: "Beginner",
          estimatedMinutes: 13,
          tags: ["inheritance", "composition", "reuse"],
          blocks: [
            {
              type: "paragraph",
              text: "Inheritance lets a derived class acquire the properties and methods of a base class (`Student` is a `Person`). However, overusing inheritance creates deep, brittle trees where changing a base class silently breaks subclasses. Composition builds complex objects by combining smaller focused components (`Car` has an `Engine`).",
            },
            {
              type: "code",
              language: "text",
              caption: "Simple rule: is-a vs. has-a",
              code: `Inheritance (is-a):  Dog  --->  Animal
Composition (has-a): Car  <>--> Engine`,
            },
            {
              type: "code",
              language: "cpp",
              caption: "Clean single inheritance example in C++17",
              code: `#include <iostream>
#include <string>

class Person {
protected:
    std::string name_;
public:
    explicit Person(std::string name) : name_(std::move(name)) {}
    virtual ~Person() = default;
    const std::string& name() const { return name_; }
};

class Student : public Person {
private:
    int semester_;
public:
    Student(std::string name, int semester)
        : Person(std::move(name)), semester_(semester) {}

    void introduce() const {
        std::cout << name() << " (Semester " << semester_ << ")\\n";
    }
};

int main() {
    Student s{"Maya", 4};
    s.introduce();
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "takeaway",
              title: "Favor Composition Over Inheritance",
              text: "Only use inheritance when the subclass genuinely IS a substitutable version of the base class. If you just want to reuse a helper method, hold that helper as a member field instead.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Keep inheritance hierarchies shallow (ideally 1–2 levels).",
                "Composition allows swapping behaviors at runtime without multiplying subclasses.",
                "Never use inheritance solely to avoid writing 5 lines of delegation.",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-inh-oracle",
              title: "What Is Inheritance?",
              url: "https://docs.oracle.com/javase/tutorial/java/concepts/inheritance.html",
              source: "Oracle",
              kind: "article",
              description: "Foundational explanation of superclasses, subclasses, and reuse.",
              isFree: true,
            },
          ],
        },
        {
          id: "oopd-polymorphism",
          slug: "polymorphism",
          subjectSlug: "oopd",
          unitId: "oopd-u2",
          unitNumber: 2,
          unitTitle: "Inheritance, Polymorphism & Relationships",
          title: "Compile-Time & Runtime Polymorphism",
          summary:
            "Write code that operates uniformly on different types through overloading (compile-time) and overriding (runtime).",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["polymorphism", "overloading", "overriding", "vtable"],
          blocks: [
            {
              type: "paragraph",
              text: "Polymorphism means 'many forms' — one interface triggering different behavior depending on the actual type. Compile-time polymorphism uses function/operator overloading or templates. Runtime polymorphism uses virtual methods so the correct derived implementation is picked dynamically at execution time.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Runtime polymorphism with virtual & override in C++17",
              code: `#include <iostream>
#include <memory>
#include <vector>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

class Rectangle : public Shape {
    double w_, h_;
public:
    Rectangle(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
};

class Circle : public Shape {
    double r_;
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return 3.14159 * r_ * r_; }
};

int main() {
    std::vector<std::unique_ptr<Shape>> shapes;
    shapes.push_back(std::make_unique<Rectangle>(4.0, 5.0));
    shapes.push_back(std::make_unique<Circle>(3.0));

    for (const auto& s : shapes) {
        std::cout << "Area: " << s->area() << "\\n";
    }
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Always Write `override`",
              text: "Adding `override` tells the compiler to verify your method signature matches the base virtual method exactly. Without it, a tiny typo creates a brand-new unrelated function silently.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Overloading (same name, different params) resolves at compile time.",
                "Overriding (virtual base + derived implementation) resolves at runtime via vtable dispatch.",
                "Avoid giant `if (type == ...)` chains — let polymorphism select behavior cleanly.",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-poly-devjava",
              title: "Dev.java — OOP & Polymorphism",
              url: "https://dev.java/learn/oop/",
              source: "Oracle (Dev.java)",
              kind: "docs",
              description:
                "Official guide covering inheritance, overriding, and polymorphic design.",
              isFree: true,
            },
          ],
        },
        {
          id: "oopd-relationships",
          slug: "object-relationships",
          subjectSlug: "oopd",
          unitId: "oopd-u2",
          unitNumber: 2,
          unitTitle: "Inheritance, Polymorphism & Relationships",
          title: "Association, Aggregation & Composition",
          summary:
            "Model ownership strength accurately in UML diagrams and code so object lifetimes stay crystal clear.",
          difficulty: "Intermediate",
          estimatedMinutes: 12,
          tags: ["uml", "association", "aggregation", "composition"],
          blocks: [
            {
              type: "table",
              caption: "Comparing the three 'uses / has' object relationships",
              headers: ["Relationship", "Meaning", "Shared Lifetime?", "Example"],
              rows: [
                ["Association", "Knows / interacts with", "No (independent)", "Teacher ↔ Student"],
                [
                  "Aggregation",
                  "Weak 'has-a' (whole-part)",
                  "No (part survives)",
                  "Department ◇→ Professor",
                ],
                ["Composition", "Strong 'owns-a'", "Yes (destroyed together)", "House ◆→ Room"],
              ],
            },
            {
              type: "example",
              title: "How to choose quickly in design interviews",
              scenario:
                "Ask one question: 'If the container object is deleted, should the inner object be deleted too?'",
              explanation:
                "If YES → Composition (e.g., an Order and its OrderLineItems). If NO → Aggregation or Association (e.g., a Playlist and Songs, because deleting a playlist should not delete the songs).",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Association represents collaboration without ownership.",
                "Aggregation borrows or groups objects managed elsewhere (non-owning pointer/reference).",
                "Composition strictly owns child lifetime (direct member value or std::unique_ptr).",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-rel-rg",
              title: "Refactoring.Guru — OOP & Design Basics",
              url: "https://refactoring.guru/design-patterns/what-is-pattern",
              source: "Refactoring.Guru",
              kind: "article",
              description: "Overview of clean object relationships and reusable design structures.",
              isFree: true,
            },
          ],
        },
      ],
    },

    // =========================================================================
    // UNIT 3: SOLID Design Principles (3 topics)
    // =========================================================================
    {
      id: "oopd-u3",
      number: 3,
      title: "SOLID Design Principles",
      description:
        "Learn the five foundational principles that keep object-oriented code flexible, readable, testable, and safe to change.",
      topics: [
        {
          id: "oopd-srp-ocp",
          slug: "solid-srp-ocp",
          subjectSlug: "oopd",
          unitId: "oopd-u3",
          unitNumber: 3,
          unitTitle: "SOLID Design Principles",
          title: "Single Responsibility (SRP) & Open/Closed (OCP)",
          summary:
            "Keep each class focused on one clear reason to change, and add new features by extending rather than editing tested code.",
          difficulty: "Intermediate",
          estimatedMinutes: 13,
          tags: ["solid", "srp", "ocp", "clean-code"],
          blocks: [
            {
              type: "bullets",
              title: "Definitions in Plain English",
              items: [
                "SRP (Single Responsibility): A class should have one clear job — one stakeholder reason to change.",
                "OCP (Open/Closed): Modules should be open for extension (add new behavior) but closed for modification (don't keep editing existing branching logic).",
              ],
            },
            {
              type: "code",
              language: "cpp",
              caption: "OCP applied to discount rules — add new rules without editing checkout",
              code: `#include <iostream>

class DiscountPolicy {
public:
    virtual ~DiscountPolicy() = default;
    virtual double apply(double price) const = 0;
};

class StudentDiscount : public DiscountPolicy {
public:
    double apply(double price) const override { return price * 0.85; }
};

class NoDiscount : public DiscountPolicy {
public:
    double apply(double price) const override { return price; }
};

double finalPrice(double base, const DiscountPolicy& policy) {
    return policy.apply(base); // closed for modification when new promos launch
}

int main() {
    StudentDiscount student;
    std::cout << "Final: " << finalPrice(1000.0, student) << "\\n"; // 850
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "note",
              title: "SRP Prevents 'God Classes'",
              text: "If a `StudentService` class validates input, computes GPA, writes SQL, formats HTML, and sends emails, split it into focused collaborators so changing email templates cannot break GPA math.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "One responsibility does NOT mean one method — it means one cohesive reason to change.",
                "Use interfaces/polymorphism to satisfy OCP when requirements grow repeatedly.",
                "Don't over-abstract tiny scripts prematurely — apply OCP where real variation exists.",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-solid-rg",
              title: "Refactoring.Guru — Design Patterns & Principles",
              url: "https://refactoring.guru/design-patterns",
              source: "Refactoring.Guru",
              kind: "docs",
              description: "Free visual guides showing how patterns realize SRP, OCP, and SOLID.",
              isFree: true,
            },
          ],
        },
        {
          id: "oopd-lsp-isp",
          slug: "solid-lsp-isp",
          subjectSlug: "oopd",
          unitId: "oopd-u3",
          unitNumber: 3,
          unitTitle: "SOLID Design Principles",
          title: "Liskov Substitution (LSP) & Interface Segregation (ISP)",
          summary:
            "Make sure subclasses honor base-class promises safely, and split bloated interfaces into small focused capabilities.",
          difficulty: "Intermediate",
          estimatedMinutes: 13,
          tags: ["solid", "lsp", "isp", "interfaces"],
          blocks: [
            {
              type: "bullets",
              title: "Definitions in Plain English",
              items: [
                "LSP (Liskov Substitution): Anywhere a program expects a Base class, you must be able to substitute a Subclass without breaking correctness or throwing surprise exceptions.",
                "ISP (Interface Segregation): Prefer several small, role-specific interfaces over one giant interface that forces classes to implement methods they do not support.",
              ],
            },
            {
              type: "example",
              title: "Classic LSP Violation: Square extending Rectangle",
              scenario:
                "Mathematically a square is a rectangle, yet in code calling `rect.setWidth(5); rect.setHeight(10);` expects `area() == 50`. A `Square` that secretly overwrites both sides returns `100` — breaking callers.",
              explanation:
                "Fix: Model `Rectangle` and `Square` as separate shapes implementing a common `Shape` interface (`area()`).",
            },
            {
              type: "code",
              language: "cpp",
              caption: "ISP: small capability interfaces instead of one bloated Worker interface",
              code: `#include <iostream>

class Readable {
public:
    virtual ~Readable() = default;
    virtual void read() const = 0;
};

class Writable {
public:
    virtual ~Writable() = default;
    virtual void write() = 0;
};

// Read-only viewer implements only what it actually supports
class ReadOnlyDocument : public Readable {
public:
    void read() const override { std::cout << "Reading document\\n"; }
};

int main() {
    ReadOnlyDocument doc;
    doc.read();
    return 0;
}`,
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Empty method bodies or `throw NotImplemented` inside subclasses usually signal an LSP or ISP violation.",
                "Split large interfaces into clear capabilities (e.g., Readable vs. Writable).",
                "Design inheritance around behavioral contracts, not casual English phrasing.",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-lsp-dev",
              title: "Dev.java — Interfaces & Design",
              url: "https://dev.java/learn/oop/",
              source: "Oracle (Dev.java)",
              kind: "docs",
              description: "Official guide to clean interface design and behavioral contracts.",
              isFree: true,
            },
          ],
        },
        {
          id: "oopd-dip",
          slug: "solid-dip",
          subjectSlug: "oopd",
          unitId: "oopd-u3",
          unitNumber: 3,
          unitTitle: "SOLID Design Principles",
          title: "Dependency Inversion Principle (DIP)",
          summary:
            "Decouple business logic from databases, APIs, and frameworks by depending on abstractions injected from outside.",
          difficulty: "Intermediate",
          estimatedMinutes: 12,
          tags: ["solid", "dip", "dependency-injection", "testing"],
          blocks: [
            {
              type: "paragraph",
              text: "DIP says high-level business logic should not depend directly on low-level implementation details (like a specific SQL driver or email vendor). Instead, both should depend on a shared abstraction (interface). This is the exact principle StudySync uses to keep its AI service independent from Google Gemini.",
            },
            {
              type: "code",
              language: "cpp",
              caption: "Constructor dependency injection implementing DIP",
              code: `#include <iostream>
#include <string>

class MessageSender {
public:
    virtual ~MessageSender() = default;
    virtual void send(const std::string& text) const = 0;
};

class ReminderService {
    const MessageSender& sender_; // depends on abstraction, not a concrete vendor
public:
    explicit ReminderService(const MessageSender& sender) : sender_(sender) {}
    void remind(const std::string& deadline) const {
        sender_.send("Upcoming deadline: " + deadline);
    }
};

class ConsoleSender : public MessageSender {
public:
    void send(const std::string& text) const override { std::cout << text << "\\n"; }
};

int main() {
    ConsoleSender sender;
    ReminderService service(sender);
    service.remind("DBMS Assignment tomorrow");
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "takeaway",
              title: "Why DIP Supercharges Unit Testing",
              text: "When you inject an interface through the constructor, unit tests can pass a tiny in-memory fake instead of hitting a live database or sending real emails.",
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Pass dependencies in (injection) rather than constructing concrete services with `new` inside business logic.",
                "DIP lets you swap databases, payment gateways, or AI providers with minimal edits.",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-dip-rg",
              title: "Refactoring.Guru — Strategy & Decoupling",
              url: "https://refactoring.guru/design-patterns/strategy",
              source: "Refactoring.Guru",
              kind: "article",
              description:
                "Practical example of inverting dependencies via interchangeable interfaces.",
              isFree: true,
            },
          ],
        },
      ],
    },

    // =========================================================================
    // UNIT 4: Essential Design Patterns (3 topics)
    // =========================================================================
    {
      id: "oopd-u4",
      number: 4,
      title: "Essential Design Patterns",
      description:
        "Learn proven solutions to recurring design problems across creational, structural, and behavioral patterns.",
      topics: [
        {
          id: "oopd-creational-patterns",
          slug: "singleton-factory-patterns",
          subjectSlug: "oopd",
          unitId: "oopd-u4",
          unitNumber: 4,
          unitTitle: "Essential Design Patterns",
          title: "Singleton & Factory Method Patterns",
          summary:
            "Control object creation cleanly — share one central instance with Singleton and decouple subtype creation with Factory Method.",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["patterns", "creational", "singleton", "factory"],
          blocks: [
            {
              type: "bullets",
              title: "When to Use Each Pattern",
              items: [
                "Singleton: Guarantees a single shared instance (e.g., configuration manager or logger). Use sparingly because global state hides dependencies and complicates tests.",
                "Factory Method: Lets callers ask for an object by interface/type without coupling them to concrete `new` constructor calls.",
              ],
            },
            {
              type: "code",
              language: "cpp",
              caption: "Thread-safe Meyer's Singleton in modern C++17",
              code: `#include <iostream>

class AppConfig {
private:
    AppConfig() = default; // block external construction
public:
    AppConfig(const AppConfig&) = delete;
    AppConfig& operator=(const AppConfig&) = delete;

    static AppConfig& instance() {
        static AppConfig single; // thread-safe lazy init since C++11
        return single;
    }

    int maxRetries() const { return 3; }
};

int main() {
    std::cout << "Retries: " << AppConfig::instance().maxRetries() << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "warning",
              title: "Singleton Caution",
              text: "Avoid using Singleton as a substitute for passing dependencies properly. In most applications, creating one instance at startup and injecting it (DIP) is cleaner and easier to test.",
            },
          ],
          resources: [
            {
              id: "oopd-pat-singleton",
              title: "Singleton Pattern Guide",
              url: "https://refactoring.guru/design-patterns/singleton",
              source: "Refactoring.Guru",
              kind: "article",
              description: "Visual guide, pros, cons, and multi-language Singleton code.",
              isFree: true,
            },
            {
              id: "oopd-pat-factory",
              title: "Factory Method Pattern Guide",
              url: "https://refactoring.guru/design-patterns/factory-method",
              source: "Refactoring.Guru",
              kind: "article",
              description: "How Factory Method decouples creators from concrete products.",
              isFree: true,
            },
          ],
        },
        {
          id: "oopd-structural-patterns",
          slug: "adapter-decorator-patterns",
          subjectSlug: "oopd",
          unitId: "oopd-u4",
          unitNumber: 4,
          unitTitle: "Essential Design Patterns",
          title: "Adapter & Decorator Patterns",
          summary:
            "Make incompatible interfaces work together with Adapter, and layer extra features dynamically with Decorator.",
          difficulty: "Intermediate",
          estimatedMinutes: 14,
          tags: ["patterns", "structural", "adapter", "decorator"],
          blocks: [
            {
              type: "bullets",
              title: "Intuition Using Everyday Objects",
              items: [
                "Adapter: Like a travel plug adapter — wraps an incompatible existing class so it matches the interface your app already expects.",
                "Decorator: Like adding jackets in winter — wraps an object in the same interface to layer extra behavior (logging, caching, compression) without creating dozens of subclasses.",
              ],
            },
            {
              type: "code",
              language: "cpp",
              caption: "Decorator layering behavior dynamically around a core notifier",
              code: `#include <iostream>
#include <string>

class Notifier {
public:
    virtual ~Notifier() = default;
    virtual void send(const std::string& msg) const = 0;
};

class BasicNotifier : public Notifier {
public:
    void send(const std::string& msg) const override {
        std::cout << "Send: " << msg << "\\n";
    }
};

class TimestampDecorator : public Notifier {
    const Notifier& inner_;
public:
    explicit TimestampDecorator(const Notifier& inner) : inner_(inner) {}
    void send(const std::string& msg) const override {
        inner_.send("[14:00] " + msg);
    }
};

int main() {
    BasicNotifier core;
    TimestampDecorator decorated(core);
    decorated.send("Study session started");
    return 0;
}`,
            },
            {
              type: "bullets",
              title: "Key Takeaways",
              items: [
                "Adapter translates one interface into another without modifying legacy code.",
                "Decorator keeps the exact same interface while adding composable responsibilities.",
                "Combining decorators beats exponential subclass explosions (e.g., `EmailWithRetryAndLog`).",
              ],
            },
          ],
          resources: [
            {
              id: "oopd-pat-adapter",
              title: "Adapter Pattern Guide",
              url: "https://refactoring.guru/design-patterns/adapter",
              source: "Refactoring.Guru",
              kind: "article",
              description: "Visual diagrams and examples for integrating incompatible interfaces.",
              isFree: true,
            },
            {
              id: "oopd-pat-decorator",
              title: "Decorator Pattern Guide",
              url: "https://refactoring.guru/design-patterns/decorator",
              source: "Refactoring.Guru",
              kind: "article",
              description: "Clear guide to wrapping objects with dynamic composable behavior.",
              isFree: true,
            },
          ],
        },
        {
          id: "oopd-behavioral-patterns",
          slug: "observer-strategy-patterns",
          subjectSlug: "oopd",
          unitId: "oopd-u4",
          unitNumber: 4,
          unitTitle: "Essential Design Patterns",
          title: "Observer & Strategy Patterns",
          summary:
            "Broadcast state changes loosely with Observer, and swap algorithms cleanly at runtime with Strategy.",
          difficulty: "Advanced",
          estimatedMinutes: 15,
          tags: ["patterns", "behavioral", "observer", "strategy"],
          blocks: [
            {
              type: "bullets",
              title: "Two Patterns You Will See Everywhere",
              items: [
                "Observer: A subject keeps a list of subscribers and notifies them automatically whenever state changes (UI events, React state, pub/sub feeds).",
                "Strategy: Encapsulates interchangeable algorithms behind one interface so callers can switch behavior at runtime (sorting strategy, route planner, AI provider adapter).",
              ],
            },
            {
              type: "code",
              language: "cpp",
              caption: "Strategy pattern: swapping fee calculation cleanly at runtime",
              code: `#include <iostream>

class PricingStrategy {
public:
    virtual ~PricingStrategy() = default;
    virtual double compute(double amount) const = 0;
};

class StandardPricing : public PricingStrategy {
public:
    double compute(double amount) const override { return amount; }
};

class EarlyBirdPricing : public PricingStrategy {
public:
    double compute(double amount) const override { return amount * 0.8; }
};

class Checkout {
    const PricingStrategy* strategy_;
public:
    explicit Checkout(const PricingStrategy* s) : strategy_(s) {}
    void setStrategy(const PricingStrategy* s) { strategy_ = s; }
    double total(double amount) const { return strategy_->compute(amount); }
};

int main() {
    StandardPricing standard;
    EarlyBirdPricing early;
    Checkout c(&standard);
    std::cout << "Standard: " << c.total(500) << "\\n";
    c.setStrategy(&early);
    std::cout << "Early bird: " << c.total(500) << "\\n";
    return 0;
}`,
            },
            {
              type: "tip",
              tone: "takeaway",
              title: "Notice How Patterns Reinforce SOLID",
              text: "Strategy satisfies Open/Closed and Dependency Inversion cleanly. Observer prevents tight coupling between data producers and display screens.",
            },
          ],
          resources: [
            {
              id: "oopd-pat-observer",
              title: "Observer Pattern Guide",
              url: "https://refactoring.guru/design-patterns/observer",
              source: "Refactoring.Guru",
              kind: "article",
              description: "Visual guide to publisher-subscriber decoupling with Observer.",
              isFree: true,
            },
            {
              id: "oopd-pat-strategy",
              title: "Strategy Pattern Guide",
              url: "https://refactoring.guru/design-patterns/strategy",
              source: "Refactoring.Guru",
              kind: "article",
              description: "How to eliminate giant conditional branches using Strategy.",
              isFree: true,
            },
          ],
        },
      ],
    },
  ],
};
