"use client";

import { useEffect, useRef } from "react";

const RAMP = "  .·:-=+*#";
const FONT_SIZE = 13;
const CELL_W = 10;
const CELL_H = 18;
const FRAME_MS = 1000 / 30;

const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Layered horizontal swells; returns 0..1.
const tide = (col: number, row: number, t: number) => {
  const a = Math.sin(col * 0.075 + row * 0.32 + t * 0.55);
  const b = Math.sin(col * 0.031 - row * 0.11 - t * 0.27);
  const c = Math.sin((col + row * 2.2) * 0.048 + t * 0.4);
  return Math.min(1, Math.max(0, 0.5 + a * 0.28 + b * 0.18 + c * 0.12));
};

export default function AsciiTide({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const root = getComputedStyle(document.documentElement);
    const token = (name: string) => `hsl(${root.getPropertyValue(name).trim()})`;
    const family = root.getPropertyValue("--font-jetbrains-mono").trim() || "monospace";
    const font = `${FONT_SIZE}px ${family}`;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let time = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = font;
      ctx.textBaseline = "top";
      const cols = Math.ceil(width / CELL_W);
      const rows = Math.ceil(height / CELL_H);
      const crests: [string, number, number, number][] = [];

      const teal = token("--primary");
      ctx.fillStyle = token("--muted-foreground");
      for (let r = 0; r < rows; r++) {
        // Calmer near the top, fuller toward the bottom of the viewport.
        const depth = 0.35 + 0.65 * smoothstep(0, 0.9, r / rows);
        for (let c = 0; c < cols; c++) {
          const v = tide(c, r, time);
          const index = Math.floor(v * (RAMP.length - 1) + 0.5);
          const char = RAMP[index];
          if (char === " ") continue;
          // Quieter behind the central text column.
          const side = 0.4 + 0.6 * smoothstep(0.12, 0.42, Math.abs(c / cols - 0.5));
          const alpha = depth * side * (0.25 + 0.75 * v);
          if (v > 0.84) {
            crests.push([char, c * CELL_W, r * CELL_H, alpha]);
            continue;
          }
          ctx.globalAlpha = alpha;
          ctx.fillText(char, c * CELL_W, r * CELL_H);
        }
      }

      ctx.fillStyle = teal;
      for (const [char, x, y, alpha] of crests) {
        ctx.globalAlpha = alpha;
        ctx.fillText(char, x, y);
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden || now - last < FRAME_MS) return;
      time += last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      draw();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.fonts?.load(font).then(draw).catch(() => {});
    resize();
    if (!reduce) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [dark]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-50 dark:opacity-60" />;
}
