import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FileText,
  GraduationCap,
  Layers,
  Lock,
  MessageSquareCode,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandMark } from "@/components/shared/brand-mark";
import { MotivationalQuoteCard } from "@/components/shared/motivational-quote-card";
import {
  AllIzzWellCutout,
  FloralCorner,
  LotusBlossom,
  LotusDivider,
  QuoteCollageSection,
  VintageSunburst,
} from "@/components/shared/retro-motifs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const HERO_POSTER_SRC = "/images/studysync-references/reference-05-all-is-well-hero.jpg";

const MODULE_SHOWCASE = [
  {
    icon: Layers,
    title: "Study Materials",
    tag: "5 Subjects · 66 Topics",
    edition: "Issue 01",
    description:
      "Structured beginner-friendly notes for DSA, OOPD, OS, C, and C++ with copyable code and free attributed links.",
    cardClass: "bg-[#25216B] text-[#FFF9EA] border-[#25216B] shadow-[5px_5px_0_#FFCC32]",
    descClass: "text-[#EAE6FF]",
    iconWrap: "bg-[#FFCC32] text-[#25216B]",
    badgeClass: "border-[#FFCC32]/50 bg-[#FFCC32]/15 text-[#FFCC32]",
    ctaClass: "text-[#FFCC32]",
    to: "/resources",
    span: "lg:col-span-7",
    tilt: "",
  },
  {
    icon: BookOpen,
    title: "Academic Hub",
    tag: "SGPA · Attendance",
    edition: "Issue 02",
    description:
      "Semesters, courses, safe-skip attendance math, assessments, and interactive GPA trend charts.",
    cardClass:
      "retro-newsprint text-[#25216B] dark:text-[#FFF5DB] border-[#701C39]/45 shadow-[5px_5px_0_#701C39]",
    descClass: "text-[#5C463B] dark:text-[#E5D2B5]",
    iconWrap: "bg-[#701C39] text-[#FFF2CC]",
    badgeClass:
      "border-[#701C39]/35 bg-white/75 dark:bg-black/25 text-[#701C39] dark:text-[#FFD454]",
    ctaClass: "text-[#701C39] dark:text-[#FFCC32]",
    to: "/academics",
    span: "lg:col-span-5",
    tilt: "lg:mt-4",
  },
  {
    icon: Sparkles,
    title: "AI Learning Hub",
    tag: "Gemini Edge Ready",
    edition: "Issue 03",
    description:
      "Server-side AI assistant & Notes-to-Quiz paired with live deterministic Adaptive Planner, Study DNA, and Risk Alerts.",
    cardClass:
      "bg-[#FDE4EF] dark:bg-[#3A192C] text-[#55142B] dark:text-[#FFE3EC] border-[#E72B78]/45 shadow-[5px_5px_0_#25216B]",
    descClass: "text-[#701C39]/90 dark:text-[#F5C6D8]",
    iconWrap: "bg-[#E72B78] text-white",
    badgeClass:
      "border-[#E72B78]/40 bg-white/80 dark:bg-black/25 text-[#8F1448] dark:text-[#FFD2E5]",
    ctaClass: "text-[#8F1448] dark:text-[#FF8BB8]",
    to: "/ai",
    span: "lg:col-span-5",
    tilt: "",
  },
  {
    icon: Compass,
    title: "CareerSync & Placements",
    tag: "Year 1–4 Roadmaps",
    edition: "Issue 04",
    description:
      "Explore CS career tracks, measure real skill gaps, and track genuine internship and job applications cleanly.",
    cardClass: "bg-[#28654A] text-[#FFF9EA] border-[#1B4B35] shadow-[5px_5px_0_#FFCC32]",
    descClass: "text-[#E1F3E9]",
    iconWrap: "bg-[#FFF2CC] text-[#1B4B35]",
    badgeClass: "border-[#FFF2CC]/45 bg-[#FFF2CC]/15 text-[#FFF2CC]",
    ctaClass: "text-[#FFCC32]",
    to: "/career",
    span: "lg:col-span-7",
    tilt: "",
  },
  {
    icon: FileText,
    title: "Resume Builder",
    tag: "Print / PDF Export",
    edition: "Issue 05",
    description: "Classic & modern ATS-clean templates, profile import, and keyword checks.",
    cardClass: "bg-card text-foreground border-border-strong shadow-[4px_4px_0_#701C39]",
    descClass: "text-muted-foreground",
    iconWrap: "bg-[#25216B]/10 text-[#25216B] dark:bg-[#FFCC32]/15 dark:text-[#FFCC32]",
    badgeClass: "border-border-strong bg-muted text-foreground",
    ctaClass: "text-primary",
    to: "/resume",
    span: "lg:col-span-4",
    tilt: "",
  },
  {
    icon: MessageSquareCode,
    title: "Interview Prep",
    tag: "4 Core Pillars",
    edition: "Issue 06",
    description:
      "Technical, coding, HR STAR stories, and aptitude practice with confidence ratings.",
    cardClass: "bg-card text-foreground border-border-strong shadow-[4px_4px_0_#25216B]",
    descClass: "text-muted-foreground",
    iconWrap: "bg-[#E72B78]/12 text-[#8F1448] dark:bg-[#E72B78]/20 dark:text-[#FF8BB8]",
    badgeClass: "border-border-strong bg-muted text-foreground",
    ctaClass: "text-primary",
    to: "/interviews",
    span: "lg:col-span-4",
    tilt: "",
  },
  {
    icon: Target,
    title: "My Journey",
    tag: "Goals & Streaks",
    edition: "Issue 07",
    description:
      "Personal milestones, timezone-safe check-in streaks, focus rooms, and real timeline.",
    cardClass: "bg-card text-foreground border-border-strong shadow-[4px_4px_0_#28654A]",
    descClass: "text-muted-foreground",
    iconWrap: "bg-[#28654A]/12 text-[#1B4B35] dark:bg-[#6ED9A5]/15 dark:text-[#6ED9A5]",
    badgeClass: "border-border-strong bg-muted text-foreground",
    ctaClass: "text-primary",
    to: "/journey",
    span: "lg:col-span-4",
    tilt: "",
  },
] as const;

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Set up your semester",
    detail: "Add courses, attendance minimums, exams, and your target career track in minutes.",
    accent: "bg-[#701C39] text-[#FFF2CC]",
    border: "border-[#701C39]/45",
  },
  {
    step: "02",
    title: "Learn & track daily",
    detail: "Read structured free CS notes, log lectures, and keep real streaks without burnout.",
    accent: "bg-[#FFCC32] text-[#25216B]",
    border: "border-[#25216B]/45",
  },
  {
    step: "03",
    title: "Launch with proof",
    detail:
      "Convert completed work into a clean resume, interview readiness, and application tracking.",
    accent: "bg-[#28654A] text-[#FFF2CC]",
    border: "border-[#28654A]/45",
  },
] as const;

