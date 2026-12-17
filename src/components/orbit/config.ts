import { projects } from "@/content/site";

const looks = [
  { sector: "TELEMETRY", short: "Starlink" },
  { sector: "INTELLIGENCE", short: "CIA" },
  { sector: "COMMERCE", short: "Krown & Karat" },
  { sector: "LEARNING", short: "ProTech" },
  { sector: "PLATFORM", short: "Task Systems" },
  { sector: "OPERATIONS", short: "HRMS" },
];

export const planets = projects.map((project, i) => ({ ...project, ...looks[i] }));

/** Scroll progress 0..1: a short hero, one equal segment per planet, then the overview again. */
export const HERO = 0.08;
export const OUTRO = 0.07;
export const SEGMENT = (1 - HERO - OUTRO) / planets.length;
/** Parts of a segment: camera arrives at `arrive`, holds, and leaves at `leave`. */
export const PHASE = { arrive: 0.25, leave: 0.8, steps: [0.2, 0.36, 0.52] };
