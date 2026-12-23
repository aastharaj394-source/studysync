import type { TablesInsert } from "@/types/database.types";
import { getSupabaseClient } from "@/lib/supabase";
import {
  academicAssessmentSchema,
  academicCourseSchema,
  academicHubSnapshotSchema,
  academicSemesterSchema,
  type AcademicAssessment,
  type AcademicCourse,
  type AcademicHubSnapshot,
  type AcademicSemester,
  type AcademicStorageMode,
  type GradingScaleId,
} from "@/features/academic-hub/types";

const LOCAL_STORAGE_PREFIX = "studysync-academic-hub:";

export const ACADEMIC_LOCAL_FALLBACK_NOTICE =
  "Academic Hub data is saved locally in this browser until the Supabase Phase 4 Academic Hub migration is approved and applied.";

let missingSchemaCached = false;

export function resetAcademicMissingSchemaCacheForTests(): void {
  missingSchemaCached = false;
}

export interface LoadAcademicHubResult {
  mode: AcademicStorageMode;
  snapshot: AcademicHubSnapshot;
  notice: string | null;
}

interface PostgrestErrorLike {
  code?: string;
  message?: string;
}

function isMissingTableError(error: PostgrestErrorLike | null | undefined): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    message.includes("could not find the table") ||
    message.includes("does not exist")
  );
}

export function createEmptyAcademicSnapshot(
  gradingScale: GradingScaleId = "10-point",
): AcademicHubSnapshot {
  return {
    semesters: [],
    courses: [],
    assessments: [],
    grading_scale: gradingScale,
  };
}

function getLocalKey(userId: string): string {
  return `${LOCAL_STORAGE_PREFIX}${userId}`;
}

export function readLocalAcademicSnapshot(userId: string): AcademicHubSnapshot {
  if (typeof window === "undefined" || !userId) {
    return createEmptyAcademicSnapshot();
  }
  try {
    const raw = window.localStorage.getItem(getLocalKey(userId));
    if (!raw) return createEmptyAcademicSnapshot();
    const parsedJson: unknown = JSON.parse(raw);
    const validated = academicHubSnapshotSchema.safeParse(parsedJson);
    return validated.success ? validated.data : createEmptyAcademicSnapshot();
  } catch {
    return createEmptyAcademicSnapshot();
  }
}

