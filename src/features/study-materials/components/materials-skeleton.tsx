import { Card, CardContent } from "@/components/ui/card";

export function MaterialsPageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading study materials">
      <div className="space-y-2.5">
        <div className="h-4 w-32 rounded-md bg-muted" />
        <div className="h-8 w-64 rounded-lg bg-muted" />
        <div className="h-4 w-full max-w-xl rounded-md bg-muted" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4, 5].map((item) => (
          <Card key={item}>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-muted" />
                <div className="h-5 w-14 rounded-full bg-muted" />
              </div>
              <div className="space-y-2">
                <div className="h-5 w-3/4 rounded-md bg-muted" />
                <div className="h-3.5 w-full rounded-md bg-muted" />
                <div className="h-3.5 w-5/6 rounded-md bg-muted" />
              </div>
              <div className="h-2 w-full rounded-full bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function TopicReaderSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading topic notes">
      <div className="h-4 w-56 rounded-md bg-muted" />
      <div className="space-y-3 rounded-2xl border border-border bg-card p-6">
        <div className="h-5 w-28 rounded-full bg-muted" />
        <div className="h-9 w-3/4 rounded-lg bg-muted" />
        <div className="h-4 w-full max-w-2xl rounded-md bg-muted" />
      </div>
      <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <div className="h-4 w-full rounded-md bg-muted" />
        <div className="h-4 w-11/12 rounded-md bg-muted" />
        <div className="h-32 w-full rounded-xl bg-muted" />
        <div className="h-4 w-4/5 rounded-md bg-muted" />
      </div>
    </div>
  );
}
