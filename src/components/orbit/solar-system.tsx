"use client";

import { ArrowDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { NavBar } from "@/components/nav-bar";
import { PaintedHeadline } from "@/components/painted-headline";
import { isDark, watchTheme } from "@/components/theme-toggle";
import { Welcome } from "@/components/welcome";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

import { HERO, PHASE, SEGMENT, planets } from "./config";
import { OrbitControls } from "./orbit-controls";
import { PlanetDots } from "./planet-dots";
import { ProjectPanel } from "./project-panel";
import { createScene, type ScreenPoint } from "./scene";

export function SolarSystem() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const sunLabel = useRef<HTMLParagraphElement>(null);
  const [hud, setHud] = useState({ index: 0, step: 0 });
  const [hero, setHero] = useState(true);
  const [start, setStart] = useState(true);
  const [failed, setFailed] = useState(false);
  const [launching, setLaunching] = useState(false);
  const engine = useRef<{ scene: ReturnType<typeof createScene>; snap: () => void } | null>(null);
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  const timer = useRef(0);
  const router = useRouter();
  const [opened, setOpened] = useState(false);
  const openedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    const root = section.current!;
    const view = stage.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: ReturnType<typeof createScene>;
    try {
      scene = createScene(canvasHost.current!, still, isDark());
    } catch {
      const id = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(id);
    }

    const target = () => {
      const range = root.offsetHeight - view.offsetHeight;
      // Zero while the page is hidden in memory, which would otherwise give NaN
      return range > 0 ? Math.min(1, Math.max(0, -root.getBoundingClientRect().top / range)) : 0;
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

    // Take up the new scroll position at once, without playing what lies between
    engine.current = { scene, snap: () => (progress = target()) };

    const tick = (now: number) => {
      const delta = previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60;
      previous = now;
      // Lerp 0.08 per 60fps frame, the same speed on any refresh rate
      progress += (target() - progress) * (still ? 1 : 1 - Math.pow(0.92, delta * 60));

      const frame = scene.render(progress, delta, openedRef.current, pausedRef.current);
      const overview = (1 - Math.min(1, frame.focus * 3)) * frame.reveal;
      frame.labels.forEach((point, i) => place(labels.current[i], point, overview));
      place(sunLabel.current, frame.sun, overview);

      const index = Math.min(planets.length - 1, Math.max(0, Math.floor((progress - HERO) / SEGMENT)));
      const local = (progress - HERO) / SEGMENT - index;
      const settled = frame.flight > 0.65;
      const step =
        !settled || progress < HERO || local > PHASE.leave ? 0 : PHASE.steps.filter((at) => local >= at).length;
      setHud((old) => (old.index === index && old.step === step ? old : { index, step }));
      setHero(frame.focus < 0.1 && step === 0);
      setStart(progress < HERO * 0.7);
      raf = requestAnimationFrame(tick);
    };

    // Render only while the tab is visible and the section is on screen
    const sync = () => {
      cancelAnimationFrame(raf);
      previous = 0;
      progress = target();
      if (onScreen && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    const size = new ResizeObserver(() => scene.resize());
    const unwatch = watchTheme(() => scene.setTheme(isDark()));
    // The theme may have changed while this page was kept in memory
    scene.setTheme(isDark());
    visibility.observe(root);
    size.observe(view);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      cancelAnimationFrame(raf);
      visibility.disconnect();
      unwatch();
      size.disconnect();
      document.removeEventListener("visibilitychange", sync);
      scene.dispose();
      engine.current = null;
      // The page is kept in memory after leaving it, so undo the launch
      clearTimeout(timer.current);
      setLaunching(false);
    };
  }, []);

  /** Go straight to a planet, or to the overview with -1. */
  const go = (i: number) => {
    const root = section.current!;
    const range = root.offsetHeight - stage.current!.offsetHeight;
    const at = i < 0 ? 0 : HERO + SEGMENT * (i + 0.66);
    engine.current?.scene.fly();
    window.scrollTo({ top: root.offsetTop + at * range, behavior: "instant" });
    engine.current?.snap();
  };

  const launch = (event: React.MouseEvent, i: number) => {
    const newTab = event.metaKey || event.ctrlKey || event.shiftKey;
    if (newTab || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    setLaunching(true);
    engine.current?.scene.launch(i);
    timer.current = window.setTimeout(() => router.push(`/work/${planets[i].slug}`), 1150);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && hud.step > 0 && go(-1);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (failed) {
    return (
      <section id="work" className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16">
        <h1 className="text-4xl font-bold">{site.headlineLines.join(" ")}</h1>
        {planets.map((planet) => (
          <Link key={planet.slug} href={`/work/${planet.slug}`} className="rounded border bg-card p-4">
            <span className="block font-bold">{planet.title}</span>
            <span className="text-muted-foreground">{planet.summary}</span>
          </Link>
        ))}
      </section>
    );
  }

  // Held invisible behind the welcome, then animated in
  const arrive = opened ? "from-left" : "opacity-0";
  const open = hud.step > 0 && !launching;
  return (
    <>
      <Welcome
        onOpen={() => {
          openedRef.current = true;
          setOpened(true);
        }}
      />
      <NavBar
        className={cn(
          "fixed inset-x-0 top-0 z-40 bg-background/90 px-4 backdrop-blur transition duration-700 ease-out sm:px-8",
          opened && !launching ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0",
        )}
        onNavigate={(href) => {
          if (href === "/#work") go(0);
          else document.querySelector(href.slice(1))?.scrollIntoView({ behavior: "instant" });
          return true;
        }}
      />
    <section ref={section} id="work" className="relative h-[1500lvh] bg-background">
      {/* Keyboard and screen-reader route to every project */}
      <ul className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:left-3 focus-within:top-16 focus-within:z-50 focus-within:flex focus-within:flex-col focus-within:gap-1 focus-within:rounded-md focus-within:border focus-within:bg-card focus-within:p-3 focus-within:text-sm">
        {planets.map((item) => (
          <li key={item.slug}>
            <Link href={`/work/${item.slug}`}>
              {item.title}: {item.summary}
            </Link>
          </li>
        ))}
      </ul>

      <div ref={stage} className="sticky top-0 h-dvh overflow-hidden">
        <div
          ref={canvasHost}
          aria-hidden
          // Sideways swipes turn the system; up and down still scrolls the page
          className={cn("absolute inset-0 touch-pan-y select-none", hero && "cursor-grab active:cursor-grabbing")}
          onPointerDown={(event) => {
            drag.current = { x: event.clientX, y: event.clientY, moved: 0 };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const from = drag.current;
            if (!from || !hero) return;
            const dx = event.clientX - from.x;
            const dy = event.clientY - from.y;
            engine.current?.scene.rotate(dx, dy);
            drag.current = { x: event.clientX, y: event.clientY, moved: from.moved + Math.abs(dx) + Math.abs(dy) };
          }}
          onPointerUp={(event) => {
            const tapped = drag.current && drag.current.moved < 6;
            drag.current = null;
            if (!tapped || !hero) return;
            const box = event.currentTarget.getBoundingClientRect();
            const planetAt = engine.current?.scene.pick(event.clientX - box.left, event.clientY - box.top) ?? -1;
            if (planetAt >= 0) go(planetAt);
          }}
          onPointerCancel={() => (drag.current = null)}
        />

        <header
          className={cn(
            "pointer-events-none absolute inset-x-0 top-16 z-10 flex flex-col gap-3 px-5 transition duration-500 md:top-[18%] md:max-w-md md:px-8 lg:max-w-lg",
            hero ? "opacity-100" : "-translate-y-4 opacity-0",
          )}
        >
          <p className={cn("font-mono text-[11px] text-muted-foreground", arrive)} style={{ animationDelay: "1.6s" }}>
            {site.role} · {site.location} · aka {site.alias}
          </p>
          <PaintedHeadline drawn={opened} />
          <p className={cn("max-w-md text-[13px] leading-relaxed text-muted-foreground lg:text-base", arrive)} style={{ animationDelay: "2.4s" }}>
            {site.about}
          </p>
          <dl className={cn("hidden gap-8 pt-2 sm:flex", arrive)} style={{ animationDelay: "2.8s" }}>
            {[...site.facts, { value: String(planets.length), label: "projects to explore" }].map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse">
                <dt className="font-mono text-[11px] text-muted-foreground">{fact.label}</dt>
                <dd className="font-heading text-2xl font-bold text-primary">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </header>
        <p
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-14 z-10 text-center font-mono text-xs text-muted-foreground transition-opacity",
            start && opened ? "opacity-100 delay-[7s]" : "opacity-0",
          )}
        >
          Drag to look around · Scroll to explore <ArrowDown aria-hidden className={cn("inline size-3.5", !paused && "animate-bounce motion-reduce:animate-none")} />
        </p>

        <p
          ref={sunLabel}
          className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap font-mono text-[10px] tracking-[0.25em] text-muted-foreground"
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
            onClick={() => go(i)}
            className="invisible absolute left-0 top-0 whitespace-nowrap rounded-full border border-primary bg-card/90 px-2.5 py-1.5 font-mono text-[10px] sm:text-xs"
          >
            {item.short}
          </button>
        ))}

        <OrbitControls
          visible={hero && opened}
          disabled={!hero}
          paused={paused}
          onTurn={(angle) => engine.current?.scene.turnBy(angle)}
          onPause={() => {
            pausedRef.current = !paused;
            setPaused(!paused);
          }}
        />

        <ProjectPanel
          index={hud.index}
          step={hud.step}
          open={open}
          onClose={() => go(-1)}
          onLaunch={(event) => launch(event, hud.index)}
        />

        <PlanetDots active={hero ? -1 : hud.index} onSelect={go} />

        {/* Black flash at the end of the dive */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 z-30 bg-black",
            launching ? "opacity-100 transition-opacity delay-700 duration-300" : "opacity-0",
          )}
        />
      </div>
    </section>
    </>
  );
}
