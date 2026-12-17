import { CanvasTexture, SRGBColorSpace } from "three";

/** Seeded random, so the planets look the same on every visit. */
export function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void;

function fill(ctx: CanvasRenderingContext2D, w: number, h: number, stops: string[]) {
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Wavy horizontal band that joins up where the texture wraps. */
function band(ctx: CanvasRenderingContext2D, w: number, y: number, thick: number, swell: number, waves: number) {
  ctx.beginPath();
  for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y + Math.sin((x / w) * Math.PI * 2 * waves) * swell);
  for (let x = w; x >= 0; x -= 8) ctx.lineTo(x, y + thick + Math.sin((x / w) * Math.PI * 2 * waves + 1) * swell);
  ctx.fill();
}

const painters: Paint[] = [
  // Starlink: navy tech grid
  (ctx, w, h, r) => {
    fill(ctx, w, h, ["#0b2a4a", "#0e4a73", "#07203b"]);
    ctx.strokeStyle = "rgba(103,232,249,.45)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += w / 24) ctx.strokeRect(x, 0, 0, h);
    for (let y = 0; y <= h; y += h / 12) ctx.strokeRect(0, y, w, 0);
    ctx.fillStyle = "#a5f3fc";
    for (let i = 0; i < 90; i++) dot(ctx, Math.floor(r() * 24) * (w / 24), Math.floor(r() * 12) * (h / 12), w / 300);
  },
  // CIA: neural network
  (ctx, w, h, r) => {
    fill(ctx, w, h, ["#042f2e", "#0f5e63", "#052e2b"]);
    const nodes = Array.from({ length: 70 }, () => [r() * w, r() * h]);
    ctx.strokeStyle = "rgba(94,234,212,.5)";
    ctx.fillStyle = "#ccfbf1";
    for (const [x, y] of nodes) {
      for (const [a, b] of nodes) {
        if (Math.hypot(x - a, y - b) < w / 9) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(a, b);
          ctx.stroke();
        }
      }
      dot(ctx, x, y, w / 220);
    }
  },
  // Krown & Karat: molten gold on obsidian
  (ctx, w, h, r) => {
    fill(ctx, w, h, ["#0c0a09", "#1c1410", "#0c0a09"]);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = `rgba(${200 + r() * 55},${140 + r() * 80},40,${0.25 + r() * 0.6})`;
      band(ctx, w, r() * h, 2 + r() * h * 0.05, r() * h * 0.08, 1 + Math.floor(r() * 4));
    }
  },
  // ProTech: violet and emerald aurora
  (ctx, w, h, r) => {
    fill(ctx, w, h, ["#2e1065", "#4c1d95", "#1e1b4b"]);
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 ? "rgba(52,211,153,.35)" : "rgba(192,132,252,.35)";
      band(ctx, w, r() * h, h * (0.02 + r() * 0.08), h * 0.09, 1 + Math.floor(r() * 3));
    }
  },
  // Task Systems: amber and terracotta bands
  (ctx, w, h, r) => {
    const tones = ["#7c2d12", "#c2410c", "#f59e0b", "#fdba74", "#9a3412"];
    for (let y = 0; y < h; y += h / 18) {
      ctx.fillStyle = tones[Math.floor(r() * tones.length)];
      ctx.fillRect(0, y - 2, w, h / 14);
      ctx.fillStyle = tones[Math.floor(r() * tones.length)];
      band(ctx, w, y, h * 0.015, h * 0.012, 2 + Math.floor(r() * 4));
    }
  },
  // HRMS: slate and indigo circuitry
  (ctx, w, h, r) => {
    fill(ctx, w, h, ["#1e1b4b", "#334155", "#111827"]);
    for (let i = 0; i < 130; i++) {
      const x = r() * w;
      const y = r() * h;
      ctx.fillStyle = "rgba(129,140,248,.55)";
      ctx.fillRect(x, y, r() * w * 0.08, 2);
      ctx.fillRect(x, y, 2, r() * h * 0.1);
      ctx.fillStyle = "#c7d2fe";
      dot(ctx, x, y, w / 320);
    }
  },
];

export function planetTexture(index: number, width: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = width / 2;
  painters[index](canvas.getContext("2d")!, width, width / 2, random(index * 97 + 13));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.3, "rgba(255,255,255,.35)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}