const CAREER_ROADMAP_PREVIEW = [
  { year: "Year 1", focus: "C basics, Big-O, study habits & campus curiosity", progress: 100 },
  { year: "Year 2", focus: "DSA depth, OOPD patterns & first portfolio apps", progress: 72 },
  { year: "Year 3", focus: "OS internals, internships & tailored resume polish", progress: 48 },
  {
    year: "Final Year",
    focus: "Interviews, placements & confident graduation launch",
    progress: 24,
  },
] as const;

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground retro-paper-grain">
      {/* Signature Block-Print Top Ribbon */}
      <div className="print-band" aria-hidden="true" />

      {/* Expressive Retro Editorial Header */}
      <header className="sticky top-0 z-40 border-b-2 border-[#701C39]/25 bg-background/94 backdrop-blur-md dark:border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandMark />
          </Link>

          <nav
            aria-label="Landing page sections"
            className="hidden items-center gap-6 text-[13.5px] font-semibold text-foreground/85 lg:flex"
          >
            <a
              href="#quotes"
              className="transition-colors hover:text-[#701C39] dark:hover:text-[#FFCC32]"
            >
              Scrapbook
            </a>
            <a
              href="#features"
              className="transition-colors hover:text-[#701C39] dark:hover:text-[#FFCC32]"
            >
              Modules
            </a>
            <a
              href="#academics"
              className="transition-colors hover:text-[#701C39] dark:hover:text-[#FFCC32]"
            >
              Academics
            </a>
            <a
              href="#career"
              className="transition-colors hover:text-[#701C39] dark:hover:text-[#FFCC32]"
            >
              Career
            </a>
            <a
              href="#how-it-works"
              className="transition-colors hover:text-[#701C39] dark:hover:text-[#FFCC32]"
            >
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle variant="compact" />
            <Button size="sm" variant="navy" asChild className="hidden sm:inline-flex">
              <Link to="/dashboard">
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* RETRO BOLLYWOOD & MANGO-YELLOW POSTER HERO */}
        <section className="relative overflow-hidden border-b-2 border-[#701C39] studysync-hero-surface dark:border-[#FFCC32]/40">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 print-motif-bg" />
          <FloralCorner
            className="absolute -left-3 -top-3 hidden h-32 w-32 opacity-80 lg:block"
            petalColor="#701C39"
            leafColor="#28654A"
            centerColor="#FFCC32"
          />
          <VintageSunburst className="absolute -bottom-12 left-[40%] hidden h-36 w-36 opacity-30 lg:block" />

          <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="space-y-6 lg:col-span-7">
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border-2 border-[#701C39] bg-[#FFF2CC] px-3.5 py-1 text-xs font-bold text-[#701C39] shadow-[3px_3px_0_#25216B] dark:border-[#FFCC32] dark:bg-[#3A192C] dark:text-[#FFCC32] dark:shadow-[3px_3px_0_#E72B78]">
                  <span className="h-2 w-2 rounded-full bg-[#E72B78]" aria-hidden="true" />
                  StudySync — Your Student Life Organiser
                </div>

                <h1 className="font-editorial text-[2.65rem] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#25216B] sm:text-[3.5rem] lg:text-[4.25rem] dark:text-[#FFF5DB]">
                  Your Academic Life,{" "}
                  <span className="italic text-[#701C39] underline decoration-[#E72B78] decoration-4 underline-offset-8 dark:text-[#FFCC32] dark:decoration-[#FF6BA8]">
                    Finally in Sync.
                  </span>
                </h1>

                <p className="max-w-xl text-[16px] font-medium leading-relaxed text-[#3D2930] sm:text-[18px] dark:text-[#F0E3CC]">
                  Plan smarter. Learn better. Build your skills. Prepare for your dream career.
                </p>

                <div className="pt-1">
                  <AllIzzWellCutout />
                </div>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Button size="lg" variant="navy" asChild>
                    <Link to="/signup">
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    asChild
                    className="border-2 border-[#701C39] bg-[#FFF9EA] text-[#701C39] shadow-[3px_3px_0_#25216B] hover:bg-white dark:border-[#FFCC32] dark:bg-[#1D1733] dark:text-[#FFF5DB] dark:shadow-[3px_3px_0_#E72B78]"
                  >
                    <a href="#features">Explore Features</a>
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-xs font-bold text-[#25216B] dark:text-[#E7D8BF]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#28654A] dark:text-[#6ED9A5]" />
                    66 free CS study notes
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#701C39] dark:text-[#FFCC32]" />
                    PKCE auth &amp; RLS ready
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-4 w-4 text-[#25216B] dark:text-[#FF8BB8]" />
                    Zero keys in browser
                  </span>
                </div>
              </div>

              {/* Exact Original Uploaded "AaL izz well" Poster in Ornamental Vintage Frame */}
              <div className="relative lg:col-span-5">
                <div className="relative mx-auto max-w-[330px] sm:max-w-[360px] lg:max-w-[380px]">
                  <span
                    aria-hidden="true"
                    className="retro-tape absolute -top-3 left-1/2 z-20 h-6 w-24 -translate-x-1/2 -rotate-2 rounded-[2px]"
                  />

                  <div
                    aria-hidden="true"
                    className="absolute -left-7 top-6 z-20 hidden h-20 w-20 -rotate-12 items-center justify-center rounded-full border-2 border-[#FFF2CC] bg-[#701C39] text-center font-mono text-[10px] font-extrabold leading-tight text-[#FFCC32] shadow-[3px_3px_0_#25216B] sm:flex"
                  >
                    11:11
                    <br />
                    FOCUS
                    <br />
                    EDITION
                  </div>

                  <figure className="relative overflow-hidden rounded-[20px] bg-[#FFCC32] p-3 retro-ornate-frame dark:bg-[#241C3F]">
                    <div className="overflow-hidden rounded-[12px] bg-[#FFDA29]">
                      <img
                        src={HERO_POSTER_SRC}
                        alt="Retro yellow Bollywood-inspired college poster reading 'AaL izz well' featuring three cheerful friends celebrating student resilience"
                        className="aspect-[2/3] w-full object-contain object-center"
                      />
                    </div>
                  </figure>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#701C39] bg-[#FFF9EA] px-4 py-2.5 text-xs font-semibold text-[#25216B] shadow-[3px_3px_0_#28654A] dark:border-[#FFCC32]/60 dark:bg-[#1D1733] dark:text-[#FFF5DB]">
                    <span className="inline-flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-[#701C39] dark:text-[#FFCC32]" />
                      DSA · OOPD · OS · C · C++
                    </span>
                    <Badge variant="teal">10 Modules Live</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Rotating Journal Clipping Banner */}
        <section
          aria-label="Daily motivation"
          className="border-b border-border bg-background py-10"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <MotivationalQuoteCard variant="banner" />
          </div>
        </section>

        {/* Scrapbook Motivational Quote Collage (All 5 Exact Quotes) */}
        <div id="quotes">
          <QuoteCollageSection />
        </div>

        {/* Asymmetric Poster-Style Module Showcase */}
        <section id="features" className="relative py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <Badge variant="navy">Complete Platform</Badge>
                <h2 className="font-editorial text-3xl font-extrabold text-foreground sm:text-4xl">
                  Every part of college life, printed in clarity.
                </h2>
              </div>
              <p className="max-w-sm text-sm text-muted-foreground">
                No scattered spreadsheets or noisy templates — one expressive, journal-inspired
                workspace crafted for CS students.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
              {MODULE_SHOWCASE.map((mod) => {
                const Icon = mod.icon;
                return (
                  <Link
                    key={mod.title}
                    to={mod.to}
                    className={`group flex flex-col justify-between gap-6 rounded-2xl border-2 p-6 studysync-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${mod.cardClass} ${mod.span} ${mod.tilt}`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${mod.iconWrap}`}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] opacity-75">
                            {mod.edition}
                          </span>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${mod.badgeClass}`}
                        >
                          {mod.tag}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-editorial text-2xl font-bold leading-snug">
                          {mod.title}
                        </h3>
                        <p className={`text-sm leading-relaxed ${mod.descClass}`}>
                          {mod.description}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${mod.ctaClass}`}
                    >
                      Open module
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Academic Hub Preview Band */}
        <section
          id="academics"
          className="border-y-2 border-[#701C39]/20 bg-[#FFF2CC]/70 py-16 retro-paper-grain dark:border-border dark:bg-[#1B142E]"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-5 lg:col-span-6">
              <Badge variant="lavender">Academic Hub</Badge>
              <h2 className="font-editorial text-3xl font-extrabold text-foreground sm:text-4xl">
                Know exactly where your semester stands.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Track semesters, courses, credit-weighted SGPA/CGPA on 10-point or 4.0 scales,
                assignments, and attendance recovery math — all without messy spreadsheets.
              </p>
              <Button variant="navy" asChild>
                <Link to="/academics">
                  Open Academic Hub
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="lg:col-span-6">
              <div className="relative space-y-4 rounded-2xl bg-card p-6 retro-ornate-frame">
                <span
                  aria-hidden="true"
                  className="retro-tape absolute -top-3 left-8 h-5 w-20 -rotate-2 rounded-[2px]"
                />
                <div className="flex items-center justify-between border-b border-dashed border-border-strong pb-3">
                  <span className="font-display text-sm font-bold text-foreground">
                    Semester Snapshot (Illustrative)
                  </span>
                  <Badge variant="teal">On Track</Badge>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-[#701C39]/20 bg-[#FFF2CC] p-3 dark:bg-[#2B2012]">
                    <p className="text-[11px] font-semibold text-[#701C39] dark:text-[#FFCC32]">
                      SGPA
                    </p>
                    <p className="font-mono text-2xl font-bold text-[#25216B] dark:text-[#FFF5DB]">
                      8.85
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#28654A]/20 bg-[#DFEFE6] p-3 dark:bg-[#173428]">
                    <p className="text-[11px] font-semibold text-[#1B4B35] dark:text-[#9DE2BE]">
                      Attendance
                    </p>
                    <p className="font-mono text-2xl font-bold text-[#1B4B35] dark:text-[#A4EBC8]">
                      84%
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E72B78]/20 bg-[#FDE4EF] p-3 dark:bg-[#3A192C]">
                    <p className="text-[11px] font-semibold text-[#8F1448] dark:text-[#FFD2E5]">
                      Safe Skips
                    </p>
                    <p className="font-mono text-2xl font-bold text-[#701C39] dark:text-[#FF8BB8]">
                      +3
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Career Year 1–4 Roadmap Preview */}
        <section id="career" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl space-y-2">
              <Badge variant="teal">CareerSync</Badge>
              <h2 className="font-editorial text-3xl font-extrabold text-foreground sm:text-4xl">
                A clear rhythm from Year 1 to placement day.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {CAREER_ROADMAP_PREVIEW.map((item, idx) => (
                <div
                  key={item.year}
                  className={`flex flex-col justify-between gap-4 rounded-2xl border-2 border-dashed border-[#701C39]/35 bg-card p-5 studysync-card-surface dark:border-border-strong ${idx % 2 === 1 ? "lg:mt-4" : ""}`}
                >
                  <div className="space-y-2">
                    <Badge variant="secondary">{item.year}</Badge>
                    <p className="text-sm font-medium leading-relaxed text-foreground">
                      {item.focus}
                    </p>
                  </div>
                  <Progress
                    value={item.progress}
                    variant="teal"
                    label={`${item.year} milestone preview`}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-t border-border bg-muted/50 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 space-y-2 text-center">
              <Badge variant="navy">How It Works</Badge>
              <h2 className="font-editorial text-3xl font-extrabold text-foreground sm:text-4xl">
                Three calm steps to steady progress.
              </h2>
              <LotusDivider className="text-[#701C39] dark:text-[#FFCC32]" />
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {WORKFLOW_STEPS.map((s) => (
                <div
                  key={s.step}
                  className={`space-y-3 rounded-2xl border-2 bg-card p-6 studysync-card-surface ${s.border}`}
                >
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl font-mono text-sm font-extrabold shadow-[2px_2px_0_rgba(37,33,107,0.2)] ${s.accent}`}
                  >
                    {s.step}
                  </span>
                  <h3 className="font-editorial text-lg font-bold text-foreground">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Deep Maroon Velvet Closing CTA Band */}
        <section className="relative overflow-hidden py-16 text-[#FFF9EA] retro-maroon-poster">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 print-motif-bg opacity-45"
          />
          <LotusBlossom className="mx-auto mb-3 h-14 w-24 opacity-90" />
          <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 text-center sm:px-6">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#FFCC32]">
              11:11 · Make Your Semester Count
            </p>
            <h2 className="font-editorial text-3xl font-extrabold leading-tight sm:text-5xl">
              Be who you want to be — with your semester in{" "}
              <span className="italic text-[#FFCC32]">sync.</span>
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-[#FFE8EF] sm:text-base">
              Start organising classes, mastering CS fundamentals, and mapping your career from day
              one — all in one warm, focused scrapbook workspace.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/signup">
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="border-[#FFF2CC]/50 bg-transparent text-[#FFF2CC] hover:bg-white/10"
              >
                <Link to="/login">Sign In</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Expressive Footer */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <BrandMark subtitle="Your Student Life Organiser" />
          <p className="font-editorial text-sm italic text-[#701C39] dark:text-[#FFCC32]">
            &ldquo;All izz well — what if it all works out?&rdquo;
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5 font-medium">
            <Link to="/resources" className="hover:text-foreground">
              Study Materials
            </Link>
            <Link to="/academics" className="hover:text-foreground">
              Academic Hub
            </Link>
            <Link to="/ai" className="hover:text-foreground">
              AI Hub
            </Link>
            <Link to="/career" className="hover:text-foreground">
              CareerSync
            </Link>
          </div>
        </div>
        <div className="print-band" aria-hidden="true" />
      </footer>
    </div>
  );
}
