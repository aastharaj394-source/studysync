import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Compass,
  Dna,
  FileQuestion,
  Info,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAcademicHub } from "@/features/academic-hub/hooks/use-academic-hub";
import {
  analyzeAcademicRisks,
  buildAdaptiveStudyPlan,
  computeStudyDna,
  generateLearningRecommendations,
} from "@/features/ai-hub/lib/local-intelligence";
import {
  invokeAIAssistant,
  parseQuizJson,
  type QuizQuestion,
} from "@/features/ai-hub/services/ai-service";
import { useStudyProgress } from "@/features/study-materials/hooks/use-study-progress";
import { EmptyState, PageHeader } from "@/components/shared/states";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

type AiTabId = "assistant" | "quiz" | "planner" | "dna" | "risk" | "recommendations";

const AI_TABS: readonly {
  id: AiTabId;
  label: string;
  icon: typeof Bot;
  mode: "gemini" | "local";
}[] = [
  { id: "assistant", label: "Study Assistant", icon: Bot, mode: "gemini" },
  { id: "quiz", label: "Notes-to-Quiz", icon: FileQuestion, mode: "gemini" },
  { id: "planner", label: "Adaptive Planner", icon: CalendarClock, mode: "local" },
  { id: "dna", label: "Study DNA", icon: Dna, mode: "local" },
  { id: "risk", label: "Risk Predictor", icon: ShieldAlert, mode: "local" },
  { id: "recommendations", label: "Recommendations", icon: Compass, mode: "local" },
];

