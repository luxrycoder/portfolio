import { ArrowUpRight, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { planets } from "./config";

const CORNERS = [
  "left-1.5 top-1.5 border-l-2 border-t-2",
  "right-1.5 top-1.5 border-r-2 border-t-2",
  "bottom-1.5 left-1.5 border-b-2 border-l-2",
  "bottom-1.5 right-1.5 border-b-2 border-r-2",
];

/** The card for the planet in focus: a bottom sheet on phones, a side panel from 768px. */
export function ProjectPanel({
  index,
  step,
  open,
  onClose,
  onLaunch,
}: {
  index: number;
  /** How much of the card has been scrolled into view, 0 to 3. */
  step: number;
  open: boolean;
  onClose: () => void;
  onLaunch: (event: React.MouseEvent) => void;
}) {
  const planet = planets[index];
  const reveal = (from: number) =>
    cn(
      "transition duration-500 ease-out motion-reduce:transition-none",
      step >= from ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
    );

  return (
    <aside
      aria-live="polite"
      inert={!open}
      className={cn(
        "absolute inset-x-0 bottom-0 z-10 h-[55dvh] p-3 pb-11 transition duration-500 ease-out motion-reduce:transition-none",
        "md:inset-y-0 md:left-auto md:right-[5%] md:my-auto md:h-[min(40rem,80dvh)] md:w-[45%] md:max-w-xl md:p-0",
        // Leaves through the nearest edge: bottom on phones, right on wider screens
        open ? "translate-x-0 translate-y-0 opacity-100" : "translate-y-full opacity-0 md:translate-x-[130%] md:translate-y-0",
      )}
    >
      <div className="relative flex h-full flex-col gap-2 overflow-y-auto rounded-xl border bg-card/90 p-4 shadow-xl shadow-black/10 backdrop-blur-lg md:gap-4 md:p-6">
        {CORNERS.map((corner) => (
          <span key={corner} aria-hidden className={cn("absolute size-3 border-primary", corner)} />
        ))}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close and return to the overview"
          className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-md text-lg leading-none text-muted-foreground hover:text-foreground"
        >
          <X aria-hidden className="size-5" />
        </button>
        <div className={cn("flex min-h-24 flex-1 flex-col gap-1.5", reveal(1))}>
          <p className="flex h-7 items-center pr-12 font-mono text-[11px] tracking-widest text-primary">
            SECTOR 0{index + 1} {"//"} {planet.sector}
          </p>
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-md border">
            <Image
              key={planet.slug}
              src={planet.images[0].src}
              alt={planet.images[0].alt}
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover object-top"
            />
          </div>
        </div>
        <div className={reveal(2)}>
          <h2 className="text-lg font-bold leading-tight md:text-3xl">{planet.title}</h2>
          <p className="mt-1 text-[13px] leading-snug text-muted-foreground md:text-base md:leading-relaxed">{planet.summary}</p>
        </div>
        <ul className="flex flex-wrap gap-1.5 font-mono text-[10px] md:text-xs">
          {planet.stack.map((tool, i) => (
            <li key={tool} className={cn("rounded border px-2 py-0.5", reveal(3))} style={{ transitionDelay: `${i * 70}ms` }}>
              {tool}
            </li>
          ))}
        </ul>
        <Link
          href={`/work/${planet.slug}`}
          onClick={onLaunch}
          className={cn("flex h-10 shrink-0 items-center justify-center gap-1 rounded-md bg-primary text-sm font-semibold text-primary-foreground md:h-11", reveal(3))}
        >
          Launch Project <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      </div>
    </aside>
  );
}
