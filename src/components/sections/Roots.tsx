"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { family } from "@/lib/site";
import { LogoMark } from "@/components/brand/Logo";
import TiltCard from "@/components/ui/TiltCard";
import { RevealText } from "@/components/motion/Reveal";

gsap.registerPlugin(ScrollTrigger);

const branches = [
  "M500 560 C 506 480 490 400 500 300",
  "M500 340 C 440 290 340 250 190 215",
  "M500 340 C 560 290 660 250 810 215",
  "M420 285 C 400 250 380 220 350 190",
  "M585 288 C 605 255 630 225 660 196",
];
const roots = [
  "M500 545 C 470 565 430 578 360 596",
  "M500 548 C 520 570 560 582 640 598",
  "M498 552 C 480 575 470 588 455 600",
  "M503 552 C 520 578 528 590 548 600",
];
// Leaves along the branches: x, y, angle.
const leaves: [number, number, number][] = [
  [300, 238, -20], [250, 222, 30], [380, 268, -40], [355, 188, 10], [400, 232, 50],
  [700, 238, 20], [750, 222, -30], [620, 268, 40], [662, 192, -10], [605, 235, -50],
  [455, 330, -30], [545, 330, 30], [440, 360, -70], [560, 360, 70],
];

function Card({ b }: { b: (typeof family)[number] }) {
  return (
    <TiltCard className="rounded-[1.6rem]">
      <a
        href={b.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative block rounded-[1.6rem] bg-ink-2/85 p-6 shadow-[0_30px_80px_-40px_var(--shadow)] backdrop-blur-md md:p-7"
      >
        <span className="text-[0.65rem] font-medium uppercase tracking-[0.3em] text-leaf">{b.role}</span>
        <h3 className="mt-2 font-display text-[1.9rem] font-semibold italic leading-none">{b.name}</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">{b.body}</p>
        <span className="view-pill relative mt-5 inline-flex rounded-full px-4 py-2 text-xs font-medium">
          Visit {b.host}
        </span>
      </a>
    </TiltCard>
  );
}

/**
 * The family as a living tree: SylphCorps is the trunk and roots; Media and
 * Technologies grow from it as branches. The tree draws itself and comes
 * into leaf as the page scrolls.
 */
export default function Roots() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: "[data-tree]", start: "top 85%", end: "center 45%", scrub: 0.6 },
      });
      tl.fromTo("[data-root]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3, stagger: 0.03 }, 0)
        .fromTo("[data-branch]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, stagger: 0.08 }, 0.15)
        .fromTo("[data-leaf]", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.15, stagger: 0.02 }, 0.5)
        .fromTo("[data-crown]", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2 }, 0.45);
      // Each branch card rises on its own, as soon as its top edge enters the screen.
      gsap.utils.toArray<HTMLElement>("[data-fruit]", el).forEach((card) => {
        gsap.fromTo(
          card,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: card, start: "top 98%", end: "top 72%", scrub: 0.5 },
          },
        );
      });
    }, el);
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="family" aria-labelledby="family-title" className="relative overflow-hidden py-24 md:py-32">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.34em] text-leaf">The family</p>
          <RevealText
            as="h2"
            id="family-title"
            text="One root. Many branches."
            highlight={["branches"]}
            className="mt-4 font-display text-[clamp(2.4rem,5vw,4.8rem)] font-medium leading-[0.98] tracking-[-0.02em]"
          />
          <p className="mt-5 leading-relaxed text-muted">
            SylphCorps is the root. Each branch carries the same spirit into its own field.
          </p>
        </div>

        {/* Large screens: the tree */}
        <div data-tree className="relative mx-auto mt-10 hidden aspect-[1000/600] max-w-[1100px] md:block">
          <svg aria-hidden viewBox="0 0 1000 600" className="absolute inset-0 h-full w-full" fill="none">
            <defs>
              <linearGradient id="trunk-g" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" style={{ stopColor: "var(--bark)" }} />
                <stop offset="0.5" style={{ stopColor: "var(--accent)" }} />
                <stop offset="1" style={{ stopColor: "var(--leaf)" }} />
              </linearGradient>
            </defs>
            {roots.map((d) => (
              <path
                key={d}
                data-root
                d={d}
                pathLength={1}
                strokeDasharray="1 1"
                className="stroke-bark"
                strokeWidth="5"
                strokeLinecap="round"
              />
            ))}
            {branches.map((d, i) => (
              <path
                key={d}
                data-branch
                d={d}
                pathLength={1}
                strokeDasharray="1 1"
                stroke="url(#trunk-g)"
                strokeWidth={i === 0 ? 14 : i < 3 ? 7 : 4}
                strokeLinecap="round"
              />
            ))}
            {leaves.map(([x, y, a], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
                <path
                  data-leaf
                  d="M0 0 C 6 -10 20 -10 26 0 C 20 10 6 10 0 0 Z"
                  className={i % 3 === 0 ? "fill-accent" : "fill-leaf"}
                  style={{ transformBox: "fill-box", transformOrigin: "0% 50%" }}
                />
              </g>
            ))}
          </svg>

          <div data-crown className="absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 text-center">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-ink-2 shadow-[0_0_60px_rgb(var(--leaf-rgb)/0.35)]">
              <LogoMark className="h-10 w-10" title="SylphCorps" />
            </span>
            <p className="mt-2 font-display text-2xl font-semibold italic">SylphCorps</p>
            <p className="text-[0.65rem] uppercase tracking-[0.3em] text-dim">The root</p>
          </div>

          {family.map((b, i) => (
            <div
              key={b.url}
              data-fruit
              className={`absolute top-0 w-[33%] ${i === 0 ? "left-0" : "right-0"}`}
            >
              <Card b={b} />
            </div>
          ))}
        </div>

        {/* Small screens: a vertical stem */}
        <div className="relative mx-auto mt-12 max-w-md md:hidden">
          <div aria-hidden className="absolute bottom-8 left-1/2 top-16 w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-leaf via-accent to-bark" />
          <div className="relative text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ink-2 shadow-[0_0_40px_rgb(var(--leaf-rgb)/0.35)]">
              <LogoMark className="h-8 w-8" />
            </span>
            <p className="mt-2 font-display text-2xl font-semibold italic">SylphCorps</p>
          </div>
          <div className="relative mt-10 space-y-8">
            {family.map((b) => (
              <Card key={b.url} b={b} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
