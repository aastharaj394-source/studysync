import { Quote, RefreshCw } from "lucide-react";
import { FloralCorner } from "@/components/shared/retro-motifs";
import { formatQuoteAttribution } from "@/data/quotes";
import { useMotivationalQuote } from "@/hooks/use-motivational-quote";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MotivationalQuoteCardProps {
  variant?: "banner" | "compact";
  inverted?: boolean;
  className?: string;
}

export function MotivationalQuoteCard({
  variant = "banner",
  inverted = false,
  className,
}: MotivationalQuoteCardProps) {
  const { quote, transitionKey, nextQuote } = useMotivationalQuote();
  const attribution = formatQuoteAttribution(quote);
  const isOriginal = quote.sourceType === "original";

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 p-6",
          inverted
            ? "border-[#FFCC32]/50 bg-[#25216B]/60 text-[#FFF9EA] backdrop-blur-md"
            : "border-[#701C39]/35 retro-newsprint shadow-[4px_4px_0_rgba(37,33,107,0.16)] dark:border-border-strong",
          className,
        )}
      >
        {!inverted && (
          <span
            aria-hidden="true"
            className="retro-tape absolute left-1/2 top-0 h-3.5 w-16 -translate-x-1/2 rounded-b-[2px]"
          />
        )}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#25216B]/15",
                inverted ? "bg-[#FFCC32] text-[#25216B]" : "bg-[#701C39] text-[#FFF2CC]",
              )}
            >
              <Quote className="h-3.5 w-3.5" />
            </span>
            <span
              className={cn(
                "font-mono text-[10.5px] font-bold uppercase tracking-[0.16em]",
                inverted ? "text-[#FFCC32]" : "text-[#701C39] dark:text-[#FFCC32]",
              )}
            >
              Desk Slip
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={nextQuote}
            aria-label="Show another motivational quote"
            className={cn(
              "h-8 w-8",
              inverted
                ? "text-[#FFF2CC] hover:bg-white/15 hover:text-white"
                : "text-[#701C39] hover:bg-[#701C39]/10 dark:text-[#FFCC32]",
            )}
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>

        <figure key={transitionKey} className="studysync-quote-fade mt-5 space-y-3">
          <blockquote
            className={cn(
              "font-editorial text-[19px] font-bold italic leading-relaxed",
              inverted ? "text-[#FFF9EA]" : "text-[#25216B] dark:text-[#FFF5DB]",
            )}
          >
            &ldquo;{quote.text}&rdquo;
          </blockquote>
          <figcaption
            className={cn(
              "flex items-center justify-between gap-2 text-xs",
              inverted ? "text-[#FFE8EF]" : "text-muted-foreground",
            )}
          >
            <span className={cn("font-semibold", inverted ? "text-[#FFF2CC]" : "text-foreground")}>
              — {attribution}
            </span>
            <Badge
              variant={isOriginal ? "lavender" : "teal"}
              className={
                inverted
                  ? isOriginal
                    ? "border-[#FF8BB8]/40 bg-[#E72B78]/25 text-[#FFE3EC]"
                    : "border-[#6ED9A5]/40 bg-[#28654A]/45 text-[#C6F4DD]"
                  : undefined
              }
            >
              {isOriginal ? "Original" : "Verified"}
            </Badge>
          </figcaption>
        </figure>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl p-6 retro-ornate-frame retro-newsprint sm:px-9 sm:py-8",
        className,
      )}
    >
      <FloralCorner
        className="absolute -bottom-3 -right-3 hidden h-20 w-20 rotate-180 opacity-60 sm:block"
        petalColor="#E72B78"
        leafColor="#28654A"
      />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#25216B] bg-[#FFCC32] text-[#701C39] shadow-[2px_2px_0_#701C39] sm:flex">
            <Quote className="h-5 w-5" />
          </div>
          <figure key={transitionKey} className="studysync-quote-fade space-y-2">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#701C39] dark:text-[#FFCC32]">
              Pinned From The Journal
            </p>
            <blockquote className="font-editorial max-w-3xl text-lg font-bold italic leading-relaxed text-[#25216B] sm:text-[1.45rem] dark:text-[#FFF5DB]">
              &ldquo;{quote.text}&rdquo;
            </blockquote>
            <figcaption className="flex flex-wrap items-center gap-2.5 text-sm text-[#5C463B] dark:text-[#DECFA8]">
              <span className="font-semibold text-[#701C39] dark:text-[#FFCC32]">
                — {attribution}
              </span>
              {!isOriginal && <Badge variant="teal">Verified</Badge>}
            </figcaption>
          </figure>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={nextQuote}
          className="shrink-0 self-start border-2 border-[#25216B]/40 bg-card text-[#25216B] shadow-[2px_2px_0_#701C39] hover:bg-white sm:self-center dark:border-[#FFCC32]/50 dark:text-[#FFF5DB]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          New quote
        </Button>
      </div>
    </div>
  );
}
