import { z } from "zod";

export const SUBJECT_SLUGS = ["dsa", "oopd", "os", "c", "cpp"] as const;
export type SubjectSlug = (typeof SUBJECT_SLUGS)[number];

export const DIFFICULTY_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

export const RESOURCE_KINDS = [
  "docs",
  "article",
  "video",
  "interactive",
  "book",
  "practice",
] as const;
export type ResourceKind = (typeof RESOURCE_KINDS)[number];

export const TOPIC_STATUSES = ["not_started", "in_progress", "completed"] as const;
export type TopicStatus = (typeof TOPIC_STATUSES)[number];

export type StudyAccent = "royal" | "lavender" | "teal" | "navy";

export type ContentBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "bullets"; title?: string; items: readonly string[] }
  | { type: "code"; language: string; code: string; caption?: string }
  | {
      type: "tip";
      tone: "tip" | "note" | "warning" | "takeaway";
      title: string;
      text: string;
    }
  | { type: "example"; title: string; scenario: string; explanation: string }
  | {
      type: "table";
      headers: readonly string[];
      rows: readonly (readonly string[])[];
      caption?: string;
    };

export interface ExternalResource {
  id: string;
  title: string;
  url: string;
  source: string;
  kind: ResourceKind;
  description: string;
  isFree: true;
}

export interface StudyTopic {
  id: string;
  slug: string;
  subjectSlug: SubjectSlug;
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  title: string;
  summary: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  tags: readonly string[];
  blocks: readonly ContentBlock[];
  resources: readonly ExternalResource[];
}

export interface StudyUnit {
  id: string;
  number: number;
  title: string;
  description: string;
  topics: readonly StudyTopic[];
}

export interface SubjectMeta {
  slug: SubjectSlug;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  accent: StudyAccent;
  unitCount: number;
  topicCount: number;
  overviewResources: readonly ExternalResource[];
}

export interface StudySubject extends SubjectMeta {
  units: readonly StudyUnit[];
}

export const topicProgressRecordSchema = z.object({
  subject_slug: z.enum(SUBJECT_SLUGS),
  topic_id: z.string().min(1),
  status: z.enum(TOPIC_STATUSES).default("not_started"),
  is_bookmarked: z.boolean().default(false),
  last_viewed_at: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
  updated_at: z.string().nullable().optional(),
});

export type TopicProgressRecord = z.infer<typeof topicProgressRecordSchema>;

export const localProgressMapSchema = z.record(z.string(), topicProgressRecordSchema);

export type TopicProgressMap = Record<string, TopicProgressRecord>;

export type ProgressStorageMode = "supabase" | "local_fallback" | "error";

export interface SubjectProgressSummary {
  subjectSlug: SubjectSlug;
  totalTopics: number;
  completedCount: number;
  inProgressCount: number;
  bookmarkedCount: number;
  completionPercent: number;
}

export interface StudyMaterialsFilterState {
  query: string;
  subjectSlug: SubjectSlug | "all";
  difficulty: DifficultyLevel | "all";
  status: TopicStatus | "all";
  bookmarkedOnly: boolean;
}
