"use client";

import { useState, useSyncExternalStore } from "react";
import { createPortal, flushSync } from "react-dom";

/** Runs before the first paint, so a dark visitor never sees a white flash. */
export const themeScript = `try{var t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")`;

export function watchTheme(changed: () => void) {
  const observer = new MutationObserver(changed);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export const isDark = () => document.documentElement.dataset.theme === "dark";

/** How far the preview reaches past the button. */
const REACH = 20;

/** A wobbly circle as a clip-path, so the spreading edge moves like the preview does. */
function blob(x: number, y: number, radius: number, phase: number) {
  const points = Array.from({ length: 72 }, (_, k) => {
    const a = (k / 72) * Math.PI * 2;
    const r = radius * (1 + 0.07 * Math.sin(3 * a + phase) + 0.05 * Math.sin(5 * a - phase * 1.7));
    return `${(x + r * Math.cos(a)).toFixed(1)}px ${(y + r * Math.sin(a)).toFixed(1)}px`;
  });
  return `polygon(${points.join(",")})`;
}

/** Swap the theme, letting the new one spread out from a point. */
function spread(change: () => void, x: number, y: number, from: number) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
  const transition = document.startViewTransition(change);
  // Far enough to pass the furthest corner, even where the edge dips inwards
  const to = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / 0.86;
  const frames = Array.from({ length: 9 }, (_, i) => ({ clipPath: blob(x, y, from + (to - from) * (i / 8) ** 1.6, i * 0.9) }));
  transition.ready
    .then(() => {
      const reveal = document.documentElement.animate(frames, { duration: 900, fill: "forwards", pseudoElement: "::view-transition-new(root)" });
      // Otherwise every switch leaves one finished animation behind
      return transition.finished.then(() => reveal.cancel());
    })
    // Skipped, for instance in a hidden tab: the theme has still changed
    .catch(() => {});
}

export function ThemeToggle() {
  // Where the preview sits while the mouse is over the button
  const [spot, setSpot] = useState<{ x: number; y: number; r: number } | null>(null);
  const dark = useSyncExternalStore(watchTheme, isDark, () => false);

  const measure = (button: HTMLElement) => {
    const box = button.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width / 2 + REACH };
  };

  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = dark ? "light" : "dark";
    const { x, y, r } = measure(event.currentTarget);
    // The preview must be gone before the page is photographed
    flushSync(() => setSpot(null));
    spread(() => (document.documentElement.dataset.theme = next), x, y, r);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private browsing: the choice just lasts for this visit
    }
  };

  return (
    <>
    <button
      type="button"
      onClick={toggle}
      onPointerEnter={(event) => event.pointerType === "mouse" && setSpot(measure(event.currentTarget))}
      onPointerLeave={() => setSpot(null)}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:text-foreground"
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.500 19 19M19 5l-1.5 1.5M6.500 17.500 5 19" />
          </>
        ) : (
          <path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z" />
        )}
      </svg>
    </button>
    {/* On the body, so it can see and recolour everything behind it */}
    {spot &&
      createPortal(
        <span aria-hidden className="theme-blob" style={{ left: spot.x - spot.r, top: spot.y - spot.r, width: spot.r * 2, height: spot.r * 2 }} />,
        document.body,
      )}
    </>
  );
}
