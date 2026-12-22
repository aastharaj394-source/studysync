import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "@/app/App";
import { isSupabaseConfigured, parsePublicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";
import { STUDYSYNC_MODULES } from "@/types/modules";

describe("StudySync Phase 0 foundation", () => {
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

  it("renders the Phase 0 foundation page with theme controls", () => {
    render(<App />);
    expect(screen.getByText(/Phase 0 · Foundation Ready/i)).toBeInTheDocument();
    expect(screen.getByRole("radiogroup", { name: /color theme/i })).toBeInTheDocument();
    expect(screen.getByText(/Supabase pending Phase 2 connection/i)).toBeInTheDocument();
  });
});
