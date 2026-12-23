import { cn } from "@/lib/utils";

/**
 * Hand-crafted botanical and vintage editorial SVG accents inspired by
 * retro Indian matchbox posters and print lotuses. Strictly non-religious,
 * lightweight, and marked aria-hidden so screen readers skip decoration.
 */

export function FloralCorner({
  className,
  petalColor = "#E72B78",
  leafColor = "#28654A",
  centerColor = "#FFCC32",
}: {
  className?: string;
  petalColor?: string;
  leafColor?: string;
  centerColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      {/* Vine arcs */}
      <path
        d="M8 86C14 54 34 26 86 12"
        stroke={leafColor}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M22 48C14 40 12 30 22 24C28 32 28 42 22 48Z" fill={leafColor} opacity="0.88" />
      <path d="M46 28C44 16 52 10 62 12C58 22 52 28 46 28Z" fill={leafColor} opacity="0.82" />
      <path d="M36 58C46 52 56 54 62 64C50 66 40 64 36 58Z" fill={leafColor} opacity="0.72" />
      {/* Vintage poppy blossom */}
      <g transform="translate(30 30)">
        <ellipse cx="0" cy="-12" rx="7.5" ry="10" fill={petalColor} />
        <ellipse
          cx="11.5"
          cy="-3.5"
          rx="7.5"
          ry="10"
          fill={petalColor}
          transform="rotate(72 11.5 -3.5)"
        />
        <ellipse cx="7" cy="9.5" rx="7.5" ry="10" fill={petalColor} transform="rotate(144 7 9.5)" />
        <ellipse
          cx="-7"
          cy="9.5"
          rx="7.5"
          ry="10"
          fill={petalColor}
          transform="rotate(-144 -7 9.5)"
        />
        <ellipse
          cx="-11.5"
          cy="-3.5"
          rx="7.5"
          ry="10"
          fill={petalColor}
          transform="rotate(-72 -11.5 -3.5)"
        />
        <circle cx="0" cy="0" r="6" fill="#25216B" />
        <circle cx="0" cy="0" r="3" fill={centerColor} />
      </g>
      {/* Small marigold bud */}
      <circle cx="72" cy="18" r="5" fill={centerColor} />
      <circle cx="72" cy="18" r="2.2" fill="#701C39" />
    </svg>
  );
}

export function LotusBlossom({
  className,
  petalColor = "#F4B8C4",
  accentColor = "#E72B78",
  leafColor = "#28654A",
}: {
  className?: string;
  petalColor?: string;
  accentColor?: string;
  leafColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 74"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      {/* Leaves */}
      <path d="M18 56C28 48 44 48 56 58C42 66 26 66 18 56Z" fill={leafColor} opacity="0.9" />
      <path d="M102 56C92 48 76 48 64 58C78 66 94 66 102 56Z" fill={leafColor} opacity="0.9" />
      {/* Outer petals */}
      <path d="M60 56C38 56 26 42 26 28C40 30 52 40 60 56Z" fill={petalColor} opacity="0.88" />
      <path d="M60 56C82 56 94 42 94 28C80 30 68 40 60 56Z" fill={petalColor} opacity="0.88" />
      {/* Inner petals */}
      <path d="M60 56C44 46 38 30 44 16C54 24 58 38 60 56Z" fill={accentColor} opacity="0.72" />
      <path d="M60 56C76 46 82 30 76 16C66 24 62 38 60 56Z" fill={accentColor} opacity="0.72" />
      {/* Center petal */}
      <path
        d="M60 56C49 42 49 22 60 8C71 22 71 42 60 56Z"
        fill="#FFF2CC"
        stroke="#701C39"
        strokeWidth="1.5"
      />
      <circle cx="60" cy="48" r="3" fill="#FFCC32" />
    </svg>
  );
}

export function VintageSunburst({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = i * 30;
        return (
          <path
            key={angle}
            d="M50 6L54 26H46L50 6Z"
            fill="#FFCC32"
            transform={`rotate(${angle} 50 50)`}
          />
        );
      })}
      <circle cx="50" cy="50" r="21" fill="#FFCC32" stroke="#701C39" strokeWidth="2.5" />
      <circle
        cx="50"
        cy="50"
        r="14"
        fill="#FFF2CC"
        stroke="#701C39"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

