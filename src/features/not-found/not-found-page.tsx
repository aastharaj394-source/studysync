import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { BrandMark } from "@/components/shared/brand-mark";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center studysync-hero-surface">
      <BrandMark className="mb-8" />
      <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
        <Compass className="h-7 w-7" />
      </div>
      <p className="font-mono text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The StudySync page you are looking for doesn&apos;t exist or may have moved.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link to="/dashboard">Open Dashboard</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/">Back to Home</Link>
        </Button>
      </div>
    </div>
  );
}
