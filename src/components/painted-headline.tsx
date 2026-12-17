import { site } from "@/content/site";

/** Level strokes, closer together than the brush is wide, so no letter is missed. */
const BRUSH = [10, 45, 80, 115, 150, 185, 220]
  .map((y, i) => {
    const [from, to] = i % 2 ? [540, -40] : [-40, 540];
    return `${i ? "L" : "M"}${from} ${y} L${to} ${y + 6}`;
  })
  .join(" ");

/** The headline as line art that is then brushed in. SVG text does not wrap, so lines are fixed. */
export function PaintedHeadline({ drawn }: { drawn: boolean }) {
  const lines = site.headlineLines.map((line, i) => (
    <tspan key={line} x="2" y={58 + i * 70}>
      {line}
    </tspan>
  ));
  const text = "font-heading text-[64px] font-bold tracking-tight";

  return (
    <h1 data-drawn={drawn} style={{ "--delay": "1.6s" } as React.CSSProperties}>
      <span className="sr-only">{site.headlineLines.join(" ")}</span>
      <svg viewBox="0 0 500 220" className="w-full max-w-[19rem] overflow-visible sm:max-w-sm lg:max-w-lg" aria-hidden>
        <mask id="headline-brush" maskUnits="userSpaceOnUse" x="-60" y="-40" width="620" height="300">
          <path d={BRUSH} pathLength={1} className="paint" fill="none" stroke="white" strokeWidth="48" strokeLinejoin="round" />
        </mask>
        <text className={`${text} fill-primary`} mask="url(#headline-brush)">
          {lines}
        </text>
        <text className={`${text} ink`} fill="none" stroke="var(--primary)" strokeWidth="1">
          {lines}
        </text>
      </svg>
    </h1>
  );
}
