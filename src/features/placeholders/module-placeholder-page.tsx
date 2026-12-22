import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Construction, ShieldCheck } from "lucide-react";
import type { AppNavItem } from "@/config/navigation";
import { PageHeader } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ACCENT_STYLES = {
  royal: "bg-primary/10 text-primary",
  lavender: "bg-lavender/14 text-lavender",
  teal: "bg-teal/14 text-teal",
  navy: "bg-secondary text-secondary-foreground",
} as const;

interface ModulePlaceholderPageProps {
  item: AppNavItem;
}

export function ModulePlaceholderPage({ item }: ModulePlaceholderPageProps) {
  const Icon = item.icon;
  const isPostMvp = item.stageLabel.toLowerCase().includes("post-mvp");

  return (
    <div className="space-y-6">
      <PageHeader
        title={item.label}
        description={item.description}
        actions={
          <>
            <Badge variant={isPostMvp ? "lavender" : "default"}>{item.stageLabel}</Badge>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Dashboard
              </Link>
            </Button>
          </>
        }
      />

      {/* Transparent Status Banner */}
      <Card className="border-dashed border-border bg-card/80">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div
            className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${ACCENT_STYLES[item.accent]}`}
          >
            <Icon className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg">Module Not Yet Implemented</CardTitle>
              <Badge variant="outline">
                <Construction className="h-3 w-3" />
                Placeholder
              </Badge>
            </div>
            <CardDescription className="max-w-2xl text-sm leading-relaxed">
              {item.phaseNote}
            </CardDescription>
          </div>
        </CardHeader>
      </Card>

      {/* Planned Capabilities & Architecture Integrity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Planned Capabilities</CardTitle>
            <CardDescription>
              Scoped in the StudySync architecture so this module connects cleanly without a
              rewrite.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {item.plannedFeatures.map((feature) => (
              <div
                key={feature}
                className="flex items-start gap-3 rounded-xl border border-border bg-background/60 p-3.5 text-sm text-foreground"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <span>{feature}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal/12 text-teal">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <CardTitle>Honest Engineering Commitment</CardTitle>
            <CardDescription>What you will never see inside StudySync</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              This route is intentionally a transparent placeholder during Phase 1. StudySync does
              not simulate backend writes, fabricate AI answers, or pretend authentication is
              active.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="outline" size="sm" asChild>
                <Link to="/">Return to Landing</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/settings">Theme Settings</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
