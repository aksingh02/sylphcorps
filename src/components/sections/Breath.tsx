"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SceneImage from "@/components/visuals/SceneImage";
import Fireflies from "@/components/visuals/Fireflies";
import GodRays from "@/components/visuals/GodRays";

gsap.registerPlugin(ScrollTrigger);

const statement = "One Earth, shared by every living being. Keeping it alive is work for all of us.";

/**
 * Breathe — the page is a sheet with the word cut out of it, so the living
 * forest behind (day or night picture, to match the theme) shows through the
 * letters. Scrolling flies the camera through the word until the forest fills
 * the screen, then the whole pledge is revealed at once.
 */
export default function Breath() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      tl.to("[data-breath-hint]", { opacity: 0, y: -20, duration: 0.08 }, 0)
        .fromTo("[data-breath-sheet]", { scale: 1 }, { scale: 14, duration: 0.36, ease: "power2.in", force3D: false }, 0)
        .to("[data-breath-sheet]", { autoAlpha: 0, duration: 0.06 }, 0.3)
        .fromTo("[data-breath-photo]", { scale: 1.18 }, { scale: 1, duration: 0.4 }, 0)
        .fromTo("[data-breath-shade]", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.32)
        .fromTo("[data-breath-label]", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.4)
        .to({}, { duration: 0.5 });
      // The whole pledge is revealed together, each line rising out of its own mask.
      gsap.fromTo(
        "[data-breath-statement] [data-w]",
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: () => `top+=${(el.offsetHeight - window.innerHeight) * 0.38} top`, toggleActions: "play none none reverse" },
        },
      );
    }, el);
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={ref}
      aria-labelledby="breath-title"
      className="relative h-svh motion-safe:h-[220svh] md:motion-safe:h-[260svh]"
    >
      <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
        <div data-breath-photo className="absolute inset-0 will-change-transform">
          <SceneImage scene="breathe" focus="55% 60%" />
          <div data-breath-shade aria-hidden className="absolute inset-0 bg-black/45 motion-safe:opacity-0" />
          <GodRays />
          <Fireflies count={14} />
        </div>

        {/* The page itself, with the word cut out of it */}
        <svg
          aria-hidden
          data-breath-sheet
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible motion-reduce:hidden"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid meet"
          style={{ transformOrigin: "47% 55%" }}
        >
          <defs>
            <mask id="breath-cut" maskUnits="userSpaceOnUse" x="-20000" y="-20000" width="40000" height="40000">
              <rect x="-20000" y="-20000" width="40000" height="40000" fill="white" />
              <text
                x="500"
                y="575"
                textAnchor="middle"
                fill="black"
                fontFamily="var(--font-display)"
                fontStyle="italic"
                fontWeight="700"
                fontSize="250"
                letterSpacing="-8"
              >
                Breathe
              </text>
            </mask>
          </defs>
          <rect x="-20000" y="-20000" width="40000" height="40000" fill="var(--bg)" mask="url(#breath-cut)" />
          {/* a fine rim so the letters read as cut glass */}
          <text
            x="500"
            y="575"
            textAnchor="middle"
            fill="none"
            strokeWidth="1.2"
            className="cut-rim"
            fontFamily="var(--font-display)"
            fontStyle="italic"
            fontWeight="700"
            fontSize="250"
            letterSpacing="-8"
          >
            Breathe
          </text>
        </svg>

        <div data-breath-hint className="absolute inset-x-0 top-[20%] text-center motion-reduce:hidden">
          <p className="font-display text-2xl italic text-muted">Take a moment.</p>
        </div>

        <div
          data-breath-statement
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white"
        >
          <p data-breath-label className="text-[0.68rem] font-medium uppercase tracking-[0.3em] text-white/75 motion-safe:opacity-0">
            Our pledge
          </p>
          <h2
            id="breath-title"
            aria-label={statement}
            className="mt-6 max-w-5xl font-display text-[clamp(2.2rem,5.4vw,5.2rem)] font-medium leading-[1.08] tracking-[-0.02em] [text-shadow:0_4px_30px_rgb(0_0_0/0.35)]"
          >
            {statement.split(" ").map((w, i) => (
              <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                <span data-w className={`inline-block motion-safe:opacity-0 ${i < 2 ? "italic" : ""}`}>
                  {w}
                </span>
                {"\u00a0"}
              </span>
            ))}
          </h2>
        </div>
      </div>
    </section>
  );
}
