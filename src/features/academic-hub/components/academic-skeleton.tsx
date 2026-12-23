import { Card, CardContent } from "@/components/ui/card";

export function AcademicHubSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading Academic Hub">
      <div className="space-y-2.5">
        <div className="h-8 w-52 rounded-lg bg-muted" />
        <div className="h-4 w-full max-w-xl rounded-md bg-muted" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <Card key={idx}>
            <CardContent className="space-y-3 p-5">
              <div className="h-4 w-24 rounded-md bg-muted" />
              <div className="h-8 w-20 rounded-md bg-muted" />
              <div className="h-3 w-32 rounded-md bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="h-11 w-full max-w-md rounded-xl bg-muted" />

      <div className="grid gap-4 lg:grid-cols-2">
        {[1, 2].map((idx) => (
          <Card key={idx}>
            <CardContent className="h-44 p-5" />
          </Card>
        ))}
      </div>
    </div>
  );
}
