import {
  Binary,
  BookOpen,
  Boxes,
  Code2,
  Cpu,
  ExternalLink,
  FileCode2,
  FileText,
  Globe,
  PlayCircle,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import type {
  ContentBlock,
  DifficultyLevel,
  ResourceKind,
  StudyAccent,
  StudySubject,
  StudyTopic,
  SubjectSlug,
  TopicStatus,
} from "@/features/study-materials/types";

export const SUBJECT_ICONS: Record<SubjectSlug, LucideIcon> = {
  dsa: Binary,
  oopd: Boxes,
  os: Cpu,
  c: Terminal,
  cpp: Code2,
};

export interface AccentStyle {
  iconWrap: string;
  barVariant: "royal" | "lavender" | "teal";
  badgeVariant: "default" | "lavender" | "teal" | "navy";
  softBg: string;
  borderHover: string;
}

export const SUBJECT_ACCENTS: Record<StudyAccent, AccentStyle> = {
  royal: {
    iconWrap: "bg-[#25216B]/10 text-[#25216B] dark:bg-[#FFCC32]/15 dark:text-[#FFCC32]",
    barVariant: "royal",
    badgeVariant: "default",
    softBg: "bg-[#FFF2CC]/55 dark:bg-[#2A2013]/60",
    borderHover: "hover:border-[#25216B]/55 dark:hover:border-[#FFCC32]/50",
  },
  lavender: {
    iconWrap: "bg-lavender-soft text-lavender-foreground",
    barVariant: "lavender",
    badgeVariant: "lavender",
    softBg: "bg-lavender-soft/60",
    borderHover: "hover:border-[#E72B78]/50",
  },
  teal: {
    iconWrap: "bg-teal-soft text-teal-foreground",
    barVariant: "teal",
    badgeVariant: "teal",
    softBg: "bg-teal-soft/60",
    borderHover: "hover:border-[#28654A]/50",
  },
  navy: {
    iconWrap: "bg-[#701C39] text-[#FFF2CC] dark:bg-[#701C39] dark:text-[#FFCC32]",
    barVariant: "royal",
    badgeVariant: "navy",
    softBg: "bg-[#701C39]/8 dark:bg-[#701C39]/25",
    borderHover: "hover:border-[#701C39]/50 dark:hover:border-[#FFCC32]/45",
  },
};

export const DIFFICULTY_BADGE_VARIANT: Record<DifficultyLevel, "teal" | "default" | "lavender"> = {
  Beginner: "teal",
  Intermediate: "default",
  Advanced: "lavender",
};

export const STATUS_LABELS: Record<TopicStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

export const RESOURCE_KIND_META: Record<ResourceKind, { label: string; icon: LucideIcon }> = {
  docs: { label: "Docs", icon: FileText },
  article: { label: "Article", icon: Globe },
  video: { label: "Video", icon: PlayCircle },
  interactive: { label: "Interactive", icon: ExternalLink },
  book: { label: "Free Book", icon: BookOpen },
  practice: { label: "Practice", icon: FileCode2 },
};

export function flattenSubjectTopics(subject: StudySubject): StudyTopic[] {
  return subject.units.flatMap((unit) => [...unit.topics]);
}

export function findTopicNeighbors(
  subject: StudySubject,
  topicSlug: string,
): {
  current: StudyTopic | null;
  previous: StudyTopic | null;
  next: StudyTopic | null;
  index: number;
  total: number;
} {
  const flat = flattenSubjectTopics(subject);
  const index = flat.findIndex((topic) => topic.slug === topicSlug);
  if (index === -1) {
    return { current: null, previous: null, next: null, index: -1, total: flat.length };
  }
  return {
    current: flat[index] ?? null,
    previous: index > 0 ? (flat[index - 1] ?? null) : null,
    next: index < flat.length - 1 ? (flat[index + 1] ?? null) : null,
    index,
    total: flat.length,
  };
}

export interface TocEntry {
  id: string;
  label: string;
}

export function slugifySectionId(input: string, fallbackIndex: number): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned ? `sec-${fallbackIndex}-${cleaned.slice(0, 42)}` : `sec-${fallbackIndex}`;
}

export function stripInlineBackticks(text: string): string {
  return text.replace(/`([^`]+)`/g, "$1");
}

export function extractTopicToc(blocks: readonly ContentBlock[]): TocEntry[] {
  const entries: TocEntry[] = [];
  blocks.forEach((block, index) => {
    if (block.type === "heading") {
      entries.push({ id: slugifySectionId(block.text, index), label: block.text });
    } else if (block.type === "example") {
      entries.push({ id: slugifySectionId(block.title, index), label: block.title });
    } else if (block.type === "table" && block.caption) {
      entries.push({ id: slugifySectionId(block.caption, index), label: block.caption });
    } else if (block.type === "tip") {
      entries.push({ id: slugifySectionId(block.title, index), label: block.title });
    } else if (block.type === "bullets" && block.title) {
      entries.push({ id: slugifySectionId(block.title, index), label: block.title });
    }
  });
  return entries;
}
