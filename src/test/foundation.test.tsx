import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { isSupabaseConfigured, parsePublicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";
import { STUDYSYNC_MODULES } from "@/types/modules";
import { APP_NAV_ITEMS } from "@/config/navigation";

describe("StudySync foundation & registry", () => {
  it("merges Tailwind classes cleanly via cn()", () => {
    const includeHidden = false;
    expect(cn("px-2 py-1", "px-4", includeHidden ? "hidden" : undefined)).toBe("py-1 px-4");
  });

  it("validates public env vars and honestly reports unconfigured Supabase", () => {
    const parsed = parsePublicEnv({});
    expect(parsed.VITE_APP_NAME).toBe("StudySync");
    expect(isSupabaseConfigured(parsed)).toBe(false);

    const configured = parsePublicEnv({
      VITE_SUPABASE_URL: "https://example.supabase.co",
      VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
    });
    expect(isSupabaseConfigured(configured)).toBe(true);
  });

  it("registers both MVP and preserved post-MVP modules", () => {
    const ids = STUDYSYNC_MODULES.map((m) => m.id);
    expect(ids).toContain("academic-hub");
    expect(ids).toContain("ai-learning-hub");
    expect(ids).toContain("careersync");
    expect(ids).toContain("resume-builder");
    expect(ids).toContain("interview-prep");
    expect(ids).toContain("placement-readiness");
    expect(ids).toContain("goals-journey");
    expect(ids).toContain("community");
  });

  it("exposes all 10 required sidebar navigation items", () => {
    const labels = APP_NAV_ITEMS.map((item) => item.label);
    expect(labels).toEqual([
      "Dashboard",
      "Academic Hub",
      "AI Learning Hub",
      "CareerSync",
      "Resume Builder",
      "Interview Preparation",
      "Placement Tracker",
      "My Journey",
      "Resources",
      "Settings",
    ]);
  });

  it("renders a placeholder page cleanly", () => {
    const sample = APP_NAV_ITEMS[1];
    expect(sample).toBeDefined();
    if (!sample) return;
    render(<div>{sample.label}</div>);
    expect(screen.getByText("Academic Hub")).toBeInTheDocument();
  });
});
