import { describe, expect, it } from "vitest";
import {
  AVAILABLE_SUBJECT_SLUGS,
  isSubjectAvailable,
  loadAllAvailableSubjects,
  loadStudySubject,
  SUBJECT_META_REGISTRY,
} from "@/features/study-materials/data";
import {
  DIFFICULTY_LEVELS,
  SUBJECT_SLUGS,
  type StudySubject,
} from "@/features/study-materials/types";

const EXPECTED_TOPIC_COUNTS: Record<(typeof SUBJECT_SLUGS)[number], number> = {
  dsa: 14,
  oopd: 13,
  os: 13,
  c: 13,
  cpp: 13,
};

function assertValidSubject(
  subject: StudySubject,
  globalIds: {
    unitIds: Set<string>;
    topicIds: Set<string>;
    resourceIds: Set<string>;
  },
) {
  expect(subject.units).toHaveLength(4);
  expect(subject.unitCount).toBe(4);

  const localTopicSlugs = new Set<string>();
  let totalTopics = 0;

  for (const unit of subject.units) {
    expect(globalIds.unitIds.has(unit.id)).toBe(false);
    globalIds.unitIds.add(unit.id);

    expect(unit.topics.length).toBeGreaterThanOrEqual(3);
    expect(unit.topics.length).toBeLessThanOrEqual(4);
    expect(unit.title.trim().length).toBeGreaterThan(0);
    expect(unit.description.trim().length).toBeGreaterThan(0);

    for (const topic of unit.topics) {
      totalTopics += 1;

      expect(globalIds.topicIds.has(topic.id)).toBe(false);
      globalIds.topicIds.add(topic.id);

      expect(localTopicSlugs.has(topic.slug)).toBe(false);
      localTopicSlugs.add(topic.slug);

      expect(topic.subjectSlug).toBe(subject.slug);
      expect(topic.unitId).toBe(unit.id);
      expect(topic.unitNumber).toBe(unit.number);
      expect(topic.unitTitle).toBe(unit.title);
      expect(topic.title.trim().length).toBeGreaterThan(0);
      expect(topic.summary.trim().length).toBeGreaterThan(15);
      expect(DIFFICULTY_LEVELS).toContain(topic.difficulty);
      expect(topic.estimatedMinutes).toBeGreaterThanOrEqual(5);
      expect(topic.estimatedMinutes).toBeLessThanOrEqual(30);
      expect(topic.tags.length).toBeGreaterThanOrEqual(1);
      expect(topic.blocks.length).toBeGreaterThanOrEqual(3);

      for (const resource of topic.resources) {
        expect(globalIds.resourceIds.has(resource.id)).toBe(false);
        globalIds.resourceIds.add(resource.id);
        expect(resource.isFree).toBe(true);
        expect(resource.url.startsWith("https://")).toBe(true);
        expect(resource.source.trim().length).toBeGreaterThan(0);
        expect(resource.description.trim().length).toBeGreaterThan(5);
      }
    }
  }

  expect(subject.topicCount).toBe(totalTopics);
  expect(subject.topicCount).toBe(EXPECTED_TOPIC_COUNTS[subject.slug]);

  for (const res of subject.overviewResources) {
    expect(globalIds.resourceIds.has(res.id)).toBe(false);
    globalIds.resourceIds.add(res.id);
    expect(res.isFree).toBe(true);
    expect(res.url.startsWith("https://")).toBe(true);
    expect(res.source.trim().length).toBeGreaterThan(0);
  }
}

describe("Phase 3B Batch 2: Full 5-subject curriculum & registry", () => {
  it("registers all five canonical subjects with consistent metadata", () => {
    expect(AVAILABLE_SUBJECT_SLUGS).toEqual(SUBJECT_SLUGS);
    expect(SUBJECT_META_REGISTRY).toHaveLength(5);

    const metaSlugs = SUBJECT_META_REGISTRY.map((meta) => meta.slug);
    expect(metaSlugs).toEqual(SUBJECT_SLUGS);

    const metaResourceIds = new Set<string>();
    for (const meta of SUBJECT_META_REGISTRY) {
      expect(isSubjectAvailable(meta.slug)).toBe(true);
      expect(meta.unitCount).toBe(4);
      expect(meta.topicCount).toBe(EXPECTED_TOPIC_COUNTS[meta.slug]);
      expect(meta.overviewResources.length).toBeGreaterThanOrEqual(1);

      for (const res of meta.overviewResources) {
        expect(metaResourceIds.has(res.id)).toBe(false);
        metaResourceIds.add(res.id);
        expect(res.isFree).toBe(true);
        expect(res.url.startsWith("https://")).toBe(true);
        expect(res.source.trim().length).toBeGreaterThan(0);
      }
    }

    expect(isSubjectAvailable("unknown")).toBe(false);
  });

  it("loads every subject via the unified lazy-loading API with global ID uniqueness", async () => {
    const subjects = await loadAllAvailableSubjects();
    expect(subjects).toHaveLength(5);

    const globalIds = {
      unitIds: new Set<string>(),
      topicIds: new Set<string>(),
      resourceIds: new Set<string>(),
    };

    for (const subject of subjects) {
      assertValidSubject(subject, globalIds);

      const meta = SUBJECT_META_REGISTRY.find((m) => m.slug === subject.slug);
      expect(meta).toBeDefined();
      expect(meta?.code).toBe(subject.code);
      expect(meta?.title).toBe(subject.title);
      expect(meta?.shortTitle).toBe(subject.shortTitle);
      expect(meta?.accent).toBe(subject.accent);
      expect(meta?.unitCount).toBe(subject.unitCount);
      expect(meta?.topicCount).toBe(subject.topicCount);

      const individuallyLoaded = await loadStudySubject(subject.slug);
      expect(individuallyLoaded?.slug).toBe(subject.slug);
      expect(individuallyLoaded?.topicCount).toBe(subject.topicCount);
    }

    // 14 (DSA) + 13 (OOPD) + 13 (OS) + 13 (C) + 13 (C++) = 66 topics
    expect(globalIds.unitIds.size).toBe(20);
    expect(globalIds.topicIds.size).toBe(66);
  });
});
