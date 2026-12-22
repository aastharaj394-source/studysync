import { useMemo, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { CheckCircle2, Database, Layers, Lock, Palette, ShieldCheck, Sparkles } from "lucide-react";
import { Toaster, toast } from "sonner";
import { createQueryClient } from "@/app/query-client";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandMark } from "@/components/shared/brand-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { useTheme } from "@/hooks/use-theme";
import { isSupabaseConfigured } from "@/lib/env";
import { STUDYSYNC_MODULES } from "@/types/modules";

const SWATCHES = [
  { name: "Navy", hex: "#0B132B", role: "Brand Anchor / Dark Canvas", className: "bg-brand-navy" },
  {
    name: "Royal Blue",
    hex: "#2563EB",
    role: "Primary Action / Focus",
    className: "bg-brand-royal",
  },
  {
    name: "Lavender",
    hex: "#7C6CF6",
    role: "AI Hub / Goals Accent",
    className: "bg-brand-lavender",
  },
  { name: "Teal", hex: "#14B8A6", role: "Progress / Streaks", className: "bg-brand-teal" },
] as const;

function FoundationPreview() {
  const { resolvedTheme } = useTheme();
  const [sampleInput, setSampleInput] = useState("");
  const supabaseReady = isSupabaseConfigured();

  const mvpModules = useMemo(() => STUDYSYNC_MODULES.filter((mod) => mod.stage === "mvp"), []);
  const postMvpModules = useMemo(
    () => STUDYSYNC_MODULES.filter((mod) => mod.stage === "post-mvp"),
    [],
  );

  return (
    <div className="min-h-screen bg-background text-foreground studysync-hero-surface">
      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <BrandMark subtitle="Student Life Organiser" />
          <div className="flex items-center gap-3">
            <Badge variant="teal" className="hidden sm:inline-flex">
              Phase 0 · Foundation Ready
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Hero */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="lavender">
              <Sparkles className="h-3 w-3" />
              Design System Baseline
            </Badge>
            <Badge variant={supabaseReady ? "teal" : "warning"}>
              <Database className="h-3 w-3" />
              {supabaseReady
                ? "Supabase environment detected"
                : "Supabase pending Phase 2 connection"}
            </Badge>
          </div>
          <h1 className="font-display max-w-3xl text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl sm:leading-[1.1]">
            One calm workspace for{" "}
            <span className="studysync-gradient-text">
              academics, skills &amp; career momentum.
            </span>
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
            Phase 0 establishes the strict TypeScript foundation, Tailwind v4 design tokens,
            light/dark theme engine, Vercel SPA routing, test harness, and provider-independent AI
            contract — ready for Phase 1.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              onClick={() =>
                toast.success("Design system interactive check passed", {
                  description: `Active theme: ${resolvedTheme}`,
                })
              }
            >
              Test Interactive Toast
            </Button>
            <Button
              variant="lavender"
              onClick={() =>
                toast.info("Gemini adapter contract ready", {
                  description:
                    "Live AI calls will connect through Supabase Edge Functions in Phase 7.",
                })
              }
            >
              AI Architecture Status
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                toast("Authentication deferred to Phase 2", {
                  description:
                    "Email & password auth with verification will connect to live Supabase.",
                })
              }
            >
              Auth Status
            </Button>
          </div>
        </section>

        {/* System Status Grid */}
        <section
          aria-label="Foundation verification"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Palette className="h-5 w-5" />
              </div>
              <CardTitle>Color &amp; Theme Tokens</CardTitle>
              <CardDescription>
                Navy, Royal Blue, Lavender, White &amp; Teal tokens with Light, Dark, and System
                modes.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2.5">
              {SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-background/60 p-2"
                >
                  <span className={`h-8 w-8 shrink-0 rounded-lg ${swatch.className}`} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">{swatch.name}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">{swatch.hex}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-lavender/12 text-lavender">
                <Lock className="h-5 w-5" />
              </div>
              <CardTitle>Security Guardrails</CardTitle>
              <CardDescription>
                Zero secrets in frontend code. Strict public env parsing via Zod.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <span>Only `VITE_` public keys accepted by `src/lib/env.ts`</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <span>Provider-independent AI contract kept server-side</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <span>No mocked auth or fake database integrations</span>
              </div>
            </CardContent>
          </Card>

          <Card className="sm:col-span-2 lg:col-span-1">
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-teal/12 text-teal">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <CardTitle>Form &amp; Control Primitives</CardTitle>
              <CardDescription>
                Reusable shadcn/ui components styled to StudySync tokens.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                value={sampleInput}
                onChange={(event) => setSampleInput(event.target.value)}
                placeholder="Preview focus state (e.g., Data Structures)"
                aria-label="Preview input"
              />
              <div className="flex flex-wrap gap-2">
                <Badge>Academic</Badge>
                <Badge variant="lavender">AI Hub</Badge>
                <Badge variant="teal">On Track</Badge>
                <Badge variant="secondary">Draft</Badge>
              </div>
            </CardContent>
          </Card>
        </section>

        <Separator />

        {/* Extensible Module Registry */}
        <section aria-label="Module architecture" className="space-y-5">
          <div className="flex flex-col gap-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Layers className="h-3.5 w-3.5" />
              Extensible Module Registry
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
              MVP scope now, full vision preserved
            </h2>
            <p className="text-sm text-muted-foreground">
              Future modules plug into the same shell and database boundaries without a rewrite.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>MVP Modules</span>
                  <Badge variant="teal">{mvpModules.length} planned</Badge>
                </CardTitle>
                <CardDescription>Delivered incrementally across Phases 1–7.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {mvpModules.map((mod) => (
                  <div
                    key={mod.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/50 p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">{mod.title}</p>
                      <p className="text-xs text-muted-foreground">{mod.description}</p>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">{mod.route}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Post-MVP Expansion Modules</span>
                  <Badge variant="lavender">{postMvpModules.length} preserved</Badge>
                </CardTitle>
                <CardDescription>
                  Architectural slots ready after the MVP is verified.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {postMvpModules.map((mod) => (
                  <div
                    key={mod.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/50 p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">{mod.title}</p>
                      <p className="text-xs text-muted-foreground">{mod.description}</p>
                    </div>
                    <Badge variant="outline">Post-MVP</Badge>
                  </div>
                ))}
                <div className="rounded-xl border border-dashed border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                  Also preserved on the roadmap: attendance tracking, CGPA/SGPA analytics,
                  notes-to-quiz, Study DNA, Year 1–4 CareerSync roadmaps, and My Journey vision
                  boards.
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}

export function App() {
  const queryClient = useMemo(() => createQueryClient(), []);

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <FoundationPreview />
        <Toaster position="bottom-right" richColors closeButton />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
