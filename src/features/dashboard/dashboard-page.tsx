import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  Sparkles,
  Target,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import {
  INITIAL_SAMPLE_DAILY_GOALS,
  INITIAL_SAMPLE_PRIORITIES,
  SAMPLE_CAREER_ROADMAP,
  SAMPLE_DEADLINES,
  SAMPLE_SEMESTER_PERFORMANCE,
  SAMPLE_WEEKLY_STUDY_HOURS,
} from "@/features/dashboard/sample-data";
import { MotivationalQuoteCard } from "@/components/shared/motivational-quote-card";
import { LotusBlossom } from "@/components/shared/retro-motifs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const QUICK_ACTIONS = [
  {
    label: "Academic Hub",
    hint: "Courses & GPA",
    to: "/academics",
    icon: BookOpen,
    wrap: "bg-primary/10 text-primary",
  },
  {
    label: "AI Learning Hub",
    hint: "Gemini (Phase 7)",
    to: "/ai",
    icon: Sparkles,
    wrap: "bg-lavender-soft text-lavender-foreground",
  },
  {
    label: "CareerSync",
    hint: "Roadmaps & skills",
    to: "/career",
    icon: Compass,
    wrap: "bg-teal-soft text-teal-foreground",
  },
  {
    label: "Resume Builder",
    hint: "Templates (Post-MVP)",
    to: "/resume",
    icon: FileText,
    wrap: "bg-muted text-foreground",
  },
] as const;

