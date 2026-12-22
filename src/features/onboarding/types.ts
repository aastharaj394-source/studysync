import { z } from "zod";

export const ACADEMIC_YEARS = [
  { value: "year_1", label: "Year 1" },
  { value: "year_2", label: "Year 2" },
  { value: "year_3", label: "Year 3" },
  { value: "final_year", label: "Final Year" },
  { value: "postgraduate", label: "Postgraduate" },
] as const;

export const GRADING_SCALES = [
  { value: "cgpa_10", label: "10.0 CGPA" },
  { value: "gpa_4", label: "4.0 GPA" },
  { value: "percentage", label: "Percentage (%)" },
] as const;

export const FOCUS_AREAS = [
  { value: "academics", label: "Academics & GPA" },
  { value: "skills", label: "Core Technical Skills" },
  { value: "projects", label: "Portfolio Projects" },
  { value: "internships", label: "Internships" },
  { value: "placements", label: "Campus Placements" },
  { value: "higher_studies", label: "Higher Studies" },
] as const;

export type AcademicYear = (typeof ACADEMIC_YEARS)[number]["value"];
export type GradingScale = (typeof GRADING_SCALES)[number]["value"];
export type FocusArea = (typeof FOCUS_AREAS)[number]["value"];

const academicYearValues = ["year_1", "year_2", "year_3", "final_year", "postgraduate"] as const;
const gradingScaleValues = ["cgpa_10", "gpa_4", "percentage"] as const;
const focusAreaValues = [
  "academics",
  "skills",
  "projects",
  "internships",
  "placements",
  "higher_studies",
] as const;

const currentYear = new Date().getFullYear();

export const onboardingStep1Schema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80, "Name must be 80 characters or fewer."),
  institution: z
    .string()
    .trim()
    .min(2, "Enter your university or college name.")
    .max(120, "Institution name must be 120 characters or fewer."),
  degreeProgram: z
    .string()
    .trim()
    .min(2, "Enter your degree or program (e.g., B.Tech, B.Sc, MBA).")
    .max(80, "Program name must be 80 characters or fewer."),
  major: z
    .string()
    .trim()
    .min(2, "Enter your major or branch.")
    .max(80, "Major must be 80 characters or fewer."),
});

export const onboardingStep2Schema = z.object({
  academicYear: z.enum(academicYearValues),
  currentSemester: z.coerce
    .number()
    .int("Semester must be a whole number.")
    .min(1, "Semester must be at least 1.")
    .max(12, "Semester must be 12 or lower."),
  graduationYear: z.coerce
    .number()
    .int("Graduation year must be a whole number.")
    .min(currentYear - 1, `Enter a valid year (${currentYear - 1} or later).`)
    .max(currentYear + 8, `Enter a year up to ${currentYear + 8}.`),
  gradingScale: z.enum(gradingScaleValues),
});

export const onboardingStep3Schema = z.object({
  targetRole: z
    .string()
    .trim()
    .min(2, "Enter a target career role or track.")
    .max(100, "Target role must be 100 characters or fewer."),
  focusAreas: z
    .array(z.enum(focusAreaValues))
    .min(1, "Select at least one focus area.")
    .max(6, "Select up to 6 focus areas."),
  weeklyStudyGoalHours: z.coerce
    .number()
    .int("Weekly study goal must be a whole number.")
    .min(1, "Set at least 1 hour per week.")
    .max(80, "Keep your weekly goal realistic (80 hours max)."),
});

export const studentProfileFormSchema = onboardingStep1Schema
  .merge(onboardingStep2Schema)
  .merge(onboardingStep3Schema);

export type StudentProfileFormInput = z.infer<typeof studentProfileFormSchema>;

export const studentProfileRowSchema = z.object({
  id: z.string(),
  full_name: z.string().nullable().default(""),
  institution: z.string().nullable().default(""),
  degree_program: z.string().nullable().default(""),
  major: z.string().nullable().default(""),
  academic_year: z.enum(academicYearValues).nullable().default("year_1"),
  current_semester: z.number().int().nullable().default(1),
  graduation_year: z
    .number()
    .int()
    .nullable()
    .default(currentYear + 3),
  grading_scale: z.enum(gradingScaleValues).nullable().default("cgpa_10"),
  target_role: z.string().nullable().default(""),
  focus_areas: z.array(z.enum(focusAreaValues)).nullable().default([]),
  weekly_study_goal_hours: z.number().int().nullable().default(18),
  onboarding_completed: z.boolean().default(false),
  updated_at: z.string().nullable().optional(),
});

export type StudentProfile = z.infer<typeof studentProfileRowSchema>;

export type ProfileStatus = "idle" | "loading" | "ready" | "missing_schema" | "error";

export function toProfileFormValues(
  profile: StudentProfile | null,
  fallbackName = "",
): StudentProfileFormInput {
  return {
    fullName: profile?.full_name || fallbackName,
    institution: profile?.institution || "",
    degreeProgram: profile?.degree_program || "",
    major: profile?.major || "",
    academicYear: profile?.academic_year ?? "year_1",
    currentSemester: profile?.current_semester ?? 1,
    graduationYear: profile?.graduation_year ?? currentYear + 3,
    gradingScale: profile?.grading_scale ?? "cgpa_10",
    targetRole: profile?.target_role || "",
    focusAreas:
      profile?.focus_areas && profile.focus_areas.length > 0
        ? profile.focus_areas
        : ["academics", "skills"],
    weeklyStudyGoalHours: profile?.weekly_study_goal_hours ?? 18,
  };
}