export function LotusDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex items-center justify-center gap-3 py-1", className)}
    >
      <span className="h-[1.5px] w-16 rounded-full bg-current opacity-30 sm:w-24" />
      <svg viewBox="0 0 28 20" fill="none" className="h-4 w-6 shrink-0">
        <path d="M14 18C8 14 7 7 14 2C21 7 20 14 14 18Z" fill="currentColor" opacity="0.85" />
        <path d="M14 18C6 18 2 14 2 8C7 9 11 12 14 18Z" fill="currentColor" opacity="0.55" />
        <path d="M14 18C22 18 26 14 26 8C21 9 17 12 14 18Z" fill="currentColor" opacity="0.55" />
      </svg>
      <span className="h-[1.5px] w-16 rounded-full bg-current opacity-30 sm:w-24" />
    </div>
  );
}

/**
 * Ransom-note Bollywood cutout lettering echoing the iconic yellow poster vibe
 * while staying crisp, accessible, and readable on desktop and mobile.
 */
export function AllIzzWellCutout({ className }: { className?: string }) {
  const letters = [
    { ch: "A", bg: "bg-[#4A2574]", fg: "text-[#FFCC32]", tilt: "-rotate-3" },
    { ch: "l", bg: "bg-[#25216B]", fg: "text-[#FFF2CC]", tilt: "rotate-2" },
    { ch: "l", bg: "bg-[#4A2574]", fg: "text-[#FFCC32]", tilt: "-rotate-2" },
    { ch: " ", bg: "", fg: "", tilt: "" },
    { ch: "i", bg: "bg-[#C91D3C]", fg: "text-[#FFCC32]", tilt: "rotate-3" },
    { ch: "z", bg: "bg-[#A61738]", fg: "text-[#FFF2CC]", tilt: "-rotate-2" },
    { ch: "z", bg: "bg-[#C91D3C]", fg: "text-[#FFCC32]", tilt: "rotate-2" },
    { ch: " ", bg: "", fg: "", tilt: "" },
    { ch: "w", bg: "bg-[#0F5FA6]", fg: "text-[#FFCC32]", tilt: "-rotate-2" },
    { ch: "e", bg: "bg-[#1A4E8A]", fg: "text-[#FFF2CC]", tilt: "rotate-3" },
    { ch: "l", bg: "bg-[#0F5FA6]", fg: "text-[#FFCC32]", tilt: "-rotate-3" },
    { ch: "l", bg: "bg-[#1A4E8A]", fg: "text-[#FFF2CC]", tilt: "rotate-2" },
    { ch: ".", bg: "bg-[#28654A]", fg: "text-[#FFCC32]", tilt: "-rotate-2" },
  ];

  return (
    <p
      aria-label="All izz well."
      className={cn("inline-flex flex-wrap items-center gap-1", className)}
    >
      {letters.map((item, idx) =>
        item.ch === " " ? (
          <span key={`space-${idx}`} className="w-2" aria-hidden="true" />
        ) : (
          <span
            key={`${item.ch}-${idx}`}
            aria-hidden="true"
            className={cn(
              "inline-flex h-9 w-7 items-center justify-center rounded-[4px] font-display text-lg font-black shadow-[2px_2px_0_rgba(37,33,107,0.45)] sm:h-11 sm:w-8 sm:text-xl",
              item.bg,
              item.fg,
              item.tilt,
            )}
          >
            {item.ch}
          </span>
        ),
      )}
    </p>
  );
}

/**
 * Editorial scrapbook collage showcasing all 5 user-specified motivational quotes
 * with strictly non-religious botanical, newspaper-clipping, and velvet-poster styling.
 */
