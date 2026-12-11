"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Eye, Leaf, Shield, Sun, type LucideIcon } from "lucide-react";
import { approach, type ApproachIcon } from "@/lib/site";
import Scene3D from "@/components/three/Scene3D";

gsap.registerPlugin(ScrollTrigger);

const icons: Record<ApproachIcon, LucideIcon> = { eye: Eye, leaf: Leaf, shield: Shield, sun: Sun };
const TURN = 270; // degrees the wheel turns across the section

/**
 * Our way — a wheel, not a ladder (on phones, a simple loop of cards). Four steps sit around a living air
 * spirit; scrolling turns the wheel so each step rises to the top in turn,
 * while its story crossfades alongside. Caring for nature is a cycle, never done.
 */
export default function Cycle() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = 0;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const wheel = el.querySelector<HTMLElement>("[data-wheel]");
      const nodes = el.querySelectorAll<HTMLElement>("[data-node]");
      const arc = el.querySelector<SVGCircleElement>("[data-arc]");
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        scrub: reduce ? false : 0.6,
        onUpdate: (self) => {
          const p = self.progress;
          const i = Math.min(approach.length - 1, Math.round(p * (approach.length - 1)));
          if (i !== last) {
            last = i;
            setActive(i);
          }
          if (reduce) return;
          gsap.to(wheel, { rotate: -p * TURN, duration: 0.5, ease: "power2.out", overwrite: true });
          gsap.to(nodes, { rotate: p * TURN, duration: 0.5, ease: "power2.out", overwrite: true });
          if (arc) arc.style.strokeDashoffset = String(1 - p);
        },
      });
    }, el);
    return () => mm.revert();
  }, []);

  const step = approach[active];
  const ActiveIcon = icons[step.icon];

  return (
    <section ref={ref} id="approach" aria-labelledby="cycle-title" className="relative py-20 lg:h-[300svh] lg:py-0">
      {/* Phones and tablets: the four steps as a quiet loop of cards */}
      <div className="container-x lg:hidden">
        <p className="text-[0.68rem] font-medium uppercase tracking-[0.3em] text-leaf">Our way</p>
        <h2 className="mt-3 font-display text-[clamp(2.2rem,7vw,3.4rem)] font-medium leading-[1] tracking-[-0.02em]">
          A circle, <span className="italic text-forest">not a straight line.</span>
        </h2>
        <ul className="relative mt-10 space-y-3">
          <span aria-hidden className="absolute bottom-6 left-[1.6rem] top-6 w-px bg-gradient-to-b from-leaf via-accent to-leaf/0" />
          {approach.map((a) => {
            const Icon = icons[a.icon];
            return (
              <li key={a.title} className="relative flex gap-4 rounded-[1.4rem] bg-ink-2/70 p-4 pr-5">
                <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-leaf to-accent text-white dark:text-ink">
                  <Icon aria-hidden className="h-5 w-5" strokeWidth={1.6} />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold italic leading-tight">{a.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{a.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-center font-display text-lg italic text-dim">…and then we begin again.</p>
      </div>

      <div className="sticky top-0 hidden h-svh items-center overflow-hidden lg:flex">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-[5%] top-1/2 h-[70vh] w-[70vh] -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(var(--accent-rgb)/0.12),transparent)]" />
          <div className="absolute right-[5%] top-[15%] h-[50vh] w-[50vh] bg-[radial-gradient(closest-side,rgb(var(--leaf-rgb)/0.12),transparent)]" />
        </div>

        <div className="container-x relative grid w-full grid-cols-2 items-center gap-16">
          {/* The wheel */}
          <div className="relative mx-auto aspect-square w-[min(40vw,72svh)]">
            <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="46" fill="none" className="stroke-line-strong" strokeWidth="0.3" strokeDasharray="0.6 1.4" />
              <circle
                data-arc
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="url(#cycle-g)"
                strokeWidth="0.8"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
              <defs>
                <linearGradient id="cycle-g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" style={{ stopColor: "var(--leaf)" }} />
                  <stop offset="1" style={{ stopColor: "var(--accent)" }} />
                </linearGradient>
              </defs>
            </svg>

            {/* Living centre */}
            <div className="absolute inset-[20%] overflow-hidden rounded-full">
              <Scene3D
                kind="calm"
                className="h-full w-full"
                fallback={
                  <div className="breathe absolute inset-[15%] rounded-full bg-[radial-gradient(circle_at_45%_40%,#fff,rgb(var(--accent-rgb)/0.6)_45%,transparent_72%)]" />
                }
              />
            </div>

            <div data-wheel className="absolute inset-0 will-change-transform">
              {approach.map((a, i) => {
                const Icon = icons[a.icon];
                const angle = (i * 2 * Math.PI) / approach.length;
                const on = i === active;
                return (
                  <div
                    key={a.title}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${50 + 46 * Math.sin(angle)}%`, top: `${50 - 46 * Math.cos(angle)}%` }}
                  >
                    <div
                      data-node
                      className={`flex flex-col items-center gap-1.5 transition-[opacity,scale] duration-500 ${
                        on ? "scale-110 opacity-100" : "scale-90 opacity-60"
                      }`}
                    >
                      <span
                        className={`flex h-14 w-14 items-center justify-center rounded-full transition-colors duration-500 ${
                          on ? "bg-gradient-to-br from-leaf to-accent text-white dark:text-ink" : "bg-ink-2 text-fg"
                        }`}
                      >
                        <Icon aria-hidden className="h-5 w-5" strokeWidth={1.6} />
                      </span>
                      <span className="whitespace-nowrap font-display text-lg italic">{a.title}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* The story of the step at the top */}
          <div className="relative">
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.3em] text-leaf">Our way</p>
            <h2 id="cycle-title" className="mt-3 font-display text-[clamp(2rem,4vw,3.8rem)] font-medium leading-[1] tracking-[-0.02em]">
              A circle, <span className="italic text-forest">not a straight line.</span>
            </h2>
            <div className="relative mt-10 min-h-[14rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <ActiveIcon aria-hidden className="h-6 w-6 text-leaf" strokeWidth={1.6} />
                  <h3 className="mt-3 font-display text-[clamp(2.6rem,5vw,4.6rem)] font-semibold italic leading-none">{step.title}</h3>
                  <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{step.body}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <ul className="sr-only">
              {approach.map((a) => (
                <li key={a.title}>
                  {a.title}: {a.body}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
