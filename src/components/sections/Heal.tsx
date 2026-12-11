"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { healingStages } from "@/lib/site";
import { useTheme } from "@/lib/useTheme";

gsap.registerPlugin(ScrollTrigger);

type Mote = { x: number; y: number; r: number; vx: number; vy: number; seed: number };

/** Pre-rendered soft sprite, so each frame only blits images. */
function sprite(rgb: string, size: number, hard = 0) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${rgb},1)`);
  grad.addColorStop(hard, `rgba(${rgb},0.55)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

/* Deterministic stars for the clean night sky. */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const stars = Array.from({ length: 110 }, (_, i) => ({
  x: rnd() * 100,
  y: rnd() * 58,
  r: 0.4 + rnd() * 1.3,
  twinkle: i % 4 === 0,
  t: 3 + rnd() * 4,
  d: -rnd() * 6,
}));

const trees = Array.from({ length: 26 }, (_, i) => ({
  x: 20 + i * 56 + ((i * 37) % 23),
  y: 262 + ((i * 53) % 26) - 8,
  s: 0.75 + ((i * 29) % 10) / 14,
}));

/**
 * Healing the Earth — the signature scroll story.
 * The section pins while you scroll: smog hangs over a dull valley and a
 * brown river. As it lifts, wind sweeps through, the river runs blue and the
 * hills turn green. By day the sun and birds return; by night the stars come
 * out, the moon rises and the river carries its light.
 */
