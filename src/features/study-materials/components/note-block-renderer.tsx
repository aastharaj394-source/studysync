import { useState, type ReactNode } from "react";
import { AlertTriangle, BookOpenCheck, Check, Copy, Info, Lightbulb, Sparkles } from "lucide-react";
import { slugifySectionId } from "@/features/study-materials/components/subject-visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ContentBlock } from "@/features/study-materials/types";
import { cn } from "@/lib/utils";

/**
 * Safely renders inline `code` and **bold** spans as React elements (never HTML).
 */
function renderInlineText(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md border border-border/70 bg-muted px-1.5 py-0.5 font-mono text-[0.86em] text-foreground"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>
      );
    }
    return token;
  });
}

function CodeBlockView({
  language,
  code,
  caption,
}: {
  language: string;
  code: string;
  caption?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <figure className="w-full max-w-full overflow-hidden rounded-2xl border border-brand-navy/15 bg-[#0F172A] text-slate-100 dark:border-border">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#15203A] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Badge className="border-white/15 bg-white/10 font-mono text-[10px] uppercase text-[#DDF4EE]">
            {language || "text"}
          </Badge>
          {caption && <span className="truncate text-xs text-slate-300">{caption}</span>}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void handleCopy()}
          aria-label={copied ? "Code copied" : "Copy code example"}
          className="h-7 shrink-0 gap-1.5 rounded-lg px-2.5 text-xs text-slate-200 hover:bg-white/10 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#7FD6C2]" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </Button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-6 font-mono text-slate-100">
        <code>{code}</code>
      </pre>
    </figure>
  );
}

const TIP_STYLES = {
  tip: {
    wrap: "border-teal/25 bg-teal-soft/55 dark:bg-teal-soft/30",
    iconWrap: "bg-teal-soft text-teal-foreground",
    titleColor: "text-teal-foreground",
    Icon: Lightbulb,
  },
  note: {
    wrap: "border-primary/20 bg-primary/5 dark:bg-primary/10",
    iconWrap: "bg-primary/12 text-primary",
    titleColor: "text-primary",
    Icon: Info,
  },
  warning: {
    wrap: "border-warning/30 bg-warning-soft/75 dark:bg-warning-soft/35",
    iconWrap: "bg-warning/15 text-warning",
    titleColor: "text-warning",
    Icon: AlertTriangle,
  },
  takeaway: {
    wrap: "border-lavender/25 bg-lavender-soft/65 dark:bg-lavender-soft/30",
    iconWrap: "bg-lavender-soft text-lavender-foreground",
    titleColor: "text-lavender-foreground",
    Icon: Sparkles,
  },
} as const;

interface NoteBlockRendererProps {
  blocks: readonly ContentBlock[];
  className?: string;
}

export function NoteBlockRenderer({ blocks, className }: NoteBlockRendererProps) {
  return (
    <div className={cn("min-w-0 space-y-5", className)}>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading": {
            const id = slugifySectionId(block.text, index);
            if (block.level === 2) {
              return (
                <h2
                  key={id}
                  id={id}
                  className="scroll-mt-24 pt-2 font-display text-xl font-bold tracking-[-0.02em] text-foreground"
                >
                  {block.text}
                </h2>
              );
            }
            return (
              <h3
                key={id}
                id={id}
                className="scroll-mt-24 pt-1 font-display text-base font-semibold text-foreground"
              >
                {block.text}
              </h3>
            );
          }

          case "paragraph":
            return (
              <p
                key={`p-${index}`}
                className="text-[15px] leading-7 text-foreground/90 max-w-[72ch]"
              >
                {renderInlineText(block.text)}
              </p>
            );

          case "bullets": {
            const id = block.title ? slugifySectionId(block.title, index) : undefined;
            return (
              <section
                key={`b-${index}`}
                id={id}
                className="scroll-mt-24 rounded-2xl border border-border bg-card p-5"
              >
                {block.title && (
                  <div className="mb-3 flex items-center gap-2">
                    <BookOpenCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                    <h3 className="font-display text-sm font-semibold text-foreground">
                      {block.title}
                    </h3>
                  </div>
                )}
                <ul className="space-y-2.5">
                  {block.items.map((item, itemIdx) => (
                    <li
                      key={itemIdx}
                      className="flex items-start gap-2.5 text-[14.5px] leading-6 text-foreground/90"
                    >
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                      <span>{renderInlineText(item)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          }

          case "code":
            return (
              <CodeBlockView
                key={`c-${index}`}
                language={block.language}
                code={block.code}
                caption={block.caption}
              />
            );

          case "example": {
            const id = slugifySectionId(block.title, index);
            return (
              <aside
                key={id}
                id={id}
                className="scroll-mt-24 rounded-2xl border border-lavender/25 bg-lavender-soft/45 p-5 dark:bg-lavender-soft/20"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="lavender">Example</Badge>
                  <h3 className="font-display text-sm font-semibold text-foreground">
                    {block.title}
                  </h3>
                </div>
                <p className="mt-3 text-[14.5px] leading-6 text-foreground/90">
                  {renderInlineText(block.scenario)}
                </p>
                <p className="mt-2 border-l-2 border-lavender pl-3 text-[14px] leading-6 text-muted-foreground">
                  {renderInlineText(block.explanation)}
                </p>
              </aside>
            );
          }

          case "tip": {
            const style = TIP_STYLES[block.tone];
            const Icon = style.Icon;
            const id = slugifySectionId(block.title, index);
            return (
              <aside
                key={id}
                id={id}
                className={cn("scroll-mt-24 rounded-2xl border p-4 sm:p-5", style.wrap)}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      style.iconWrap,
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <h3 className={cn("font-display text-sm font-semibold", style.titleColor)}>
                      {block.title}
                    </h3>
                    <p className="text-[14px] leading-6 text-foreground/90">
                      {renderInlineText(block.text)}
                    </p>
                  </div>
                </div>
              </aside>
            );
          }

          case "table": {
            const id = block.caption ? slugifySectionId(block.caption, index) : undefined;
            return (
              <figure
                key={`t-${index}`}
                id={id}
                className="scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-card"
              >
                {block.caption && (
                  <figcaption className="border-b border-border/80 bg-muted/45 px-4 py-2.5 text-xs font-semibold text-foreground">
                    {block.caption}
                  </figcaption>
                )}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[480px] border-collapse text-left text-[13.5px]">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        {block.headers.map((header, hIdx) => (
                          <th
                            key={hIdx}
                            className="px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {block.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="transition-colors hover:bg-muted/25">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={cn(
                                "px-4 py-3 leading-5 text-foreground/90",
                                cIdx === 0 && "font-medium text-foreground",
                              )}
                            >
                              {renderInlineText(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </figure>
            );
          }
        }
      })}
    </div>
  );
}
