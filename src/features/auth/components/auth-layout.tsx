import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import heroStudentImage from "@/assets/hero-student.jpg";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandMark } from "@/components/shared/brand-mark";
import { MotivationalQuoteCard } from "@/components/shared/motivational-quote-card";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/use-auth";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const { configured } = useAuth();

  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-12">
      {/* Left Brand / Editorial Panel */}
      <aside className="relative hidden overflow-hidden bg-brand-navy text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:col-span-6">
        <img
          src={heroStudentImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-brand-navy/95 via-brand-navy/85 to-[#1E3A8A]/80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_22rem_at_20%_10%,rgba(124,108,246,0.28),transparent_65%),radial-gradient(35rem_20rem_at_85%_90%,rgba(20,184,166,0.22),transparent_65%)]"
        />

        <div className="relative z-10 p-10 xl:p-12">
          <Link
            to="/"
            className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <BrandMark
              subtitle="Your Student Life Organiser"
              className="text-white [&_span]:text-white [&_p]:text-slate-300"
            />
          </Link>
        </div>

        <div className="relative z-10 space-y-6 px-10 xl:px-12">
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white xl:text-4xl">
              Your Academic Life, Finally in Sync.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-slate-200 xl:text-base">
              Plan smarter. Learn better. Build your skills. Prepare for your dream career.
            </p>
          </div>

          <ul className="space-y-2.5 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5EEAD4]" />
              <span>Unified courses, deadlines, tasks, and GPA tracking</span>
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#93C5FD]" />
              <span>Secure email/password auth with PKCE and email verification</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C4B5FD]" />
              <span>Career roadmaps, placements, and private document vault</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 p-10 xl:p-12">
          <div className="rounded-2xl border border-white/12 bg-white/8 backdrop-blur-md">
            <MotivationalQuoteCard
              variant="compact"
              className="border-0 bg-transparent text-white shadow-none [&_blockquote]:text-white [&_p]:text-slate-200 [&_button]:text-slate-200 [&_button:hover]:bg-white/10"
            />
          </div>
        </div>
      </aside>

      {/* Right Auth Form Column */}
      <div className="flex min-h-screen flex-col lg:col-span-7 xl:col-span-6">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border/70 px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/">
                <ArrowLeft className="h-4 w-4" />
                Home
              </Link>
            </Button>
            <div className="lg:hidden">
              <BrandMark showWordmark={false} />
            </div>
          </div>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-md space-y-6">
            <div className="space-y-1.5 text-center sm:text-left">
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            </div>

            {!configured && (
              <Alert variant="warning">
                <AlertTriangle />
                <div>
                  <p className="font-semibold">Supabase environment not configured</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Add <code>VITE_SUPABASE_URL</code> and{" "}
                    <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code> to enable
                    live email/password authentication.
                  </p>
                </div>
              </Alert>
            )}

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7">
              {children}
            </div>

            {footer && <div className="text-center text-sm text-muted-foreground">{footer}</div>}
          </div>
        </main>
      </div>
    </div>
  );
}
