"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export type Icon = { name: string; path: string; href?: string; box?: number };

/** Back-and-forth strokes wide enough to cover a whole icon. */
const BRUSH = "M-2 3 L26 1 L-2 8 L26 6.5 L-2 13.5 L26 12 L-2 19 L26 17.5 L-2 24 L26 23";

/** Icons that draw their outline, then are brushed in, once they scroll into view. */
export function DrawnIcons({
  id,
  icons,
  className,
  size,
  step = 0.35,
  names,
}: {
  id: string;
  icons: Icon[];
  className: string;
  size: string;
  /** Seconds between one icon starting and the next. */
  step?: number;
  /** Show each name on hover or focus. */
  names?: boolean;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(list.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <ul ref={list} data-drawn={seen} className={className}>
      {icons.map((icon, i) => {
        // Every icon is fitted to a 24 unit square
        const scale = `scale(${24 / (icon.box ?? 24)})`;
        const art = (
          <svg viewBox="-1 -1 26 26" className={cn("overflow-visible", size)} aria-hidden>
            <mask id={`${id}-${i}`} maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32">
              <path d={BRUSH} pathLength={1} className="paint" stroke="white" strokeWidth="6.5" fill="none" filter={`url(#${id}-bristles)`} />
            </mask>
            <g mask={`url(#${id}-${i})`}>
              <path d={icon.path} transform={scale} fillRule="evenodd" className="fill-primary" />
            </g>
            <g transform={scale}>
              <path d={icon.path} pathLength={1} className="sketch" fill="none" stroke="var(--primary)" strokeWidth="0.25" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>
        );
        const lift = "block transition-transform hover:-translate-y-2";
        return (
          <li
            key={icon.name}
            className="group relative"
            // Escape puts a tooltip away
            onKeyDown={(event) => event.key === "Escape" && (event.target as HTMLElement).blur()}
            style={{ "--delay": `${i * step}s` } as React.CSSProperties}>
            {icon.href ? (
              <a href={icon.href} aria-label={icon.name} className={lift}>
                {art}
              </a>
            ) : (
              <span role="img" aria-label={icon.name} tabIndex={0} className={lift}>
                {art}
              </span>
            )}
            {names && (
              <span
                aria-hidden
                className="invisible absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs text-background opacity-0 transition-all after:absolute after:inset-x-0 after:top-full after:h-4 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
              >
                {icon.name}
              </span>
            )}
          </li>
        );
      })}
      {/* Ragged edge that makes the fill look brushed on */}
      <li aria-hidden className="absolute size-0">
        <svg width="0" height="0">
          <filter id={`${id}-bristles`} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.08 0.9" numOctaves="2" />
            <feDisplacementMap in="SourceGraphic" scale="3.5" />
          </filter>
        </svg>
      </li>
    </ul>
  );
}