export default function Heal() {
  const ref = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  const [stage, setStage] = useState(0);
  const reduce = useReducedMotion();
  const theme = useTheme();
  const night = theme === "dark";

  /* Scroll progress → CSS variable + caption stage. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last = 0;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progress.current = self.progress;
        el.style.setProperty("--p", self.progress.toFixed(4));
        el.style.setProperty("--wind", Math.max(0, 1 - Math.abs(self.progress - 0.55) * 3.2).toFixed(3));
        const s = Math.min(2, Math.floor(self.progress * 3.2));
        if (s !== last) {
          last = s;
          setStage(s);
        }
      },
    });
    return () => st.kill();
  }, []);

  /* Particle canvas: smog that thins out, then pollen (day) or fireflies (night). */
  useEffect(() => {
    const cv = canvas.current;
    const el = ref.current;
    if (!cv || !el) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const smog = sprite(night ? "70,58,44" : "128,116,98", 96);
    const spark = sprite(night ? "214,255,150" : "255,253,235", 32, 0.25);
    const small = window.matchMedia("(max-width: 767px)").matches;
    const N = small ? 45 : 90;
    let w = 0;
    let h = 0;
    const motes: Mote[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 1 : 1.5);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    let s = 11;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < N; i++) {
      motes.push({ x: rand() * w, y: rand() * h, r: 50 + rand() * 110, vx: 6 + rand() * 14, vy: (rand() - 0.5) * 4, seed: rand() });
    }

    let raf = 0;
    let last = performance.now();
    let visible = false;
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = progress.current;
      ctx.clearRect(0, 0, w, h);
      const haze = Math.pow(Math.max(0, 1 - p * 1.25), 1.4);
      const glow = Math.pow(Math.min(1, Math.max(0, (p - 0.3) / 0.6)), 1.2);
      for (const m of motes) {
        if (!reduce) {
          m.x += m.vx * dt * (1 + p * 2);
          m.y += m.vy * dt - p * 20 * dt * (0.5 + m.seed);
        }
        if (m.x - m.r > w) m.x = -m.r;
        if (m.y + m.r < 0) m.y = h + m.r;
        if (m.y - m.r > h) m.y = -m.r;
        if (haze > 0.01) {
          const r = m.r * (1 - p * 0.4);
          ctx.globalAlpha = haze * (0.2 + m.seed * 0.25);
          ctx.drawImage(smog, m.x - r, m.y - r, r * 2, r * 2);
        }
        if (glow > 0.01 && m.seed > 0.35) {
          const twinkle = reduce ? 1 : 0.55 + 0.45 * Math.sin(now / 650 + m.seed * 20);
          const size = 3 + m.seed * 7;
          // Fireflies stay low over the valley at night; pollen drifts everywhere by day.
          const y = night ? h * 0.55 + ((m.y * 0.45) % (h * 0.45)) : m.y;
          ctx.globalAlpha = glow * twinkle * (night ? 0.95 : 0.7);
          ctx.drawImage(spark, m.x - size / 2, y - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(el);
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(cv);
    const onScroll = () => reduce && draw(performance.now());
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [reduce, night]);

  const s = healingStages[stage];
  const title = night && "nightTitle" in s ? s.nightTitle : s.title;
  const body = night && "nightBody" in s ? s.nightBody : s.body;

  return (
    <section
      ref={ref}
      id="heal"
      aria-labelledby="heal-title"
      className="relative h-[240svh] md:h-[300svh]"
      style={{ ["--p" as string]: 0 }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Clear sky underneath: daylight blue, or a deep, clean night blue */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_bottom,#6fb9e6_0%,#a9dcf2_40%,#dff2f0_75%,var(--bg)_100%)] dark:bg-[linear-gradient(to_bottom,#020818_0%,#071a3a_40%,#0d2c4a_70%,var(--bg)_100%)]"
        />

        {/* Day: soft light high in the sky */}
        <div
          aria-hidden
          className="absolute inset-0 [background:radial-gradient(60%_40%_at_75%_15%,rgb(255_255_255/0.65),transparent_70%)] dark:hidden"
          style={{ opacity: "var(--p)" }}
        />

        {/* Night: the Milky Way and stars, only visible once the air is clean */}
        <div aria-hidden className="absolute inset-0 hidden dark:block" style={{ opacity: "clamp(0, var(--p) * 1.6 - 0.35, 1)" }}>
          <div className="absolute inset-0 [background:linear-gradient(118deg,transparent_28%,rgb(150_170_255/0.07)_42%,rgb(225_232_255/0.16)_50%,rgb(150_170_255/0.07)_58%,transparent_72%)]" />
          <div className="absolute inset-x-0 top-0 h-[62%]">
            {stars.map((st, i) => (
              <span
                key={i}
                className={`absolute rounded-full bg-[#f4f8ff] ${st.twinkle ? "star" : "opacity-80"}`}
                style={
                  {
                    left: `${st.x}%`,
                    top: `${(st.y / 58) * 100}%`,
                    width: `${st.r * 2}px`,
                    height: `${st.r * 2}px`,
                    "--t": `${st.t}s`,
                    "--d": `${st.d}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>

        {/* Sun by day, moon by night, rising as the air clears */}
        <div
          aria-hidden
          className="absolute right-[12%] top-[13%] h-24 w-24 rounded-full md:h-36 md:w-36"
          style={{
            opacity: "clamp(0, var(--p) * 1.4 - 0.2, 1)",
            transform: "translate3d(0, calc((1 - var(--p)) * 110px), 0)",
          }}
        >
          <span className="absolute -inset-16 rounded-full bg-[radial-gradient(circle,rgb(255_236_170/0.55),transparent_65%)] dark:bg-[radial-gradient(circle,rgb(200_220_255/0.28),transparent_65%)]" />
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_40%_35%,#fffbe6,#ffe08a_70%)] shadow-[0_0_80px_rgb(255_220_120/0.7)] dark:bg-[radial-gradient(circle_at_38%_35%,#ffffff,#e4ebf5_60%,#c9d4e4)] dark:shadow-[0_0_70px_rgb(210_225_255/0.45)]" />
          <span className="absolute left-[55%] top-[30%] hidden h-[18%] w-[18%] rounded-full bg-[#bfcadb]/60 dark:block" />
          <span className="absolute left-[30%] top-[58%] hidden h-[12%] w-[12%] rounded-full bg-[#bfcadb]/50 dark:block" />
        </div>

        {/* Birds return by day */}
        <svg
          aria-hidden
          viewBox="0 0 200 60"
          className="absolute left-[8%] top-[22%] w-40 text-[#1f3b46] dark:hidden md:w-56"
          style={{ opacity: "clamp(0, var(--p) * 2 - 1, 0.8)", transform: "translate3d(calc(var(--p) * 90px), 0, 0)" }}
        >
          {[
            [20, 30, 1],
            [60, 18, 0.8],
            [95, 34, 0.9],
            [140, 22, 0.7],
          ].map(([x, y, k], i) => (
            <path key={i} d={`M${x} ${y} q ${6 * k} ${-6 * k} ${12 * k} 0 q ${6 * k} ${-6 * k} ${12 * k} 0`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ))}
        </svg>

        {/* The valley: mountains, hills, forest and a river */}
        <svg aria-hidden viewBox="0 0 1440 400" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[42%] w-full">
          <path
            d="M0 200 L120 150 L210 175 L330 105 L450 165 L560 130 L690 70 L820 150 L930 120 L1060 160 L1180 95 L1300 150 L1440 125 V400 H0Z"
            className="fill-[#8bb6c8] dark:fill-[#15304a]"
          />
          <path d="M690 70 L655 92 L680 90 L700 100 L720 88 Z M330 105 L305 122 L330 118 L350 126 Z M1180 95 L1158 112 L1182 108 L1200 116 Z" className="fill-white/80 dark:fill-[#c9d6ea]/50" />
          <path
            d="M0 240 C 200 200 360 230 560 238 S 900 195 1100 222 S 1340 255 1440 232 V400 H0Z"
            className="fill-[#7dbb6a] dark:fill-[#0f2f36]"
          />
          {trees.map((t, i) => (
            <g key={i} transform={`translate(${t.x} ${t.y}) scale(${t.s})`}>
              <rect x="-1.5" y="0" width="3" height="12" className="fill-[#6b4a32] dark:fill-[#0a1c20]" />
              <path
                d="M0 -40 L11 -18 L5 -18 L14 -2 L7 -2 L16 12 L-16 12 L-7 -2 L-14 -2 L-5 -18 L-11 -18 Z"
                className={i % 3 ? "fill-[#2f7d4a] dark:fill-[#0b2a2c]" : "fill-[#3f9256] dark:fill-[#0e3434]"}
              />
            </g>
          ))}
          <path d="M0 300 C 240 268 420 290 680 296 S 1100 262 1440 290 V400 H0Z" className="fill-[#5aa35a] dark:fill-[#0b2729]" />
          {/* River: brown and still under the smog, blue and bright once clean */}
          <path id="river" d="M700 236 C 690 262 742 276 720 300 C 690 332 600 350 560 400 L 900 400 C 860 360 790 330 800 300 C 812 270 730 262 712 236 Z" className="fill-[#7d6e55] dark:fill-[#3a3126]" />
          <path
            d="M700 236 C 690 262 742 276 720 300 C 690 332 600 350 560 400 L 900 400 C 860 360 790 330 800 300 C 812 270 730 262 712 236 Z"
            className="fill-[#5fb8e6] dark:fill-[#3f6fa8]"
            style={{ opacity: "clamp(0, var(--p) * 1.6 - 0.3, 1)" }}
          />
          {/* Moonlight on the water (night) / sparkle (day) */}
          <path
            d="M748 300 C 745 330 720 360 700 400 L 760 400 C 770 360 765 330 756 300 Z"
            className="fill-white/50 dark:fill-[#dbe6ff]/45"
            style={{ opacity: "clamp(0, var(--p) * 2 - 1, 1)" }}
          />
          <path d="M0 362 C 360 334 720 352 1080 342 S 1380 352 1440 348 V400 H0Z" style={{ fill: "var(--bg)" }} />
        </svg>

        {/* The haze: a heavy wash that lifts with scroll (city glow at night) */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(150_140_122/0.96),rgb(176_166_146/0.92)_55%,rgb(190_182_164/0.86))] dark:bg-[linear-gradient(to_bottom,rgb(26_22_20/0.97),rgb(48_38_30/0.94)_55%,rgb(92_60_34/0.9))]"
          style={{ opacity: "clamp(0, 1 - var(--p) * 1.35, 1)" }}
        />

        <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />

        {/* Gusts of wind in the turning moment */}
        <svg
          aria-hidden
          viewBox="0 0 1200 600"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          style={{ opacity: "var(--wind, 0)" }}
        >
          {[
            "M-50 180 C 200 120 420 240 640 170 S 1000 110 1260 190",
            "M-50 260 C 260 210 480 320 720 250 S 1040 200 1260 270",
            "M-50 340 C 220 300 520 400 780 330 S 1080 290 1260 350",
          ].map((d, i) => (
            <path
              key={i}
              d={d}
              className="wind-line stroke-white/80 dark:stroke-[#aad2ff]/50"
              strokeWidth={i % 2 ? 1.4 : 2}
              style={{ "--wind-dur": `${4 + i * 0.8}s`, "--wind-delay": `${-i * 1.3}s` } as React.CSSProperties}
            />
          ))}
        </svg>

        {/* Copy */}
        <div className="container-x relative flex h-full flex-col justify-center pb-28 pt-24">
          <p className="mb-5 text-[0.68rem] font-medium uppercase tracking-[0.3em] text-fg/80">Healing the Earth</p>
          <h2 id="heal-title" className="sr-only">
            Healing the Earth: {healingStages.map((c) => c.title).join(" ")}
          </h2>
          <div aria-hidden className="relative min-h-[15rem] max-w-3xl md:min-h-[19rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${stage}-${night}`}
                initial={reduce ? false : { opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -20 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="font-display text-[clamp(2.1rem,5.4vw,4.8rem)] font-medium leading-[1.02] tracking-[-0.02em] text-fg">
                  {title}
                </p>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-fg/85 md:text-lg">{body}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="sr-only">
            {healingStages.map((c) => (
              <p key={c.label}>{c.body}</p>
            ))}
          </div>

          {/* Haze → Clear */}
          <div aria-hidden className="absolute inset-x-5 bottom-10 md:inset-x-auto md:bottom-14 md:left-8 md:w-[26rem] xl:left-10">
            <div className="flex justify-between text-[0.66rem] font-medium uppercase tracking-[0.2em] text-fg/70">
              {healingStages.map((c, i) => (
                <span key={c.label} className={`transition-colors duration-500 ${i <= stage ? "text-fg" : ""}`}>
                  {c.label}
                </span>
              ))}
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-fg/10">
              <div
                className="h-full origin-left rounded-full bg-[linear-gradient(90deg,#8a8170,var(--leaf),var(--accent),var(--violet))]"
                style={{ transform: "scaleX(var(--p))" }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
