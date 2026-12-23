import { useMemo, useState, type FormEvent } from "react";
import { Briefcase, Download, ExternalLink, HardDrive, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAcademicHub } from "@/features/academic-hub/hooks/use-academic-hub";
import { INTERVIEW_QUESTIONS } from "@/features/career/data/career-data";
import {
  computeResumeCompleteness,
  useCareerWorkspace,
} from "@/features/career/services/career-storage";
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
  type PlacementApplication,
} from "@/features/career/types";
import { SUBJECT_META_REGISTRY } from "@/features/study-materials/data";
import { useStudyProgress } from "@/features/study-materials/hooks/use-study-progress";
import { EmptyState, PageHeader } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

const STATUS_LABEL: Record<ApplicationStatus, string> = {
  wishlist: "Wishlist",
  applied: "Applied",
  assessment: "OA / Test",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
};

const SELECT_CLASS =
  "flex h-10 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground cursor-pointer";

export function PlacementTrackerPage() {
  const { data, update } = useCareerWorkspace();
  const { getSubjectSummary } = useStudyProgress();
  const { overview } = useAcademicHub();

  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "all">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PlacementApplication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlacementApplication | null>(null);

  // Transparent readiness calculation from REAL workspace signals only
  const readiness = useMemo(() => {
    const totalMat = SUBJECT_META_REGISTRY.reduce((s, m) => s + m.topicCount, 0);
    const doneMat = SUBJECT_META_REGISTRY.reduce(
      (s, m) => s + getSubjectSummary(m.slug, m.topicCount).completedCount,
      0,
    );
    const materialsPct = totalMat > 0 ? Math.round((doneMat / totalMat) * 100) : 0;
    const resumePct = computeResumeCompleteness(data.resume).score;
    const interviewConf = INTERVIEW_QUESTIONS.filter((q) => {
      const r = data.interviewConfidence[q.id];
      return r === "confident" || r === "mastered";
    }).length;
    const interviewPct = Math.round((interviewConf / INTERVIEW_QUESTIONS.length) * 100);
    const attendancePct = overview.overallAttendancePct ?? 0;
    const overall = Math.round((materialsPct + resumePct + interviewPct + attendancePct) / 4);

    return { overall, materialsPct, resumePct, interviewPct, attendancePct };
  }, [data.resume, data.interviewConfidence, getSubjectSummary, overview.overallAttendancePct]);

  const filtered = useMemo(
    () =>
      data.applications.filter((app) =>
        statusFilter === "all" ? true : app.status === statusFilter,
      ),
    [data.applications, statusFilter],
  );

  function exportCsv() {
    const headers = ["Company", "Role", "Type", "Status", "Location", "Applied", "FollowUp", "URL"];
    const rows = data.applications.map((a) =>
      [
        a.company,
        a.role,
        a.job_type,
        a.status,
        a.location,
        a.applied_date ?? "",
        a.follow_up_date ?? "",
        a.url,
      ]
        .map((val) => `"${String(val).replaceAll('"', '""')}"`)
        .join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "studysync-applications.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Tracker"
        description="Track your real internship and full-time applications alongside a transparent readiness score derived from your actual StudySync progress."
        actions={
          <div className="flex flex-wrap gap-2">
            {data.applications.length > 0 && (
              <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export CSV
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Application
            </Button>
          </div>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/55 px-3.5 py-2.5 text-xs text-muted-foreground">
        <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Applications are stored locally in this browser with zero pre-populated fake job listings.
        </span>
      </div>

      {/* Transparent Readiness Breakdown */}
      <Card className="studysync-card-surface">
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Transparent Placement Readiness (equal-weighted from real activity)
              </p>
              <p className="mt-0.5 font-mono text-2xl font-bold text-foreground">
                {readiness.overall}%
              </p>
            </div>
            <Badge variant="outline">{data.applications.length} tracked applications</Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Study Materials", val: readiness.materialsPct, tone: "royal" as const },
              { label: "Resume Completeness", val: readiness.resumePct, tone: "lavender" as const },
              { label: "Interview Confidence", val: readiness.interviewPct, tone: "teal" as const },
              { label: "Attendance Health", val: readiness.attendancePct, tone: "teal" as const },
            ].map((item) => (
              <div key={item.label} className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-mono font-semibold text-foreground">{item.val}%</span>
                </div>
                <Progress value={item.val} variant={item.tone} label={item.label} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pipeline Filters */}
      <div className="flex flex-wrap gap-1.5">
        <Button
          type="button"
          size="sm"
          variant={statusFilter === "all" ? "default" : "outline"}
          onClick={() => setStatusFilter("all")}
        >
          All ({data.applications.length})
        </Button>
        {APPLICATION_STATUSES.map((st) => {
          const count = data.applications.filter((a) => a.status === st).length;
          return (
            <Button
              key={st}
              type="button"
              size="sm"
              variant={statusFilter === st ? "default" : "outline"}
              onClick={() => setStatusFilter(st)}
            >
              {STATUS_LABEL[st]} ({count})
            </Button>
          );
        })}
      </div>

      {/* Applications List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-5 w-5" aria-hidden="true" />}
          title="No applications in this stage"
          description="Add real internships or full-time roles you are applying to — StudySync never inserts fake job listings."
          action={
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add First Application
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <Card key={app.id}>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant={
                        app.status === "offer"
                          ? "teal"
                          : app.status === "rejected"
                            ? "destructive"
                            : "default"
                      }
                    >
                      {STATUS_LABEL[app.status]}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                      {app.job_type.replace("_", " ")}
                    </Badge>
                    {app.location && (
                      <span className="text-xs text-muted-foreground">{app.location}</span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-foreground">
                    {app.role} — {app.company}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {app.applied_date ? `Applied ${app.applied_date}` : "Not applied yet"}
                    {app.follow_up_date ? ` · Follow up ${app.follow_up_date}` : ""}
                  </p>
                  {app.notes && <p className="text-xs text-muted-foreground">{app.notes}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {app.url && /^https?:\/\//i.test(app.url) && (
                    <Button variant="ghost" size="icon" asChild className="h-8 w-8">
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${app.company} posting`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${app.company} application`}
                    onClick={() => {
                      setEditing(app);
                      setDialogOpen(true);
                    }}
                    className="h-8 w-8"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${app.company} application`}
                    onClick={() => setDeleteTarget(app)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editing ? "Edit Application" : "Add Application"}
        description="Track real roles you apply to across your placement pipeline."
      >
        <ApplicationForm
          key={editing?.id ?? `new-${dialogOpen}`}
          editing={editing}
          onCancel={() => setDialogOpen(false)}
          onSave={(item) => {
            update((prev) => ({
              ...prev,
              applications: [item, ...prev.applications.filter((a) => a.id !== item.id)],
            }));
            toast.success(editing ? "Application updated" : "Application added");
            setDialogOpen(false);
          }}
        />
      </Dialog>

      {/* Delete Confirm */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete "${deleteTarget?.company ?? ""}" application?`}
        description="This removes the application from your local tracker."
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (!deleteTarget) return;
                update((prev) => ({
                  ...prev,
                  applications: prev.applications.filter((a) => a.id !== deleteTarget.id),
                }));
                toast.success("Application deleted");
                setDeleteTarget(null);
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
      </Dialog>
    </div>
  );
}

function ApplicationForm({
  editing,
  onSave,
  onCancel,
}: {
  editing: PlacementApplication | null;
  onSave: (item: PlacementApplication) => void;
  onCancel: () => void;
}) {
  const [company, setCompany] = useState(editing?.company ?? "");
  const [role, setRole] = useState(editing?.role ?? "");
  const [location, setLocation] = useState(editing?.location ?? "");
  const [jobType, setJobType] = useState<"internship" | "full_time">(
    editing?.job_type ?? "internship",
  );
  const [status, setStatus] = useState<ApplicationStatus>(editing?.status ?? "wishlist");
  const [appliedDate, setAppliedDate] = useState(editing?.applied_date ?? "");
  const [followUpDate, setFollowUpDate] = useState(editing?.follow_up_date ?? "");
  const [url, setUrl] = useState(editing?.url ?? "");
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      setError("Company and role are required.");
      return;
    }
    onSave({
      id: editing?.id ?? `app-${Date.now()}`,
      company: company.trim(),
      role: role.trim(),
      location: location.trim(),
      job_type: jobType,
      status,
      applied_date: appliedDate || null,
      follow_up_date: followUpDate || null,
      url: url.trim(),
      notes: notes.trim(),
      updated_at: new Date().toISOString(),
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
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="app-company">Company</Label>
          <Input
            id="app-company"
            name="app-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="app-role">Role</Label>
          <Input
            id="app-role"
            name="app-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="SDE Intern"
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="app-type">Type</Label>
          <select
            id="app-type"
            name="app-type"
            value={jobType}
            onChange={(e) => setJobType(e.target.value as "internship" | "full_time")}
            className={SELECT_CLASS}
          >
            <option value="internship">Internship</option>
            <option value="full_time">Full Time</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="app-status">Status</Label>
          <select
            id="app-status"
            name="app-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
            className={SELECT_CLASS}
          >
            {APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {STATUS_LABEL[st]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="app-loc">Location</Label>
          <Input
            id="app-loc"
            name="app-loc"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Bengaluru / Remote"
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="app-applied">Applied Date</Label>
          <Input
            id="app-applied"
            name="app-applied"
            type="date"
            value={appliedDate}
            onChange={(e) => setAppliedDate(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="app-follow">Follow-up Date</Label>
          <Input
            id="app-follow"
            name="app-follow"
            type="date"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="app-url">Job Link (optional)</Label>
        <Input
          id="app-url"
          name="app-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://..."
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="app-notes">Notes</Label>
        <Textarea
          id="app-notes"
          name="app-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="min-h-16"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{editing ? "Save Changes" : "Add Application"}</Button>
      </div>
    </form>
  );
}
