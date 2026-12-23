import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  FileText,
  HardDrive,
  Plus,
  Printer,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useAcademicHub } from "@/features/academic-hub/hooks/use-academic-hub";
import { invokeAIAssistant } from "@/features/ai-hub/services/ai-service";
import { useAuth } from "@/features/auth/use-auth";
import {
  computeResumeCompleteness,
  useCareerWorkspace,
} from "@/features/career/services/career-storage";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/states";
import { cn } from "@/lib/utils";

export function ResumeBuilderPage() {
  const { profile, user } = useAuth();
  const { cgpaSummary } = useAcademicHub();
  const { data, update } = useCareerWorkspace();
  const resume = data.resume;

  const [jobDesc, setJobDesc] = useState("");
  const [aiStatus, setAiStatus] = useState<{
    kind: "ok" | "not_configured" | "error";
    text: string;
  } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const completeness = useMemo(() => computeResumeCompleteness(resume), [resume]);

  const jdMatch = useMemo(() => {
    const rawJd = jobDesc.trim().toLowerCase();
    if (rawJd.length < 15) return null;
    const stop = new Set([
      "with",
      "that",
      "this",
      "from",
      "have",
      "will",
      "your",
      "team",
      "work",
      "experience",
      "skills",
      "years",
      "strong",
      "using",
      "about",
      "build",
    ]);
    const words = Array.from(
      new Set((rawJd.match(/[a-z][a-z0-9+#.-]{2,}/g) ?? []).filter((w) => !stop.has(w))),
    ).slice(0, 18);
    const resumeText = JSON.stringify(resume).toLowerCase();
    const matched = words.filter((w) => resumeText.includes(w));
    const missing = words.filter((w) => !resumeText.includes(w));
    return {
      pct: words.length > 0 ? Math.round((matched.length / words.length) * 100) : 0,
      matched,
      missing,
    };
  }, [jobDesc, resume]);

  function setField<K extends keyof typeof resume>(key: K, value: (typeof resume)[K]) {
    update((prev) => ({ ...prev, resume: { ...prev.resume, [key]: value } }));
  }

  function handleImportFromProfile() {
    update((prev) => ({
      ...prev,
      resume: {
        ...prev.resume,
        fullName: prev.resume.fullName || profile?.full_name || "",
        email: prev.resume.email || user?.email || "",
        educationCollege: prev.resume.educationCollege || profile?.institution || "",
        educationDegree:
          prev.resume.educationDegree ||
          [profile?.degree_program, profile?.major].filter(Boolean).join(" — "),
        educationYear:
          prev.resume.educationYear ||
          (profile?.graduation_year ? String(profile.graduation_year) : ""),
        educationGpa:
          prev.resume.educationGpa ||
          (cgpaSummary.cgpa != null ? `${cgpaSummary.cgpa.toFixed(2)}` : ""),
      },
    }));
    toast.success("Imported available profile & Academic Hub fields");
  }

  async function handleRunAiReview() {
    setAiBusy(true);
    setAiStatus(null);
    const res = await invokeAIAssistant({
      feature: "resume_ats_review",
      prompt: `Review this student resume for ATS clarity and impact:\n${JSON.stringify(resume)}\n\nJob Description:\n${jobDesc || "General Software Engineering Internship"}`,
    });
    if (res.status === "ok") {
      setAiStatus({ kind: "ok", text: res.content });
    } else {
      setAiStatus({ kind: res.status, text: res.message });
    }
    setAiBusy(false);
  }

  return (
    <div className="space-y-6">
      <div className="print:hidden space-y-4">
        <PageHeader
          title="Resume Builder"
          description="Edit your structured student resume, switch ATS-clean templates, check keyword coverage, and print or export to PDF."
          actions={
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={handleImportFromProfile}>
                Import Profile / GPA
              </Button>
              <Button type="button" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print / Export PDF
              </Button>
            </div>
          }
        />

        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/55 px-3.5 py-2.5 text-xs text-muted-foreground">
          <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            Resume drafts save locally in this browser. The readiness checklist is deterministic;
            optional AI ATS feedback uses the server-side Gemini Edge Function.
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Structured Editor + ATS Checklist */}
        <div className="space-y-5 xl:col-span-6 print:hidden">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle>Personal &amp; Education</CardTitle>
                <CardDescription>Choose a clean template and fill core details</CardDescription>
              </div>
              <div className="flex gap-1">
                {(["classic", "modern"] as const).map((tpl) => (
                  <Button
                    key={tpl}
                    type="button"
                    size="sm"
                    variant={resume.template === tpl ? "default" : "outline"}
                    onClick={() => setField("template", tpl)}
                    className="h-8 capitalize"
                  >
                    {tpl}
                  </Button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="res-name">Full Name</Label>
                  <Input
                    id="res-name"
                    name="res-name"
                    value={resume.fullName}
                    onChange={(e) => setField("fullName", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="res-email">Email</Label>
                  <Input
                    id="res-email"
                    name="res-email"
                    value={resume.email}
                    onChange={(e) => setField("email", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="res-phone">Phone</Label>
                  <Input
                    id="res-phone"
                    name="res-phone"
                    value={resume.phone}
                    onChange={(e) => setField("phone", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="res-loc">Location</Label>
                  <Input
                    id="res-loc"
                    name="res-loc"
                    value={resume.location}
                    onChange={(e) => setField("location", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="res-gh">GitHub URL</Label>
                  <Input
                    id="res-gh"
                    name="res-gh"
                    value={resume.github}
                    onChange={(e) => setField("github", e.target.value)}
                    placeholder="github.com/username"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="res-li">LinkedIn URL</Label>
                  <Input
                    id="res-li"
                    name="res-li"
                    value={resume.linkedin}
                    onChange={(e) => setField("linkedin", e.target.value)}
                    placeholder="linkedin.com/in/username"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="res-summary">Professional Summary</Label>
                <Textarea
                  id="res-summary"
                  name="res-summary"
                  value={resume.summary}
                  onChange={(e) => setField("summary", e.target.value)}
                  className="min-h-20"
                  placeholder="CS undergraduate building full-stack and systems software..."
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="res-deg">Degree &amp; Branch</Label>
                  <Input
                    id="res-deg"
                    name="res-deg"
                    value={resume.educationDegree}
                    onChange={(e) => setField("educationDegree", e.target.value)}
                    placeholder="B.Tech Computer Science"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="res-col">College / University</Label>
                  <Input
                    id="res-col"
                    name="res-col"
                    value={resume.educationCollege}
                    onChange={(e) => setField("educationCollege", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="res-yr">Graduation Year</Label>
                  <Input
                    id="res-yr"
                    name="res-yr"
                    value={resume.educationYear}
                    onChange={(e) => setField("educationYear", e.target.value)}
                    placeholder="2027"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="res-gpa">CGPA / GPA</Label>
                  <Input
                    id="res-gpa"
                    name="res-gpa"
                    value={resume.educationGpa}
                    onChange={(e) => setField("educationGpa", e.target.value)}
                    placeholder="8.65 / 10"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="res-skills">Skills (comma-separated)</Label>
                <Input
                  id="res-skills"
                  name="res-skills"
                  value={resume.skills}
                  onChange={(e) => setField("skills", e.target.value)}
                  placeholder="C++, C, TypeScript, React, SQL, Operating Systems"
                />
              </div>
            </CardContent>
          </Card>

          {/* Projects */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle>Projects</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setField("projects", [
                    ...resume.projects,
                    { id: `proj-${Date.now()}`, name: "", tech: "", link: "", bullets: "" },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Project
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {resume.projects.length === 0 ? (
                <p className="text-xs text-muted-foreground">No projects added yet.</p>
              ) : (
                resume.projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">
                        Project {idx + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove project ${idx + 1}`}
                        onClick={() =>
                          setField(
                            "projects",
                            resume.projects.filter((p) => p.id !== proj.id),
                          )
                        }
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Input
                        id={`proj-name-${proj.id}`}
                        name={`proj-name-${proj.id}`}
                        placeholder="Project name"
                        value={proj.name}
                        onChange={(e) =>
                          setField(
                            "projects",
                            resume.projects.map((p) =>
                              p.id === proj.id ? { ...p, name: e.target.value } : p,
                            ),
                          )
                        }
                      />
                      <Input
                        id={`proj-tech-${proj.id}`}
                        name={`proj-tech-${proj.id}`}
                        placeholder="Tech stack"
                        value={proj.tech}
                        onChange={(e) =>
                          setField(
                            "projects",
                            resume.projects.map((p) =>
                              p.id === proj.id ? { ...p, tech: e.target.value } : p,
                            ),
                          )
                        }
                      />
                    </div>
                    <Textarea
                      id={`proj-bullets-${proj.id}`}
                      name={`proj-bullets-${proj.id}`}
                      placeholder="Key achievement bullets (one per line, include metrics)..."
                      value={proj.bullets}
                      className="min-h-16"
                      onChange={(e) =>
                        setField(
                          "projects",
                          resume.projects.map((p) =>
                            p.id === proj.id ? { ...p, bullets: e.target.value } : p,
                          ),
                        )
                      }
                    />
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Deterministic ATS Checklist + JD Match */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Deterministic ATS Checklist</CardTitle>
                <Badge variant="teal">{completeness.score}%</Badge>
              </div>
              <Progress
                value={completeness.score}
                variant="teal"
                label="Resume completeness"
                className="mt-2"
              />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2">
                {completeness.checks.map((c) => (
                  <div key={c.label} className="flex items-center gap-2 text-xs">
                    {c.passed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal" aria-hidden="true" />
                    ) : (
                      <Circle
                        className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                    <span className={c.passed ? "text-foreground" : "text-muted-foreground"}>
                      {c.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                <Label htmlFor="res-jd">Optional Job Description Keyword Check</Label>
                <Textarea
                  id="res-jd"
                  name="res-jd"
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                  placeholder="Paste a job description to compare keyword overlap..."
                  className="min-h-20"
                />
                {jdMatch && (
                  <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-3 text-xs">
                    <p className="font-semibold text-foreground">
                      Keyword overlap: {jdMatch.pct}% ({jdMatch.matched.length}/
                      {jdMatch.matched.length + jdMatch.missing.length})
                    </p>
                    {jdMatch.missing.length > 0 && (
                      <p className="text-muted-foreground">
                        Missing keywords: {jdMatch.missing.slice(0, 8).join(", ")}
                      </p>
                    )}
                  </div>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleRunAiReview()}
                  disabled={aiBusy}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {aiBusy ? "Contacting Gemini..." : "Run Optional AI ATS Review"}
                </Button>

                {aiStatus && (
                  <Alert variant={aiStatus.kind === "ok" ? "success" : "warning"}>
                    <p className="text-xs whitespace-pre-wrap">{aiStatus.text}</p>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Printable Resume Preview */}
        <div className="xl:col-span-6">
          <div className="rounded-2xl border border-border bg-white p-7 text-slate-900 shadow-sm xl:sticky xl:top-24 print:border-0 print:p-0 print:shadow-none">
            <div
              className={cn(
                resume.template === "modern"
                  ? "border-l-4 border-[#5267E8] pl-4"
                  : "text-center border-b border-slate-200 pb-4",
              )}
            >
              <h2 className="font-display text-2xl font-bold text-[#111B35]">
                {resume.fullName || "Your Full Name"}
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                {[resume.email, resume.phone, resume.location, resume.github, resume.linkedin]
                  .filter(Boolean)
                  .join(" · ") || "email@university.edu · github.com/username"}
              </p>
            </div>

            {resume.summary && (
              <section className="mt-4 space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5267E8]">
                  Summary
                </h3>
                <p className="text-xs leading-relaxed text-slate-700">{resume.summary}</p>
              </section>
            )}

            <section className="mt-4 space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5267E8]">
                Education
              </h3>
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold text-slate-900">
                    {resume.educationDegree || "Degree & Branch"}
                  </p>
                  <p className="text-slate-600">{resume.educationCollege || "University Name"}</p>
                </div>
                <div className="text-right text-slate-600">
                  {resume.educationYear && <p>{resume.educationYear}</p>}
                  {resume.educationGpa && <p>GPA: {resume.educationGpa}</p>}
                </div>
              </div>
            </section>

            {resume.skills.trim() && (
              <section className="mt-4 space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5267E8]">
                  Skills
                </h3>
                <p className="text-xs leading-relaxed text-slate-700">{resume.skills}</p>
              </section>
            )}

            {resume.projects.some((p) => p.name.trim()) && (
              <section className="mt-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5267E8]">
                  Projects
                </h3>
                {resume.projects
                  .filter((p) => p.name.trim())
                  .map((proj) => (
                    <div key={proj.id} className="space-y-1 text-xs">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-semibold text-slate-900">{proj.name}</p>
                        {proj.tech && <p className="text-[11px] text-slate-500">{proj.tech}</p>}
                      </div>
                      {proj.bullets.trim() && (
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                          {proj.bullets
                            .split("\n")
                            .map((line) => line.trim())
                            .filter(Boolean)
                            .map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                        </ul>
                      )}
                    </div>
                  ))}
              </section>
            )}

            {!resume.fullName && !resume.summary && resume.projects.length === 0 && (
              <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
                <FileText className="h-6 w-6 text-slate-400" />
                <p className="mt-2 text-xs text-slate-500">
                  Start typing on the left to watch your clean ATS-ready resume build live.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