export function DashboardPage() {
  const { resolvedTheme } = useTheme();
  const [priorities, setPriorities] = useState(INITIAL_SAMPLE_PRIORITIES);
  const [dailyGoals, setDailyGoals] = useState(INITIAL_SAMPLE_DAILY_GOALS);

  const completedPriorities = useMemo(
    () => priorities.filter((item) => item.done).length,
    [priorities],
  );
  const completedGoals = useMemo(() => dailyGoals.filter((item) => item.done).length, [dailyGoals]);
  const goalCompletionPct = useMemo(
    () => (dailyGoals.length ? Math.round((completedGoals / dailyGoals.length) * 100) : 0),
    [completedGoals, dailyGoals.length],
  );

  const weeklyTotalHours = useMemo(
    () => SAMPLE_WEEKLY_STUDY_HOURS.reduce((sum, d) => sum + d.focused, 0),
    [],
  );
  const weeklyTargetHours = 26.5;
  const weeklyPct = Math.min(100, Math.round((weeklyTotalHours / weeklyTargetHours) * 100));

  const chartColors =
    resolvedTheme === "dark"
      ? {
          grid: "#382C59",
          tick: "#CFC2AF",
          primary: "#FFCC32",
          target: "#5B2745",
          teal: "#6ED9A5",
          tooltipBg: "#241C3F",
          tooltipBorder: "#53407F",
          tooltipText: "#FFF5DB",
        }
      : {
          grid: "#EEDFB8",
          tick: "#5C4E4A",
          primary: "#25216B",
          target: "#FFCC32",
          teal: "#28654A",
          tooltipBg: "#FFFDF6",
          tooltipBorder: "#C9B07A",
          tooltipText: "#25216B",
        };

  function togglePriority(id: string) {
    setPriorities((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextDone = !item.done;
        toast.success(nextDone ? "Sample priority completed" : "Sample priority reopened", {
          description: "Preview state only — resets on reload until Phase 4.",
        });
        return { ...item, done: nextDone };
      }),
    );
  }

  function toggleGoal(id: string) {
    setDailyGoals((prev) =>
      prev.map((goal) => (goal.id === id ? { ...goal, done: !goal.done } : goal)),
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting Header First */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="h-3.5 w-3.5 text-primary" />
              {new Intl.DateTimeFormat("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              }).format(new Date())}
            </span>
            <Badge variant="outline" className="font-medium">
              Sample preview · Not connected to an account
            </Badge>
          </div>
          <h1 className="font-editorial text-2xl font-extrabold tracking-[-0.025em] text-foreground sm:text-[2.1rem]">
            {getGreeting()}, Student
          </h1>
          <p className="text-sm text-muted-foreground">
            Your creative study journal —{" "}
            <span className="font-editorial italic text-[#701C39] dark:text-[#FFCC32]">
              all izz well
            </span>
            , one focused block at a time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <Link to="/settings">Appearance</Link>
          </Button>
          <Button size="sm" asChild>
            <Link to="/academics">
              Open Academic Hub
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Asymmetric Top Bento: Deep Maroon Velvet Focus Anchor + 3 Calm Metrics */}
      <section aria-label="Sample key metrics" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#25216B] p-6 text-[#FFF9EA] retro-maroon-poster print-stamp-frame lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 print-motif-bg opacity-45"
          />
          <LotusBlossom
            className="absolute -bottom-3 -right-4 h-20 w-32 opacity-35"
            petalColor="#F4B8C4"
            accentColor="#FFCC32"
            leafColor="#6ED9A5"
          />
          <div className="relative flex h-full flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#FFCC32]">
                  Weekly Focus (Sample)
                </p>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-bold tabular-nums tracking-tight text-white">
                    {weeklyTotalHours.toFixed(1)}h
                  </span>
                  <span className="text-xs text-[#FFE8EF]">/ {weeklyTargetHours}h goal</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFCC32]/40 bg-black/20 px-2.5 py-1 text-[11px] font-semibold text-[#FFF2CC]">
                <Flame className="h-3.5 w-3.5 text-[#FFCC32]" />
                12d streak
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FFCC32] to-[#6ED9A5] transition-[width] duration-500"
                  style={{ width: `${weeklyPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-[#FFE8EF]">
                <span>{weeklyPct}% of weekly focus goal</span>
                <Link
                  to="/academics"
                  className="inline-flex items-center gap-1 font-semibold text-[#FFCC32] transition-colors hover:text-white"
                >
                  View plan
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          <Card className="studysync-card-hover">
            <CardContent className="flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">CGPA (Sample)</p>
                <GraduationCap className="h-4 w-4 text-primary" />
              </div>
              <div className="mt-4 space-y-1">
                <p className="font-mono text-2xl font-bold tabular-nums text-foreground">8.55</p>
                <p className="text-xs font-medium text-teal">+0.26 vs prev. sem</p>
              </div>
            </CardContent>
          </Card>

          <Card className="studysync-card-hover">
            <CardContent className="flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">Daily Goals</p>
                <Target className="h-4 w-4 text-lavender" />
              </div>
              <div className="mt-4 space-y-2">
                <p className="font-mono text-2xl font-bold tabular-nums text-foreground">
                  {completedGoals}/{dailyGoals.length}
                </p>
                <Progress value={goalCompletionPct} variant="lavender" label="Daily goals" />
              </div>
            </CardContent>
          </Card>

          <Card className="studysync-card-hover">
            <CardContent className="flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">Deadlines</p>
                <CalendarClock className="h-4 w-4 text-teal" />
              </div>
              <div className="mt-4 space-y-1">
                <p className="font-mono text-2xl font-bold tabular-nums text-foreground">
                  {SAMPLE_DEADLINES.length}
                </p>
                <p className="text-xs text-muted-foreground">1 due tomorrow</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Main Analytics + Today's Priorities */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Study Progress</CardTitle>
              <CardDescription>Weekly focused hours vs. target (sample data)</CardDescription>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
                Focused
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#FFCC32] dark:bg-[#5B2745]" />
                Target
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={SAMPLE_WEEKLY_STUDY_HOURS}
                  margin={{ top: 8, right: 6, left: -22, bottom: 0 }}
                  barGap={4}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: chartColors.tick, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: chartColors.tick, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    unit="h"
                  />
                  <Tooltip
                    cursor={{ fill: chartColors.grid, opacity: 0.35, radius: 6 }}
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      borderRadius: "12px",
                      color: chartColors.tooltipText,
                      fontSize: "12px",
                      boxShadow: "0 12px 28px -12px rgba(17,27,53,0.18)",
                    }}
                  />
                  <Bar
                    dataKey="target"
                    name="Target"
                    fill={chartColors.target}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="focused"
                    name="Focused"
                    fill={chartColors.primary}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Today&apos;s Priorities</CardTitle>
              <CardDescription>
                {completedPriorities} of {priorities.length} complete · click to toggle
              </CardDescription>
            </div>
            <Badge variant="teal">Interactive</Badge>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {priorities.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => togglePriority(item.id)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border border-border bg-card p-3.5 text-left transition-all duration-150 hover:border-border-strong hover:bg-muted/45 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  item.done && "bg-muted/35 border-border/70",
                )}
              >
                {item.done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/75" />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-[13.5px] font-medium leading-snug text-foreground",
                      item.done && "line-through text-muted-foreground",
                    )}
                  >
                    {item.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-muted-foreground">
                    <span className="font-mono font-medium">{item.course}</span>
                    <span>·</span>
                    <span>{item.duration}</span>
                  </div>
                </div>
                <Badge
                  variant={
                    item.priority === "High"
                      ? "destructive"
                      : item.priority === "Medium"
                        ? "lavender"
                        : "secondary"
                  }
                >
                  {item.priority}
                </Badge>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Academic Performance + Deadlines + Career Roadmap */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Academic Performance</CardTitle>
              <CardDescription>Semester SGPA trajectory (sample)</CardDescription>
            </div>
            <Badge variant="outline">5 Semesters</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={SAMPLE_SEMESTER_PERFORMANCE}
                  margin={{ top: 10, right: 10, left: -22, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="sgpaSoftTeal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartColors.teal} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={chartColors.teal} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                  <XAxis
                    dataKey="semester"
                    tick={{ fill: chartColors.tick, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[7.5, 9.5]}
                    tick={{ fill: chartColors.tick, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      borderRadius: "12px",
                      color: chartColors.tooltipText,
                      fontSize: "12px",
                      boxShadow: "0 12px 28px -12px rgba(17,27,53,0.18)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sgpa"
                    name="SGPA"
                    stroke={chartColors.teal}
                    strokeWidth={2.25}
                    fill="url(#sgpaSoftTeal)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Upcoming Deadlines</CardTitle>
              <CardDescription>Sample schedule preview</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs text-primary">
              <Link to="/academics">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {SAMPLE_DEADLINES.map((deadline) => (
              <div
                key={deadline.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-border/85 bg-muted/30 p-3"
              >
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-[13px] font-medium text-foreground">
                    {deadline.title}
                  </p>
                  <p className="text-[11.5px] text-muted-foreground">
                    <span className="font-mono font-medium">{deadline.course}</span> ·{" "}
                    {deadline.dueLabel}
                  </p>
                </div>
                <Badge
                  variant={
                    deadline.urgency === "urgent"
                      ? "destructive"
                      : deadline.urgency === "soon"
                        ? "warning"
                        : "secondary"
                  }
                >
                  {deadline.type}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Career Roadmap</CardTitle>
            <CardDescription>Sample skill readiness</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {SAMPLE_CAREER_ROADMAP.map((item) => (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-foreground">{item.skill}</span>
                  <span className="font-mono tabular-nums text-muted-foreground">
                    {item.progress}%
                  </span>
                </div>
                <Progress value={item.progress} variant={item.variant} label={item.skill} />
              </div>
            ))}
            <Button variant="outline" size="sm" className="mt-2 w-full" asChild>
              <Link to="/career">
                Explore CareerSync
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Daily Goals + Motivational Quote + Quick Actions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Daily Goals</CardTitle>
              <span className="font-mono text-xs font-semibold tabular-nums text-lavender-foreground">
                {goalCompletionPct}%
              </span>
            </div>
            <CardDescription>Interactive preview checklist</CardDescription>
            <Progress
              value={goalCompletionPct}
              variant="lavender"
              label="Daily goals completion"
              className="mt-2"
            />
          </CardHeader>
          <CardContent className="space-y-1.5">
            {dailyGoals.map((goal) => (
              <button
                key={goal.id}
                type="button"
                onClick={() => toggleGoal(goal.id)}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] transition-colors hover:bg-muted/70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {goal.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-muted-foreground/75" />
                )}
                <span className={cn(goal.done && "line-through text-muted-foreground")}>
                  {goal.label}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="lg:col-span-4">
          <MotivationalQuoteCard variant="compact" className="h-full" />
        </div>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Jump into StudySync modules</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="group flex flex-col gap-2.5 rounded-xl border border-border bg-background/55 p-3.5 transition-all hover:border-border-strong hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${action.wrap}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-foreground">{action.label}</p>
                      <p className="text-[11px] text-muted-foreground">{action.hint}</p>
                    </div>
                  </Link>
                );
              })}
            </div>

            <Link
              to="/resources"
              className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-teal-soft/45 px-3.5 py-2.5 transition-all hover:border-teal/35 hover:bg-teal-soft/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-teal-soft/20 dark:hover:bg-teal-soft/35"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-soft text-teal-foreground">
                  <BookOpen className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">Study Materials</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    Free notes · DSA, OOPD, OS, C, C++
                  </p>
                </div>
              </div>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-teal-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
