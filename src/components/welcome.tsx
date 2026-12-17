"use client";

import { ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const WELCOME = "Welcome to Luxry's Galaxy";
const FADE = 700;

let shown = false;

/** Types a welcome, then fades away. Calls `onOpen` as the fade starts. */
export function Welcome({ onOpen }: { onOpen: () => void }) {
  const skip = useRef<() => void>(() => {});
  const [typed, setTyped] = useState(0);
  const [stage, setStage] = useState<"typing" | "leaving" | "done">("typing");
  const open = useRef(onOpen);
  useEffect(() => {
    open.current = onOpen;
  });

  useEffect(() => {
    const replay = window.location.search.includes("intro");
    const unwanted =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (!replay && (shown || window.location.hash !== "" || window.scrollY > 40));
    if (unwanted) {
      const id = requestAnimationFrame(() => {
        setStage("done");
        open.current();
      });
      return () => cancelAnimationFrame(id);
    }

    document.documentElement.style.overflow = "hidden";
    window.scrollTo({ top: 0, behavior: "instant" });

    const TYPE = 85;
    const leaveAt = 500 + WELCOME.length * TYPE + 1400;
    let start = 0;
    let raf = 0;
    let leaving = false;
    const finish = () => {
      shown = true;
      document.documentElement.style.overflow = "";
    };
    const tick = (now: number) => {
      start ||= now;
      const elapsed = now - start;
      setTyped(Math.max(0, Math.min(WELCOME.length, Math.floor((elapsed - 500) / TYPE))));
      if (elapsed >= leaveAt && !leaving) {
        leaving = true;
        setStage("leaving");
        open.current();
      }
      if (elapsed < leaveAt + FADE) raf = requestAnimationFrame(tick);
      else {
        finish();
        setStage("done");
      }
    };
    skip.current = () => (start = performance.now() - Math.max(leaveAt, performance.now() - start));
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (stage === "done") return null;

  return (
    <div
      className={`fixed inset-0 z-[60] grid place-items-center bg-background px-6 transition-opacity duration-700 ${stage === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"}`}
      onClick={() => skip.current()}
    >
      <p className="text-center font-heading text-2xl font-bold text-foreground sm:text-4xl lg:text-5xl">
        <span className="sr-only">{WELCOME}</span>
        <span aria-hidden>
          {WELCOME.slice(0, typed)}
          <span className="ml-1 animate-pulse text-primary">|</span>
        </span>
      </p>
      {stage === "typing" && (
        <button type="button" className="absolute bottom-6 right-6 py-2 font-mono text-xs text-muted-foreground hover:text-foreground">
          Skip <ChevronRight aria-hidden className="inline size-3.5" />
        </button>
      )}
    </div>
  );
}
