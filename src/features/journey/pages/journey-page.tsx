import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  HardDrive,
  Info,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Target,
  Trash2,
  Users,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { useAcademicHub } from "@/features/academic-hub/hooks/use-academic-hub";
import { useCareerWorkspace } from "@/features/career/services/career-storage";
import {
  buildJourneyTimeline,
  computeProductivityAnalytics,
  computeStudyStreak,
  getGoalCompletionPct,
  getLocalDateKey,
} from "@/features/journey/lib/journey-calculations";
import { useJourneyWorkspace } from "@/features/journey/services/journey-storage";
import {
  GOAL_CATEGORIES,
  type GoalCategory,
  type JourneyGoal,
  type LocalStudyRoom,
} from "@/features/journey/types";
import { useStudyProgress } from "@/features/study-materials/hooks/use-study-progress";
import { MotivationalQuoteCard } from "@/components/shared/motivational-quote-card";
import { EmptyState, PageHeader } from "@/components/shared/states";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

type JourneyTabId = "goals" | "streaks" | "community" | "analytics" | "timeline";

const TABS: readonly { id: JourneyTabId; label: string; icon: typeof Target }[] = [
  { id: "goals", label: "Goals & Milestones", icon: Target },
  { id: "streaks", label: "Streaks & Motivation", icon: Flame },
  { id: "community", label: "Study Rooms", icon: Users },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "timeline", label: "Timeline", icon: Activity },
];

const SELECT_CLASS =
  "flex h-10 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground cursor-pointer";

