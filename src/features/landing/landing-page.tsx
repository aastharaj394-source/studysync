import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  FileText,
  FolderOpen,
  GraduationCap,
  Layers,
  Lock,
  MessageSquareCode,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import heroStudentImage from "@/assets/hero-student.jpg";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandMark } from "@/components/shared/brand-mark";
import { MotivationalQuoteCard } from "@/components/shared/motivational-quote-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const FEATURE_OVERVIEW = [
  {
    icon: BookOpen,
    title: "Academic Hub",
    description:
      "Unify semesters, courses, assignments, exams, SGPA/CGPA calculations, and future attendance tracking in one calm view.",
    tone: "bg-primary/10 text-primary",
    to: "/academics",
  },
  {
    icon: Sparkles,
    title: "AI Learning Hub",
    description:
      "Provider-independent AI architecture (Google Gemini first) built for honest, secure server-side study guidance.",
    tone: "bg-lavender/12 text-lavender",
    to: "/ai",
  },
  {
    icon: Compass,
    title: "CareerSync",
    description:
      "Discover paths, follow Year 1–4 roadmaps, identify real skill gaps, and plan portfolio projects that stand out.",
    tone: "bg-teal/12 text-teal",
    to: "/career",
  },
  {
    icon: FileText,
    title: "Resume & Interviews",
    description:
      "Prepared slots for ATS-aware resume building, JD matching, technical & HR drills, and coding prep.",
    tone: "bg-primary/10 text-primary",
    to: "/resume",
  },
  {
    icon: Briefcase,
    title: "Placement Tracker",
    description:
      "Track internship and job applications cleanly with transparent placement readiness progress metrics.",
    tone: "bg-teal/12 text-teal",
    to: "/placements",
  },
  {
    icon: Target,
    title: "My Journey",
    description:
      "Bridge daily study habits with long-term goals, milestones, vision boards, and thoughtful reflection.",
    tone: "bg-lavender/12 text-lavender",
    to: "/journey",
  },
] as const;

const ACADEMIC_HIGHLIGHTS = [
  "Course-linked assignments, labs, quizzes, and exam schedules",
  "Weighted SGPA and CGPA tracking built for university grading",
  "Upcoming deadline radar so finals never sneak up on you",
  "Designed to expand cleanly into attendance & academic analytics",
] as const;

