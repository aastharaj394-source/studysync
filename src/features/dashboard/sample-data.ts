/**
 * Clearly labelled SAMPLE data used solely for the Phase 1 Dashboard UI preview.
 * Not connected to any real student account or database.
 * Will be replaced by live Supabase queries in Phases 2–6.
 */

export interface SamplePriority {
  id: string;
  title: string;
  course: string;
  duration: string;
  priority: "High" | "Medium" | "Low";
  done: boolean;
}

export interface SampleDeadline {
  id: string;
  title: string;
  course: string;
  type: "Assignment" | "Exam" | "Project" | "Lab";
  dueLabel: string;
  urgency: "urgent" | "soon" | "upcoming";
}

export interface SampleDailyGoal {
  id: string;
  label: string;
  done: boolean;
}

export const INITIAL_SAMPLE_PRIORITIES: readonly SamplePriority[] = [
  {
    id: "p1",
    title: "Complete Binary Trees lab worksheet",
    course: "CS-301",
    duration: "45 min",
    priority: "High",
    done: false,
  },
  {
    id: "p2",
    title: "Review ER-to-Relational normalization notes",
    course: "CS-304",
    duration: "35 min",
    priority: "High",
    done: true,
  },
  {
    id: "p3",
    title: "Solve 3 medium array & sliding-window drills",
    course: "CareerSync",
    duration: "60 min",
    priority: "Medium",
    done: false,
  },
  {
    id: "p4",
    title: "Update project bullet points in resume draft",
    course: "Placement",
    duration: "25 min",
    priority: "Low",
    done: false,
  },
];

export const SAMPLE_DEADLINES: readonly SampleDeadline[] = [
  {
    id: "d1",
    title: "DBMS Indexing & B-Trees Assignment",
    course: "CS-304",
    type: "Assignment",
    dueLabel: "Tomorrow · 11:59 PM",
    urgency: "urgent",
  },
  {
    id: "d2",
    title: "Operating Systems Mid-Sem Quiz",
    course: "CS-309",
    type: "Exam",
    dueLabel: "In 3 days · 10:00 AM",
    urgency: "soon",
  },
  {
    id: "d3",
    title: "Probability Case Study Presentation",
    course: "MA-204",
    type: "Project",
    dueLabel: "In 6 days",
    urgency: "upcoming",
  },
  {
    id: "d4",
    title: "Graph Traversal Lab Submission",
    course: "CS-301",
    type: "Lab",
    dueLabel: "Next Monday",
    urgency: "upcoming",
  },
];

export const SAMPLE_WEEKLY_STUDY_HOURS = [
  { day: "Mon", focused: 3.4, target: 4.0 },
  { day: "Tue", focused: 4.2, target: 4.0 },
  { day: "Wed", focused: 2.8, target: 4.0 },
  { day: "Thu", focused: 4.6, target: 4.0 },
  { day: "Fri", focused: 3.9, target: 4.0 },
  { day: "Sat", focused: 3.1, target: 3.5 },
  { day: "Sun", focused: 2.5, target: 3.0 },
] as const;

export const SAMPLE_SEMESTER_PERFORMANCE = [
  { semester: "Sem 1", sgpa: 8.15 },
  { semester: "Sem 2", sgpa: 8.42 },
  { semester: "Sem 3", sgpa: 8.58 },
  { semester: "Sem 4", sgpa: 8.76 },
  { semester: "Sem 5", sgpa: 8.84 },
] as const;

export const SAMPLE_CAREER_ROADMAP = [
  { id: "c1", skill: "Data Structures & Algorithms", progress: 74, variant: "royal" as const },
  { id: "c2", skill: "Full-Stack Web Engineering", progress: 82, variant: "teal" as const },
  { id: "c3", skill: "SQL & Database Design", progress: 68, variant: "lavender" as const },
  { id: "c4", skill: "Interview & Communication Prep", progress: 45, variant: "royal" as const },
] as const;

export const INITIAL_SAMPLE_DAILY_GOALS: readonly SampleDailyGoal[] = [
  { id: "g1", label: "Finish 2 deep-work focus blocks", done: true },
  { id: "g2", label: "Attend morning DBMS lecture on time", done: true },
  { id: "g3", label: "Push one clean Git commit to portfolio repo", done: false },
  { id: "g4", label: "Write a 3-sentence evening study summary", done: false },
];
