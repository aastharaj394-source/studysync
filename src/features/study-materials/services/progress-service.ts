import type { TablesInsert } from "@/types/database.types";
import { getSupabaseClient } from "@/lib/supabase";
import {
  localProgressMapSchema,
  topicProgressRecordSchema,
  type ProgressStorageMode,
  type SubjectProgressSummary,
  type SubjectSlug,
  type TopicProgressMap,
  type TopicProgressRecord,
} from "@/features/study-materials/types";

const LOCAL_STORAGE_PREFIX = "studysync-study-progress:";

export interface LoadStudyProgressResult {
  mode: ProgressStorageMode;
  records: TopicProgressMap;
  notice: string | null;
}

export interface SaveStudyProgressResult {
  mode: ProgressStorageMode;
  record: TopicProgressRecord;
  notice: string | null;
}

interface PostgrestErrorLike {
  code?: string;
  message?: string;
  details?: string | null;
}

function isMissingTableError(error: PostgrestErrorLike | null | undefined): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    message.includes("could not find the table") ||
    message.includes('relation "public.study_material_progress" does not exist') ||
    message.includes('relation "study_material_progress" does not exist')
  );
}

function getLocalStorageKey(userId: string): string {
  return `${LOCAL_STORAGE_PREFIX}${userId}`;
}

export function readLocalStudyProgress(userId: string): TopicProgressMap {
  if (typeof window === "undefined" || !userId) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(getLocalStorageKey(userId));
    if (!raw) {
      return {};
    }
    const parsedJson: unknown = JSON.parse(raw);
    const validated = localProgressMapSchema.safeParse(parsedJson);
    if (!validated.success) {
      return {};
    }
    return validated.data;
  } catch {
    return {};
  }
}

