import {
  calculateCourseAttendance,
  isAssessmentDueSoon,
  isAssessmentOverdue,
} from "@/features/academic-hub/lib/calculations";
import type { AcademicHubSnapshot } from "@/features/academic-hub/types";
import { SUBJECT_META_REGISTRY } from "@/features/study-materials/data";
import { computeSubjectProgress } from "@/features/study-materials/services/progress-service";
import type { SubjectSlug, TopicProgressMap } from "@/features/study-materials/types";

export interface StudyPlanItem {
  id: string;
  day: string;
  focus: string;
  reason: string;
  minutes: number;
  priority: "High" | "Medium" | "Low";
  linkTo: string;
}

export interface RiskItem {
  id: string;
  severity: "high" | "medium" | "low";
  category: "Attendance" | "Deadlines" | "Grades";
  title: string;
  detail: string;
  actionLabel: string;
  linkTo: string;
}

export interface LearningRecommendation {
  id: string;
  subjectSlug: SubjectSlug;
  subjectCode: string;
  title: string;
  reason: string;
  linkTo: string;
  tag: "Attendance Link" | "Bookmark" | "Continue" | "Foundation";
}

export interface StudyDnaProfile {
  archetype: string;
  summary: string;
  totalCompletedTopics: number;
  totalTopics: number;
  completionRate: number;
  activeSubjects: number;
  bookmarkedCount: number;
  attendanceDiscipline: number | null;
  subjectChartData: Array<{ subject: string; completed: number; total: number; pct: number }>;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/**
 * Deterministic, transparent weekly study planner built from real workspace data.
 * No fake AI claims — clearly labelled as rule-based local planning.
 */
export function buildAdaptiveStudyPlan(
  academics: AcademicHubSnapshot,
  progressMap: TopicProgressMap,
  weeklyHours: number,
): StudyPlanItem[] {
  const safeHours = Math.min(45, Math.max(3, weeklyHours));
  const totalMinutes = safeHours * 60;
  const items: StudyPlanItem[] = [];

  // 1. Overdue & upcoming exams/assignments get highest priority
  const urgentAssessments = academics.assessments
    .filter((a) => a.status !== "completed")
    .sort((a, b) => (a.due_date ?? "9999-12-31").localeCompare(b.due_date ?? "9999-12-31"))
    .slice(0, 3);

  urgentAssessments.forEach((assessment, idx) => {
    const overdue = isAssessmentOverdue(assessment);
    const soon = isAssessmentDueSoon(assessment);
    items.push({
      id: `plan-asg-${assessment.id}`,
      day: WEEKDAYS[idx % WEEKDAYS.length]!,
      focus: assessment.title,
      reason: overdue
        ? "Overdue assessment — prioritize immediate submission."
        : soon
          ? `Due ${assessment.due_date} — focus session before deadline.`
          : "Scheduled upcoming assessment preparation.",
      minutes: Math.round(totalMinutes * 0.16),
      priority: overdue || assessment.priority === "high" ? "High" : "Medium",
      linkTo: "/academics",
    });
  });

  // 2. Below-target attendance courses get review/recovery slots
  const lowAttendance = academics.courses
    .map((course) => ({
      course,
      stats: calculateCourseAttendance(
        course.classes_attended,
        course.classes_held,
        course.target_attendance_pct,
      ),
    }))
    .filter((entry) => entry.stats.status === "danger")
    .slice(0, 2);

  lowAttendance.forEach((entry, idx) => {
    items.push({
      id: `plan-att-${entry.course.id}`,
      day: WEEKDAYS[(items.length + idx) % WEEKDAYS.length]!,
      focus: `Catch up on ${entry.course.code} — ${entry.course.title}`,
      reason: `Attendance is ${entry.stats.percentage}% (need ${entry.stats.classesNeededForTarget} consecutive classes). Review missed lecture notes.`,
      minutes: Math.round(totalMinutes * 0.14),
      priority: "High",
      linkTo: "/academics",
    });
  });

  // 3. Lowest-completion Study Materials subjects round out the plan
  const subjectProgress = SUBJECT_META_REGISTRY.map((meta) => ({
    meta,
    summary: computeSubjectProgress(meta.slug, meta.topicCount, progressMap),
  }))
    .sort((a, b) => a.summary.completionPercent - b.summary.completionPercent)
    .slice(0, Math.max(2, 6 - items.length));

  subjectProgress.forEach(({ meta, summary }) => {
    items.push({
      id: `plan-mat-${meta.slug}`,
      day: WEEKDAYS[items.length % WEEKDAYS.length]!,
      focus: `${meta.code}: Complete 1–2 topics`,
      reason: `${summary.completedCount}/${summary.totalTopics} topics completed so far (${summary.completionPercent}%).`,
      minutes: Math.max(30, Math.round(totalMinutes / Math.max(5, items.length + 2))),
      priority: summary.completionPercent < 30 ? "Medium" : "Low",
      linkTo: `/resources/${meta.slug}`,
    });
  });

  return items.slice(0, 7);
}

/**
 * Computes real Study DNA metrics directly from Study Materials & Academic Hub state.
 */
export function computeStudyDna(
  academics: AcademicHubSnapshot,
  progressMap: TopicProgressMap,
): StudyDnaProfile {
  let totalCompletedTopics = 0;
  let totalTopics = 0;
  let activeSubjects = 0;
  let bookmarkedCount = 0;

  const subjectChartData = SUBJECT_META_REGISTRY.map((meta) => {
    const summary = computeSubjectProgress(meta.slug, meta.topicCount, progressMap);
    totalCompletedTopics += summary.completedCount;
    totalTopics += summary.totalTopics;
    bookmarkedCount += summary.bookmarkedCount;
    if (summary.completedCount > 0 || summary.inProgressCount > 0 || summary.bookmarkedCount > 0) {
      activeSubjects += 1;
    }
    return {
      subject: meta.code,
      completed: summary.completedCount,
      total: summary.totalTopics,
      pct: summary.completionPercent,
    };
  });

  const completionRate =
    totalTopics > 0 ? Math.round((totalCompletedTopics / totalTopics) * 100) : 0;

  const totalHeld = academics.courses.reduce((s, c) => s + c.classes_held, 0);
  const totalAttended = academics.courses.reduce((s, c) => s + c.classes_attended, 0);
  const attendanceDiscipline = totalHeld > 0 ? Math.round((totalAttended / totalHeld) * 100) : null;

  let archetype = "Fresh Starter";
  let summary = "Open a few Study Materials topics or add courses to reveal your study patterns.";

  if (totalCompletedTopics >= 15 && (attendanceDiscipline === null || attendanceDiscipline >= 80)) {
    archetype = "Consistent Builder";
    summary = "Strong topic completion momentum paired with disciplined academic habits.";
  } else if (activeSubjects >= 3) {
    archetype = "Cross-Domain Explorer";
    summary = "You actively balance multiple core CS subjects side by side.";
  } else if (bookmarkedCount >= 3 && totalCompletedTopics < 5) {
    archetype = "Structured Curator";
    summary = "You gather key references well — convert bookmarks into completed sessions next.";
  } else if (totalCompletedTopics > 0 || academics.courses.length > 0) {
    archetype = "Steady Starter";
    summary =
      "Great initial momentum. Aim for 2 short focused study blocks per week to build rhythm.";
  }

  return {
    archetype,
    summary,
    totalCompletedTopics,
    totalTopics,
    completionRate,
    activeSubjects,
    bookmarkedCount,
    attendanceDiscipline,
    subjectChartData,
  };
}

/**
 * Transparent rule-based academic risk flags (not black-box ML).
 */
export function analyzeAcademicRisks(academics: AcademicHubSnapshot): RiskItem[] {
  const risks: RiskItem[] = [];

  for (const course of academics.courses) {
    const stats = calculateCourseAttendance(
      course.classes_attended,
      course.classes_held,
      course.target_attendance_pct,
    );
    if (stats.status === "danger") {
      risks.push({
        id: `risk-att-${course.id}`,
        severity: "high",
        category: "Attendance",
        title: `${course.code} attendance below ${stats.targetPct}%`,
        detail: `Currently ${stats.percentage}% (${course.classes_attended}/${course.classes_held}). Attend the next ${stats.classesNeededForTarget} consecutive class${stats.classesNeededForTarget === 1 ? "" : "es"} to recover.`,
        actionLabel: "Open Attendance",
        linkTo: "/academics",
      });
    } else if (stats.status === "warning") {
      risks.push({
        id: `risk-att-warn-${course.id}`,
        severity: "medium",
        category: "Attendance",
        title: `${course.code} near minimum threshold`,
        detail: `Currently ${stats.percentage}% (target ${stats.targetPct}%). Missing the next class may drop you below target.`,
        actionLabel: "Review Course",
        linkTo: "/academics",
      });
    }

    const lowGradeThreshold = academics.grading_scale === "4-point" ? 2.5 : 6.0;
    if (typeof course.grade_point === "number" && course.grade_point < lowGradeThreshold) {
      risks.push({
        id: `risk-grd-${course.id}`,
        severity: "medium",
        category: "Grades",
        title: `${course.code} grade needs attention (${course.grade_point})`,
        detail: `Current grade point is below the ${lowGradeThreshold.toFixed(1)} comfort threshold on the ${academics.grading_scale} scale.`,
        actionLabel: "Check GPA",
        linkTo: "/academics",
      });
    }
  }

  for (const item of academics.assessments) {
    if (item.status === "completed") continue;
    if (isAssessmentOverdue(item)) {
      risks.push({
        id: `risk-overdue-${item.id}`,
        severity: "high",
        category: "Deadlines",
        title: `Overdue: ${item.title}`,
        detail: `Due date (${item.due_date}) has passed. Complete or reschedule this ${item.kind}.`,
        actionLabel: "Open Assessments",
        linkTo: "/academics",
      });
    } else if (isAssessmentDueSoon(item) && item.priority === "high") {
      risks.push({
        id: `risk-soon-${item.id}`,
        severity: "medium",
        category: "Deadlines",
        title: `High-priority due soon: ${item.title}`,
        detail: `Due ${item.due_date}. Block focused revision time ahead of submission.`,
        actionLabel: "View Deadline",
        linkTo: "/academics",
      });
    }
  }

  const severityOrder = { high: 0, medium: 1, low: 2 } as const;
  return risks.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
}

const COURSE_SUBJECT_HINTS: Array<{ keywords: string[]; subjectSlug: SubjectSlug; title: string }> =
  [
    {
      keywords: ["dsa", "algorithm", "data structure"],
      subjectSlug: "dsa",
      title: "Reinforce core DSA problem solving",
    },
    {
      keywords: ["oop", "object", "design pattern", "java"],
      subjectSlug: "oopd",
      title: "Practice OOPD & SOLID principles",
    },
    {
      keywords: ["operating", "os", "kernel", "thread"],
      subjectSlug: "os",
      title: "Review OS processes, locks & paging",
    },
    { keywords: ["c++", "cpp", "stl"], subjectSlug: "cpp", title: "Master modern C++ RAII & STL" },
    {
      keywords: ["c programming", "cs101", "pointer"],
      subjectSlug: "c",
      title: "Sharpen C pointers & memory safety",
    },
  ];

export function generateLearningRecommendations(
  academics: AcademicHubSnapshot,
  progressMap: TopicProgressMap,
): LearningRecommendation[] {
  const recs: LearningRecommendation[] = [];
  const addedSubjects = new Set<SubjectSlug>();

  // Link active/at-risk courses to matching Study Materials subjects
  for (const course of academics.courses) {
    const label = `${course.code} ${course.title}`.toLowerCase();
    for (const hint of COURSE_SUBJECT_HINTS) {
      if (addedSubjects.has(hint.subjectSlug)) continue;
      if (hint.keywords.some((kw) => label.includes(kw))) {
        addedSubjects.add(hint.subjectSlug);
        recs.push({
          id: `rec-course-${hint.subjectSlug}`,
          subjectSlug: hint.subjectSlug,
          subjectCode: hint.subjectSlug.toUpperCase().replace("CPP", "C++"),
          title: hint.title,
          reason: `Matched with your enrolled course ${course.code} — ${course.title}.`,
          linkTo: `/resources/${hint.subjectSlug}`,
          tag: "Attendance Link",
        });
      }
    }
  }

  // Bookmarked subjects
  const bookmarkedSlugs = new Set<SubjectSlug>();
  for (const record of Object.values(progressMap)) {
    if (record.is_bookmarked && record.status !== "completed") {
      bookmarkedSlugs.add(record.subject_slug);
    }
  }
  for (const slug of bookmarkedSlugs) {
    if (addedSubjects.has(slug)) continue;
    const meta = SUBJECT_META_REGISTRY.find((m) => m.slug === slug);
    if (!meta) continue;
    addedSubjects.add(slug);
    recs.push({
      id: `rec-bm-${slug}`,
      subjectSlug: slug,
      subjectCode: meta.code,
      title: `Revisit bookmarked ${meta.shortTitle} notes`,
      reason: `You have unfinished bookmarked topics inside ${meta.title}.`,
      linkTo: `/resources/${slug}`,
      tag: "Bookmark",
    });
  }

  // Fill with foundational starter recommendations so every student gets value
  for (const meta of SUBJECT_META_REGISTRY) {
    if (recs.length >= 4) break;
    if (addedSubjects.has(meta.slug)) continue;
    const summary = computeSubjectProgress(meta.slug, meta.topicCount, progressMap);
    recs.push({
      id: `rec-base-${meta.slug}`,
      subjectSlug: meta.slug,
      subjectCode: meta.code,
      title: `Start or continue ${meta.title}`,
      reason: `${summary.completedCount}/${summary.totalTopics} topics completed — free structured notes & links inside.`,
      linkTo: `/resources/${meta.slug}`,
      tag: summary.completedCount > 0 ? "Continue" : "Foundation",
    });
  }

  return recs;
}
