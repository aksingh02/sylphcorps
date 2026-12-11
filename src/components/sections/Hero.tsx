"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ButtonLink } from "@/components/ui/Button";
import SceneImage from "@/components/visuals/SceneImage";
import LeafField from "@/components/visuals/LeafField";
import Fireflies from "@/components/visuals/Fireflies";
import Wave from "@/components/visuals/Wave";
import GodRays from "@/components/visuals/GodRays";

gsap.registerPlugin(ScrollTrigger);

/** Two centred lines; the font size follows the screen and never overflows it. */
function useTitleSize() {
  const [box, setBox] = useState({ w: 1440, h: 900 });
  useEffect(() => {
    const on = () => setBox({ w: window.innerWidth, h: window.innerHeight });
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  const { w, h } = box;
  const rem = 16;
  // Larger screens: one line, as big as fits ("Guardians of Nature" is about 8.9em wide).
  // Phones: two lines, capped so "Guardians" fits the width.
  const oneLine = w >= 768;
  const fs = oneLine
    ? Math.min(12 * rem, (w * 0.9) / 8.9, h * 0.24)
    : Math.min(Math.min(Math.max(3.6 * rem, 0.17 * w), 6.5 * rem) + 30, (w * 0.9) / 4.6, h * 0.2);
  return { w, h, fs, oneLine };
}

/**
 * Opening scene — the mirror of "Breathe".
 * On arrival the forest fills the screen, then draws back into the words
 * "Guardians of Nature", cut out of the page. Scrolling flies through the
 * letters until the forest fills the screen again and the intro appears.
 * On larger screens, scrolling on closes the scene into an arched window,
 * with what we guard beside it and the promise beneath.
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { fs } = useTitleSize();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    /** Tell the header whether the photo (not the page) is behind it. */
    const backdrop = (photo: boolean) => {
      window.__heroBackdrop = photo;
      window.dispatchEvent(new CustomEvent("hero-backdrop", { detail: photo }));
    };

    if (reduce) {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom 35%",
        onToggle: (self) => backdrop(self.isActive),
      });
      backdrop(true);
      return () => st.kill();
    }

    backdrop(true);
    const ctx = gsap.context(() => {
      // Arrival: the reverse of Breathe — the words come out of the screen and settle.
      gsap
        .timeline({ delay: 0.15 })
        // 2D transforms, cleared at the end, so the browser redraws the letters crisp once they settle.
        .fromTo(
          "[data-title-load]",
          { scale: 14 },
          { scale: 1, duration: 2.2, ease: "power3.out", force3D: false, clearProps: "transform" },
          0,
        )
        .fromTo("[data-title-load]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "none" }, 0)
        // The shadow joins once the words have nearly settled, so the big zoom stays light.
        .fromTo(
          "[data-title]",
          { textShadow: "0 8px 40px rgba(0,0,0,0)" },
          { textShadow: "0 8px 40px rgba(0,0,0,0.4)", duration: 0.6, ease: "none" },
          1.6,
        )
        .fromTo("[data-intro]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out" }, 1.5);
    }, el);

    const mm = gsap.matchMedia();
    const build = (zoom: number, archAt: number | null) => {
      let photo = true;
      const set = (p: boolean) => {
        if (p !== photo) backdrop((photo = p));
      };
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (self) => set(archAt === null || self.progress < archAt + 0.05),
          onLeave: () => set(false),
          onEnterBack: () => set(archAt === null),
        },
      });
      // Scroll: exactly Breathe — the words fly towards you and dissolve.
      tl.fromTo("[data-title]", { scale: 1 }, { scale: 14, duration: zoom, ease: "power2.in", force3D: false }, 0)
        .to("[data-title]", { autoAlpha: 0, duration: zoom * 0.25 }, zoom * 0.75)
        // The soft shadow is costly to repaint at 14x; it fades out as the zoom begins.
        .fromTo(
          "[data-title]",
          { textShadow: "0 8px 40px rgba(0,0,0,0.4)" },
          { textShadow: "0 8px 40px rgba(0,0,0,0)", duration: zoom * 0.12, immediateRender: false },
          0,
        )
        .fromTo("[data-photo]", { scale: 1.12 }, { scale: 1, duration: zoom }, 0);
      if (archAt !== null) {
        tl.fromTo(
          "[data-portal]",
          { clipPath: "inset(0% 0% 0% 0% round 0vw 0vw 0rem 0rem)" },
          { clipPath: "inset(13% 31% 20% 31% round 19vw 19vw 1.5rem 1.5rem)", duration: 0.35 },
          archAt,
        )
          .to("[data-intro-move]", { autoAlpha: 0, y: 40, duration: 0.12 }, archAt)
          .fromTo("[data-side]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.12, stagger: 0.04 }, archAt + 0.22)
          .fromTo("[data-after]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.12 }, archAt + 0.3);
      }
      tl.to({}, { duration: 0.08 });
    };
    mm.add("(min-width: 768px)", () => build(0.35, 0.45), el);
    mm.add("(max-width: 767px)", () => build(0.8, null), el);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [reduce]);

  return (
    <section
      ref={ref}
      id="top"
      aria-labelledby="hero-title"
      className={`relative ${reduce ? "h-svh" : "h-[200svh] md:h-[320svh]"}`}
    >
      <h1 id="hero-title" className="sr-only">
        SylphCorps — Guardians of Nature
      </h1>
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Behind the window */}
        <div aria-hidden className="absolute inset-0 bg-ink">
          <div className="absolute left-1/2 top-[30%] h-[60vh] w-[80vw] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(var(--leaf-rgb)/0.16),transparent)]" />
          <Fireflies count={12} />
        </div>

        {/* The scene that closes into an arch */}
        <div data-portal className="absolute inset-0 overflow-hidden">
          <div data-photo className="absolute inset-0 will-change-transform">
            <SceneImage scene="hero" priority focus="50% 40%" imgClassName="ken-burns" />
          </div>
          <GodRays />
          <LeafField density={0.7} />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/5 to-black/60" />
          <div aria-hidden className="absolute inset-y-0 left-0 w-3/4 bg-gradient-to-r from-black/45 to-transparent md:w-2/3" />
          <Wave className="opacity-90" />
        </div>

        {/* The promise, the line beneath it and the way in — one block in the exact centre */}
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-5 pt-14 text-center text-white">
          <div data-title-load aria-hidden style={reduce ? undefined : { opacity: 0 }}>
            <p
              data-title
              className="whitespace-nowrap font-display font-semibold italic leading-[0.95] tracking-[-0.03em] [text-shadow:0_8px_40px_rgb(0_0_0/0.4)]"
              style={{ fontSize: fs }}
            >
              Guardians
              <span className="block md:inline"> of Nature</span>
            </p>
          </div>
          <div data-intro-move className="pointer-events-auto">
            <div data-intro className={reduce ? "" : "invisible"}>
              <p className="mx-auto mt-6 max-w-xl font-display text-[clamp(1.2rem,1.8vw,1.7rem)] italic leading-[1.2] [text-shadow:0_2px_18px_rgb(0_0_0/0.4)] md:mt-7">
                Protecting and reviving the air, the water, the land — and every life they hold.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3 md:mt-7">
                <ButtonLink href="/#join">Join the Corps</ButtonLink>
                <ButtonLink href="/about" variant="ghost" className="glass-water !text-white">
                  Who we are
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>

        {!reduce && (
          <div className="hidden md:block">
            {/* What we guard, beside the arch */}
            <div className="pointer-events-none absolute inset-x-0 top-[26%] z-10">
              <div className="container-x flex justify-between">
                <p data-side className="invisible max-w-[15rem]">
                  <span className="font-display text-4xl italic text-fg lg:text-5xl">Air, water, land</span>
                  <span className="mt-3 block text-sm leading-relaxed text-muted">
                    The sky we breathe, the rivers and oceans, the mountains and forests that hold all life.
                  </span>
                </p>
                <p data-side className="invisible max-w-[15rem] text-right">
                  <span className="font-display text-4xl italic text-leaf lg:text-5xl">Every being</span>
                  <span className="mt-3 block text-sm leading-relaxed text-muted">
                    People, animals, birds, insects and plants — one web of life, one shared home.
                  </span>
                </p>
              </div>
            </div>

            <div data-after className="invisible absolute inset-x-0 bottom-[6svh] z-10 text-center">
              <p className="font-display text-[clamp(2rem,4.4vw,4rem)] italic leading-[1.05] tracking-[-0.01em]">
                Let the <span className="text-forest">Earth</span> live again.
              </p>
              <p className="mx-auto mt-3 max-w-md px-6 text-sm text-muted">
                A livable world for humans and for every living being.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
