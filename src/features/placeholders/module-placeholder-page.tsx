import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import type { AppNavItem } from "@/config/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const BANNER_TONES = {
  royal:
    "bg-gradient-to-br from-primary/8 via-card to-lavender-soft/45 dark:from-primary/14 dark:via-card dark:to-lavender-soft/30",
  lavender:
    "bg-gradient-to-br from-lavender-soft/75 via-card to-card dark:from-lavender-soft/85 dark:via-card dark:to-card",
  teal: "bg-gradient-to-br from-teal-soft/75 via-card to-card dark:from-teal-soft/80 dark:via-card dark:to-card",
  navy: "bg-gradient-to-br from-muted/85 via-card to-card dark:from-brand-navy-elevated dark:via-card dark:to-card",
} as const;

const ICON_TONES = {
  royal: "bg-primary/12 text-primary",
  lavender: "bg-card text-lavender-foreground shadow-xs dark:bg-white/10",
  teal: "bg-card text-teal-foreground shadow-xs dark:bg-white/10",
  navy: "bg-brand-navy text-white dark:bg-white/12",
} as const;

interface ModulePlaceholderPageProps {
  item: AppNavItem;
}

export function ModulePlaceholderPage({ item }: ModulePlaceholderPageProps) {
  const Icon = item.icon;
  const isPostMvp = item.stageLabel.toLowerCase().includes("post-mvp");

  return (
    <div className="space-y-6">
      {/* Tailored Module Hero Surface */}
      <div
        className={`rounded-3xl border border-border p-6 studysync-card-surface sm:p-8 ${BANNER_TONES[item.accent]}`}
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <span
              className={`inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl ${ICON_TONES[item.accent]}`}
            >
              <Icon className="h-6 w-6" />
            </span>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isPostMvp ? "lavender" : "teal"}>{item.stageLabel}</Badge>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  Preview placeholder
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-3xl">
                {item.label}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                {item.description}
              </p>
            </div>
          </div>

          <Button variant="outline" size="sm" asChild className="w-fit shrink-0">
            <Link to="/dashboard">
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </Link>
          </Button>
        </div>
      </div>

      {/* Scannable Capabilities Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {item.plannedFeatures.map((feature, index) => (
          <Card key={feature} className="studysync-card-hover">
            <CardContent className="flex items-start gap-3.5 p-5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-soft text-xs font-mono font-semibold text-teal-foreground">
                0{index + 1}
              </span>
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">{feature}</p>
                <p className="text-xs text-muted-foreground">
                  Included in the StudySync architecture roadmap.
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Single Concise Status Card */}
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
            <div>
              <CardTitle className="text-sm">Module Not Yet Implemented</CardTitle>
              <CardDescription className="mt-0.5 text-xs sm:text-sm">
                {item.phaseNote}
              </CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/">Landing Page</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link to="/settings">
                Theme Settings
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </CardHeader>
      </Card>
    </div>
  );
}
