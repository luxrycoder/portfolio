"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { site } from "@/content/site";
import { cn } from "@/lib/utils";

import { HERO, PHASE, SEGMENT, planets } from "./config";
import { Preview } from "./preview";
import { createScene, type ScreenPoint } from "./scene";

const nav = [
  { label: "Selected work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
  { label: "Resume", href: site.linkedin },
];

export function SolarSystem() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const sunLabel = useRef<HTMLParagraphElement>(null);
  const [hud, setHud] = useState({ index: 0, step: 0 });
  const [hero, setHero] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const root = section.current!;
    const view = stage.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: ReturnType<typeof createScene>;
    try {
      scene = createScene(canvasHost.current!, still);
    } catch {
      const id = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(id);
    }

    const target = () => {
      const range = root.offsetHeight - view.offsetHeight;
      return Math.min(1, Math.max(0, -root.getBoundingClientRect().top / range));
    };
    const place = (element: HTMLElement | null, point: ScreenPoint, opacity: number) => {
      if (!element) return;
      const shown = point.visible && opacity > 0.05;
      element.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`;
      element.style.opacity = shown ? String(opacity) : "0";
      element.style.visibility = shown ? "visible" : "hidden";
    };

    let progress = target();
    let previous = 0;
    let raf = 0;
    let onScreen = true;

    const tick = (now: number) => {
      const delta = previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60;
      previous = now;
      // Lerp 0.08 per 60fps frame, the same speed on any refresh rate
      progress += (target() - progress) * (still ? 1 : 1 - Math.pow(0.92, delta * 60));

      const frame = scene.render(progress, delta);
      const overview = (1 - Math.min(1, frame.focus * 3)) * frame.reveal;
      frame.labels.forEach((point, i) => place(labels.current[i], point, overview));
      place(sunLabel.current, frame.sun, overview);

      const index = Math.min(planets.length - 1, Math.max(0, Math.floor((progress - HERO) / SEGMENT)));
      const local = (progress - HERO) / SEGMENT - index;
      const step = progress < HERO || local > PHASE.leave ? 0 : PHASE.steps.filter((at) => local >= at).length;
      setHud((old) => (old.index === index && old.step === step ? old : { index, step }));
      setHero(progress < HERO * 0.7);
      raf = requestAnimationFrame(tick);
    };

    // Render only while the tab is visible and the section is on screen
    const sync = () => {
      cancelAnimationFrame(raf);
      previous = 0;
      if (onScreen && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    const size = new ResizeObserver(() => scene.resize());
    visibility.observe(root);
    size.observe(view);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      cancelAnimationFrame(raf);
      visibility.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", sync);
      scene.dispose();
    };
  }, []);

  /** Scroll to the point where planet `i` has its whole panel showing. */
  const jump = (i: number) => {
    const root = section.current!;
    const range = root.offsetHeight - stage.current!.offsetHeight;
    const at = HERO + SEGMENT * (i + 0.66);
    window.scrollTo({ top: root.offsetTop + at * range, behavior: "smooth" });
  };

  if (failed) {
    return (
      <section id="work" className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16">
        <h1 className="text-4xl font-bold">{site.headline}</h1>
        {planets.map((planet) => (
          <Link key={planet.slug} href={`/work/${planet.slug}`} className="rounded border bg-card p-4">
            <span className="block font-bold">{planet.title}</span>
            <span className="text-muted-foreground">{planet.summary}</span>
          </Link>
        ))}
      </section>
    );
  }

  const planet = planets[hud.index];
  const open = hud.step > 0;
  const reveal = (step: number) =>
    cn(
      "transition duration-500 ease-out motion-reduce:transition-none",
      hud.step >= step ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
    );

  return (
    <section ref={section} id="work" className="relative h-[1400lvh] bg-[#060913]">
      {/* Keyboard and screen-reader route to every project */}
      <ul className="sr-only">
        {planets.map((item) => (
          <li key={item.slug}>
            <Link href={`/work/${item.slug}`}>
              {item.title}: {item.summary}
            </Link>
          </li>
        ))}
      </ul>

      <div ref={stage} className="sticky top-0 h-dvh overflow-hidden">
        <div ref={canvasHost} className="absolute inset-0" aria-hidden />

        <nav className="absolute inset-x-0 top-0 z-20 flex h-14 items-center justify-between gap-3 px-4 sm:px-8">
          <span className="hidden font-heading font-bold sm:block">{site.name}</span>
          <ul className="flex w-full justify-between text-[13px] text-slate-300 sm:w-auto sm:gap-7 sm:text-sm">
            {nav.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  onClick={(event) => {
                    if (item.href !== "#work") return;
                    event.preventDefault();
                    jump(0);
                  }}
                  className="block py-3 hover:text-white"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <header
          className={cn(
            "pointer-events-none absolute inset-x-0 top-16 z-10 flex flex-col gap-3 px-5 transition duration-500 md:top-1/4 md:max-w-md md:px-8 lg:max-w-lg",
            hero ? "opacity-100" : "-translate-y-4 opacity-0",
          )}
        >
          <p className="font-mono text-[11px] text-slate-400">
            {site.role} · {site.location}
          </p>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-6xl">{site.headline}</h1>
          <p className="max-w-md text-sm leading-relaxed text-slate-300 lg:text-base">{site.description}</p>
        </header>
        <p
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-14 z-10 text-center font-mono text-xs text-slate-400 transition-opacity",
            hero ? "opacity-100" : "opacity-0",
          )}
        >
          Scroll to explore system <span className="inline-block animate-bounce motion-reduce:animate-none">↓</span>
        </p>

        <p
          ref={sunLabel}
          className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap font-mono text-[10px] tracking-[0.25em] text-sky-200"
        >
          PORTFOLIO ORBIT
        </p>
        {planets.map((item, i) => (
          <button
            key={item.slug}
            ref={(element) => {
              labels.current[i] = element;
            }}
            type="button"
            tabIndex={-1}
            onClick={() => jump(i)}
            className="invisible absolute left-0 top-0 whitespace-nowrap rounded-full border bg-[#060913]/75 px-2.5 py-1 font-mono text-[10px] sm:text-xs"
            style={{ borderColor: item.accent }}
          >
            {item.short}
          </button>
        ))}

        {/* HUD: bottom sheet on phones, right-hand panel from 768px */}
        <aside
          aria-live="polite"
          inert={!open}
          className={cn(
            "absolute inset-x-0 bottom-0 z-10 h-[55dvh] p-3 pb-11 transition duration-500 ease-out motion-reduce:transition-none",
            "md:inset-y-0 md:left-auto md:right-[5%] md:my-auto md:h-[min(40rem,80dvh)] md:w-[45%] md:max-w-xl md:p-0",
            open ? "translate-x-0 translate-y-0 opacity-100" : "translate-y-full opacity-0 md:translate-x-16 md:translate-y-0",
          )}
        >
          <div
            className="relative flex h-full flex-col gap-2 overflow-y-auto rounded-xl border bg-slate-950/55 p-4 backdrop-blur-lg md:gap-4 md:p-6"
            style={{ borderColor: `${planet.accent}66`, boxShadow: `0 0 40px ${planet.accent}22` }}
          >
            {["left-1.5 top-1.5 border-l-2 border-t-2", "right-1.5 top-1.5 border-r-2 border-t-2", "bottom-1.5 left-1.5 border-b-2 border-l-2", "bottom-1.5 right-1.5 border-b-2 border-r-2"].map(
              (corner) => (
                <span key={corner} aria-hidden className={`absolute size-3 ${corner}`} style={{ borderColor: planet.accent }} />
              ),
            )}
            <div className={cn("flex min-h-20 flex-1 flex-col gap-1.5", reveal(1))}>
              <p className="font-mono text-[11px] tracking-widest" style={{ color: planet.accent }}>
                SECTOR 0{hud.index + 1} {"//"} {planet.sector}
              </p>
              <div className="min-h-0 flex-1">
                <Preview index={hud.index} accent={planet.accent} />
              </div>
            </div>
            <div className={reveal(2)}>
              <h2 className="text-lg font-bold leading-tight md:text-3xl">{planet.title}</h2>
              <p className="mt-1 text-[13px] leading-snug text-slate-300 md:text-base md:leading-relaxed">{planet.summary}</p>
            </div>
            <ul className="flex flex-wrap gap-1.5 font-mono text-[10px] md:text-xs">
              {planet.stack.map((tool, i) => (
                <li key={tool} className={cn("rounded border border-slate-600 px-2 py-0.5", reveal(3))} style={{ transitionDelay: `${i * 70}ms` }}>
                  {tool}
                </li>
              ))}
            </ul>
            <Link
              href={`/work/${planet.slug}`}
              className={cn("flex h-10 shrink-0 items-center justify-center rounded-md text-sm font-semibold text-slate-950 md:h-11", reveal(3))}
              style={{ background: planet.accent }}
            >
              Launch Project ↗
            </Link>
          </div>
        </aside>

        <ul className="absolute bottom-1 left-1/2 z-20 flex -translate-x-1/2 md:bottom-4 md:left-[22.5%]">
          {planets.map((item, i) => {
            const active = !hero && hud.index === i;
            return (
              <li key={item.slug}>
                <button type="button" onClick={() => jump(i)} aria-label={`Go to ${item.title}`} aria-current={active} className="grid size-9 place-items-center">
                  <span
                    className={cn("block h-2 rounded-full transition-all", active ? "w-6" : "w-2 opacity-50")}
                    style={{ background: item.accent }}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
