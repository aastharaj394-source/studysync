import { describe, expect, it } from "vitest";
import {
  AVAILABLE_SUBJECT_SLUGS,
  loadStudySubject,
  SUBJECT_META_REGISTRY,
} from "@/features/study-materials/data";
import { dsaSubject } from "@/features/study-materials/data/dsa";
import { oopdSubject } from "@/features/study-materials/data/oopd";
import type { StudySubject } from "@/features/study-materials/types";

function assertSubjectQuality(subject: StudySubject) {
  expect(subject.units).toHaveLength(4);
  expect(subject.unitCount).toBe(subject.units.length);

  const unitIds = new Set<string>();
  const topicIds = new Set<string>();
  const topicSlugs = new Set<string>();
  const resourceIds = new Set<string>();

  let totalTopics = 0;

  for (const unit of subject.units) {
    expect(unitIds.has(unit.id)).toBe(false);
    unitIds.add(unit.id);

    expect(unit.topics.length).toBeGreaterThanOrEqual(3);
    expect(unit.topics.length).toBeLessThanOrEqual(4);
    expect(unit.title.trim().length).toBeGreaterThan(0);
    expect(unit.description.trim().length).toBeGreaterThan(0);

    for (const topic of unit.topics) {
      totalTopics += 1;

      expect(topicIds.has(topic.id)).toBe(false);
      topicIds.add(topic.id);

      expect(topicSlugs.has(topic.slug)).toBe(false);
      topicSlugs.add(topic.slug);

      expect(topic.subjectSlug).toBe(subject.slug);
      expect(topic.unitId).toBe(unit.id);
      expect(topic.unitNumber).toBe(unit.number);
      expect(topic.unitTitle).toBe(unit.title);
      expect(topic.summary.trim().length).toBeGreaterThan(15);
      expect(topic.estimatedMinutes).toBeGreaterThanOrEqual(5);
      expect(topic.tags.length).toBeGreaterThanOrEqual(1);
      expect(topic.blocks.length).toBeGreaterThanOrEqual(3);

      for (const resource of topic.resources) {
        expect(resourceIds.has(resource.id)).toBe(false);
        resourceIds.add(resource.id);
        expect(resource.isFree).toBe(true);
        expect(resource.url.startsWith("https://")).toBe(true);
        expect(resource.source.trim().length).toBeGreaterThan(0);
      }
    }
  }

  expect(subject.topicCount).toBe(totalTopics);

  for (const overviewRes of subject.overviewResources) {
    expect(overviewRes.isFree).toBe(true);
    expect(overviewRes.url.startsWith("https://")).toBe(true);
    expect(overviewRes.source.trim().length).toBeGreaterThan(0);
  }
}

describe("Phase 3B Batch 1: DSA & OOPD curriculum", () => {
  it("validates DSA structure, uniqueness, notes, and free resources", () => {
    assertSubjectQuality(dsaSubject);
    expect(dsaSubject.topicCount).toBe(14);
  });

  it("validates OOPD structure, uniqueness, notes, and free resources", () => {
    assertSubjectQuality(oopdSubject);
    expect(oopdSubject.topicCount).toBe(13);
  });

  it("exposes DSA and OOPD in the lightweight registry and supports lazy imports", async () => {
    expect(AVAILABLE_SUBJECT_SLUGS).toContain("dsa");
    expect(AVAILABLE_SUBJECT_SLUGS).toContain("oopd");

    const dsaMeta = SUBJECT_META_REGISTRY.find((m) => m.slug === "dsa");
    const oopdMeta = SUBJECT_META_REGISTRY.find((m) => m.slug === "oopd");

    expect(dsaMeta?.topicCount).toBe(dsaSubject.topicCount);
    expect(oopdMeta?.topicCount).toBe(oopdSubject.topicCount);

    const loadedDsa = await loadStudySubject("dsa");
    const loadedOopd = await loadStudySubject("oopd");

    expect(loadedDsa?.slug).toBe("dsa");
    expect(loadedOopd?.slug).toBe("oopd");
  });
});
