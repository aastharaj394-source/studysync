/**
 * Extensible module registry descriptors.
 *
 * Keeps navigation, permissions, and feature flags cleanly decoupled so
 * post-MVP modules can plug in without restructuring the application shell.
 */

export type ModuleReleaseStage = "mvp" | "post-mvp" | "foundation";

export type ModuleId =
  | "dashboard"
  | "academic-hub"
  | "planner"
  | "goals-journey"
  | "ai-learning-hub"
  | "careersync"
  | "resume-builder"
  | "interview-prep"
  | "placement-readiness"
  | "vault"
  | "community"
  | "settings";

export interface StudySyncModuleMeta {
  id: ModuleId;
  title: string;
  route: string;
  description: string;
  stage: ModuleReleaseStage;
  accent: "royal" | "lavender" | "teal" | "navy";
  plannedCapabilities: string[];
}

export const STUDYSYNC_MODULES: readonly StudySyncModuleMeta[] = [
  {
    id: "dashboard",
    title: "Command Dashboard",
    route: "/dashboard",
    description:
      "Unified daily briefing across deadlines, study focus, goals, and placement momentum.",
    stage: "mvp",
    accent: "royal",
    plannedCapabilities: ["Upcoming deadlines", "Focus analytics", "Active goal snapshots"],
  },
  {
    id: "academic-hub",
    title: "Academic Hub",
    route: "/academics",
    description: "Courses, assignments, exams, GPA tracking, and future attendance & analytics.",
    stage: "mvp",
    accent: "royal",
    plannedCapabilities: [
      "Semesters & courses CRUD",
      "Assignments & exams",
      "SGPA/CGPA calculator",
      "Attendance tracker (Post-MVP)",
      "Academic analytics (Post-MVP)",
    ],
  },
  {
    id: "planner",
    title: "Tasks & Study Planner",
    route: "/planner",
    description: "Prioritized task execution paired with a Pomodoro/focus session logger.",
    stage: "mvp",
    accent: "teal",
    plannedCapabilities: ["Course-linked tasks", "Focus timer", "Adaptive planner (Post-MVP)"],
  },
  {
    id: "goals-journey",
    title: "My Journey & Goals",
    route: "/journey",
    description: "Long-term goals, skill milestones, and future vision boards & coaching.",
    stage: "mvp",
    accent: "lavender",
    plannedCapabilities: [
      "Goals & milestones",
      "Skills tracker",
      "Vision boards & dreams (Post-MVP)",
      "Daily goals & coaching (Post-MVP)",
    ],
  },
  {
    id: "ai-learning-hub",
    title: "AI Learning Hub",
    route: "/ai",
    description:
      "Provider-independent AI engine (Gemini first) for study plans and skill guidance.",
    stage: "mvp",
    accent: "lavender",
    plannedCapabilities: [
      "Study & skill-gap advisor",
      "Notes-to-quiz generation (Post-MVP)",
      "Study DNA profiling (Post-MVP)",
    ],
  },
  {
    id: "careersync",
    title: "CareerSync",
    route: "/career",
    description: "Career discovery, year-by-year roadmaps, skill gaps, and project guidance.",
    stage: "mvp",
    accent: "teal",
    plannedCapabilities: [
      "Target roles & checklist",
      "Year 1–4 personalised roadmaps (Post-MVP)",
      "Project recommendations (Post-MVP)",
    ],
  },
  {
    id: "placement-readiness",
    title: "Placement Readiness",
    route: "/placements",
    description: "Application pipeline tracking and transparent readiness progress metrics.",
    stage: "mvp",
    accent: "royal",
    plannedCapabilities: ["Application pipeline", "Readiness checklist", "Transparent metrics"],
  },
  {
    id: "vault",
    title: "Resources & Document Vault",
    route: "/resources",
    description: "Private Supabase Storage vault for resumes, syllabi, notes, and certificates.",
    stage: "mvp",
    accent: "navy",
    plannedCapabilities: ["Private uploads", "Signed previews", "Course attachment"],
  },
  {
    id: "resume-builder",
    title: "Resume Builder",
    route: "/resume",
    description: "Editable templates, ATS analysis, JD matching, and clean PDF export.",
    stage: "post-mvp",
    accent: "lavender",
    plannedCapabilities: ["Template editor", "ATS score analysis", "JD matching", "PDF export"],
  },
  {
    id: "interview-prep",
    title: "Interview Preparation",
    route: "/interviews",
    description: "Structured technical, HR, coding, and aptitude practice hub.",
    stage: "post-mvp",
    accent: "teal",
    plannedCapabilities: ["Technical & HR banks", "Coding drills", "Aptitude practice"],
  },
  {
    id: "community",
    title: "Community & Study Groups",
    route: "/community",
    description: "Peer accountability groups and collaborative study sessions.",
    stage: "post-mvp",
    accent: "navy",
    plannedCapabilities: ["Study rooms", "Shared notes", "Peer accountability"],
  },
] as const;