export function writeLocalStudyProgress(userId: string, records: TopicProgressMap): void {
  if (typeof window === "undefined" || !userId) {
    return;
  }
  try {
    window.localStorage.setItem(getLocalStorageKey(userId), JSON.stringify(records));
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

export function clearLocalStudyProgress(userId: string): void {
  if (typeof window === "undefined" || !userId) {
    return;
  }
  try {
    window.localStorage.removeItem(getLocalStorageKey(userId));
  } catch {
    // Ignore storage access errors
  }
}

const PROGRESS_SELECT_COLUMNS =
  "subject_slug, topic_id, status, is_bookmarked, last_viewed_at, completed_at, updated_at";

const LOCAL_FALLBACK_NOTICE =
  "Progress and bookmarks are saved locally in this browser until the Supabase study_material_progress migration is applied.";

let missingSchemaCached = false;

export function resetMissingSchemaCacheForTests(): void {
  missingSchemaCached = false;
}

export async function fetchAllStudyProgress(userId: string): Promise<LoadStudyProgressResult> {
  if (!userId) {
    return { mode: "local_fallback", records: {}, notice: null };
  }

  if (missingSchemaCached) {
    return {
      mode: "local_fallback",
      records: readLocalStudyProgress(userId),
      notice: LOCAL_FALLBACK_NOTICE,
    };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      mode: "local_fallback",
      records: readLocalStudyProgress(userId),
      notice: LOCAL_FALLBACK_NOTICE,
    };
  }

  try {
    const { data, error } = await supabase
      .from("study_material_progress")
      .select(PROGRESS_SELECT_COLUMNS)
      .eq("user_id", userId);

    if (error) {
      if (isMissingTableError(error)) {
        missingSchemaCached = true;
        return {
          mode: "local_fallback",
          records: readLocalStudyProgress(userId),
          notice: LOCAL_FALLBACK_NOTICE,
        };
      }
      return {
        mode: "error",
        records: readLocalStudyProgress(userId),
        notice: error.message ?? "Could not load synced study progress from Supabase.",
      };
    }

    const rows = Array.isArray(data) ? data : [];
    const records: TopicProgressMap = {};
    for (const row of rows) {
      const parsed = topicProgressRecordSchema.safeParse(row);
      if (parsed.success) {
        records[parsed.data.topic_id] = parsed.data;
      }
    }

    return {
      mode: "supabase",
      records,
      notice: null,
    };
  } catch (err) {
    return {
      mode: "error",
      records: readLocalStudyProgress(userId),
      notice: err instanceof Error ? err.message : "Unexpected error loading study progress.",
    };
  }
}

export async function upsertStudyProgress(
  userId: string,
  nextRecord: TopicProgressRecord,
  preferredMode: ProgressStorageMode,
): Promise<SaveStudyProgressResult> {
  const nowIso = new Date().toISOString();
  const normalized: TopicProgressRecord = {
    ...nextRecord,
    last_viewed_at: nextRecord.last_viewed_at ?? nowIso,
    completed_at: nextRecord.status === "completed" ? (nextRecord.completed_at ?? nowIso) : null,
    updated_at: nowIso,
  };

  if (!userId) {
    return {
      mode: "local_fallback",
      record: normalized,
      notice: "Sign in to save study progress.",
    };
  }

  const persistLocal = (notice: string | null): SaveStudyProgressResult => {
    const existing = readLocalStudyProgress(userId);
    writeLocalStudyProgress(userId, {
      ...existing,
      [normalized.topic_id]: normalized,
    });
    return { mode: "local_fallback", record: normalized, notice };
  };

  // Avoid redundant failing network calls once we already know the table is not migrated yet.
  if (preferredMode === "local_fallback") {
    return persistLocal(LOCAL_FALLBACK_NOTICE);
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return persistLocal(LOCAL_FALLBACK_NOTICE);
  }

  const payload: TablesInsert<"study_material_progress"> = {
    user_id: userId,
    subject_slug: normalized.subject_slug,
    topic_id: normalized.topic_id,
    status: normalized.status,
    is_bookmarked: normalized.is_bookmarked,
    last_viewed_at: normalized.last_viewed_at ?? nowIso,
    completed_at: normalized.completed_at ?? null,
  };

  const { data, error } = await supabase
    .from("study_material_progress")
    .upsert(payload, { onConflict: "user_id,topic_id" })
    .select(PROGRESS_SELECT_COLUMNS)
    .single();

  if (error) {
    if (isMissingTableError(error)) {
      missingSchemaCached = true;
      return persistLocal(LOCAL_FALLBACK_NOTICE);
    }
    throw new Error(error.message ?? "Could not save study progress to Supabase.");
  }

  return {
    mode: "supabase",
    record: topicProgressRecordSchema.parse(data),
    notice: null,
  };
}

export function createEmptyTopicProgress(
  subjectSlug: SubjectSlug,
  topicId: string,
): TopicProgressRecord {
  return {
    subject_slug: subjectSlug,
    topic_id: topicId,
    status: "not_started",
    is_bookmarked: false,
    last_viewed_at: null,
    completed_at: null,
    updated_at: null,
  };
}

export function computeSubjectProgress(
  subjectSlug: SubjectSlug,
  totalTopics: number,
  progressMap: TopicProgressMap,
): SubjectProgressSummary {
  let completedCount = 0;
  let inProgressCount = 0;
  let bookmarkedCount = 0;

  for (const record of Object.values(progressMap)) {
    if (record.subject_slug !== subjectSlug) continue;
    if (record.status === "completed") completedCount += 1;
    if (record.status === "in_progress") inProgressCount += 1;
    if (record.is_bookmarked) bookmarkedCount += 1;
  }

  const safeTotal = Math.max(0, totalTopics);
  const boundedCompleted = Math.min(completedCount, safeTotal);
  const completionPercent = safeTotal > 0 ? Math.round((boundedCompleted / safeTotal) * 100) : 0;

  return {
    subjectSlug,
    totalTopics: safeTotal,
    completedCount: boundedCompleted,
    inProgressCount,
    bookmarkedCount,
    completionPercent,
  };
}
