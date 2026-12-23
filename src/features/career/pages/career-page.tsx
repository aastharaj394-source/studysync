import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Circle, Compass, HardDrive, Layers } from "lucide-react";
import { useAcademicHub } from "@/features/academic-hub/hooks/use-academic-hub";
import { CAREER_TRACKS } from "@/features/career/data/career-data";
import { useCareerWorkspace } from "@/features/career/services/career-storage";
import { CAREER_YEARS, type SkillLevel } from "@/features/career/types";
import { SUBJECT_META_REGISTRY } from "@/features/study-materials/data";
import { useStudyProgress } from "@/features/study-materials/hooks/use-study-progress";
import { PageHeader } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const SKILL_CYCLE: Record<SkillLevel, SkillLevel> = {
  not_started: "learning",
  learning: "confident",
  confident: "not_started",
};

export function CareerPage() {
  const { data, update } = useCareerWorkspace();
  const { getSubjectSummary } = useStudyProgress();
  const { cgpaSummary } = useAcademicHub();

  const selectedTrack =
    CAREER_TRACKS.find((t) => t.id === data.selectedTrackId) ?? CAREER_TRACKS[0]!;

  const skillGap = useMemo(() => {
    const items = selectedTrack.requiredSkills.map((skill) => {
      const manual = data.skillLevels[skill.id] ?? "not_started";
      const meta = skill.linkedSubject
        ? SUBJECT_META_REGISTRY.find((m) => m.slug === skill.linkedSubject)
        : undefined;
      const matSummary = meta ? getSubjectSummary(meta.slug, meta.topicCount) : null;
      const inferredLevel: SkillLevel =
        manual === "confident" || (matSummary && matSummary.completionPercent >= 70)
          ? "confident"
          : manual === "learning" || (matSummary && matSummary.completionPercent > 0)
            ? "learning"
            : "not_started";

      return {
        ...skill,
        level: inferredLevel,
        materialsPct: matSummary?.completionPercent ?? null,
      };
    });

    const score =
      items.length > 0
        ? Math.round(
            (items.reduce(
              (sum, s) => sum + (s.level === "confident" ? 1 : s.level === "learning" ? 0.5 : 0),
              0,
            ) /
              items.length) *
              100,
          )
        : 0;

    return { items, score };
  }, [selectedTrack, data.skillLevels, getSubjectSummary]);

  const yearMilestones = selectedTrack.roadmaps[data.selectedYear];
  const doneInYear = yearMilestones.filter((m) => data.completedMilestones.includes(m.id)).length;
  const yearPct = yearMilestones.length
    ? Math.round((doneInYear / yearMilestones.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="CareerSync"
        description="Explore CS career tracks, measure real skill gaps using your Study Materials & Academic Hub progress, and follow a structured Year 1–4 roadmap."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to="/resume">Resume Builder</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link to="/interviews">Interviews</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/placements">Placement Tracker</Link>
            </Button>
          </div>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/55 px-3.5 py-2.5 text-xs text-muted-foreground">
        <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Career track selection, skill self-ratings, and roadmap milestones are saved locally in
          this browser until cloud sync migrations are approved and applied.
        </span>
      </div>

      {/* Career Discovery Grid */}
      <section aria-labelledby="career-tracks-heading" className="space-y-3.5">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 id="career-tracks-heading" className="font-display text-lg font-bold text-foreground">
            Career Discovery
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {CAREER_TRACKS.map((track) => {
            const active = track.id === selectedTrack.id;
            return (
              <button
                key={track.id}
                type="button"
                aria-pressed={active}
                onClick={() => update((prev) => ({ ...prev, selectedTrackId: track.id }))}
                className={cn(
                  "flex flex-col gap-3 rounded-2xl border bg-card p-5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border hover:border-border-strong hover:bg-muted/25",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-foreground">
                      {track.title}
                    </h3>
                    <p className="text-xs font-medium text-primary">{track.tagline}</p>
                  </div>
                  {active && <Badge variant="default">Selected</Badge>}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{track.summary}</p>
                <div className="flex flex-wrap gap-1.5">
                  {track.coreSubjects.map((slug) => (
                    <Badge key={slug} variant="outline" className="uppercase">
                      {slug === "cpp" ? "C++" : slug}
                    </Badge>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Skill-Gap Analysis + Personalized Year 1–4 Roadmap */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Skill-Gap Analysis</CardTitle>
              <Badge variant="teal">{skillGap.score}% ready</Badge>
            </div>
            <CardDescription>
              Combines your actual Study Materials progress
              {cgpaSummary.cgpa != null ? ` (CGPA ${cgpaSummary.cgpa.toFixed(2)})` : ""} with manual
              skill self-ratings. Click a skill to cycle status.
            </CardDescription>
            <Progress
              value={skillGap.score}
              variant="teal"
              label="Skill readiness"
              className="mt-2"
            />
          </CardHeader>
          <CardContent className="space-y-2.5">
            {skillGap.items.map((skill) => (
              <div
                key={skill.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/20 p-3"
              >
                <button
                  type="button"
                  onClick={() =>
                    update((prev) => ({
                      ...prev,
                      skillLevels: {
                        ...prev.skillLevels,
                        [skill.id]: SKILL_CYCLE[prev.skillLevels[skill.id] ?? "not_started"],
                      },
                    }))
                  }
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                >
                  {skill.level === "confident" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                  ) : (
                    <Circle
                      className={cn(
                        "h-4 w-4 shrink-0",
                        skill.level === "learning" ? "text-primary" : "text-muted-foreground",
                      )}
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{skill.name}</p>
                    {skill.materialsPct !== null && (
                      <p className="text-[11px] text-muted-foreground">
                        Study Materials: {skill.materialsPct}% complete
                      </p>
                    )}
                  </div>
                </button>
                <Badge
                  variant={
                    skill.level === "confident"
                      ? "teal"
                      : skill.level === "learning"
                        ? "default"
                        : "secondary"
                  }
                  className="capitalize shrink-0"
                >
                  {skill.level.replace("_", " ")}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="inline-flex items-center gap-2">
                  <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
                  Personalized Roadmap
                </CardTitle>
                <CardDescription>
                  {selectedTrack.title} · {doneInYear}/{yearMilestones.length} completed ({yearPct}
                  %)
                </CardDescription>
              </div>
              <div role="group" aria-label="Select college year" className="flex flex-wrap gap-1">
                {CAREER_YEARS.map((year) => (
                  <Button
                    key={year}
                    type="button"
                    size="sm"
                    variant={data.selectedYear === year ? "default" : "outline"}
                    onClick={() => update((prev) => ({ ...prev, selectedYear: year }))}
                    className="h-8 px-2.5 text-xs"
                  >
                    {year}
                  </Button>
                ))}
              </div>
            </div>
            <Progress
              value={yearPct}
              variant="royal"
              label={`${data.selectedYear} roadmap progress`}
            />
          </CardHeader>
          <CardContent className="space-y-3">
            {yearMilestones.map((milestone) => {
              const done = data.completedMilestones.includes(milestone.id);
              return (
                <div
                  key={milestone.id}
                  className={cn(
                    "flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-start sm:justify-between",
                    done && "bg-muted/30",
                  )}
                >
                  <button
                    type="button"
                    aria-pressed={done}
                    onClick={() =>
                      update((prev) => ({
                        ...prev,
                        completedMilestones: done
                          ? prev.completedMilestones.filter((id) => id !== milestone.id)
                          : [...prev.completedMilestones, milestone.id],
                      }))
                    }
                    className="flex flex-1 items-start gap-3 text-left cursor-pointer"
                  >
                    {done ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-teal"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p
                        className={cn(
                          "font-display text-sm font-semibold text-foreground",
                          done && "line-through text-muted-foreground",
                        )}
                      >
                        {milestone.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{milestone.detail}</p>
                    </div>
                  </button>

                  {milestone.linkTo && (
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="shrink-0 text-xs text-primary"
                    >
                      <Link to={milestone.linkTo}>
                        Open
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </Button>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
