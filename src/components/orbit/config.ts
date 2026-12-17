import { projects } from "@/content/site";

const looks = [
  { accent: "#38bdf8", sector: "TELEMETRY", short: "Starlink" },
  { accent: "#2dd4bf", sector: "INTELLIGENCE", short: "CIA" },
  { accent: "#f5c451", sector: "COMMERCE", short: "Krown & Karat" },
  { accent: "#a78bfa", sector: "LEARNING", short: "ProTech" },
  { accent: "#fb8c4a", sector: "PLATFORM", short: "Task Systems" },
  { accent: "#818cf8", sector: "OPERATIONS", short: "HRMS" },
];

export const planets = projects.map((project, i) => ({ ...project, ...looks[i] }));

/** Scroll progress 0..1: a short hero, then one equal segment per planet. */
export const HERO = 0.08;
export const SEGMENT = (1 - HERO) / planets.length;
/** Parts of a segment: camera arrives at `arrive`, holds, and leaves at `leave`. */
export const PHASE = { arrive: 0.25, leave: 0.8, steps: [0.2, 0.36, 0.52] };
