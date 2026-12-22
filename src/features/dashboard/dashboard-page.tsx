import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  Info,
  Sparkles,
  Target,
  TrendingUp,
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
    hint: "Courses & GPA (Phase 3)",
    to: "/academics",
    icon: BookOpen,
    tone: "bg-primary/10 text-primary",
  },
  {
    label: "AI Learning Hub",
    hint: "Gemini advisor (Phase 7)",
    to: "/ai",
    icon: Sparkles,
    tone: "bg-lavender/14 text-lavender",
  },
  {
    label: "CareerSync",
    hint: "Roadmaps & skills (Phase 6)",
    to: "/career",
    icon: Compass,
    tone: "bg-teal/14 text-teal",
  },
  {
    label: "Resume Builder",
    hint: "Post-MVP slot",
    to: "/resume",
    icon: FileText,
    tone: "bg-secondary text-secondary-foreground",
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

  const chartColors =
    resolvedTheme === "dark"
      ? {
          grid: "#1F325E",
          tick: "#9DB0D1",
          primary: "#60A5FA",
          lavender: "#A59BFF",
          teal: "#2DD4BF",
          tooltipBg: "#132347",
          tooltipBorder: "#253B6E",
          tooltipText: "#F1F5FF",
        }
      : {
          grid: "#E2E8F0",
          tick: "#52607A",
          primary: "#2563EB",
          lavender: "#7C6CF6",
          teal: "#14B8A6",
          tooltipBg: "#FFFFFF",
          tooltipBorder: "#DFE6F2",
          tooltipText: "#0B132B",
        };

  function togglePriority(id: string) {
    setPriorities((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextDone = !item.done;
        toast.success(nextDone ? "Sample priority checked off" : "Sample priority marked active", {
          description: "Local preview state only — resets on reload until Phase 4.",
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
      {/* Honest Sample Data Notice */}
      <div
        role="status"
        className="flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary/6 px-4 py-3.5 text-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p className="text-foreground">
            <span className="font-semibold">Sample Preview Data:</span> This dashboard illustrates
            the StudySync layout and is <span className="font-medium">not connected</span> to a real
            student account or database yet. Supabase auth &amp; live sync start in Phase 2.
          </p>
        </div>
        <Badge variant="default" className="w-fit shrink-0">
          Phase 1 Preview
        </Badge>
      </div>

      {/* Greeting & Quick Summary Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5 text-primary" />
            {new Intl.DateTimeFormat("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            }).format(new Date())}
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {getGreeting()}, Student{" "}
            <span className="text-base font-medium text-muted-foreground">(Preview)</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Here&apos;s how a unified day inside StudySync brings academics, focus, and career prep
            together.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <Link to="/settings">Customize Theme</Link>
          </Button>
          <Button size="sm" asChild>
            <Link to="/academics">
              Open Academic Hub
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Strip (Sample Metrics) */}
      <section aria-label="Sample key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="studysync-card-hover">
          <CardContent className="flex items-center justify-between p-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Sample CGPA</p>
              <p className="font-mono text-2xl font-bold text-foreground">8.55</p>
              <p className="text-xs text-teal">+0.26 vs prev. sem</p>
            </div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <GraduationCap className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card className="studysync-card-hover">
          <CardContent className="flex items-center justify-between p-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Weekly Study (Sample)</p>
              <p className="font-mono text-2xl font-bold text-foreground">
                {weeklyTotalHours.toFixed(1)}h
              </p>
              <p className="text-xs text-muted-foreground">Target: 26.5h / week</p>
            </div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-teal/12 text-teal">
              <TrendingUp className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card className="studysync-card-hover">
          <CardContent className="flex items-center justify-between p-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Daily Goals (Preview)</p>
              <p className="font-mono text-2xl font-bold text-foreground">
                {completedGoals}/{dailyGoals.length}
              </p>
              <p className="text-xs text-lavender">{goalCompletionPct}% complete today</p>
            </div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-lavender/12 text-lavender">
              <Target className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card className="studysync-card-hover">
          <CardContent className="flex items-center justify-between p-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Focus Streak (Sample)</p>
              <p className="font-mono text-2xl font-bold text-foreground">12 days</p>
              <p className="text-xs text-muted-foreground">4 deadlines this week</p>
            </div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-warning/14 text-warning">
              <Flame className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>
      </section>

      {/* Main Analytics + Priorities Grid */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Weekly Study Progress Chart */}
        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Study Progress</CardTitle>
              <CardDescription>Weekly focused hours vs. target (sample data)</CardDescription>
            </div>
            <Badge variant="outline">Sample</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={SAMPLE_WEEKLY_STUDY_HOURS}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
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
                    cursor={{ fill: chartColors.grid, opacity: 0.35 }}
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      borderRadius: "12px",
                      color: chartColors.tooltipText,
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="target"
                    name="Target"
                    fill={chartColors.lavender}
                    opacity={0.35}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="focused"
                    name="Focused"
                    fill={chartColors.primary}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Today's Priorities */}
        <Card className="xl:col-span-5">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Today&apos;s Priorities</CardTitle>
              <CardDescription>
                {completedPriorities} of {priorities.length} complete · click to toggle locally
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
                  "flex w-full items-start gap-3 rounded-xl border border-border p-3 text-left transition-all hover:bg-muted/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  item.done && "bg-muted/40",
                )}
              >
                {item.done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-sm font-medium text-foreground",
                      item.done && "line-through text-muted-foreground",
                    )}
                  >
                    {item.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-mono">{item.course}</span>
                    <span>•</span>
                    <span>{item.duration}</span>
                  </div>
                </div>
                <Badge
                  variant={
                    item.priority === "High"
                      ? "destructive"
                      : item.priority === "Medium"
                        ? "default"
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
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Academic Performance Overview */}
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Academic Performance</CardTitle>
              <CardDescription>Semester SGPA trajectory (sample data)</CardDescription>
            </div>
            <Badge variant="outline">Sample</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={SAMPLE_SEMESTER_PERFORMANCE}
                  margin={{ top: 10, right: 12, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="sgpaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartColors.teal} stopOpacity={0.35} />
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
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sgpa"
                    name="SGPA"
                    stroke={chartColors.teal}
                    strokeWidth={2.5}
                    fill="url(#sgpaGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Upcoming Deadlines</CardTitle>
              <CardDescription>Sample schedule preview</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs">
              <Link to="/academics">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {SAMPLE_DEADLINES.map((deadline) => (
              <div
                key={deadline.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/60 p-3"
              >
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-sm font-medium text-foreground">{deadline.title}</p>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-mono">{deadline.course}</span> · {deadline.dueLabel}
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

        {/* Career Roadmap Progress */}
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
                  <span className="font-mono text-muted-foreground">{item.progress}%</span>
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
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Daily Goals */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Daily Goals</CardTitle>
              <span className="font-mono text-xs font-semibold text-lavender">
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
          <CardContent className="space-y-2">
            {dailyGoals.map((goal) => (
              <button
                key={goal.id}
                type="button"
                onClick={() => toggleGoal(goal.id)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-transparent px-2.5 py-2 text-left text-sm transition-colors hover:border-border hover:bg-muted/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {goal.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                )}
                <span className={cn(goal.done && "line-through text-muted-foreground")}>
                  {goal.label}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Motivational Quote */}
        <div className="lg:col-span-4">
          <MotivationalQuoteCard variant="compact" className="h-full" />
        </div>

        {/* Quick Actions */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Jump directly to StudySync modules</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2.5">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="group flex flex-col gap-2 rounded-xl border border-border bg-background/60 p-3.5 transition-all hover:border-primary/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${action.tone}`}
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
