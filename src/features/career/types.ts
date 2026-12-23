import { z } from "zod";
import type { SubjectSlug } from "@/features/study-materials/types";

export const CAREER_YEARS = ["Year 1", "Year 2", "Year 3", "Final Year"] as const;
export type CareerYear = (typeof CAREER_YEARS)[number];

export interface CareerTrack {
  id: string;
  title: string;
  tagline: string;
  summary: string;
  accent: "royal" | "lavender" | "teal" | "navy";
  coreSubjects: readonly SubjectSlug[];
  requiredSkills: readonly { id: string; name: string; linkedSubject?: SubjectSlug }[];
  roadmaps: Record<
    CareerYear,
    readonly { id: string; title: string; detail: string; linkTo?: string }[]
  >;
}

export const APPLICATION_STATUSES = [
  "wishlist",
  "applied",
  "assessment",
  "interview",
  "offer",
  "rejected",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const applicationSchema = z.object({
  id: z.string().min(1),
  company: z.string().trim().min(1).max(100),
  role: z.string().trim().min(1).max(120),
  location: z.string().max(100).default(""),
  job_type: z.enum(["internship", "full_time"]).default("internship"),
  status: z.enum(APPLICATION_STATUSES).default("wishlist"),
  applied_date: z.string().nullable().optional(),
  follow_up_date: z.string().nullable().optional(),
  url: z.string().max(400).default(""),
  notes: z.string().max(2000).default(""),
  updated_at: z.string().optional(),
});
export type PlacementApplication = z.infer<typeof applicationSchema>;

export const resumeProjectSchema = z.object({
  id: z.string().min(1),
  name: z.string().default(""),
  tech: z.string().default(""),
  link: z.string().default(""),
  bullets: z.string().default(""),
});

export const resumeExperienceSchema = z.object({
  id: z.string().min(1),
  organization: z.string().default(""),
  role: z.string().default(""),
  duration: z.string().default(""),
  highlights: z.string().default(""),
});

export const resumeDataSchema = z.object({
  template: z.enum(["classic", "modern"]).default("classic"),
  fullName: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().default(""),
  location: z.string().default(""),
  github: z.string().default(""),
  linkedin: z.string().default(""),
  summary: z.string().default(""),
  educationDegree: z.string().default(""),
  educationCollege: z.string().default(""),
  educationYear: z.string().default(""),
  educationGpa: z.string().default(""),
  skills: z.string().default(""),
  projects: z.array(resumeProjectSchema).default([]),
  experience: z.array(resumeExperienceSchema).default([]),
});
export type ResumeData = z.infer<typeof resumeDataSchema>;

export const SKILL_LEVELS = ["not_started", "learning", "confident"] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export const INTERVIEW_CONFIDENCE = ["needs_practice", "confident", "mastered"] as const;
export type InterviewConfidence = (typeof INTERVIEW_CONFIDENCE)[number];

export const careerWorkspaceSchema = z.object({
  selectedTrackId: z.string().default("sde-placement"),
  selectedYear: z.enum(CAREER_YEARS).default("Year 2"),
  completedMilestones: z.array(z.string()).default([]),
  skillLevels: z.record(z.string(), z.enum(SKILL_LEVELS)).default({}),
  resume: resumeDataSchema.default(() => resumeDataSchema.parse({})),
  interviewConfidence: z.record(z.string(), z.enum(INTERVIEW_CONFIDENCE)).default({}),
  interviewNotes: z.record(z.string(), z.string()).default({}),
  applications: z.array(applicationSchema).default([]),
});
export type CareerWorkspaceState = z.infer<typeof careerWorkspaceSchema>;
