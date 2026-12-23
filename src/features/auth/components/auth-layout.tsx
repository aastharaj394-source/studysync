import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandMark } from "@/components/shared/brand-mark";
import { MotivationalQuoteCard } from "@/components/shared/motivational-quote-card";
import { FloralCorner, LotusBlossom } from "@/components/shared/retro-motifs";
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
    <div className="grid min-h-screen grid-cols-1 bg-background text-foreground retro-paper-grain lg:grid-cols-12">
      {/* Left Expressive Maroon Velvet Poster Panel */}
      <aside className="relative hidden overflow-hidden text-[#FFF9EA] retro-maroon-poster lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:col-span-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 print-motif-bg opacity-45"
        />
        <FloralCorner
          className="absolute -right-2 -top-2 h-32 w-32 rotate-90 opacity-65"
          petalColor="#FFCC32"
          leafColor="#6ED9A5"
          centerColor="#E72B78"
        />
        <LotusBlossom
          className="absolute bottom-28 right-8 h-16 w-28 opacity-40"
          petalColor="#F4B8C4"
          accentColor="#FFCC32"
          leafColor="#6ED9A5"
        />

        <div className="relative z-10 p-10 xl:p-12">
          <Link
            to="/"
            className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC32]"
          >
            <BrandMark subtitle="Your Student Life Organiser" inverted />
          </Link>
        </div>

        <div className="relative z-10 space-y-6 px-10 xl:px-12">
          <div className="space-y-3">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFCC32]">
              11:11 · Be who you want to be
            </p>
            <h2 className="font-editorial text-3xl font-extrabold leading-tight tracking-tight text-[#FFF2CC] xl:text-4xl">
              Your Academic Life, <span className="italic text-[#FFCC32]">Finally in Sync.</span>
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-[#FFE8EF] xl:text-base">
              Plan smarter. Learn better. Build your skills. Prepare for your dream career.
            </p>
          </div>

          <ul className="space-y-2.5 text-sm text-[#FFF2CC]">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6ED9A5]" />
              <span>Unified courses, deadlines, tasks, and GPA tracking</span>
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#FFCC32]" />
              <span>Secure email/password auth with PKCE and email verification</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF8BB8]" />
              <span>Career roadmaps, placements, and private study notes</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 p-10 xl:p-12">
          <MotivationalQuoteCard variant="compact" inverted />
        </div>
      </aside>

      {/* Right Auth Form Column */}
      <div className="flex min-h-screen flex-col lg:col-span-7 xl:col-span-6">
        <div className="print-band lg:hidden" aria-hidden="true" />
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border/80 px-4 sm:px-8">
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
          <ThemeToggle variant="compact" />
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-md space-y-6">
            <div className="space-y-1.5 text-center sm:text-left">
              <h1 className="font-editorial text-3xl font-extrabold tracking-tight text-foreground">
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

            <div className="rounded-2xl border-2 border-border-strong bg-card p-6 studysync-card-surface sm:p-7">
              {children}
            </div>

            {footer && <div className="text-center text-sm text-muted-foreground">{footer}</div>}
          </div>
        </main>
      </div>
    </div>
  );
}
