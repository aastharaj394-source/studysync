import { z } from "zod";

export const ACADEMIC_ACCENTS = ["royal", "lavender", "teal", "navy"] as const;
export type AcademicAccent = (typeof ACADEMIC_ACCENTS)[number];

export const ASSESSMENT_KINDS = ["assignment", "exam", "quiz", "lab", "project"] as const;
export type AssessmentKind = (typeof ASSESSMENT_KINDS)[number];

export const ASSESSMENT_PRIORITIES = ["low", "medium", "high"] as const;
export type AssessmentPriority = (typeof ASSESSMENT_PRIORITIES)[number];

export const ASSESSMENT_STATUSES = ["pending", "in_progress", "completed"] as const;
export type AssessmentStatus = (typeof ASSESSMENT_STATUSES)[number];

export const GRADING_SCALE_IDS = ["10-point", "4-point"] as const;
export type GradingScaleId = (typeof GRADING_SCALE_IDS)[number];

export const academicSemesterSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "Semester name is required").max(80),
  term_number: z.number().int().min(1).max(16),
  start_date: z.string().nullable().optional(),
  end_date: z.string().nullable().optional(),
  is_current: z.boolean().default(false),
  sgpa_override: z.number().min(0).max(10).nullable().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type AcademicSemester = z.infer<typeof academicSemesterSchema>;

export const academicCourseSchema = z
  .object({
    id: z.string().min(1),
    semester_id: z.string().min(1),
    code: z.string().trim().min(1, "Course code is required").max(24),
    title: z.string().trim().min(1, "Course title is required").max(120),
    credits: z.number().positive("Credits must be greater than 0").max(20),
    instructor: z.string().max(100).nullable().optional(),
    grade_point: z.number().min(0).max(10).nullable().optional(),
    letter_grade: z.string().max(6).nullable().optional(),
    classes_held: z.number().int().min(0).default(0),
    classes_attended: z.number().int().min(0).default(0),
    target_attendance_pct: z.number().gt(0).max(100).default(75),
    accent: z.enum(ACADEMIC_ACCENTS).default("royal"),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
  })
  .refine((course) => course.classes_attended <= course.classes_held, {
    message: "Attended classes cannot exceed total classes held",
    path: ["classes_attended"],
  });

export type AcademicCourse = z.infer<typeof academicCourseSchema>;

export const academicAssessmentSchema = z.object({
  id: z.string().min(1),
  semester_id: z.string().nullable().optional(),
  course_id: z.string().nullable().optional(),
  title: z.string().trim().min(1, "Title is required").max(140),
  kind: z.enum(ASSESSMENT_KINDS).default("assignment"),
  due_date: z.string().nullable().optional(),
  priority: z.enum(ASSESSMENT_PRIORITIES).default("medium"),
  status: z.enum(ASSESSMENT_STATUSES).default("pending"),
  weight_pct: z.number().min(0).max(100).nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
  completed_at: z.string().nullable().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type AcademicAssessment = z.infer<typeof academicAssessmentSchema>;

export const academicHubSnapshotSchema = z.object({
  semesters: z.array(academicSemesterSchema).default([]),
  courses: z.array(academicCourseSchema).default([]),
  assessments: z.array(academicAssessmentSchema).default([]),
  grading_scale: z.enum(GRADING_SCALE_IDS).default("10-point"),
});

export type AcademicHubSnapshot = z.infer<typeof academicHubSnapshotSchema>;

export type AcademicStorageMode = "supabase" | "local_fallback" | "error";

export type AttendanceHealth = "no_data" | "safe" | "warning" | "danger";

export interface CourseAttendanceStats {
  percentage: number | null;
  status: AttendanceHealth;
  targetPct: number;
  classesNeededForTarget: number;
  safeSkipsAllowed: number;
}

export interface SemesterGpaSummary {
  semesterId: string;
  semesterName: string;
  termNumber: number;
  sgpa: number | null;
  totalCredits: number;
  gradedCredits: number;
  courseCount: number;
  gradedCourseCount: number;
  isOverridden: boolean;
}

export interface CumulativeGpaSummary {
  cgpa: number | null;
  totalCredits: number;
  gradedCredits: number;
  completedSemesters: number;
  semesterBreakdowns: SemesterGpaSummary[];
}

export interface AcademicOverviewStats {
  semesterCount: number;
  courseCount: number;
  totalClassesHeld: number;
  totalClassesAttended: number;
  overallAttendancePct: number | null;
  atRiskCourseCount: number;
  pendingAssessments: number;
  overdueAssessments: number;
  dueSoonAssessments: number;
  completedAssessments: number;
}

export interface NewSemesterInput {
  name: string;
  term_number: number;
  start_date?: string | null;
  end_date?: string | null;
  is_current?: boolean;
  sgpa_override?: number | null;
}

export interface NewCourseInput {
  semester_id: string;
  code: string;
  title: string;
  credits: number;
  instructor?: string | null;
  grade_point?: number | null;
  letter_grade?: string | null;
  classes_held?: number;
  classes_attended?: number;
  target_attendance_pct?: number;
  accent?: AcademicAccent;
}

export interface NewAssessmentInput {
  semester_id?: string | null;
  course_id?: string | null;
  title: string;
  kind: AssessmentKind;
  due_date?: string | null;
  priority: AssessmentPriority;
  status?: AssessmentStatus;
  weight_pct?: number | null;
  notes?: string | null;
}