export function JourneyPage() {
  const { resolvedTheme } = useTheme();
  const { data, update } = useJourneyWorkspace();
  const { progressMap } = useStudyProgress();
  const { snapshot: academics } = useAcademicHub();
  const { data: career } = useCareerWorkspace();

  const [activeTab, setActiveTab] = useState<JourneyTabId>("goals");
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<JourneyGoal | null>(null);
  const [deleteGoalTarget, setDeleteGoalTarget] = useState<JourneyGoal | null>(null);
  const [newMilestoneText, setNewMilestoneText] = useState<Record<string, string>>({});

  // Study Room / Focus Timer state
  const [roomDialogOpen, setRoomDialogOpen] = useState(false);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const handle = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          toast.success("Focus session complete! Check in on Streaks to log today.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(handle);
  }, [timerRunning]);

  const todayKey = getLocalDateKey();
  const streak = useMemo(
    () => computeStudyStreak(data.checkInDates, todayKey),
    [data.checkInDates, todayKey],
  );
  const analytics = useMemo(
    () => computeProductivityAnalytics(data, progressMap, academics, career),
    [data, progressMap, academics, career],
  );
  const timeline = useMemo(
    () => buildJourneyTimeline(data, progressMap, academics, career),
    [data, progressMap, academics, career],
  );

  const chartColors =
    resolvedTheme === "dark"
      ? {
          grid: "#382C59",
          tick: "#CFC2AF",
          bar: "#6ED9A5",
          tooltipBg: "#241C3F",
          tooltipBorder: "#53407F",
          tooltipText: "#FFF5DB",
        }
      : {
          grid: "#EEDFB8",
          tick: "#5C4E4A",
          bar: "#28654A",
          tooltipBg: "#FFFDF6",
          tooltipBorder: "#C9B07A",
          tooltipText: "#25216B",
        };

  function handleCheckInToday() {
    update((prev) => {
      if (prev.checkInDates.includes(todayKey)) return prev;
      return { ...prev, checkInDates: [...prev.checkInDates, todayKey] };
    });
    toast.success("Checked in for today! Keep your rhythm steady.");
  }

  function formatTimer(totalSec: number) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  const activeRoom = data.rooms.find((r) => r.id === activeRoomId) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Journey"
        description="Track personal goals, honest study streaks, personal focus rooms, real productivity analytics, and your genuine learning timeline."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={streak.checkedInToday ? "secondary" : "outline"}
              size="sm"
              onClick={handleCheckInToday}
              disabled={streak.checkedInToday}
            >
              <Flame
                className={cn("h-3.5 w-3.5", streak.checkedInToday ? "text-teal" : "text-primary")}
              />
              {streak.checkedInToday ? `Checked in (${streak.currentStreak}d)` : "Check In Today"}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingGoal(null);
                setGoalDialogOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Goal
            </Button>
          </div>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/55 px-3.5 py-2.5 text-xs text-muted-foreground">
        <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Goals, check-ins, and personal focus rooms are stored locally per user. No fake streak
          history, community members, or chat messages are generated.
        </span>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="My Journey sections"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel">
        {/* 1. Goals & Milestones */}
        {activeTab === "goals" && (
          <div className="space-y-4">
            {data.goals.length === 0 ? (
              <EmptyState
                icon={<Target className="h-5 w-5" aria-hidden="true" />}
                title="No personal goals yet"
                description="Set your first academic, skill, career, or habit goal and break it into small measurable milestones."
                action={
                  <Button
                    onClick={() => {
                      setEditingGoal(null);
                      setGoalDialogOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Create First Goal
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {data.goals.map((goal) => {
                  const pct = getGoalCompletionPct(goal);
                  const isDone = Boolean(goal.completedAt);
                  const draft = newMilestoneText[goal.id] ?? "";

                  return (
                    <Card key={goal.id}>
                      <CardContent className="space-y-4 p-5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant="outline" className="capitalize">
                                {goal.category}
                              </Badge>
                              {isDone && <Badge variant="teal">Completed</Badge>}
                              {goal.targetDate && (
                                <span className="text-[11.5px] text-muted-foreground">
                                  Target: {goal.targetDate}
                                </span>
                              )}
                            </div>
                            <h2
                              className={cn(
                                "font-display text-base font-bold text-foreground",
                                isDone && "line-through text-muted-foreground",
                              )}
                            >
                              {goal.title}
                            </h2>
                            {goal.notes && (
                              <p className="text-xs text-muted-foreground">{goal.notes}</p>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={
                                isDone ? `Reopen goal ${goal.title}` : `Complete goal ${goal.title}`
                              }
                              onClick={() =>
                                update((prev) => ({
                                  ...prev,
                                  goals: prev.goals.map((g) =>
                                    g.id === goal.id
                                      ? {
                                          ...g,
                                          completedAt: isDone ? null : new Date().toISOString(),
                                        }
                                      : g,
                                  ),
                                }))
                              }
                              className="h-8 w-8"
                            >
                              {isDone ? (
                                <CheckCircle2 className="h-4 w-4 text-teal" />
                              ) : (
                                <Circle className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit goal ${goal.title}`}
                              onClick={() => {
                                setEditingGoal(goal);
                                setGoalDialogOpen(true);
                              }}
                              className="h-8 w-8"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Delete goal ${goal.title}`}
                              onClick={() => setDeleteGoalTarget(goal)}
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">
                              {goal.milestones.filter((m) => m.done).length}/
                              {goal.milestones.length} milestones
                            </span>
                            <span className="font-mono font-semibold text-foreground">{pct}%</span>
                          </div>
                          <Progress
                            value={pct}
                            variant="lavender"
                            label={`${goal.title} progress`}
                          />
                        </div>

                        <div className="space-y-2 border-t border-border/75 pt-3">
                          {goal.milestones.map((ms) => (
                            <div
                              key={ms.id}
                              className="flex items-center justify-between gap-2 text-xs"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  update((prev) => ({
                                    ...prev,
                                    goals: prev.goals.map((g) =>
                                      g.id === goal.id
                                        ? {
                                            ...g,
                                            milestones: g.milestones.map((m) =>
                                              m.id === ms.id ? { ...m, done: !m.done } : m,
                                            ),
                                          }
                                        : g,
                                    ),
                                  }))
                                }
                                className="flex items-center gap-2 text-left cursor-pointer"
                              >
                                {ms.done ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal" />
                                ) : (
                                  <Circle className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                )}
                                <span
                                  className={
                                    ms.done
                                      ? "line-through text-muted-foreground"
                                      : "text-foreground"
                                  }
                                >
                                  {ms.title}
                                </span>
                              </button>
                              <button
                                type="button"
                                aria-label={`Remove milestone ${ms.title}`}
                                onClick={() =>
                                  update((prev) => ({
                                    ...prev,
                                    goals: prev.goals.map((g) =>
                                      g.id === goal.id
                                        ? {
                                            ...g,
                                            milestones: g.milestones.filter((m) => m.id !== ms.id),
                                          }
                                        : g,
                                    ),
                                  }))
                                }
                                className="text-muted-foreground hover:text-destructive cursor-pointer"
                              >
                                ×
                              </button>
                            </div>
                          ))}

                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!draft.trim()) return;
                              update((prev) => ({
                                ...prev,
                                goals: prev.goals.map((g) =>
                                  g.id === goal.id
                                    ? {
                                        ...g,
                                        milestones: [
                                          ...g.milestones,
                                          {
                                            id: `ms-${Date.now()}`,
                                            title: draft.trim(),
                                            done: false,
                                          },
                                        ],
                                      }
                                    : g,
                                ),
                              }));
                              setNewMilestoneText((prev) => ({ ...prev, [goal.id]: "" }));
                            }}
                            className="flex gap-2 pt-1"
                          >
                            <Input
                              id={`ms-input-${goal.id}`}
                              name={`ms-input-${goal.id}`}
                              placeholder="Add milestone..."
                              value={draft}
                              onChange={(e) =>
                                setNewMilestoneText((prev) => ({
                                  ...prev,
                                  [goal.id]: e.target.value,
                                }))
                              }
                              className="h-8 text-xs"
                            />
                            <Button
                              type="submit"
                              variant="outline"
                              size="sm"
                              className="h-8 px-2.5 text-xs"
                            >
                              Add
                            </Button>
                          </form>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 2. Streaks & Motivation */}
        {activeTab === "streaks" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-7 studysync-card-surface">
              <CardHeader>
                <CardTitle>Study Streak Tracker</CardTitle>
                <CardDescription>
                  Calculated strictly from your real daily check-ins (local timezone: {todayKey}).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                    <p className="text-[11px] text-muted-foreground">Current</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                      {streak.currentStreak}d
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                    <p className="text-[11px] text-muted-foreground">Longest</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                      {streak.longestStreak}d
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                    <p className="text-[11px] text-muted-foreground">Active Days</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                      {streak.totalActiveDays}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Last 7 Days</p>
                  <div className="grid grid-cols-7 gap-2">
                    {streak.last7Days.map((day) => (
                      <div
                        key={day.dateKey}
                        title={day.dateKey}
                        className={cn(
                          "flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-xs",
                          day.active
                            ? "border-teal/40 bg-teal-soft text-teal-foreground font-semibold"
                            : "border-border bg-muted/25 text-muted-foreground",
                        )}
                      >
                        <span>{day.label}</span>
                        <span>{day.active ? "✓" : "·"}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={handleCheckInToday}
                  disabled={streak.checkedInToday}
                  className="w-full"
                >
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  {streak.checkedInToday
                    ? "You're checked in for today!"
                    : "Record Today's Study Check-In"}
                </Button>
              </CardContent>
            </Card>

            <div className="lg:col-span-5">
              <MotivationalQuoteCard variant="compact" className="h-full" />
            </div>
          </div>
        )}

        {/* 3. Study Rooms & Community */}
        {activeTab === "community" && (
          <div className="space-y-5">
            <Alert>
              <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <strong>Local Personal Focus Rooms vs. Realtime Community:</strong> Multi-user
                  shared rooms, live member presence, and chat require Supabase Realtime &amp;
                  community tables deployed with RLS (not provisioned yet). No fake members or
                  conversations are shown. Below you can plan personal study rooms and run a real
                  Pomodoro focus timer.
                </div>
              </div>
            </Alert>

            {activeRoom && (
              <Card className="border-primary/40 bg-primary/5">
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <Badge variant="default">Active Personal Focus Room</Badge>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-foreground">
                      {activeRoom.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {activeRoom.topic || "Focused solo session"} · Only you are in this local room
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-3xl font-bold tabular-nums text-foreground">
                      <Clock className="h-5 w-5 text-primary" aria-hidden="true" />
                      {formatTimer(secondsLeft)}
                    </span>
                    <Button
                      size="icon"
                      variant="default"
                      aria-label={timerRunning ? "Pause timer" : "Start timer"}
                      onClick={() => setTimerRunning((r) => !r)}
                    >
                      {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      aria-label="Reset timer"
                      onClick={() => {
                        setTimerRunning(false);
                        setSecondsLeft(activeRoom.focusMinutes * 60);
                      }}
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-foreground">Your Focus Rooms</h2>
              <Button size="sm" onClick={() => setRoomDialogOpen(true)}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Create Study Room
              </Button>
            </div>

            {data.rooms.length === 0 ? (
              <EmptyState
                icon={<Users className="h-5 w-5" aria-hidden="true" />}
                title="No personal study rooms yet"
                description="Create a personal focus room to structure Pomodoro sessions and keep study notes in one calm space."
                action={<Button onClick={() => setRoomDialogOpen(true)}>Create First Room</Button>}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {data.rooms.map((room) => (
                  <Card key={room.id}>
                    <CardContent className="space-y-3 p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Badge variant="outline">Local Solo Room · {room.focusMinutes}m</Badge>
                          <h3 className="mt-2 font-display text-base font-bold text-foreground">
                            {room.name}
                          </h3>
                          {room.topic && (
                            <p className="text-xs text-muted-foreground">{room.topic}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete room ${room.name}`}
                          onClick={() => {
                            update((prev) => ({
                              ...prev,
                              rooms: prev.rooms.filter((r) => r.id !== room.id),
                            }));
                            if (activeRoomId === room.id) {
                              setActiveRoomId(null);
                              setTimerRunning(false);
                            }
                          }}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      {room.notes && <p className="text-xs text-muted-foreground">{room.notes}</p>}
                      <Button
                        size="sm"
                        variant={activeRoomId === room.id ? "secondary" : "outline"}
                        onClick={() => {
                          setActiveRoomId(room.id);
                          setSecondsLeft(room.focusMinutes * 60);
                          setTimerRunning(false);
                        }}
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        {activeRoomId === room.id ? "Loaded in Timer" : "Enter Focus Room"}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. Personal Productivity Analytics */}
        {activeTab === "analytics" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              <Card>
                <CardContent className="p-5 space-y-1">
                  <p className="text-xs text-muted-foreground">Study Materials</p>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {analytics.materialsPct}%
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {analytics.doneTopics}/{analytics.totalTopics} topics
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5 space-y-1">
                  <p className="text-xs text-muted-foreground">Goals Completed</p>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {analytics.goalsPct != null ? `${analytics.goalsPct}%` : "—"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {analytics.totalGoals > 0
                      ? `${analytics.doneGoals}/${analytics.totalGoals} goals`
                      : "No goals logged"}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5 space-y-1">
                  <p className="text-xs text-muted-foreground">Assessments</p>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {analytics.assessmentsPct != null ? `${analytics.assessmentsPct}%` : "—"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {analytics.totalAssessments > 0
                      ? `${analytics.doneAssessments}/${analytics.totalAssessments} done`
                      : "No tasks logged"}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5 space-y-1">
                  <p className="text-xs text-muted-foreground">Career Actions</p>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {analytics.careerMilestonesDone}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {analytics.applicationsCount} applications tracked
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Real Progress Across StudySync</CardTitle>
                <CardDescription>
                  Computed solely from your actual logged workspace records
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={analytics.chartData}
                      margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={chartColors.grid}
                        vertical={false}
                      />
                      <XAxis
                        dataKey="area"
                        tick={{ fill: chartColors.tick, fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        unit="%"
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
                      <Bar
                        dataKey="pct"
                        name="Completion %"
                        fill={chartColors.bar}
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* 5. Learning Journey Timeline */}
        {activeTab === "timeline" && (
          <Card>
            <CardHeader>
              <CardTitle>Learning Journey Timeline</CardTitle>
              <CardDescription>
                Shows only genuine completed topics, goals, assessments, and application updates.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {timeline.length === 0 ? (
                <EmptyState
                  icon={<Activity className="h-5 w-5" aria-hidden="true" />}
                  title="Your timeline starts when you do"
                  description="Complete a Study Materials topic, finish a goal, submit an assessment, or log an application to see real events appear here."
                />
              ) : (
                <ol className="space-y-4 border-l-2 border-border pl-5">
                  {timeline.map((event) => (
                    <li key={event.id} className="relative space-y-1">
                      <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-card bg-primary" />
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Badge variant="outline">{event.category}</Badge>
                        <span className="text-muted-foreground">{event.dateLabel}</span>
                      </div>
                      <p className="text-sm font-semibold text-foreground">{event.title}</p>
                      <p className="text-xs text-muted-foreground">{event.detail}</p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Goal Dialog */}
      <Dialog
        open={goalDialogOpen}
        onOpenChange={setGoalDialogOpen}
        title={editingGoal ? "Edit Goal" : "Create Personal Goal"}
        description="Define a clear goal you can break down into measurable milestones."
      >
        <GoalForm
          key={editingGoal?.id ?? `new-goal-${goalDialogOpen}`}
          editing={editingGoal}
          onCancel={() => setGoalDialogOpen(false)}
          onSave={(goal) => {
            update((prev) => ({
              ...prev,
              goals: [goal, ...prev.goals.filter((g) => g.id !== goal.id)],
            }));
            toast.success(editingGoal ? "Goal updated" : "Goal created");
            setGoalDialogOpen(false);
          }}
        />
      </Dialog>

      {/* Delete Goal Confirm */}
      <Dialog
        open={deleteGoalTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteGoalTarget(null);
        }}
        title={`Delete "${deleteGoalTarget?.title ?? ""}"?`}
        description="This goal and its milestones will be removed from your local storage."
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteGoalTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (!deleteGoalTarget) return;
                update((prev) => ({
                  ...prev,
                  goals: prev.goals.filter((g) => g.id !== deleteGoalTarget.id),
                }));
                toast.success("Goal deleted");
                setDeleteGoalTarget(null);
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
      </Dialog>

      {/* Room Dialog */}
      <Dialog
        open={roomDialogOpen}
        onOpenChange={setRoomDialogOpen}
        title="Create Personal Study Room"
        description="Organize a focused solo Pomodoro session with notes."
      >
        <RoomForm
          onCancel={() => setRoomDialogOpen(false)}
          onSave={(room) => {
            update((prev) => ({ ...prev, rooms: [room, ...prev.rooms] }));
            toast.success("Study room created");
            setRoomDialogOpen(false);
          }}
        />
      </Dialog>
    </div>
  );
}

function GoalForm({
  editing,
  onSave,
  onCancel,
}: {
  editing: JourneyGoal | null;
  onSave: (goal: JourneyGoal) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(editing?.title ?? "");
  const [category, setCategory] = useState<GoalCategory>(editing?.category ?? "academic");
  const [targetDate, setTargetDate] = useState(editing?.targetDate ?? "");
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Goal title is required.");
      return;
    }
    onSave({
      id: editing?.id ?? `goal-${Date.now()}`,
      title: title.trim(),
      category,
      targetDate: targetDate || null,
      notes: notes.trim(),
      milestones: editing?.milestones ?? [],
      completedAt: editing?.completedAt ?? null,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive-soft/70 px-3 py-2 text-xs text-destructive"
        >
          {error}
        </p>
      )}
      <div className="space-y-1">
        <Label htmlFor="goal-title">Goal Title</Label>
        <Input
          id="goal-title"
          name="goal-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Finish OS Units 1–4 before midterms"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="goal-category">Category</Label>
          <select
            id="goal-category"
            name="goal-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as GoalCategory)}
            className={SELECT_CLASS}
          >
            {GOAL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="goal-date">Target Date (optional)</Label>
          <Input
            id="goal-date"
            name="goal-date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="goal-notes">Notes (optional)</Label>
        <Textarea
          id="goal-notes"
          name="goal-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="min-h-16"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{editing ? "Save Changes" : "Create Goal"}</Button>
      </div>
    </form>
  );
}

function RoomForm({
  onSave,
  onCancel,
}: {
  onSave: (room: LocalStudyRoom) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [focusMinutes, setFocusMinutes] = useState("25");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Room name is required.");
      return;
    }
    const mins = Math.min(180, Math.max(5, Number.parseInt(focusMinutes, 10) || 25));
    onSave({
      id: `room-${Date.now()}`,
      name: name.trim(),
      topic: topic.trim(),
      focusMinutes: mins,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive-soft/70 px-3 py-2 text-xs text-destructive"
        >
          {error}
        </p>
      )}
      <div className="space-y-1">
        <Label htmlFor="room-name">Room Name</Label>
        <Input
          id="room-name"
          name="room-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Quiet DSA Sprint"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="room-topic">Topic</Label>
          <Input
            id="room-topic"
            name="room-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Graphs & BFS revision"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="room-mins">Focus (min)</Label>
          <Input
            id="room-mins"
            name="room-mins"
            type="number"
            min={5}
            max={180}
            value={focusMinutes}
            onChange={(e) => setFocusMinutes(e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="room-notes">Session Notes</Label>
        <Textarea
          id="room-notes"
          name="room-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="min-h-16"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Create Room</Button>
      </div>
    </form>
  );
}
