import {
  BookOpen,
  Briefcase,
  Compass,
  FileText,
  FolderOpen,
  LayoutDashboard,
  MessageSquareCode,
  Settings,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";

export type NavGroup = "Workspace" | "Career Suite" | "Growth & System";

export type NavBadgeTone = "royal" | "lavender" | "teal" | "outline";

export interface AppNavItem {
  id: string;
  label: string;
  path: string;
  group: NavGroup;
  icon: LucideIcon;
  description: string;
  stageLabel: string;
  phaseNote: string;
  badge?: string;
  badgeTone?: NavBadgeTone;
  accent: "royal" | "lavender" | "teal" | "navy";
  plannedFeatures: string[];
}

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/dashboard",
    group: "Workspace",
    icon: LayoutDashboard,
    description: "Your daily briefing across classes, deadlines, focus, goals, and career growth.",
    stageLabel: "Preview UI",
    phaseNote: "Currently powered by clearly labelled sample data. Live sync begins in Phase 2–3.",
    accent: "royal",
    plannedFeatures: ["Daily priorities", "Upcoming deadlines", "Weekly study & SGPA charts"],
  },
  {
    id: "academics",
    label: "Academic Hub",
    path: "/academics",
    group: "Workspace",
    icon: BookOpen,
    description:
      "Manage semesters, courses, assignments, exams, SGPA/CGPA calculations, and future attendance tracking.",
    stageLabel: "MVP · Phase 3",
    phaseNote: "Database schema and real CRUD arrive in Phase 3 after Supabase auth in Phase 2.",
    accent: "royal",
    plannedFeatures: [
      "Semesters & courses CRUD",
      "Assignments & exam schedule with priority filters",
      "Weighted SGPA / CGPA calculator",
      "Attendance tracker & academic analytics (Post-MVP)",
    ],
  },
  {
    id: "ai-hub",
    label: "AI Learning Hub",
    path: "/ai",
    group: "Workspace",
    icon: Sparkles,
    description:
      "Provider-independent AI workspace powered by Google Gemini via secure Supabase Edge Functions.",
    stageLabel: "MVP · Phase 7",
    phaseNote:
      "No fake AI responses are enabled. Live server-side Gemini integration launches in Phase 7.",
    badge: "AI",
    badgeTone: "lavender",
    accent: "lavender",
    plannedFeatures: [
      "Structured study plan & skill-gap advisor (MVP)",
      "Adaptive study planner linked to deadlines (Post-MVP)",
      "Notes-to-quiz generation (Post-MVP)",
      "Study DNA learning insights (Post-MVP)",
    ],
  },
  {
    id: "careersync",
    label: "CareerSync",
    path: "/career",
    group: "Career Suite",
    icon: Compass,
    description:
      "Discover career tracks, follow Year 1–4 personalised roadmaps, close skill gaps, and plan portfolio projects.",
    stageLabel: "MVP · Phase 6",
    phaseNote:
      "Target role tracking connects to Supabase in Phase 6; full roadmaps follow post-MVP.",
    accent: "teal",
    plannedFeatures: [
      "Target role selection & readiness checklist (MVP)",
      "Year 1, 2, 3 & Final-Year personalised roadmaps (Post-MVP)",
      "Skill-gap breakdown tied to your tracked skills",
      "Portfolio project recommendations (Post-MVP)",
    ],
  },
  {
    id: "resume",
    label: "Resume Builder",
    path: "/resume",
    group: "Career Suite",
    icon: FileText,
    description:
      "Craft ATS-friendly student resumes with clean templates, job-description matching, and PDF export.",
    stageLabel: "Post-MVP",
    phaseNote:
      "Architecture slot preserved. Resume file uploads to the private vault launch first in Phase 6.",
    accent: "lavender",
    plannedFeatures: [
      "Structured editable resume templates",
      "ATS readiness analysis & keyword coverage",
      "Job-description matching checks",
      "Clean PDF export",
    ],
  },
  {
    id: "interviews",
    label: "Interview Preparation",
    path: "/interviews",
    group: "Career Suite",
    icon: MessageSquareCode,
    description:
      "Structured practice across technical fundamentals, HR storytelling, coding problems, and aptitude.",
    stageLabel: "Post-MVP",
    phaseNote:
      "Preserved on the post-MVP roadmap so it plugs directly into CareerSync and your profile.",
    accent: "teal",
    plannedFeatures: [
      "Technical CS & domain question banks",
      "HR & behavioral story builder",
      "Coding drill tracker & patterns",
      "Quantitative & logical aptitude sets",
    ],
  },
  {
    id: "placements",
    label: "Placement Tracker",
    path: "/placements",
    group: "Career Suite",
    icon: Briefcase,
    description:
      "Track internship and full-time applications alongside transparent placement readiness metrics.",
    stageLabel: "MVP · Phase 6",
    phaseNote: "Real application pipeline and resume attachment connect to Supabase in Phase 6.",
    accent: "royal",
    plannedFeatures: [
      "Application pipeline (Wishlist → Applied → Interview → Offer)",
      "Resume version linkage from private vault",
      "Follow-up & interview date reminders",
      "Transparent placement readiness score breakdown",
    ],
  },
  {
    id: "journey",
    label: "My Journey",
    path: "/journey",
    group: "Growth & System",
    icon: Target,
    description:
      "Turn long-term dreams into structured milestones, daily goals, and steady motivation.",
    stageLabel: "MVP · Phase 5",
    phaseNote: "Goals, milestones, and skills persistence connect to Supabase in Phase 5.",
    accent: "lavender",
    plannedFeatures: [
      "Long-term goals & milestone checklists (MVP)",
      "Skill proficiency tracker (MVP)",
      "Vision boards & long-term dreams (Post-MVP)",
      "Daily reflection & motivational coaching (Post-MVP)",
    ],
  },
  {
    id: "resources",
    label: "Resources",
    path: "/resources",
    group: "Growth & System",
    icon: FolderOpen,
    description:
      "Organize syllabi, lecture notes, certificates, and resumes securely inside your private storage vault.",
    stageLabel: "MVP · Phase 6",
    phaseNote: "Connects to a private RLS-protected Supabase Storage bucket in Phase 6.",
    accent: "navy",
    plannedFeatures: [
      "Private uploads with MIME & size validation",
      "Course-linked syllabi and notes",
      "Signed preview & download links",
      "Shared community resource spaces (Post-MVP)",
    ],
  },
  {
    id: "settings",
    label: "Settings",
    path: "/settings",
    group: "Growth & System",
    icon: Settings,
    description:
      "Manage theme appearance, quote preferences, and upcoming Phase 2 account controls.",
    stageLabel: "Active Controls",
    phaseNote:
      "Theme settings work live now. Account security and profile editing arrive in Phase 2.",
    accent: "navy",
    plannedFeatures: [
      "Light, dark & system theme preferences (Active)",
      "Motivational quote rotation reset (Active)",
      "Email/password account & verification controls (Phase 2)",
      "Academic profile & target graduation settings (Phase 2)",
    ],
  },
] as const;

export const NAV_GROUPS: readonly NavGroup[] = ["Workspace", "Career Suite", "Growth & System"];

export function findNavItemByPath(pathname: string): AppNavItem | undefined {
  return APP_NAV_ITEMS.find(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
  );
}
