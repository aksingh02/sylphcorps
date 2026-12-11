"use client";

import { useEffect, useRef } from "react";
import { useDeviceProfile, useInView } from "@/lib/useDeviceProfile";

type Leaf = { x: number; y: number; s: number; r: number; vr: number; vx: number; vy: number; ph: number; hue: number; a: number };

const greens = ["#7fb53a", "#5e9a2c", "#a6d46a", "#3f8a5a", "#c9e27f"];

/**
 * Leaves carried on the wind across a scene, drawn on a single canvas.
 * Leaf sprites are pre-rendered once; only drawImage runs per frame.
 * Runs only while visible, and draws one still frame for reduced motion.
 */
export default function LeafField({ density = 1, className = "" }: { density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const profile = useDeviceProfile();
  const visible = useInView(ref, "100px");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !profile) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, profile.quality === "high" ? 2 : 1.5);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Pre-render one sprite per colour.
    const sprites = greens.map((c) => {
      const s = document.createElement("canvas");
      s.width = 64;
      s.height = 64;
      const g = s.getContext("2d")!;
      g.translate(32, 32);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-26, 0);
      g.bezierCurveTo(-12, -18, 14, -18, 28, 0);
      g.bezierCurveTo(14, 18, -12, 18, -26, 0);
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.45)";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-24, 0);
      g.quadraticCurveTo(0, -2, 26, 0);
      g.stroke();
      return s;
    });

    const n = Math.round((profile.quality === "high" ? 46 : 22) * density);
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const spawn = (anywhere: boolean): Leaf => ({
      x: anywhere ? rand(-0.1, 1.1) * w : rand(-0.25, -0.05) * w,
      y: anywhere ? rand(0, 1) * h : rand(-0.1, 0.8) * h,
      s: rand(7, 17),
      r: rand(0, Math.PI * 2),
      vr: rand(-1.2, 1.2),
      vx: rand(38, 90),
      vy: rand(-8, 22),
      ph: rand(0, Math.PI * 2),
      hue: Math.floor(rand(0, sprites.length)),
      a: rand(0.55, 0.95),
    });
    const leaves = Array.from({ length: n }, () => spawn(true));

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const l of leaves) {
        if (dt) {
          l.x += l.vx * dt;
          l.y += (l.vy + Math.sin(t * 1.3 + l.ph) * 26) * dt;
          l.r += l.vr * dt;
          if (l.x > w + 40 || l.y > h + 40 || l.y < -60) Object.assign(l, spawn(false));
        }
        // Flutter: squash the leaf as it turns over in the wind.
        const flip = Math.abs(Math.cos(t * 2 + l.ph));
        ctx.save();
        ctx.globalAlpha = l.a;
        ctx.translate(l.x, l.y);
        ctx.rotate(l.r);
        ctx.scale(1, 0.35 + flip * 0.65);
        ctx.drawImage(sprites[l.hue], -l.s, -l.s, l.s * 2, l.s * 2);
        ctx.restore();
      }
    };

    if (profile.reduceMotion) {
      draw(0, 0);
      return;
    }
    if (!visible) return;

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      draw(now / 1000, dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [profile, visible, density]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
