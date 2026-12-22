import { Database, Lock, Palette, RotateCcw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { PageHeader } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LAST_QUOTE_STORAGE_KEY } from "@/data/quotes";
import { useTheme } from "@/hooks/use-theme";
import { isSupabaseConfigured } from "@/lib/env";

export function SettingsPage() {
  const { theme, resolvedTheme } = useTheme();
  const supabaseReady = isSupabaseConfigured();

  function handleResetQuoteMemory() {
    try {
      window.localStorage.removeItem(LAST_QUOTE_STORAGE_KEY);
      toast.success("Quote rotation history cleared", {
        description: "Your next visit will pick freshly from all 108 motivational quotes.",
      });
    } catch {
      toast.error("Unable to access browser storage");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage live display preferences and inspect backend readiness."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Live Appearance Controls */}
        <Card>
          <CardHeader>
            <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Palette className="h-5 w-5" />
            </div>
            <CardTitle>Appearance &amp; Theme</CardTitle>
            <CardDescription>
              Saved automatically in your browser. Active mode:{" "}
              <span className="font-medium text-foreground">{theme}</span> (resolved:{" "}
              <span className="font-medium text-foreground">{resolvedTheme}</span>).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <ThemeToggle />
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-4">
              <div>
                <p className="text-sm font-medium text-foreground">Motivational Quote History</p>
                <p className="text-xs text-muted-foreground">
                  Clear the last-shown quote ID used to prevent consecutive repeats.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleResetQuoteMemory}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Honest Backend & Auth Readiness */}
        <Card>
          <CardHeader>
            <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal/12 text-teal">
              <Database className="h-5 w-5" />
            </div>
            <CardTitle className="flex items-center justify-between gap-2">
              <span>Backend &amp; Account Status</span>
              <Badge variant={supabaseReady ? "teal" : "warning"}>
                {supabaseReady ? "Env Detected" : "Pending Phase 2"}
              </Badge>
            </CardTitle>
            <CardDescription>
              Live Supabase credentials are intentionally deferred until Phase 2.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background/60 p-3.5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="font-medium text-foreground">Email &amp; Password Auth (Phase 2)</p>
                <p className="text-xs">
                  Includes sign up, sign in, sign out, email verification, forgot password, password
                  reset, and protected routes. Google OAuth is planned for a later phase.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background/60 p-3.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lavender" />
              <div>
                <p className="font-medium text-foreground">AI API Keys (Phase 7)</p>
                <p className="text-xs">
                  Google Gemini runs server-side behind a provider-independent Edge Function
                  adapter. No AI secrets are ever exposed to the frontend.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
