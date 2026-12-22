import { describe, expect, it } from "vitest";
import {
  formatQuoteAttribution,
  MOTIVATIONAL_QUOTES,
  selectMotivationalQuote,
} from "@/data/quotes";

describe("Motivational quotes collection", () => {
  it("contains at least 100 unique curated quotes", () => {
    expect(MOTIVATIONAL_QUOTES.length).toBeGreaterThanOrEqual(100);
    const ids = new Set(MOTIVATIONAL_QUOTES.map((q) => q.id));
    expect(ids.size).toBe(MOTIVATIONAL_QUOTES.length);

    const texts = new Set(MOTIVATIONAL_QUOTES.map((q) => q.text.toLowerCase()));
    expect(texts.size).toBe(MOTIVATIONAL_QUOTES.length);
  });

  it("enforces honest attribution rules (no fabricated authors)", () => {
    for (const quote of MOTIVATIONAL_QUOTES) {
      if (quote.sourceType === "verified") {
        expect(quote.author).toBeTruthy();
        expect(formatQuoteAttribution(quote)).toBe(quote.author);
      } else {
        expect(quote.author).toBeNull();
        expect(formatQuoteAttribution(quote)).toBe("StudySync Original");
      }
    }
  });

  it("never repeats the previous quote consecutively", () => {
    const sample = MOTIVATIONAL_QUOTES.slice(0, 3);
    const firstId = sample[0]?.id ?? "";

    // Even when randomFn returns 0, the selector excludes `firstId`
    const next = selectMotivationalQuote(firstId, sample, () => 0);
    expect(next.id).not.toBe(firstId);

    // Repeat across all quotes in the full collection
    let previous: string | null = null;
    for (let i = 0; i < 30; i += 1) {
      const picked = selectMotivationalQuote(previous);
      if (previous) {
        expect(picked.id).not.toBe(previous);
      }
      previous = picked.id;
    }
  });
});
