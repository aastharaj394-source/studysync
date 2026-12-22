import { Quote, RefreshCw } from "lucide-react";
import { formatQuoteAttribution } from "@/data/quotes";
import { useMotivationalQuote } from "@/hooks/use-motivational-quote";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MotivationalQuoteCardProps {
  variant?: "banner" | "compact";
  className?: string;
}

export function MotivationalQuoteCard({
  variant = "banner",
  className,
}: MotivationalQuoteCardProps) {
  const { quote, transitionKey, nextQuote } = useMotivationalQuote();
  const attribution = formatQuoteAttribution(quote);
  const isOriginal = quote.sourceType === "original";

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-lavender/25 bg-gradient-to-br from-lavender/10 via-card to-teal/6 p-5",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-lavender/15 text-lavender">
              <Quote className="h-4 w-4" />
            </span>
            <Badge variant={isOriginal ? "lavender" : "teal"}>
              {isOriginal ? "StudySync Original" : "Verified Quote"}
            </Badge>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={nextQuote}
            aria-label="Show another motivational quote"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>

        <figure key={transitionKey} className="studysync-quote-fade mt-4 space-y-2.5">
          <blockquote className="font-display text-base font-semibold leading-relaxed text-foreground">
            &ldquo;{quote.text}&rdquo;
          </blockquote>
          <figcaption className="text-xs font-medium text-muted-foreground">
            — {attribution}
          </figcaption>
        </figure>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-primary/6 via-lavender/8 to-teal/6"
      />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lavender/15 text-lavender sm:flex">
            <Quote className="h-5 w-5" />
          </div>
          <figure key={transitionKey} className="studysync-quote-fade space-y-2">
            <blockquote className="font-display max-w-3xl text-lg font-semibold leading-relaxed text-foreground sm:text-xl">
              &ldquo;{quote.text}&rdquo;
            </blockquote>
            <figcaption className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">— {attribution}</span>
              <Badge variant={isOriginal ? "lavender" : "teal"}>
                {isOriginal ? "Original" : "Verified"}
              </Badge>
            </figcaption>
          </figure>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={nextQuote}
          className="shrink-0 self-start sm:self-center"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          New quote
        </Button>
      </div>
    </div>
  );
}
