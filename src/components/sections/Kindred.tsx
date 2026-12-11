"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SceneKey } from "@/lib/site";
import SceneImage from "@/components/visuals/SceneImage";

gsap.registerPlugin(ScrollTrigger);

type Tile = {
  scene: SceneKey;
  focus: string;
  label: string;
  area: string;
  /** Where the tile starts before it drifts into place: x%, y%, rotation, scale. */
  from: [number, number, number, number];
};

const tiles: Tile[] = [
  { scene: "kinDeer", focus: "50% 45%", label: "The forest", area: "lg:col-start-1 lg:row-start-1 lg:row-span-2", from: [-70, -30, -12, 0.7] },
  { scene: "kinNight", focus: "50% 40%", label: "The night", area: "lg:col-start-2 lg:row-start-1", from: [-20, -120, 9, 0.6] },
  { scene: "kinOcean", focus: "50% 50%", label: "The ocean", area: "lg:col-start-3 lg:col-span-2 lg:row-start-1", from: [60, -90, 7, 0.7] },
  { scene: "kinBird", focus: "50% 50%", label: "The wings", area: "lg:col-start-4 lg:row-start-2 lg:row-span-2", from: [90, 40, 12, 0.65] },
  { scene: "kinMeadow", focus: "50% 60%", label: "The meadow", area: "lg:col-start-1 lg:col-span-2 lg:row-start-3", from: [-60, 90, -8, 0.7] },
  { scene: "kinPeople", focus: "50% 60%", label: "The people", area: "lg:col-start-3 lg:row-start-3", from: [20, 130, 10, 0.6] },
];

/**
 * Kindred — scattered pictures of the living world drift in from every
 * side and settle into one mosaic around a single sentence, as the page
 * scrolls: many lives, one shared Earth.
 */
export default function Kindred() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7 },
      });
      gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((t, i) => {
        const [x, y, r, s] = (t.dataset.from ?? "0,0,0,1").split(",").map(Number);
        tl.fromTo(
          t,
          { xPercent: x, yPercent: y, rotate: r, scale: s, opacity: 0.35 },
          { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, opacity: 1, duration: 0.7 },
          i * 0.03,
        );
        tl.fromTo(t.querySelector("[data-tile-img]"), { scale: 1.35 }, { scale: 1, duration: 0.7 }, i * 0.03);
      });
      tl.fromTo("[data-kindred-copy]", { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4 }, 0.35).to(
        {},
        { duration: 0.25 },
      );
    }, el);
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} aria-labelledby="kindred-title" className="relative py-20 lg:h-[240svh] lg:py-0">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:items-center lg:overflow-hidden">
        <div className="container-x grid w-full grid-cols-1 gap-4 md:grid-cols-2 md:gap-3 lg:h-[82svh] lg:grid-cols-4 lg:grid-rows-3 lg:gap-4">
          {tiles.map((t) => (
            <figure
              key={t.label}
              data-tile
              data-from={t.from.join(",")}
              className={`group relative aspect-[4/3] overflow-hidden rounded-[1.4rem] lg:aspect-auto ${t.area}`}
            >
              <div data-tile-img className="absolute inset-0">
                <SceneImage scene={t.scene} focus={t.focus} sizes="(min-width:1024px) 30vw, (min-width:768px) 50vw, 100vw" />
              </div>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-80" />
              <figcaption className="absolute bottom-3 left-4 font-display text-lg italic text-white md:text-xl">
                {t.label}
              </figcaption>
            </figure>
          ))}

          <div
            data-kindred-copy
            className="row-start-1 flex flex-col justify-center rounded-[1.4rem] bg-ink-2/80 p-6 backdrop-blur md:p-10 md:col-span-2 lg:col-start-2 lg:row-start-2"
          >
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.3em] text-leaf">Kindred</p>
            <h2
              id="kindred-title"
              className="mt-3 font-display text-[clamp(2rem,3.4vw,3.4rem)] font-medium leading-[1] tracking-[-0.02em]"
            >
              Every living being shares <span className="italic text-forest">one Earth.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted md:text-base">
              Deer and kingfisher, coral and bee, river and root — and every one of us. When nature is healthy, the
              whole web of life can thrive again.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
