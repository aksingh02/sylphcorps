"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { terms } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import SceneImage from "@/components/visuals/SceneImage";

gsap.registerPlugin(ScrollTrigger);

const [sylph, corps, whole] = terms;

/** A ring of small figures — a "corps", many standing as one body. */
function CorpsRing() {
  const n = 28;
  return (
    <svg aria-hidden viewBox="0 0 400 400" className="absolute inset-0 h-full w-full animate-spin-slow [animation-duration:60s]">
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r = 186;
        return (
          <g key={i} transform={`translate(${200 + Math.cos(a) * r} ${200 + Math.sin(a) * r}) rotate(${(a * 180) / Math.PI + 90})`}>
            <circle r="5" cy="-7" className={i % 3 === 0 ? "fill-leaf" : "fill-accent"} />
            <path d="M-6 6 Q0 -3 6 6 Z" className={i % 3 === 0 ? "fill-leaf/70" : "fill-accent/70"} />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * The meaning of the name, told sideways. On large screens the section pins
 * and the page scrolls horizontally through four panels — the invitation,
 * Sylph, Corps and SylphCorps — while pictures and words inside each panel
 * drift at their own depth. On smaller screens it reads top to bottom.
 */
export default function Lexicon() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const tr = track.current;
    if (!el || !tr) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => tr.scrollWidth - window.innerWidth;
      const slide = gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => gsap.set("[data-lex-progress]", { scaleX: self.progress }),
        },
      });
      gsap.utils.toArray<HTMLElement>("[data-px]").forEach((node) => {
        const speed = Number(node.dataset.px) || 0.2;
        gsap.fromTo(
          node,
          { x: speed * 220 },
          {
            x: -speed * 220,
            ease: "none",
            scrollTrigger: { trigger: node, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
          },
        );
      });
      gsap.utils.toArray<HTMLElement>("[data-lex-word]").forEach((node) => {
        gsap.fromTo(
          node,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            ease: "none",
            scrollTrigger: { trigger: node, containerAnimation: slide, start: "left 85%", end: "left 35%", scrub: true },
          },
        );
      });
    }, el);
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={ref}
      id="meaning"
      aria-labelledby="lexicon-title"
      className="relative overflow-x-clip bg-ink-2/40 lg:h-[calc(100svh+270vw)]"
    >
      <div className="lg:sticky lg:top-0 lg:h-svh lg:overflow-hidden">
        <div ref={track} className="flex flex-col lg:h-full lg:w-max lg:flex-row">
          {/* Invitation */}
          <div className="relative flex items-center px-6 py-24 md:px-12 lg:w-[70vw] lg:px-[8vw] lg:py-0">
            <div className="max-w-xl">
              <p className="text-[0.68rem] font-medium uppercase tracking-[0.3em] text-leaf">The meaning of our name</p>
              <h2
                id="lexicon-title"
                className="mt-6 font-display text-[clamp(2.8rem,5.6vw,5.6rem)] font-medium leading-[0.95] tracking-[-0.02em]"
              >
                Two old words.
                <br />
                <span className="italic text-forest">One living promise.</span>
              </h2>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-muted">
                Every name carries a story. Ours joins a guardian spirit of the air with the people who stand watch over
                the living world — so anyone who asks <em>what is SylphCorps?</em> hears the mission in the answer.
              </p>
              <p className="mt-10 hidden items-center gap-4 text-xs uppercase tracking-[0.3em] text-dim lg:flex">
                <span className="relative h-px w-16 overflow-hidden bg-line">
                  <span className="absolute inset-y-0 left-0 w-1/3 animate-[slideHint_2.4s_ease-in-out_infinite] bg-leaf" />
                </span>
                Keep scrolling
              </p>
            </div>
            <span
              aria-hidden
              data-px="0.5"
              className="pointer-events-none absolute -bottom-10 right-0 hidden font-display text-[22vw] italic leading-none text-fg/[0.04] lg:block"
            >
              name
            </span>
          </div>

          {/* Sylph */}
          <article className="relative grid grid-cols-1 items-center gap-10 px-6 py-20 md:px-12 lg:h-full lg:w-screen lg:grid-cols-2 lg:gap-16 lg:px-[7vw] lg:py-0">
            <div className="relative mx-auto aspect-[3/4] w-full max-w-[min(26rem,56svh)] overflow-hidden rounded-t-full rounded-b-[2rem] shadow-[0_40px_120px_-40px_var(--shadow)]">
              <div data-px="-0.25" className="absolute -inset-x-[20%] inset-y-0">
                <SceneImage scene="nameSylph" sizes="(min-width:1024px) 30vw, 90vw" />
              </div>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-accent/25 to-transparent" />
            </div>
            <div className="relative">
              <h3 data-lex-word className="font-display text-[clamp(4.5rem,11vw,11rem)] font-semibold italic leading-[0.85] tracking-[-0.03em]">
                {sylph.word}
              </h3>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-dim">
                <span className="font-display text-xl text-fg">{sylph.say}</span>
                <span>say “{sylph.sayPlain}”</span>
                <span className="italic">{sylph.kind}</span>
              </p>
              <p className="mt-6 max-w-lg font-display text-[clamp(1.4rem,2vw,1.9rem)] leading-snug">{sylph.short}</p>
              <p className="mt-4 max-w-lg leading-relaxed text-muted">{sylph.origin[0]}</p>
              <Link href="/meaning/sylph" className="leaf-link mt-6 inline-block pb-1 text-sm font-medium text-fg">
                The full meaning of Sylph
              </Link>
            </div>
          </article>

          {/* Corps */}
          <article className="relative grid grid-cols-1 items-center gap-10 px-6 py-20 md:px-12 lg:h-full lg:w-screen lg:grid-cols-2 lg:gap-16 lg:px-[7vw] lg:py-0">
            <div className="relative lg:order-1">
              <h3 data-lex-word className="font-display text-[clamp(4.5rem,11vw,11rem)] font-semibold italic leading-[0.85] tracking-[-0.03em] text-leaf">
                {corps.word}
              </h3>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-dim">
                <span className="font-display text-xl text-fg">{corps.say}</span>
                <span>say “{corps.sayPlain}” — the p and s are silent</span>
              </p>
              <p className="mt-6 max-w-lg font-display text-[clamp(1.4rem,2vw,1.9rem)] leading-snug">{corps.short}</p>
              <p className="mt-4 max-w-lg leading-relaxed text-muted">{corps.origin[0]}</p>
              <Link href="/meaning/corps" className="leaf-link mt-6 inline-block pb-1 text-sm font-medium text-fg">
                The full meaning of Corps
              </Link>
            </div>
            <div className="relative mx-auto aspect-square w-full max-w-[min(30rem,68svh)] lg:order-2">
              <CorpsRing />
              <div className="absolute inset-[12%] overflow-hidden rounded-full">
                <div className="absolute -inset-[3%] animate-spin-slow [animation-duration:120s]">
                  <SceneImage scene="nameCorps" sizes="(min-width:1024px) 30vw, 80vw" />
                </div>
              </div>
            </div>
          </article>

          {/* SylphCorps */}
          <article className="relative flex items-center justify-center overflow-hidden px-6 py-24 md:px-12 lg:h-full lg:w-screen lg:py-0">
            <div aria-hidden className="absolute inset-0">
              <div data-px="0.15" className="absolute inset-y-0 -inset-x-[10%] opacity-25 dark:opacity-30">
                <SceneImage scene="meaning" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-ink-2/40 via-ink/80 to-ink-2/40" />
            </div>
            <div className="relative max-w-4xl text-center">
              <p className="flex items-center justify-center gap-4 font-display text-[clamp(2rem,4vw,3.6rem)] italic">
                <span>Sylph</span>
                <span className="text-dim">+</span>
                <span className="text-leaf">Corps</span>
                <span className="text-dim">=</span>
              </p>
              <h3 className="mt-2 font-display text-[clamp(3.6rem,10vw,10rem)] font-semibold italic leading-[0.9] tracking-[-0.03em]">
                <span>Sylph</span>
                <span className="text-forest">Corps</span>
              </h3>
              <p className="mt-3 text-sm text-dim">
                {whole.say} · say “{whole.sayPlain}”
              </p>
              <Reveal>
                <p className="mx-auto mt-8 max-w-2xl font-display text-[clamp(1.5rem,2.4vw,2.2rem)] leading-snug">
                  {whole.short}
                </p>
                <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted">{whole.origin[1]}</p>
                <Link href="/meaning" className="leaf-link mt-8 inline-block pb-1 text-sm font-medium text-fg">
                  Everything about the name SylphCorps
                </Link>
              </Reveal>
            </div>
          </article>
        </div>

        <div aria-hidden className="absolute inset-x-[8vw] bottom-8 hidden h-px bg-line lg:block">
          <div data-lex-progress className="h-full origin-left scale-x-0 bg-gradient-to-r from-leaf to-accent" />
        </div>
      </div>
    </section>
  );
}
