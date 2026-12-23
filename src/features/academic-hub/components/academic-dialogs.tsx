import { useState, type FormEvent } from "react";
import { GRADING_SCALE_OPTIONS } from "@/features/academic-hub/lib/calculations";
import {
  ACADEMIC_ACCENTS,
  ASSESSMENT_KINDS,
  ASSESSMENT_PRIORITIES,
  ASSESSMENT_STATUSES,
  type AcademicAccent,
  type AcademicAssessment,
  type AcademicCourse,
  type AcademicSemester,
  type AssessmentKind,
  type AssessmentPriority,
  type AssessmentStatus,
  type GradingScaleId,
  type NewAssessmentInput,
  type NewCourseInput,
  type NewSemesterInput,
} from "@/features/academic-hub/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const SELECT_CLASS =
  "flex h-10 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground transition-colors hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20 cursor-pointer";

// ============================================================================
// Semester Dialog
// ============================================================================
interface SemesterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: AcademicSemester | null;
  defaultTermNumber: number;
  maxScalePoints: number;
  onSave: (input: NewSemesterInput & { id?: string }) => Promise<void>;
}

function SemesterForm({
  editing,
  defaultTermNumber,
  maxScalePoints,
  onSave,
  onCancel,
}: {
  editing: AcademicSemester | null;
  defaultTermNumber: number;
  maxScalePoints: number;
  onSave: (input: NewSemesterInput & { id?: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(editing?.name ?? `Semester ${defaultTermNumber}`);
  const [termNumber, setTermNumber] = useState(String(editing?.term_number ?? defaultTermNumber));
  const [startDate, setStartDate] = useState(editing?.start_date ?? "");
  const [endDate, setEndDate] = useState(editing?.end_date ?? "");
  const [isCurrent, setIsCurrent] = useState(editing?.is_current ?? true);
  const [sgpaOverride, setSgpaOverride] = useState(
    editing?.sgpa_override != null ? String(editing.sgpa_override) : "",
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    const parsedTerm = Number.parseInt(termNumber, 10);
    if (!trimmedName) {
      setError("Semester name is required.");
      return;
    }
    if (!Number.isInteger(parsedTerm) || parsedTerm < 1 || parsedTerm > 16) {
      setError("Term number must be between 1 and 16.");
      return;
    }
    if (startDate && endDate && endDate < startDate) {
      setError("End date cannot be earlier than start date.");
      return;
    }
    let parsedOverride: number | null = null;
    if (sgpaOverride.trim() !== "") {
      parsedOverride = Number(sgpaOverride);
      if (Number.isNaN(parsedOverride) || parsedOverride < 0 || parsedOverride > maxScalePoints) {
        setError(`Manual SGPA override must be between 0 and ${maxScalePoints}.`);
        return;
      }
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        id: editing?.id,
        name: trimmedName,
        term_number: parsedTerm,
        start_date: startDate || null,
        end_date: endDate || null,
        is_current: isCurrent,
        sgpa_override: parsedOverride,
      });
      onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save semester.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive-soft/70 px-3 py-2 text-xs text-destructive"
        >
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="sem-name">Semester Name</Label>
          <Input
            id="sem-name"
            name="sem-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Fall 2026 / Semester 3"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sem-term">Term #</Label>
          <Input
            id="sem-term"
            name="sem-term"
            type="number"
            min={1}
            max={16}
            value={termNumber}
            onChange={(e) => setTermNumber(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="sem-start">Start Date (optional)</Label>
          <Input
            id="sem-start"
            name="sem-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sem-end">End Date (optional)</Label>
          <Input
            id="sem-end"
            name="sem-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="sem-override">Manual SGPA Override (optional)</Label>
        <Input
          id="sem-override"
          name="sem-override"
          type="number"
          step="0.01"
          min={0}
          max={maxScalePoints}
          value={sgpaOverride}
          onChange={(e) => setSgpaOverride(e.target.value)}
          placeholder={`0.00 – ${maxScalePoints.toFixed(1)} (leave blank to auto-calculate)`}
        />
      </div>

      <label
        htmlFor="sem-current"
        className="flex items-center gap-2.5 text-sm text-foreground cursor-pointer"
      >
        <input
          id="sem-current"
          name="sem-current"
          type="checkbox"
          checked={isCurrent}
          onChange={(e) => setIsCurrent(e.target.checked)}
          className="h-4 w-4 rounded border-input accent-primary"
        />
        Mark as current active semester
      </label>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : editing ? "Save Changes" : "Add Semester"}
        </Button>
      </div>
    </form>
  );
}

export function SemesterDialog({
  open,
  onOpenChange,
  editing,
  defaultTermNumber,
  maxScalePoints,
  onSave,
}: SemesterDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Semester" : "Add Semester"}
      description="Organize your courses, attendance, and grades term by term."
    >
      <SemesterForm
        key={editing?.id ?? `new-${defaultTermNumber}-${open}`}
        editing={editing}
        defaultTermNumber={defaultTermNumber}
        maxScalePoints={maxScalePoints}
        onSave={onSave}
        onCancel={() => onOpenChange(false)}
      />
    </Dialog>
  );
}

// ============================================================================
// Course Dialog
// ============================================================================
interface CourseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  semesters: readonly AcademicSemester[];
  defaultSemesterId: string;
  editing: AcademicCourse | null;
  gradingScale: GradingScaleId;
  onSave: (input: NewCourseInput & { id?: string }) => Promise<void>;
}

function CourseForm({
  semesters,
  defaultSemesterId,
  editing,
  gradingScale,
  onSave,
  onCancel,
}: {
  semesters: readonly AcademicSemester[];
  defaultSemesterId: string;
  editing: AcademicCourse | null;
  gradingScale: GradingScaleId;
  onSave: (input: NewCourseInput & { id?: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const scaleConfig = GRADING_SCALE_OPTIONS[gradingScale];

  const [semesterId, setSemesterId] = useState(
    editing?.semester_id ?? defaultSemesterId ?? semesters[0]?.id ?? "",
  );
  const [code, setCode] = useState(editing?.code ?? "");
  const [title, setTitle] = useState(editing?.title ?? "");
  const [credits, setCredits] = useState(String(editing?.credits ?? 3));
  const [instructor, setInstructor] = useState(editing?.instructor ?? "");
  const [letterGrade, setLetterGrade] = useState(editing?.letter_grade ?? "");
  const [gradePoint, setGradePoint] = useState(
    editing?.grade_point != null ? String(editing.grade_point) : "",
  );
  const [classesHeld, setClassesHeld] = useState(String(editing?.classes_held ?? 0));
  const [classesAttended, setClassesAttended] = useState(String(editing?.classes_attended ?? 0));
  const [targetPct, setTargetPct] = useState(String(editing?.target_attendance_pct ?? 75));
  const [accent, setAccent] = useState<AcademicAccent>(editing?.accent ?? "royal");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function handleGradeSelect(nextLetter: string) {
    setLetterGrade(nextLetter);
    if (!nextLetter) {
      setGradePoint("");
      return;
    }
    const found = scaleConfig.grades.find((g) => g.letter === nextLetter);
    if (found) {
      setGradePoint(String(found.points));
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!semesterId) {
      setError("Please select a semester first.");
      return;
    }
    if (!code.trim() || !title.trim()) {
      setError("Course code and title are required.");
      return;
    }
    const parsedCredits = Number(credits);
    if (Number.isNaN(parsedCredits) || parsedCredits <= 0 || parsedCredits > 20) {
      setError("Credits must be between 0.5 and 20.");
      return;
    }
    const held = Number.parseInt(classesHeld, 10) || 0;
    const attended = Number.parseInt(classesAttended, 10) || 0;
    if (held < 0 || attended < 0 || attended > held) {
      setError("Attended classes cannot exceed total classes held.");
      return;
    }
    const parsedTarget = Number(targetPct);
    if (Number.isNaN(parsedTarget) || parsedTarget <= 0 || parsedTarget > 100) {
      setError("Target attendance must be between 1% and 100%.");
      return;
    }
    let parsedGradePoint: number | null = null;
    if (gradePoint.trim() !== "") {
      parsedGradePoint = Number(gradePoint);
      if (
        Number.isNaN(parsedGradePoint) ||
        parsedGradePoint < 0 ||
        parsedGradePoint > scaleConfig.maxPoints
      ) {
        setError(`Grade point must be between 0 and ${scaleConfig.maxPoints}.`);
        return;
      }
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        id: editing?.id,
        semester_id: semesterId,
        code: code.trim().toUpperCase(),
        title: title.trim(),
        credits: parsedCredits,
        instructor: instructor.trim() || null,
        grade_point: parsedGradePoint,
        letter_grade: letterGrade || null,
        classes_held: held,
        classes_attended: attended,
        target_attendance_pct: parsedTarget,
        accent,
      });
      onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save course.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive-soft/70 px-3 py-2 text-xs text-destructive"
        >
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="course-semester">Semester</Label>
          <select
            id="course-semester"
            name="course-semester"
            value={semesterId}
            onChange={(e) => setSemesterId(e.target.value)}
            className={SELECT_CLASS}
          >
            {semesters.map((sem) => (
              <option key={sem.id} value={sem.id}>
                {sem.name} (Term {sem.term_number})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="course-code">Course Code</Label>
          <Input
            id="course-code"
            name="course-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g., CS201"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="course-title">Course Title</Label>
          <Input
            id="course-title"
            name="course-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Data Structures & Algorithms"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="course-credits">Credits</Label>
          <Input
            id="course-credits"
            name="course-credits"
            type="number"
            step="0.5"
            min="0.5"
            max="20"
            value={credits}
            onChange={(e) => setCredits(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="course-instructor">Instructor (optional)</Label>
          <Input
            id="course-instructor"
            name="course-instructor"
            value={instructor}
            onChange={(e) => setInstructor(e.target.value)}
            placeholder="Prof. Sharma"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="course-accent">Accent Color</Label>
          <select
            id="course-accent"
            name="course-accent"
            value={accent}
            onChange={(e) => setAccent(e.target.value as AcademicAccent)}
            className={SELECT_CLASS}
          >
            {ACADEMIC_ACCENTS.map((item) => (
              <option key={item} value={item}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="course-letter">Grade ({gradingScale})</Label>
          <select
            id="course-letter"
            name="course-letter"
            value={letterGrade}
            onChange={(e) => handleGradeSelect(e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Not graded yet</option>
            {scaleConfig.grades.map((g) => (
              <option key={g.letter} value={g.letter}>
                {g.letter} ({g.points})
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="course-gp">Grade Point (optional)</Label>
          <Input
            id="course-gp"
            name="course-gp"
            type="number"
            step="0.1"
            min="0"
            max={scaleConfig.maxPoints}
            value={gradePoint}
            onChange={(e) => setGradePoint(e.target.value)}
            placeholder={`0 – ${scaleConfig.maxPoints}`}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="course-attended">Attended</Label>
          <Input
            id="course-attended"
            name="course-attended"
            type="number"
            min={0}
            value={classesAttended}
            onChange={(e) => setClassesAttended(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="course-held">Classes Held</Label>
          <Input
            id="course-held"
            name="course-held"
            type="number"
            min={0}
            value={classesHeld}
            onChange={(e) => setClassesHeld(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="course-target">Min Target %</Label>
          <Input
            id="course-target"
            name="course-target"
            type="number"
            min={1}
            max={100}
            value={targetPct}
            onChange={(e) => setTargetPct(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : editing ? "Save Course" : "Add Course"}
        </Button>
      </div>
    </form>
  );
}

export function CourseDialog({
  open,
  onOpenChange,
  semesters,
  defaultSemesterId,
  editing,
  gradingScale,
  onSave,
}: CourseDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Course" : "Add Course"}
      description="Track credits, attendance requirements, and grades for this course."
      className="max-w-xl"
    >
      <CourseForm
        key={editing?.id ?? `new-${defaultSemesterId}-${open}`}
        semesters={semesters}
        defaultSemesterId={defaultSemesterId}
        editing={editing}
        gradingScale={gradingScale}
        onSave={onSave}
        onCancel={() => onOpenChange(false)}
      />
    </Dialog>
  );
}

// ============================================================================
// Assessment Dialog
// ============================================================================
interface AssessmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  semesters: readonly AcademicSemester[];
  courses: readonly AcademicCourse[];
  editing: AcademicAssessment | null;
  onSave: (input: NewAssessmentInput & { id?: string }) => Promise<void>;
}

function AssessmentForm({
  semesters,
  courses,
  editing,
  onSave,
  onCancel,
}: {
  semesters: readonly AcademicSemester[];
  courses: readonly AcademicCourse[];
  editing: AcademicAssessment | null;
  onSave: (input: NewAssessmentInput & { id?: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(editing?.title ?? "");
  const [kind, setKind] = useState<AssessmentKind>(editing?.kind ?? "assignment");
  const [courseId, setCourseId] = useState(editing?.course_id ?? "");
  const [dueDate, setDueDate] = useState(editing?.due_date ?? "");
  const [priority, setPriority] = useState<AssessmentPriority>(editing?.priority ?? "medium");
  const [status, setStatus] = useState<AssessmentStatus>(editing?.status ?? "pending");
  const [weightPct, setWeightPct] = useState(
    editing?.weight_pct != null ? String(editing.weight_pct) : "",
  );
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Assessment title is required.");
      return;
    }
    let parsedWeight: number | null = null;
    if (weightPct.trim() !== "") {
      parsedWeight = Number(weightPct);
      if (Number.isNaN(parsedWeight) || parsedWeight < 0 || parsedWeight > 100) {
        setError("Weight must be between 0% and 100%.");
        return;
      }
    }

    const linkedCourse = courses.find((c) => c.id === courseId);
    const derivedSemesterId =
      linkedCourse?.semester_id ??
      editing?.semester_id ??
      semesters.find((s) => s.is_current)?.id ??
      null;

    setSaving(true);
    setError(null);
    try {
      await onSave({
        id: editing?.id,
        title: title.trim(),
        kind,
        course_id: courseId || null,
        semester_id: derivedSemesterId,
        due_date: dueDate || null,
        priority,
        status,
        weight_pct: parsedWeight,
        notes: notes.trim() || null,
      });
      onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save assessment.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive-soft/70 px-3 py-2 text-xs text-destructive"
        >
          {error}
        </p>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="asg-title">Title</Label>
        <Input
          id="asg-title"
          name="asg-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Operating Systems Lab 3"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="asg-kind">Category</Label>
          <select
            id="asg-kind"
            name="asg-kind"
            value={kind}
            onChange={(e) => setKind(e.target.value as AssessmentKind)}
            className={SELECT_CLASS}
          >
            {ASSESSMENT_KINDS.map((item) => (
              <option key={item} value={item}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="asg-course">Linked Course (optional)</Label>
          <select
            id="asg-course"
            name="asg-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">General / Unlinked</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} — {course.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="asg-due">Due Date</Label>
          <Input
            id="asg-due"
            name="asg-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="asg-priority">Priority</Label>
          <select
            id="asg-priority"
            name="asg-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as AssessmentPriority)}
            className={SELECT_CLASS}
          >
            {ASSESSMENT_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="asg-status">Status</Label>
          <select
            id="asg-status"
            name="asg-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as AssessmentStatus)}
            className={SELECT_CLASS}
          >
            {ASSESSMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === "in_progress" ? "In progress" : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="asg-weight">Weight % (optional)</Label>
        <Input
          id="asg-weight"
          name="asg-weight"
          type="number"
          min={0}
          max={100}
          value={weightPct}
          onChange={(e) => setWeightPct(e.target.value)}
          placeholder="e.g., 20"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="asg-notes">Notes (optional)</Label>
        <Textarea
          id="asg-notes"
          name="asg-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Syllabus chapters, submission portal, or rubric reminders..."
          className="min-h-20"
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : editing ? "Save Assessment" : "Add Assessment"}
        </Button>
      </div>
    </form>
  );
}

export function AssessmentDialog({
  open,
  onOpenChange,
  semesters,
  courses,
  editing,
  onSave,
}: AssessmentDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Assessment" : "Add Assignment or Exam"}
      description="Track upcoming deadlines, exams, quizzes, and lab submissions."
      className="max-w-xl"
    >
      <AssessmentForm
        key={editing?.id ?? `new-asg-${open}`}
        semesters={semesters}
        courses={courses}
        editing={editing}
        onSave={onSave}
        onCancel={() => onOpenChange(false)}
      />
    </Dialog>
  );
}

// ============================================================================
// Destructive Confirmation Dialog
// ============================================================================
interface ConfirmDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
}

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
}: ConfirmDeleteDialogProps) {
  const [deleting, setDeleting] = useState(false);

  async function handleConfirm() {
    setDeleting(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void handleConfirm()}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
    </Dialog>
  );
}