export function AILearningHubPage() {
  const { resolvedTheme } = useTheme();
  const { snapshot: academics } = useAcademicHub();
  const { progressMap } = useStudyProgress();

  const [activeTab, setActiveTab] = useState<AiTabId>("assistant");

  // AI Study Assistant state
  const [assistantPrompt, setAssistantPrompt] = useState("");
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [assistantResult, setAssistantResult] = useState<{
    kind: "ok" | "not_configured" | "error";
    text: string;
    meta?: string;
  } | null>(null);

  // Notes-to-Quiz state
  const [notesInput, setNotesInput] = useState("");
  const [quizBusy, setQuizBusy] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizNotice, setQuizNotice] = useState<{
    kind: "not_configured" | "error";
    text: string;
  } | null>(null);

  // Adaptive Planner state
  const [weeklyHours, setWeeklyHours] = useState(14);

  const studyPlan = useMemo(
    () => buildAdaptiveStudyPlan(academics, progressMap, weeklyHours),
    [academics, progressMap, weeklyHours],
  );
  const studyDna = useMemo(() => computeStudyDna(academics, progressMap), [academics, progressMap]);
  const risks = useMemo(() => analyzeAcademicRisks(academics), [academics]);
  const recommendations = useMemo(
    () => generateLearningRecommendations(academics, progressMap),
    [academics, progressMap],
  );

  const chartColors =
    resolvedTheme === "dark"
      ? {
          grid: "#382C59",
          tick: "#CFC2AF",
          bar: "#FFCC32",
          tooltipBg: "#241C3F",
          tooltipBorder: "#53407F",
          tooltipText: "#FFF5DB",
        }
      : {
          grid: "#EEDFB8",
          tick: "#5C4E4A",
          bar: "#701C39",
          tooltipBg: "#FFFDF6",
          tooltipBorder: "#C9B07A",
          tooltipText: "#25216B",
        };

  async function handleAskAssistant(event: FormEvent) {
    event.preventDefault();
    const prompt = assistantPrompt.trim();
    if (prompt.length < 3) return;
    setAssistantBusy(true);
    setAssistantResult(null);
    const res = await invokeAIAssistant({
      feature: "study_assistant",
      prompt,
      responseFormat: "text",
    });
    if (res.status === "ok") {
      setAssistantResult({
        kind: "ok",
        text: res.content,
        meta: `${res.provider} · ${res.model}`,
      });
    } else {
      setAssistantResult({ kind: res.status, text: res.message });
    }
    setAssistantBusy(false);
  }

  async function handleGenerateQuiz(event: FormEvent) {
    event.preventDefault();
    const notes = notesInput.trim();
    if (notes.length < 20) {
      setQuizNotice({
        kind: "error",
        text: "Please paste at least 20 characters of study notes to generate a quiz.",
      });
      return;
    }
    setQuizBusy(true);
    setQuizNotice(null);
    setQuizQuestions(null);
    setQuizAnswers({});

    const res = await invokeAIAssistant({
      feature: "notes_to_quiz",
      prompt: notes,
      responseFormat: "json",
    });
    if (res.status === "ok") {
      const parsed = parseQuizJson(res.content);
      if (parsed) {
        setQuizQuestions(parsed);
      } else {
        setQuizNotice({
          kind: "error",
          text: "The AI provider returned unexpected quiz JSON. Please retry.",
        });
      }
    } else {
      setQuizNotice({ kind: res.status, text: res.message });
    }
    setQuizBusy(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Learning Hub"
        description="Server-side Google Gemini integration (provider-independent) paired with live, transparent local intelligence computed from your StudySync workspace."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="lavender" className="gap-1">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Gemini Edge Ready
            </Badge>
            <Badge variant="teal">No API keys in browser</Badge>
          </div>
        }
      />

      {/* Transparent Architecture Banner */}
      <Alert>
        <div className="flex items-start gap-2.5 text-xs leading-relaxed sm:text-[13px]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <strong>Honest AI integration status:</strong> Live generative tabs (
            <em>Study Assistant</em> &amp; <em>Notes-to-Quiz</em>) call the server-side Supabase
            Edge Function (<code className="font-mono">ai-assistant</code>) and never fake answers
            if <code className="font-mono">GEMINI_API_KEY</code> is not configured. The other four
            tabs (<em>Adaptive Planner</em>, <em>Study DNA</em>, <em>Risk Predictor</em>, and{" "}
            <em>Recommendations</em>) run deterministically right now using your real Academic Hub
            and Study Materials data.
          </div>
        </div>
      </Alert>

      {/* Accessible 6-Capability Tabs */}
      <div
        role="tablist"
        aria-label="AI Learning Hub capabilities"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5"
      >
        {AI_TABS.map((tab) => {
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
                "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all sm:text-[13px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
              {tab.mode === "gemini" ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px]",
                    selected
                      ? "bg-white/20 text-white"
                      : "bg-lavender-soft text-lavender-foreground",
                  )}
                >
                  AI
                </span>
              ) : (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px]",
                    selected ? "bg-white/20 text-white" : "bg-teal-soft text-teal-foreground",
                  )}
                >
                  Live
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div role="tabpanel">
        {/* 1. AI Study Assistant */}
        {activeTab === "assistant" && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>AI Study Assistant</CardTitle>
                  <CardDescription>
                    Ask CS, math, or exam-prep questions through the secure Gemini Edge Function.
                  </CardDescription>
                </div>
                <Badge variant="lavender">Server-Side Gemini</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={(e) => void handleAskAssistant(e)} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ai-assistant-prompt">Your Study Question</Label>
                  <Textarea
                    id="ai-assistant-prompt"
                    name="ai-assistant-prompt"
                    value={assistantPrompt}
                    onChange={(e) => setAssistantPrompt(e.target.value)}
                    placeholder="e.g., Explain deadlock Coffman conditions with a simple hostel analogy..."
                    className="min-h-28"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-muted-foreground">
                    Endpoint: <code className="font-mono">supabase/functions/ai-assistant</code>
                  </p>
                  <Button
                    type="submit"
                    disabled={assistantBusy || assistantPrompt.trim().length < 3}
                  >
                    {assistantBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Contacting Edge Function...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        Ask Gemini AI
                      </>
                    )}
                  </Button>
                </div>
              </form>

              {assistantResult?.kind === "ok" && (
                <div className="space-y-2 rounded-2xl border border-teal/25 bg-teal-soft/35 p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-teal-foreground">
                    <span>Verified Server Response</span>
                    <span className="font-mono">{assistantResult.meta}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-foreground">
                    {assistantResult.text}
                  </p>
                </div>
              )}

              {assistantResult && assistantResult.kind !== "ok" && (
                <Alert
                  variant={assistantResult.kind === "not_configured" ? "warning" : "destructive"}
                >
                  <div className="space-y-1.5 text-xs leading-relaxed">
                    <p className="font-semibold">
                      {assistantResult.kind === "not_configured"
                        ? "Live Gemini AI Not Configured Yet"
                        : "AI Request Failed"}
                    </p>
                    <p>{assistantResult.text}</p>
                    {assistantResult.kind === "not_configured" && (
                      <pre className="mt-2 overflow-x-auto rounded-lg bg-[#0F172A] p-2.5 font-mono text-[11px] text-slate-200">
                        {`supabase secrets set GEMINI_API_KEY=<YOUR_KEY> AI_PROVIDER=gemini\nsupabase functions deploy ai-assistant`}
                      </pre>
                    )}
                  </div>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {/* 2. Notes-to-Quiz Generator */}
        {activeTab === "quiz" && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Notes-to-Quiz Generator</CardTitle>
                  <CardDescription>
                    Paste lecture notes to generate 4 interactive MCQs via Gemini Edge Function.
                  </CardDescription>
                </div>
                <Badge variant="lavender">Server-Side Gemini</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <form onSubmit={(e) => void handleGenerateQuiz(e)} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ai-quiz-notes">Paste Your Notes</Label>
                  <Textarea
                    id="ai-quiz-notes"
                    name="ai-quiz-notes"
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Paste paragraphs from your OS, DSA, OOPD, C, or C++ notes..."
                    className="min-h-32"
                  />
                </div>
                <Button type="submit" disabled={quizBusy}>
                  {quizBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Generating quiz...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      Generate Practice Quiz
                    </>
                  )}
                </Button>
              </form>

              {quizNotice && (
                <Alert variant={quizNotice.kind === "not_configured" ? "warning" : "destructive"}>
                  <p className="text-xs leading-relaxed">{quizNotice.text}</p>
                </Alert>
              )}

              {quizQuestions && (
                <div className="space-y-4">
                  {quizQuestions.map((q, qIdx) => {
                    const chosen = quizAnswers[qIdx];
                    const isAnswered = chosen !== undefined;
                    const isCorrect = chosen === q.answerIndex;
                    return (
                      <div
                        key={qIdx}
                        className="space-y-3 rounded-2xl border border-border bg-muted/25 p-4"
                      >
                        <p className="font-display text-sm font-semibold text-foreground">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt, optIdx) => (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                              }
                              className={cn(
                                "rounded-xl border border-border bg-card px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer",
                                chosen === optIdx &&
                                  (optIdx === q.answerIndex
                                    ? "border-teal bg-teal-soft text-teal-foreground"
                                    : "border-destructive bg-destructive-soft text-destructive"),
                              )}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        {isAnswered && (
                          <p className="text-xs text-muted-foreground">
                            <strong>{isCorrect ? "Correct!" : "Review:"}</strong> {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* 3. Adaptive Study Planner (Live Deterministic Engine) */}
        {activeTab === "planner" && (
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle>Adaptive Study Planner</CardTitle>
                  <Badge variant="teal">Live Deterministic</Badge>
                </div>
                <CardDescription>
                  Built automatically from your real deadlines, low-attendance courses, and Study
                  Materials progress.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2.5 text-xs">
                <Label htmlFor="planner-weekly-hours" className="whitespace-nowrap">
                  Weekly Goal: {weeklyHours}h
                </Label>
                <input
                  id="planner-weekly-hours"
                  name="planner-weekly-hours"
                  type="range"
                  min={4}
                  max={40}
                  step={2}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="accent-primary"
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {studyPlan.map((item) => (
                <Link
                  key={item.id}
                  to={item.linkTo}
                  className="group flex flex-col gap-2 rounded-2xl border border-border bg-muted/20 p-4 transition-colors hover:border-primary/40 hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <Badge variant="navy" className="mt-0.5 shrink-0 font-mono">
                      {item.day}
                    </Badge>
                    <div className="space-y-1">
                      <p className="font-display text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {item.focus}
                      </p>
                      <p className="text-xs text-muted-foreground">{item.reason}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 pl-12 sm:pl-0">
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
                    <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                      {item.minutes}m
                    </span>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}

        {/* 4. Study DNA */}
        {activeTab === "dna" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-5 studysync-card-surface">
              <CardHeader>
                <Badge variant="teal" className="w-fit">
                  Live Workspace Profile
                </Badge>
                <CardTitle className="mt-2 text-2xl">{studyDna.archetype}</CardTitle>
                <CardDescription>{studyDna.summary}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Materials Mastery</span>
                    <span className="font-mono font-bold text-foreground">
                      {studyDna.completionRate}%
                    </span>
                  </div>
                  <Progress
                    value={studyDna.completionRate}
                    variant="teal"
                    label="Study Materials mastery"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <p className="text-muted-foreground">Topics Done</p>
                    <p className="mt-0.5 font-mono text-lg font-bold text-foreground">
                      {studyDna.totalCompletedTopics}/{studyDna.totalTopics}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <p className="text-muted-foreground">Attendance Discipline</p>
                    <p className="mt-0.5 font-mono text-lg font-bold text-foreground">
                      {studyDna.attendanceDiscipline != null
                        ? `${studyDna.attendanceDiscipline}%`
                        : "—"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Subject Focus Distribution</CardTitle>
                <CardDescription>Completion percentage across all 5 core subjects</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={studyDna.subjectChartData}
                      margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={chartColors.grid}
                        vertical={false}
                      />
                      <XAxis
                        dataKey="subject"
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
                        name="Completed %"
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

        {/* 5. Academic Risk Predictor (Transparent Rules) */}
        {activeTab === "risk" && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Academic Risk Predictor</CardTitle>
                  <CardDescription>
                    Transparent rule-based alerts derived from attendance targets, overdue tasks,
                    and grade thresholds.
                  </CardDescription>
                </div>
                <Badge variant="teal">Transparent Rules</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {risks.length === 0 ? (
                <EmptyState
                  icon={<CheckCircle2 className="h-5 w-5 text-teal" aria-hidden="true" />}
                  title="No active academic risks detected"
                  description="Add courses, attendance logs, and deadlines in Academic Hub so StudySync can continuously watch for attendance drops or overdue work."
                  action={
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/academics">Open Academic Hub</Link>
                    </Button>
                  }
                />
              ) : (
                risks.map((risk) => (
                  <div
                    key={risk.id}
                    className={cn(
                      "flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between",
                      risk.severity === "high"
                        ? "border-destructive/30 bg-destructive-soft/35"
                        : "border-warning/30 bg-warning-soft/45",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className={cn(
                          "mt-0.5 h-5 w-5 shrink-0",
                          risk.severity === "high" ? "text-destructive" : "text-warning",
                        )}
                        aria-hidden="true"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={risk.severity === "high" ? "destructive" : "warning"}>
                            {risk.severity.toUpperCase()} RISK
                          </Badge>
                          <Badge variant="outline">{risk.category}</Badge>
                        </div>
                        <p className="font-display text-sm font-bold text-foreground">
                          {risk.title}
                        </p>
                        <p className="text-xs text-muted-foreground">{risk.detail}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" asChild className="shrink-0 bg-card">
                      <Link to={risk.linkTo}>{risk.actionLabel}</Link>
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {/* 6. Personalized Learning Recommendations */}
        {activeTab === "recommendations" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {recommendations.map((rec) => (
              <Link
                key={rec.id}
                to={rec.linkTo}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 transition-all hover:border-primary/40 hover:bg-muted/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="navy">{rec.subjectCode}</Badge>
                    <Badge variant="teal">{rec.tag}</Badge>
                  </div>
                  <h3 className="font-display text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    {rec.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{rec.reason}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Open study materials
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