export function writeLocalAcademicSnapshot(userId: string, snapshot: AcademicHubSnapshot): void {
  if (typeof window === "undefined" || !userId) {
    return;
  }
  try {
    window.localStorage.setItem(getLocalKey(userId), JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

/**
 * Updates only the local `grading_scale` preference without overwriting any
 * existing pre-migration semesters, courses, or assessments in localStorage.
 */
export function writeLocalGradingScale(userId: string, gradingScale: GradingScaleId): void {
  if (typeof window === "undefined" || !userId) {
    return;
  }
  const existing = readLocalAcademicSnapshot(userId);
  writeLocalAcademicSnapshot(userId, { ...existing, grading_scale: gradingScale });
}

export function clearLocalAcademicSnapshot(userId: string): void {
  if (typeof window === "undefined" || !userId) {
    return;
  }
  try {
    window.localStorage.removeItem(getLocalKey(userId));
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Generates an RFC 4122 UUID v4 compatible with PostgreSQL `uuid` columns.
 * The optional parameter is kept for caller clarity/compatibility.
 */
export function generateLocalId(_prefix?: string): string {
  void _prefix;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  // Set version (4) and variant (10xx) bits per RFC 4122 §4.4
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
}

const SEMESTER_SELECT_COLUMNS =
  "id,name,term_number,start_date,end_date,is_current,sgpa_override,created_at,updated_at";
const COURSE_SELECT_COLUMNS =
  "id,semester_id,code,title,credits,instructor,grade_point,letter_grade,classes_held,classes_attended,target_attendance_pct,accent,created_at,updated_at";
const ASSESSMENT_SELECT_COLUMNS =
  "id,semester_id,course_id,title,kind,due_date,priority,status,weight_pct,notes,completed_at,created_at,updated_at";

function toSemesterInsert(
  userId: string,
  semester: AcademicSemester,
): TablesInsert<"academic_semesters"> {
  return {
    id: semester.id,
    user_id: userId,
    name: semester.name,
    term_number: semester.term_number,
    start_date: semester.start_date ?? null,
    end_date: semester.end_date ?? null,
    is_current: semester.is_current,
    sgpa_override: semester.sgpa_override ?? null,
  };
}

function toCourseInsert(userId: string, course: AcademicCourse): TablesInsert<"academic_courses"> {
  return {
    id: course.id,
    user_id: userId,
    semester_id: course.semester_id,
    code: course.code,
    title: course.title,
    credits: course.credits,
    instructor: course.instructor ?? null,
    grade_point: course.grade_point ?? null,
    letter_grade: course.letter_grade ?? null,
    classes_held: course.classes_held,
    classes_attended: course.classes_attended,
    target_attendance_pct: course.target_attendance_pct,
    accent: course.accent,
  };
}

function toAssessmentInsert(
  userId: string,
  assessment: AcademicAssessment,
): TablesInsert<"academic_assessments"> {
  return {
    id: assessment.id,
    user_id: userId,
    semester_id: assessment.semester_id ?? null,
    course_id: assessment.course_id ?? null,
    title: assessment.title,
    kind: assessment.kind,
    due_date: assessment.due_date ?? null,
    priority: assessment.priority,
    status: assessment.status,
    weight_pct: assessment.weight_pct ?? null,
    notes: assessment.notes ?? null,
    completed_at: assessment.status === "completed" ? (assessment.completed_at ?? null) : null,
  };
}

export async function fetchAcademicHub(userId: string): Promise<LoadAcademicHubResult> {
  if (!userId) {
    return {
      mode: "local_fallback",
      snapshot: createEmptyAcademicSnapshot(),
      notice: null,
    };
  }

  if (missingSchemaCached) {
    return {
      mode: "local_fallback",
      snapshot: readLocalAcademicSnapshot(userId),
      notice: ACADEMIC_LOCAL_FALLBACK_NOTICE,
    };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      mode: "local_fallback",
      snapshot: readLocalAcademicSnapshot(userId),
      notice: ACADEMIC_LOCAL_FALLBACK_NOTICE,
    };
  }

  try {
    const [semRes, courseRes, assessRes] = await Promise.all([
      supabase.from("academic_semesters").select(SEMESTER_SELECT_COLUMNS).eq("user_id", userId),
      supabase.from("academic_courses").select(COURSE_SELECT_COLUMNS).eq("user_id", userId),
      supabase.from("academic_assessments").select(ASSESSMENT_SELECT_COLUMNS).eq("user_id", userId),
    ]);

    const firstError = semRes.error ?? courseRes.error ?? assessRes.error;
    if (firstError) {
      if (isMissingTableError(firstError)) {
        missingSchemaCached = true;
        return {
          mode: "local_fallback",
          snapshot: readLocalAcademicSnapshot(userId),
          notice: ACADEMIC_LOCAL_FALLBACK_NOTICE,
        };
      }
      return {
        mode: "error",
        snapshot: readLocalAcademicSnapshot(userId),
        notice: firstError.message ?? "Could not load Academic Hub data from Supabase.",
      };
    }

    const semesters: AcademicSemester[] = [];
    for (const row of Array.isArray(semRes.data) ? semRes.data : []) {
      const parsed = academicSemesterSchema.safeParse(row);
      if (parsed.success) semesters.push(parsed.data);
    }

    const courses: AcademicCourse[] = [];
    for (const row of Array.isArray(courseRes.data) ? courseRes.data : []) {
      const parsed = academicCourseSchema.safeParse(row);
      if (parsed.success) courses.push(parsed.data);
    }

    const assessments: AcademicAssessment[] = [];
    for (const row of Array.isArray(assessRes.data) ? assessRes.data : []) {
      const parsed = academicAssessmentSchema.safeParse(row);
      if (parsed.success) assessments.push(parsed.data);
    }

    const localPref = readLocalAcademicSnapshot(userId).grading_scale;

    return {
      mode: "supabase",
      snapshot: {
        semesters: semesters.sort((a, b) => a.term_number - b.term_number),
        courses,
        assessments,
        grading_scale: localPref,
      },
      notice: null,
    };
  } catch (err) {
    return {
      mode: "error",
      snapshot: readLocalAcademicSnapshot(userId),
      notice: err instanceof Error ? err.message : "Unexpected error loading Academic Hub data.",
    };
  }
}

export async function saveAcademicSemester(
  userId: string,
  semester: AcademicSemester,
  mode: AcademicStorageMode,
): Promise<{ mode: AcademicStorageMode; semester: AcademicSemester }> {
  const valid = academicSemesterSchema.parse(semester);
  if (mode === "local_fallback" || missingSchemaCached) {
    return { mode: "local_fallback", semester: valid };
  }
  const supabase = getSupabaseClient();
  if (!supabase) return { mode: "local_fallback", semester: valid };

  const { data, error } = await supabase
    .from("academic_semesters")
    .upsert(toSemesterInsert(userId, valid))
    .select(SEMESTER_SELECT_COLUMNS)
    .single();
  if (error) {
    if (isMissingTableError(error)) {
      missingSchemaCached = true;
      return { mode: "local_fallback", semester: valid };
    }
    throw new Error(error.message ?? "Could not save semester.");
  }
  return { mode: "supabase", semester: academicSemesterSchema.parse(data) };
}

export async function deleteAcademicSemesterRemote(
  userId: string,
  semesterId: string,
  mode: AcademicStorageMode,
): Promise<AcademicStorageMode> {
  if (mode === "local_fallback" || missingSchemaCached) return "local_fallback";
  const supabase = getSupabaseClient();
  if (!supabase) return "local_fallback";

  const { error } = await supabase
    .from("academic_semesters")
    .delete()
    .eq("user_id", userId)
    .eq("id", semesterId);
  if (error) {
    if (isMissingTableError(error)) {
      missingSchemaCached = true;
      return "local_fallback";
    }
    throw new Error(error.message ?? "Could not delete semester.");
  }
  return "supabase";
}

export async function saveAcademicCourse(
  userId: string,
  course: AcademicCourse,
  mode: AcademicStorageMode,
): Promise<{ mode: AcademicStorageMode; course: AcademicCourse }> {
  const valid = academicCourseSchema.parse(course);
  if (mode === "local_fallback" || missingSchemaCached) {
    return { mode: "local_fallback", course: valid };
  }
  const supabase = getSupabaseClient();
  if (!supabase) return { mode: "local_fallback", course: valid };

  const { data, error } = await supabase
    .from("academic_courses")
    .upsert(toCourseInsert(userId, valid))
    .select(COURSE_SELECT_COLUMNS)
    .single();
  if (error) {
    if (isMissingTableError(error)) {
      missingSchemaCached = true;
      return { mode: "local_fallback", course: valid };
    }
    throw new Error(error.message ?? "Could not save course.");
  }
  return { mode: "supabase", course: academicCourseSchema.parse(data) };
}

export async function deleteAcademicCourseRemote(
  userId: string,
  courseId: string,
  mode: AcademicStorageMode,
): Promise<AcademicStorageMode> {
  if (mode === "local_fallback" || missingSchemaCached) return "local_fallback";
  const supabase = getSupabaseClient();
  if (!supabase) return "local_fallback";

  const { error } = await supabase
    .from("academic_courses")
    .delete()
    .eq("user_id", userId)
    .eq("id", courseId);
  if (error) {
    if (isMissingTableError(error)) {
      missingSchemaCached = true;
      return "local_fallback";
    }
    throw new Error(error.message ?? "Could not delete course.");
  }
  return "supabase";
}

export async function saveAcademicAssessment(
  userId: string,
  assessment: AcademicAssessment,
  mode: AcademicStorageMode,
): Promise<{ mode: AcademicStorageMode; assessment: AcademicAssessment }> {
  const valid = academicAssessmentSchema.parse(assessment);
  if (mode === "local_fallback" || missingSchemaCached) {
    return { mode: "local_fallback", assessment: valid };
  }
  const supabase = getSupabaseClient();
  if (!supabase) return { mode: "local_fallback", assessment: valid };

  const { data, error } = await supabase
    .from("academic_assessments")
    .upsert(toAssessmentInsert(userId, valid))
    .select(ASSESSMENT_SELECT_COLUMNS)
    .single();
  if (error) {
    if (isMissingTableError(error)) {
      missingSchemaCached = true;
      return { mode: "local_fallback", assessment: valid };
    }
    throw new Error(error.message ?? "Could not save assessment.");
  }
  return { mode: "supabase", assessment: academicAssessmentSchema.parse(data) };
}

export async function deleteAcademicAssessmentRemote(
  userId: string,
  assessmentId: string,
  mode: AcademicStorageMode,
): Promise<AcademicStorageMode> {
  if (mode === "local_fallback" || missingSchemaCached) return "local_fallback";
  const supabase = getSupabaseClient();
  if (!supabase) return "local_fallback";

  const { error } = await supabase
    .from("academic_assessments")
    .delete()
    .eq("user_id", userId)
    .eq("id", assessmentId);
  if (error) {
    if (isMissingTableError(error)) {
      missingSchemaCached = true;
      return "local_fallback";
    }
    throw new Error(error.message ?? "Could not delete assessment.");
  }
  return "supabase";
}
