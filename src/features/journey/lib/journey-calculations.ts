import type { AcademicHubSnapshot } from "@/features/academic-hub/types";
import type { CareerWorkspaceState } from "@/features/career/types";
import type { JourneyGoal, JourneyState } from "@/features/journey/types";
import { SUBJECT_META_REGISTRY } from "@/features/study-materials/data";
import { computeSubjectProgress } from "@/features/study-materials/services/progress-service";
import type { TopicProgressMap } from "@/features/study-materials/types";

/**
 * Returns local calendar date key `YYYY-MM-DD` without UTC day-shift bugs.
 */
export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addLocalDays(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateKey(dt);
}

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  checkedInToday: boolean;
  last7Days: Array<{ dateKey: string; label: string; active: boolean }>;
}

/**
 * Computes honest study streaks strictly from real recorded local date keys.
 * Handles duplicates, missed days, and local timezone boundaries accurately.
 */
export function computeStudyStreak(
  checkInDates: readonly string[],
  todayKey = getLocalDateKey(),
): StreakSummary {
  const uniqueDates = Array.from(new Set(checkInDates)).filter((d) =>
    /^\d{4}-\d{2}-\d{2}$/.test(d),
  );
  const dateSet = new Set(uniqueDates);
  const sortedAsc = [...uniqueDates].sort((a, b) => a.localeCompare(b));

  const checkedInToday = dateSet.has(todayKey);

  // Current streak counts backwards from today if active today, else from yesterday
  let currentStreak = 0;
  let cursor = checkedInToday ? todayKey : addLocalDays(todayKey, -1);
  while (dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = addLocalDays(cursor, -1);
  }

  // Longest historical consecutive run
  let longestStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const dateKey of sortedAsc) {
    if (prev && addLocalDays(prev, 1) === dateKey) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prev = dateKey;
  }

  const weekdayFormatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const dateKey = addLocalDays(todayKey, idx - 6);
    const [y, m, d] = dateKey.split("-").map(Number);
    const dt = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
    return {
      dateKey,
      label: weekdayFormatter.format(dt),
      active: dateSet.has(dateKey),
    };
  });

  return {
    currentStreak,
    longestStreak,
    totalActiveDays: uniqueDates.length,
    checkedInToday,
    last7Days,
  };
}

export function getGoalCompletionPct(goal: JourneyGoal): number {
  if (goal.completedAt) return 100;
  if (goal.milestones.length === 0) return 0;
  const done = goal.milestones.filter((m) => m.done).length;
  return Math.round((done / goal.milestones.length) * 100);
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  dateLabel: string;
  category: "Goal" | "Study Material" | "Academic" | "Career";
  title: string;
  detail: string;
}

/**
 * Builds a strictly honest timeline containing ONLY real logged events.
 */
export function buildJourneyTimeline(
  journey: JourneyState,
  progressMap: TopicProgressMap,
  academics: AcademicHubSnapshot,
  career: CareerWorkspaceState,
): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const safeLabel = (iso: string) => {
    const dt = new Date(iso);
    return Number.isNaN(dt.getTime()) ? iso.slice(0, 10) : fmt.format(dt);
  };

  for (const goal of journey.goals) {
    if (goal.completedAt) {
      events.push({
        id: `tl-goal-${goal.id}`,
        timestamp: goal.completedAt,
        dateLabel: safeLabel(goal.completedAt),
        category: "Goal",
        title: `Completed goal: ${goal.title}`,
        detail: `${goal.category} goal finished (${goal.milestones.length} milestone${goal.milestones.length === 1 ? "" : "s"}).`,
      });
    }
  }

  for (const record of Object.values(progressMap)) {
    if (record.status === "completed" && record.completed_at) {
      events.push({
        id: `tl-mat-${record.topic_id}`,
        timestamp: record.completed_at,
        dateLabel: safeLabel(record.completed_at),
        category: "Study Material",
        title: `Completed topic: ${record.topic_id}`,
        detail: `Subject: ${record.subject_slug.toUpperCase()}`,
      });
    }
  }

  for (const assessment of academics.assessments) {
    if (assessment.status === "completed" && assessment.completed_at) {
      events.push({
        id: `tl-asg-${assessment.id}`,
        timestamp: assessment.completed_at,
        dateLabel: safeLabel(assessment.completed_at),
        category: "Academic",
        title: `Completed ${assessment.kind}: ${assessment.title}`,
        detail: "Recorded in Academic Hub.",
      });
    }
  }

  for (const app of career.applications) {
    if (app.updated_at) {
      events.push({
        id: `tl-app-${app.id}`,
        timestamp: app.updated_at,
        dateLabel: safeLabel(app.updated_at),
        category: "Career",
        title: `Application (${app.status}): ${app.role} at ${app.company}`,
        detail: "Recorded in Placement Tracker.",
      });
    }
  }

  return events.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 30);
}

export function computeProductivityAnalytics(
  journey: JourneyState,
  progressMap: TopicProgressMap,
  academics: AcademicHubSnapshot,
  career: CareerWorkspaceState,
) {
  const totalTopics = SUBJECT_META_REGISTRY.reduce((s, m) => s + m.topicCount, 0);
  const doneTopics = SUBJECT_META_REGISTRY.reduce(
    (s, m) => s + computeSubjectProgress(m.slug, m.topicCount, progressMap).completedCount,
    0,
  );
  const materialsPct = totalTopics > 0 ? Math.round((doneTopics / totalTopics) * 100) : 0;

  const totalGoals = journey.goals.length;
  const doneGoals = journey.goals.filter((g) => Boolean(g.completedAt)).length;
  const goalsPct = totalGoals > 0 ? Math.round((doneGoals / totalGoals) * 100) : null;

  const totalAssessments = academics.assessments.length;
  const doneAssessments = academics.assessments.filter((a) => a.status === "completed").length;
  const assessmentsPct =
    totalAssessments > 0 ? Math.round((doneAssessments / totalAssessments) * 100) : null;

  const careerMilestonesDone = career.completedMilestones.length;

  return {
    doneTopics,
    totalTopics,
    materialsPct,
    doneGoals,
    totalGoals,
    goalsPct,
    doneAssessments,
    totalAssessments,
    assessmentsPct,
    careerMilestonesDone,
    applicationsCount: career.applications.length,
    chartData: [
      { area: "Materials", pct: materialsPct },
      { area: "Goals", pct: goalsPct ?? 0 },
      { area: "Assessments", pct: assessmentsPct ?? 0 },
      { area: "Roadmap", pct: Math.min(100, careerMilestonesDone * 15) },
    ],
  };
}
