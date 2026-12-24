"use client";

// Self-contained port of an ASCII black hole: a ring of gas whose far side bends over the hole.
import { useEffect, useRef } from "react";

const CHARSET = " .:-=+*#%@";
const FONT_SIZE = 12;
const CELL_W = 8;
const CELL_H = 14;
const FRAME_MS = 1000 / 30;
const BUCKETS = 8;
const DISK = 4;
const TILT = 0.3;
const SPEED = 1;
const STARS = 60;

type RGB = [number, number, number];

const fract = (v: number) => v - Math.floor(v);
const hash = (i: number, j: number) => fract(Math.sin(i * 127.1 + j * 311.7) * 43758.5453);

const noise = (x: number, y: number) => {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
};

const hex = (value: string): RGB => {
  const n = parseInt(value.replace("#", ""), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

const mix = (a: RGB, b: RGB, t: number) => {
  const k = Math.min(1, Math.max(0, t));
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;
};

export default function AsciiBlackHole({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // Cool outer gas → hot inner gas, in the site's teal.
    const cool = hex(dark ? "#14b8a6" : "#0f766e");
    const hot = hex(dark ? "#ccfbf1" : "#042f2e");
    const palette = Array.from({ length: BUCKETS }, (_, i) => mix(cool, hot, i / (BUCKETS - 1)));
    const starColor = dark ? "#94a3b8" : "#64748b";
    const family =
      getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains-mono").trim() || "monospace";
    const font = `${FONT_SIZE}px ${family}`;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const pointer = { x: 0, y: 0, active: false };
    const view = { tilt: TILT, roll: -0.16 };
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let time = 0;

    const draw = (delta: number) => {
      const over = pointer.active && !reduce;
      const ease = Math.min(1, delta * 4);
      view.tilt += ((over ? TILT + (pointer.y / height - 0.5) * 0.5 : TILT) - view.tilt) * ease;
      view.roll += ((over ? (pointer.x / width - 0.5) * 0.7 : -0.16) - view.roll) * ease;

      const cols = Math.ceil(width / CELL_W);
      const rows = Math.ceil(height / CELL_H);
      const unit = Math.min(width / (DISK * 2.3), height / 4.6);
      const squash = 0.08 + 0.5 * Math.max(0, Math.min(1, view.tilt));
      const cos = Math.cos(view.roll);
      const sin = Math.sin(view.roll);
      const t = time * SPEED;
      const cells: [number, number, string, number][][] = palette.map(() => []);

      for (let row = 0; row < rows; row++) {
        const py = ((row + 0.5) * CELL_H - height / 2) / unit;
        for (let col = 0; col < cols; col++) {
          const px = ((col + 0.5) * CELL_W - width / 2) / unit;
          const x = px * cos + py * sin;
          const y = -px * sin + py * cos;
          const r = Math.hypot(x, y);
          if (r > DISK + 0.5) continue;
          const dy = y / squash;
          const rd = Math.hypot(x, dy);
          let glow = 0;
          let heat = 0;
          if (rd > 1.45 && rd < DISK && (y > 0 || r > 1)) {
            const a = Math.atan2(dy, x) - (t * 1.6) / Math.pow(rd, 1.5);
            const streak = 0.45 + 0.55 * noise(Math.cos(a) * 2.2 + rd * 1.7, Math.sin(a) * 2.2 + rd * 0.9);
            const fade = Math.pow((DISK - rd) / (DISK - 1.45), 1.3) * Math.min(1, (rd - 1.45) * 5);
            glow = fade * streak * (1 + 0.55 * (-x / rd)) * 1.25;
            heat = fade;
          }
          if (r > 1) {
            const a = Math.atan2(y, x) + t * 0.5;
            const arch =
              Math.exp(-(((r - 1.62) / 0.38) ** 2)) *
              (y < 0 ? 0.95 : 0.5) *
              (0.6 + 0.4 * noise(Math.cos(a) * 3 + 5, Math.sin(a) * 3));
            const ring = Math.exp(-(((r - 1.1) / 0.1) ** 2)) * 1.1;
            if (arch > glow) heat = Math.max(heat, 0.55);
            glow = Math.max(glow, arch, ring);
            if (ring > 0.4) heat = 1;
          }
          if (glow < 0.05) continue;
          const level = Math.min(1, glow / 1.3);
          const char = CHARSET[Math.max(1, Math.round(level * (CHARSET.length - 1)))];
          const bucket = Math.round(Math.min(1, heat * 0.6 + glow * 0.5) * (BUCKETS - 1));
          cells[bucket].push([col * CELL_W, row * CELL_H, char, 0.6 + 0.4 * level]);
        }
      }

      ctx.clearRect(0, 0, width, height);
      ctx.font = font;
      ctx.textBaseline = "top";
      cells.forEach((list, i) => {
        ctx.fillStyle = palette[i];
        for (const [x, y, char, alpha] of list) {
          ctx.globalAlpha = alpha;
          ctx.fillText(char, x, y);
        }
      });

      ctx.fillStyle = starColor;
      for (let i = 0; i < STARS; i++) {
        const sx = hash(i, 1) * width;
        const sy = hash(i, 2) * height;
        if (Math.hypot(sx - width / 2, sy - height / 2) < unit * 2.2) continue;
        ctx.globalAlpha = 0.15 + 0.3 * (0.5 + 0.5 * Math.sin(t * (0.6 + hash(i, 4)) + i));
        const char = hash(i, 3) > 0.85 ? "+" : ".";
        ctx.fillText(char, Math.floor(sx / CELL_W) * CELL_W, Math.floor(sy / CELL_H) * CELL_H);
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(1);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden || now - last < FRAME_MS) return;
      const delta = last ? Math.min(0.1, (now - last) / 1000) : 0;
      time += delta;
      last = now;
      draw(delta);
    };

    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.fonts?.load(font).then(() => draw(0)).catch(() => {});
    resize();
    if (!reduce) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [dark]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-40 dark:opacity-50" />;
}
