"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** A game-style arrow that stands in for the scrollbar: it follows the page and can be dragged. */
export function ScrollPointer() {
  const track = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const rail = track.current!;
    const ship = arrow.current!;
    const icon = ship.firstElementChild as SVGElement;
    const range = () => document.documentElement.scrollHeight - window.innerHeight;
    let last = window.scrollY;
    let dragging = false;

    const update = () => {
      const max = range();
      const at = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      rail.style.visibility = max > 0 ? "visible" : "hidden";
      ship.style.top = `${at * 100}%`;
      // Point the way the page is moving
      if (window.scrollY !== last) icon.style.rotate = window.scrollY < last ? "180deg" : "0deg";
      last = window.scrollY;
    };

    const scrollToPointer = (y: number) => {
      const box = rail.getBoundingClientRect();
      window.scrollTo({ top: ((y - box.top) / box.height) * range(), behavior: "instant" });
    };
    const down = (event: PointerEvent) => {
      dragging = true;
      ship.setPointerCapture(event.pointerId);
      event.preventDefault();
    };
    const move = (event: PointerEvent) => dragging && scrollToPointer(event.clientY);
    const up = () => (dragging = false);

    // A click on the rail jumps there, so dragging is never the only way
    const jump = (event: MouseEvent) => event.target !== ship && !ship.contains(event.target as Node) && scrollToPointer(event.clientY);
    rail.addEventListener("click", jump);
    ship.addEventListener("pointerdown", down);
    ship.addEventListener("pointermove", move);
    ship.addEventListener("pointerup", up);
    ship.addEventListener("pointercancel", up);
    window.addEventListener("scroll", update, { passive: true });
    const size = new ResizeObserver(update);
    size.observe(document.body);
    update();

    return () => {
      rail.removeEventListener("click", jump);
      ship.removeEventListener("pointerdown", down);
      ship.removeEventListener("pointermove", move);
      ship.removeEventListener("pointerup", up);
      ship.removeEventListener("pointercancel", up);
      window.removeEventListener("scroll", update);
      size.disconnect();
    };
  }, [pathname]);

  return (
    // Keyboard, wheel and touch scrolling still work, so this is decoration to screen readers
    <div ref={track} aria-hidden className="fixed bottom-10 right-1 top-20 z-50 w-6 sm:right-3">
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-primary/30 to-transparent" />
      <div
        ref={arrow}
        className="absolute left-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center active:cursor-grabbing"
      >
        <svg viewBox="0 0 24 24" className="size-5 fill-primary transition-[rotate] duration-300 sm:size-6">
          <path d="M12 22 3 4l9 4.500L21 4Z" />
        </svg>
      </div>
    </div>
  );
}
