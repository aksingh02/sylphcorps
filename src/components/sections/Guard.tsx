"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Bird, Droplets, Mountain, Trees, Waves, Wind, type LucideIcon } from "lucide-react";
import { guards, type GuardIcon } from "@/lib/site";
import { RevealText } from "@/components/motion/Reveal";
import SceneImage from "@/components/visuals/SceneImage";

gsap.registerPlugin(ScrollTrigger);

const icons: Record<GuardIcon, LucideIcon> = {
  wind: Wind,
  droplets: Droplets,
  waves: Waves,
  mountain: Mountain,
  trees: Trees,
  bird: Bird,
};

function Heading({ children }: { children?: React.ReactNode }) {
  return (
    <div className="container-x flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="text-[0.68rem] font-medium uppercase tracking-[0.3em] text-leaf">What we guard</p>
        <RevealText
          as="h2"
          id="guard-title"
          text="The whole living Earth."
          highlight={["Earth"]}
          className="mt-3 font-display text-[clamp(2.2rem,4.6vw,4.4rem)] font-medium leading-[0.98] tracking-[-0.02em]"
        />
      </div>
      {children}
    </div>
  );
}

/** The six realms as small buttons; choosing one scrolls the section to it. */
function RealmIcons({ active, onPick, className = "" }: { active: number; onPick: (i: number) => void; className?: string }) {
  return (
    <div className={`flex items-center gap-1.5 ${className}`} role="group" aria-label="Choose a realm">
      {guards.map((g, i) => {
        const Icon = icons[g.icon];
        const on = i === active;
        return (
          <button
            key={g.title}
            type="button"
            onClick={() => onPick(i)}
            aria-label={g.title}
            aria-pressed={on}
            title={g.title}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-[background-color,color,transform] duration-500 focus-visible:outline-2 focus-visible:outline-accent ${
              on ? "scale-110 bg-leaf/20 text-fg" : "text-dim hover:bg-fg/5 hover:text-fg"
            }`}
          >
            <Icon aria-hidden className="h-4 w-4" strokeWidth={1.6} />
          </button>
        );
      })}
    </div>
  );
}

/**
 * What we guard — six realms of nature, driven by scroll on every screen.
 * Large screens: picture panels folded side by side; one unfolds and tells
 * its story while the others fold to a vertical title.
 * Phones: a deck of cards; scrolling brings the next realm forward.
 * The icons jump straight to a realm.
 */
export default function Guard() {
  const ref = useRef<HTMLElement>(null);
  const [scrollIdx, setScrollIdx] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? scrollIdx;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last = 0;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const i = Math.min(guards.length - 1, Math.floor(self.progress * guards.length));
        if (i !== last) {
          last = i;
          setScrollIdx(i);
          setHovered(null);
        }
      },
    });
    return () => st.kill();
  }, []);

  /** Scroll to the stretch of the section where realm i is the open one. */
  const pick = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + ((i + 0.5) / guards.length) * (el.offsetHeight - window.innerHeight);
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section ref={ref} id="guard" aria-labelledby="guard-title" className="relative h-[420svh] lg:h-[380svh]">
      {/* Phones and tablets: a scroll-driven deck of cards */}
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pb-6 pt-20 lg:hidden">
        <Heading />
        <RealmIcons active={active} onPick={pick} className="container-x mt-3" />
        <div className="relative mt-4 min-h-0 flex-1">
          {guards.map((g, i) => {
            const Icon = icons[g.icon];
            const d = i - active;
            const style =
              d < 0
                ? { transform: "translate3d(0,-8%,0) scale(0.9)", opacity: 0 }
                : d === 0
                  ? { transform: "translate3d(0,0,0) scale(1)", opacity: 1 }
                  : d === 1
                    ? { transform: "translate3d(0,4%,0) scale(0.93)", opacity: 0.5 }
                    : { transform: "translate3d(0,8%,0) scale(0.86)", opacity: 0 };
            return (
              <article
                key={g.title}
                aria-hidden={d !== 0}
                className="absolute inset-x-5 inset-y-0 overflow-hidden rounded-[1.8rem] transition-[transform,opacity] duration-700 ease-[var(--ease-out-expo)] will-change-transform md:inset-x-8"
                style={{ ...style, zIndex: 10 - Math.abs(d) }}
              >
                <SceneImage scene={g.scene} focus={g.focus} sizes="100vw" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div
                  className={`absolute inset-x-0 bottom-0 p-6 text-white transition-opacity duration-300 ${d === 0 ? "opacity-100 delay-200" : "opacity-0"}`}
                >
                  <span className="glass-water flex h-10 w-10 items-center justify-center rounded-full">
                    <Icon aria-hidden className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-3 font-display text-[2.2rem] font-medium italic leading-none">{g.title}</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">{g.body}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Large screens: folding panels */}
      <div className="sticky top-0 hidden h-svh flex-col overflow-hidden pb-10 pt-28 lg:flex">
        <Heading>
          <RealmIcons active={active} onPick={pick} />
        </Heading>
        <div className="container-x mt-10 flex min-h-0 flex-1 gap-3" onMouseLeave={() => setHovered(null)}>
          {guards.map((g, i) => {
            const Icon = icons[g.icon];
            const open = i === active;
            return (
              <article
                key={g.title}
                tabIndex={0}
                aria-label={g.title}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                onClick={() => setHovered(i)}
                className={`fold-panel group relative min-h-0 min-w-0 cursor-pointer overflow-hidden rounded-[2rem] outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  open ? "grow-[5]" : "grow"
                }`}
                style={{ flexBasis: 0 }}
              >
                <SceneImage
                  scene={g.scene}
                  focus={g.focus}
                  sizes="60vw"
                  imgClassName={`transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] ${open ? "scale-100" : "scale-110"}`}
                />
                <div
                  aria-hidden
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    open ? "bg-gradient-to-t from-black/75 via-black/15 to-transparent" : "bg-black/45 dark:bg-black/55"
                  }`}
                />

                <div
                  aria-hidden
                  className={`absolute inset-0 flex flex-col items-center justify-end gap-3 pb-8 text-white transition-opacity duration-500 ${
                    open ? "opacity-0" : "opacity-100 delay-300"
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={1.5} />
                  <span className="vertical-title whitespace-nowrap font-display text-2xl italic xl:text-3xl">{g.title}</span>
                </div>

                <div className={`absolute inset-x-0 bottom-0 p-10 text-white ${open ? "" : "pointer-events-none"}`}>
                  <AnimatePresence>
                    {open && (
                      <motion.div
                        key={g.title}
                        initial={{ opacity: 0, y: 26 }}
                        animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.7, ease: [0.16, 1, 0.3, 1] } }}
                        exit={{ opacity: 0, y: 10, transition: { duration: 0.2 } }}
                      >
                        <span className="glass-water flex h-11 w-11 items-center justify-center rounded-full">
                          <Icon aria-hidden className="h-5 w-5" strokeWidth={1.5} />
                        </span>
                        <h3 className="mt-4 font-display text-[clamp(2rem,3.4vw,3.2rem)] font-medium italic leading-none">{g.title}</h3>
                        <p className="mt-3 max-w-md text-base leading-relaxed text-white/85">{g.body}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
