import { cn } from "@/lib/utils";

import { planets } from "./config";

/** One dot per project, to jump straight to it. */
export function PlanetDots({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  return (
    <ul className="absolute bottom-1 left-1/2 z-20 flex -translate-x-1/2 md:bottom-4 md:left-[22.5%]">
      {planets.map((planet, i) => (
        <li key={planet.slug}>
          <button
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`Go to ${planet.title}`}
            aria-current={active === i}
            className="grid size-9 place-items-center"
          >
            <span className={cn("block h-2 rounded-full bg-primary transition-all", active === i ? "w-6" : "w-2")} />
          </button>
        </li>
      ))}
    </ul>
  );
}
