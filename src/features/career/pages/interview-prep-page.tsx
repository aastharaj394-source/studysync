import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, HardDrive, Search, Sparkles } from "lucide-react";
import { invokeAIAssistant } from "@/features/ai-hub/services/ai-service";
import { INTERVIEW_QUESTIONS } from "@/features/career/data/career-data";
import { useCareerWorkspace } from "@/features/career/services/career-storage";
import type { InterviewConfidence } from "@/features/career/types";
import { PageHeader } from "@/components/shared/states";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

const CATEGORIES = ["All", "Technical", "Coding", "HR", "Aptitude"] as const;

export function InterviewPrepPage() {
  const { data, update } = useCareerWorkspace();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [feedbackMap, setFeedbackMap] = useState<
    Record<string, { kind: "ok" | "not_configured" | "error"; text: string }>
  >({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INTERVIEW_QUESTIONS.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (q && !`${item.question} ${item.outline} ${item.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [category, query]);

  const confidentCount = useMemo(
    () =>
      INTERVIEW_QUESTIONS.filter((q) => {
        const rating = data.interviewConfidence[q.id];
        return rating === "confident" || rating === "mastered";
      }).length,
    [data.interviewConfidence],
  );
  const readinessPct = Math.round((confidentCount / INTERVIEW_QUESTIONS.length) * 100);

  async function handleAiFeedback(questionId: string, question: string) {
    const answer = (data.interviewNotes[questionId] ?? "").trim();
    if (answer.length < 10) {
      setFeedbackMap((prev) => ({
        ...prev,
        [questionId]: {
          kind: "error",
          text: "Write a short draft answer (10+ characters) before requesting AI feedback.",
        },
      }));
      return;
    }
    setBusyId(questionId);
    const res = await invokeAIAssistant({
      feature: "interview_feedback",
      prompt: `Interview Question: ${question}\nStudent Answer:\n${answer}\nGive concise strengths and 2 concrete improvements.`,
    });
    setFeedbackMap((prev) => ({
      ...prev,
      [questionId]:
        res.status === "ok"
          ? { kind: "ok", text: res.content }
          : { kind: res.status, text: res.message },
    }));
    setBusyId(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Interview Preparation"
        description="Structured practice across Technical CS fundamentals, Coding patterns, HR STAR stories, and Aptitude — with self-rating and optional server-side AI feedback."
        actions={
          <Badge variant="teal">
            {confidentCount}/{INTERVIEW_QUESTIONS.length} confident ({readinessPct}%)
          </Badge>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/55 px-3.5 py-2.5 text-xs text-muted-foreground">
        <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Ratings and draft answers persist locally per user. Optional AI feedback calls the
          server-side Gemini Edge Function and never fabricates critiques.
        </span>
      </div>

      <Progress value={readinessPct} variant="teal" label="Interview confidence progress" />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="interview-search"
            name="interview-search"
            type="search"
            placeholder="Search interview questions..."
            aria-label="Search interview questions"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              type="button"
              size="sm"
              variant={category === cat ? "default" : "outline"}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Question Bank */}
      <div className="space-y-4">
        {filtered.map((q) => {
          const isOpen = Boolean(revealed[q.id]);
          const rating: InterviewConfidence = data.interviewConfidence[q.id] ?? "needs_practice";
          const feedback = feedbackMap[q.id];

          return (
            <Card key={q.id}>
              <CardContent className="space-y-3.5 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="navy">{q.category}</Badge>
                      <Badge variant={q.difficulty === "Beginner" ? "teal" : "default"}>
                        {q.difficulty}
                      </Badge>
                    </div>
                    <h2 className="font-display text-base font-bold text-foreground">
                      {q.question}
                    </h2>
                  </div>

                  <select
                    id={`rating-${q.id}`}
                    name={`rating-${q.id}`}
                    aria-label={`Confidence rating for ${q.question}`}
                    value={rating}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        interviewConfidence: {
                          ...prev.interviewConfidence,
                          [q.id]: e.target.value as InterviewConfidence,
                        },
                      }))
                    }
                    className="h-9 rounded-xl border border-input bg-card px-2.5 text-xs font-medium text-foreground cursor-pointer"
                  >
                    <option value="needs_practice">Needs practice</option>
                    <option value="confident">Confident</option>
                    <option value="mastered">Mastered</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Textarea
                    id={`note-${q.id}`}
                    name={`note-${q.id}`}
                    aria-label={`Draft answer for ${q.question}`}
                    placeholder="Write your own answer outline or STAR story here..."
                    value={data.interviewNotes[q.id] ?? ""}
                    onChange={(e) =>
                      update((prev) => ({
                        ...prev,
                        interviewNotes: { ...prev.interviewNotes, [q.id]: e.target.value },
                      }))
                    }
                    className="min-h-18"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRevealed((prev) => ({ ...prev, [q.id]: !isOpen }))}
                    >
                      {isOpen ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          Hide Outline
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Show Key Outline
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyId === q.id}
                      onClick={() => void handleAiFeedback(q.id, q.question)}
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      {busyId === q.id ? "Checking..." : "AI Feedback"}
                    </Button>
                  </div>

                  {q.linkTo && (
                    <Button variant="ghost" size="sm" asChild className="text-xs text-primary">
                      <Link to={q.linkTo}>
                        Revise note
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </Button>
                  )}
                </div>

                {isOpen && (
                  <div className="rounded-xl border border-teal/25 bg-teal-soft/40 p-3.5 text-xs leading-relaxed text-foreground">
                    <strong className="text-teal-foreground">Key Answer Outline: </strong>
                    {q.outline}
                  </div>
                )}

                {feedback && (
                  <Alert
                    variant={
                      feedback.kind === "ok"
                        ? "success"
                        : feedback.kind === "not_configured"
                          ? "warning"
                          : "destructive"
                    }
                  >
                    <p className="text-xs whitespace-pre-wrap">{feedback.text}</p>
                  </Alert>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