const CAREER_STAGES = [
  { year: "Year 1", focus: "Explore fundamentals, habits & campus curiosity", progress: 100 },
  { year: "Year 2", focus: "Build core CS/domain depth & first real projects", progress: 72 },
  { year: "Year 3", focus: "Internships, DSA consistency & resume polish", progress: 48 },
  { year: "Final Year", focus: "Placement readiness, interviews & confident launch", progress: 22 },
] as const;

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky Glass Navigation */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandMark subtitle="Student Life Organiser" />
          </Link>

          <nav
            aria-label="Landing page sections"
            className="hidden items-center gap-6 text-sm font-medium text-muted-foreground lg:flex"
          >
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#academics" className="transition-colors hover:text-foreground">
              Academics
            </a>
            <a href="#career" className="transition-colors hover:text-foreground">
              Career
            </a>
            <a href="#ai" className="transition-colors hover:text-foreground">
              AI Hub
            </a>
            <a href="#goals" className="transition-colors hover:text-foreground">
              Goals
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle className="hidden sm:inline-flex" />
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
              <Link to="/login">Sign In</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/signup">
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden studysync-hero-surface border-b border-border/60">
          <div className="pointer-events-none absolute inset-0 studysync-grid-pattern opacity-45 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
            {/* Hero Copy */}
            <div className="space-y-7 lg:col-span-6">
              <div className="inline-flex flex-wrap items-center gap-2">
                <Badge variant="lavender">
                  <Sparkles className="h-3 w-3" />
                  StudySync · Student Life Organiser
                </Badge>
                <Badge variant="teal">Phase 2 · Auth &amp; Setup</Badge>
              </div>

              <div className="space-y-4">
                <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
                  Your Academic Life,{" "}
                  <span className="studysync-gradient-text">Finally in Sync.</span>
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Plan smarter. Learn better. Build your skills. Prepare for your dream career.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button size="lg" asChild>
                  <Link to="/signup">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <a href="#features">Explore Features</a>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-muted-foreground sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal" />
                  Built for college life
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Privacy-first architecture
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-lavender" />
                  Light &amp; Dark modes
                </span>
              </div>

              <div className="sm:hidden pt-1">
                <ThemeToggle />
              </div>
            </div>

            {/* Hero Editorial Photograph */}
            <div className="relative lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-primary/20 via-lavender/18 to-teal/15 blur-2xl"
              />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-border/80 bg-card p-2 shadow-2xl shadow-brand-navy/10 dark:shadow-black/40">
                <div className="overflow-hidden rounded-[1.25rem]">
                  <img
                    src={heroStudentImage}
                    alt="Focused college student studying at a sunlit desk with a laptop, textbooks, open notebook, and ceramic mug"
                    className="aspect-[4/3] w-full object-cover object-center"
                    loading="eager"
                  />
                </div>
              </div>

              {/* Subtle Floating Preview Badges */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-0 sm:block">
                <div className="rounded-2xl border border-border bg-card/95 p-3.5 shadow-lg backdrop-blur-md sm:absolute sm:-left-6 sm:bottom-8 sm:w-52">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal/15 text-teal">
                      <TrendingUp className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground">Weekly Focus</p>
                      <p className="font-mono text-sm font-bold text-foreground">
                        24.5 hrs (Sample)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card/95 p-3.5 shadow-lg backdrop-blur-md sm:absolute sm:-right-4 sm:top-8 sm:w-52">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lavender/15 text-lavender">
                      <GraduationCap className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground">Academic Sync</p>
                      <p className="font-mono text-sm font-bold text-foreground">
                        8.84 GPA (Sample)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Motivational Quote */}
        <section
          aria-label="Daily motivational quote"
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12"
        >
          <MotivationalQuoteCard variant="banner" />
        </section>

        {/* Feature Overview */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="default">Unified Platform</Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Everything a student needs, connected in one rhythm
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              No more scattering lecture notes, spreadsheets, job links, and goals across six
              disconnected apps. Every module links cleanly inside one workspace.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_OVERVIEW.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.title}
                  to={feature.to}
                  className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl"
                >
                  <Card className="h-full studysync-card-hover group-hover:border-primary/40">
                    <CardHeader>
                      <div
                        className={`mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl ${feature.tone}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <CardTitle className="flex items-center justify-between gap-2 text-lg">
                        <span>{feature.title}</span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                      </CardTitle>
                      <CardDescription className="text-sm leading-relaxed">
                        {feature.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Academic Organisation Section */}
        <section id="academics" className="border-y border-border/70 bg-card/50 py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-5 lg:col-span-6">
              <Badge variant="default">Academic Organisation</Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Stay ahead of every syllabus, assignment, and exam
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Replace frantic finals-week catch-up with clear semester structure. Track courses,
                prioritize upcoming deliverables, and watch your GPA trajectory with calm precision.
              </p>
              <ul className="space-y-3 pt-1">
                {ACADEMIC_HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Button variant="outline" asChild className="mt-2">
                <Link to="/academics">
                  Explore Academic Hub
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="lg:col-span-6">
              <Card className="overflow-hidden border-border/90 shadow-xl shadow-brand-navy/5 dark:shadow-black/30">
                <CardHeader className="border-b border-border/70 bg-muted/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Semester Overview</CardTitle>
                      <CardDescription>Sample interface preview — not live data</CardDescription>
                    </div>
                    <Badge variant="teal">Sample</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-6">
                  {[
                    {
                      code: "CS-301",
                      name: "Data Structures & Algorithms",
                      pct: 84,
                      tone: "royal" as const,
                    },
                    {
                      code: "CS-304",
                      name: "Database Management Systems",
                      pct: 76,
                      tone: "teal" as const,
                    },
                    {
                      code: "CS-309",
                      name: "Operating Systems",
                      pct: 68,
                      tone: "lavender" as const,
                    },
                    {
                      code: "MA-204",
                      name: "Probability & Statistics",
                      pct: 91,
                      tone: "royal" as const,
                    },
                  ].map((course) => (
                    <div key={course.code} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-xs font-semibold text-primary">
                            {course.code}
                          </span>
                          <span className="truncate font-medium text-foreground">
                            {course.name}
                          </span>
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">
                          {course.pct}%
                        </span>
                      </div>
                      <Progress value={course.pct} variant={course.tone} label={course.name} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Career Development Section */}
        <section id="career" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <div className="grid gap-3 sm:grid-cols-2">
                {CAREER_STAGES.map((stage) => (
                  <Card key={stage.year} className="studysync-card-hover">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <Badge variant={stage.progress === 100 ? "teal" : "default"}>
                          {stage.year}
                        </Badge>
                        <span className="font-mono text-xs text-muted-foreground">
                          {stage.progress}%
                        </span>
                      </div>
                      <CardDescription className="pt-2 text-xs leading-relaxed text-foreground">
                        {stage.focus}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Progress
                        value={stage.progress}
                        variant={stage.progress >= 70 ? "teal" : "royal"}
                        label={`${stage.year} sample roadmap`}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
              <p className="mt-3 text-center text-xs text-muted-foreground lg:text-left">
                Illustration uses sample progress values. Personalised Year 1–4 roadmaps unlock in
                CareerSync.
              </p>
            </div>

            <div className="order-1 space-y-5 lg:order-2 lg:col-span-6">
              <Badge variant="teal">Career Development</Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Turn college years into clear, placement-ready momentum
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Start early without feeling overwhelmed. CareerSync connects what you study in class
                with real role requirements, resume readiness, interview practice, and internship
                tracking.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button variant="outline" size="sm" asChild>
                  <Link to="/career">
                    <Compass className="h-3.5 w-3.5 text-teal" />
                    CareerSync
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/resume">
                    <FileText className="h-3.5 w-3.5 text-lavender" />
                    Resume Builder
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/interviews">
                    <MessageSquareCode className="h-3.5 w-3.5 text-primary" />
                    Interview Prep
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/placements">
                    <Briefcase className="h-3.5 w-3.5 text-teal" />
                    Placements
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* AI-Powered Learning Section */}
        <section
          id="ai"
          className="relative overflow-hidden border-y border-border/70 bg-brand-navy text-white py-16 sm:py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_25rem_at_15%_10%,rgba(37,99,235,0.28),transparent_65%),radial-gradient(45rem_24rem_at_85%_85%,rgba(124,108,246,0.26),transparent_65%),radial-gradient(35rem_20rem_at_55%_45%,rgba(20,184,166,0.12),transparent_70%)]"
          />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-5 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                <Sparkles className="h-3.5 w-3.5 text-[#A59BFF]" />
                AI Learning Hub · Planned for Phase 7
              </div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Real, secure AI guidance — never gimmicks or fake responses
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                StudySync&apos;s AI layer runs strictly server-side through Supabase Edge Functions,
                starting with the Google Gemini API behind a provider-independent interface. Your
                API keys never touch the browser.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button variant="lavender" asChild>
                  <Link to="/ai">
                    Inspect AI Hub Plan
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="border-white/20 bg-white/5 text-white hover:bg-white/12 hover:text-white"
                  asChild
                >
                  <Link to="/resources">
                    <FolderOpen className="h-4 w-4" />
                    Document Vault Plan
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              {[
                {
                  icon: Lock,
                  title: "Server-Side Secrets Only",
                  text: "Gemini API keys live exclusively in Supabase Edge Function secrets with JWT verification.",
                },
                {
                  icon: Layers,
                  title: "Provider-Independent",
                  text: "Clean adapter contract lets StudySync switch AI providers without rewriting the frontend.",
                },
                {
                  icon: Sparkles,
                  title: "Study Plans & Quizzes",
                  text: "Built to evolve into adaptive study planners, notes-to-quiz generation, and Study DNA.",
                },
                {
                  icon: ShieldCheck,
                  title: "Rate-Limited & Honest",
                  text: "Real usage logging and transparent error states—no fabricated AI outputs ever.",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-white/12 bg-white/6 p-5 backdrop-blur-sm"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#5EEAD4]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3 font-display text-base font-semibold text-white">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{card.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Motivational Goals Section */}
        <section id="goals" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="lavender">My Journey</Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Connect today&apos;s checklist to your biggest dreams
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Grades and applications matter most when they serve a direction you actually care
              about. Break long-term ambitions into calm, repeatable daily wins.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                label: "Daily Goals",
                title: "Small promises you keep",
                desc: "Pair two high-focus tasks with a steady study rhythm that survives busy lecture weeks.",
                value: 75,
                tone: "teal" as const,
              },
              {
                label: "Milestones",
                title: "Measurable skill growth",
                desc: "Track semester targets, certifications, and project launches in one visual timeline.",
                value: 58,
                tone: "royal" as const,
              },
              {
                label: "Vision Board",
                title: "Long-term clarity",
                desc: "Preserved post-MVP space for dreams, reflection prompts, and motivational coaching.",
                value: 40,
                tone: "lavender" as const,
              },
            ].map((goal) => (
              <Card key={goal.label} className="studysync-card-hover">
                <CardHeader>
                  <Badge variant={goal.tone === "royal" ? "default" : goal.tone} className="w-fit">
                    {goal.label}
                  </Badge>
                  <CardTitle className="pt-2 text-lg">{goal.title}</CardTitle>
                  <CardDescription className="leading-relaxed">{goal.desc}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Sample progress</span>
                    <span className="font-mono">{goal.value}%</span>
                  </div>
                  <Progress value={goal.value} variant={goal.tone} label={goal.title} />
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Closing CTA Card */}
          <div className="mt-14 overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-card to-lavender/12 p-8 text-center shadow-sm sm:p-12">
            <h2 className="font-display mx-auto max-w-2xl text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              Explore the StudySync workspace preview
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Tour the full dashboard UI, navigation shell, light/dark modes, and module roadmap.
              Live accounts and Supabase sync begin in Phase 2.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" asChild>
                <Link to="/signup">
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/login">Sign In</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="space-y-3 md:col-span-2">
              <BrandMark subtitle="Your Student Life Organiser" />
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                A calm, modern student platform unifying academics, skill building, career roadmaps,
                placements, and long-term goals.
              </p>
              <p className="text-xs text-muted-foreground">
                Status: Phase 2 local Auth UI, onboarding, settings &amp; route guards ready;
                database migrations await Supabase MCP reconnection.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-sm font-semibold text-foreground">Workspace</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="/dashboard" className="hover:text-foreground transition-colors">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/academics" className="hover:text-foreground transition-colors">
                    Academic Hub
                  </Link>
                </li>
                <li>
                  <Link to="/ai" className="hover:text-foreground transition-colors">
                    AI Learning Hub
                  </Link>
                </li>
                <li>
                  <Link to="/journey" className="hover:text-foreground transition-colors">
                    My Journey
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-sm font-semibold text-foreground">Career Suite</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="/career" className="hover:text-foreground transition-colors">
                    CareerSync
                  </Link>
                </li>
                <li>
                  <Link to="/resume" className="hover:text-foreground transition-colors">
                    Resume Builder
                  </Link>
                </li>
                <li>
                  <Link to="/interviews" className="hover:text-foreground transition-colors">
                    Interview Preparation
                  </Link>
                </li>
                <li>
                  <Link to="/placements" className="hover:text-foreground transition-colors">
                    Placement Tracker
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
            <p>
              &copy; {new Date().getFullYear()} StudySync. Built with React, TypeScript, Tailwind
              &amp; Supabase.
            </p>
            <div className="flex items-center gap-4">
              <Link to="/resources" className="hover:text-foreground transition-colors">
                Resources
              </Link>
              <Link to="/settings" className="hover:text-foreground transition-colors">
                Settings
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