export function QuoteCollageSection() {
  return (
    <section
      aria-label="Motivational quote collage"
      className="relative overflow-hidden border-y-2 border-[#25216B]/20 bg-[#FFF2CC]/75 py-16 retro-paper-grain dark:border-[#FFCC32]/30 dark:bg-[#19122B]"
    >
      <FloralCorner
        className="absolute -left-2 -top-2 hidden h-28 w-28 opacity-75 md:block"
        petalColor="#E72B78"
        leafColor="#28654A"
      />
      <FloralCorner
        className="absolute -bottom-2 -right-2 hidden h-28 w-28 rotate-180 opacity-75 md:block"
        petalColor="#FFCC32"
        leafColor="#28654A"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-2 text-center">
          <span className="mx-auto inline-flex items-center gap-2 rounded-full border-2 border-[#701C39] bg-[#FFF9EA] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#701C39] shadow-[2px_2px_0_#25216B] dark:border-[#FFCC32] dark:bg-[#3A192C] dark:text-[#FFCC32]">
            Wall of Reminders · Study Scrapbook
          </span>
          <h2 className="font-editorial text-3xl font-extrabold text-[#25216B] sm:text-4xl dark:text-[#FFF5DB]">
            Notes pinned above every late-night desk.
          </h2>
        </div>

        {/* Asymmetric 12-col scrapbook collage */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-stretch">
          {/* Quote 1: Maroon velvet poster — "Be who you want to be." (Ref 4 vibe) */}
          <article className="relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#25216B] p-7 text-[#FDE4EC] shadow-[6px_6px_0_#FFCC32] retro-maroon-poster retro-tilt-left md:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FFCC32]">
                Poster No. 01
              </span>
              <span className="rounded-full border border-[#FDE4EC]/35 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FDE4EC]">
                Mindset
              </span>
            </div>
            <p className="font-editorial my-5 text-[2.1rem] font-extrabold leading-[1.03] tracking-[-0.03em] text-[#FFF2CC] sm:text-[2.6rem]">
              Be who you <span className="italic text-[#FFCC32]">want</span> to be.
            </p>
            <div className="flex items-end justify-between gap-3">
              <span className="text-xs font-medium text-[#F9CFD9]">
                Your degree is a launchpad, not a cage.
              </span>
              <LotusBlossom className="-mb-3 -mr-3 h-16 w-24 shrink-0 opacity-95" />
            </div>
          </article>

          {/* Right stacked collage column */}
          <div className="grid grid-cols-1 gap-6 md:col-span-7 sm:grid-cols-2">
            {/* Quote 2: Indigo starry ticket — "The Universe is always working in my favor." */}
            <article className="relative flex flex-col justify-between rounded-2xl border-2 border-[#FFCC32] bg-[#25216B] p-6 text-[#FFF9EA] shadow-[5px_5px_0_#701C39] sm:col-span-2">
              <span
                aria-hidden="true"
                className="retro-tape absolute -top-3 left-8 h-6 w-20 -rotate-2 rounded-[2px]"
              />
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFCC32]">
                  Desk Clipping · 02
                </span>
                <span className="h-2.5 w-2.5 rounded-full bg-[#E72B78]" aria-hidden="true" />
              </div>
              <p className="font-editorial mt-3 text-2xl font-extrabold leading-snug text-[#FFF2CC] sm:text-[1.95rem]">
                The Universe is always working in my favor.
              </p>
            </article>

            {/* Quote 3: Vintage newsprint clipping — "What if it all works out?" */}
            <article className="relative flex flex-col justify-between rounded-xl border-2 border-[#701C39]/45 p-6 shadow-[4px_4px_0_#25216B] retro-newsprint retro-tilt-right">
              <span
                aria-hidden="true"
                className="retro-tape absolute -top-3 right-6 h-5 w-16 rotate-3 rounded-[2px]"
              />
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#701C39] dark:text-[#FFCC32]">
                Daily Press · 03
              </span>
              <p className="font-editorial mt-3 text-[1.75rem] font-black leading-[1.06] text-[#25216B] dark:text-[#FFF5DB]">
                What if it all works{" "}
                <span className="italic text-[#B91C3C] dark:text-[#FF6BA8]">out?</span>
              </p>
              <span className="mt-4 inline-block text-[11px] font-semibold text-[#5C463B] dark:text-[#DECFA8]">
                Start the chapter before the worry starts you.
              </span>
            </article>

            {/* Quote 4: Stamp badge — "11:11" */}
            <article className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#701C39] bg-[#FFF9EA] p-6 text-center shadow-[4px_4px_0_#28654A] dark:border-[#FFCC32] dark:bg-[#221938]">
              <VintageSunburst className="absolute -right-6 -top-6 h-24 w-24 opacity-45" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#28654A] dark:text-[#6ED9A5]">
                Wish Stamp · 04
              </span>
              <p className="font-editorial my-2 text-5xl font-black tracking-tight text-[#701C39] dark:text-[#FFCC32]">
                11:11
              </p>
              <span className="text-xs font-medium text-muted-foreground">
                Pause, breathe, back to the dream.
              </span>
            </article>
          </div>

          {/* Quote 5: Full-width Mango Yellow cutout strip — "All izz well." */}
          <article className="flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-[#25216B] bg-[#FFCC32] px-6 py-5 shadow-[5px_5px_0_#701C39] sm:flex-row md:col-span-12 dark:border-[#FFCC32] dark:bg-[#2B1F11]">
            <div className="space-y-1 text-center sm:text-left">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#701C39] dark:text-[#FFCC32]">
                Campus Anthem · 05
              </span>
              <p className="text-xs font-semibold text-[#25216B] dark:text-[#F0E3CC]">
                Before every viva, lab exam, or placement interview — remember:
              </p>
            </div>
            <AllIzzWellCutout />
          </article>
        </div>
      </div>
    </section>
  );
}
