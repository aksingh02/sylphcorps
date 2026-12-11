"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Fade-and-rise reveal when the element scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  y = 20,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article" | "p" | "span";
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Tag>
  );
}

/**
 * Word-by-word masked text reveal driven by GSAP ScrollTrigger.
 * `scrub` ties the reveal to scroll position; otherwise it plays once.
 * The full sentence stays in the DOM, so it is fully readable by
 * screen readers and search engines.
 */
export function RevealText({
  text,
  id,
  as: Tag = "h2",
  className,
  scrub = false,
  delay = 0,
  highlight,
  strong,
  mode = "mask",
}: {
  text: string;
  id?: string;
  as?: ElementType;
  className?: string;
  scrub?: boolean;
  delay?: number;
  /** Words (exact match) to render with the brand gradient. */
  highlight?: string[];
  /** Words (exact match) to render in full-strength ink. */
  strong?: string[];
  /** "mask": words rise from behind a line mask (headings).
   *  "fade": words drift up and fade in, one after another (body copy). */
  mode?: "mask" | "fade";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = el.querySelectorAll<HTMLElement>("[data-word]");
    const ctx = gsap.context(() => {
      if (scrub) {
        gsap.fromTo(
          words,
          { opacity: 0.12, yPercent: 18 },
          {
            opacity: 1,
            yPercent: 0,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
          },
        );
      } else if (mode === "fade") {
        gsap.fromTo(
          words,
          { opacity: 0, yPercent: 45 },
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.9,
            delay,
            stagger: 0.014,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: { trigger: el, start: "top 96%", once: true },
          },
        );
      } else {
        gsap.fromTo(
          words,
          { yPercent: 110, rotate: 3 },
          {
            yPercent: 0,
            rotate: 0,
            duration: 1.1,
            delay,
            stagger: 0.045,
            ease: "expo.out",
            clearProps: "transform",
            scrollTrigger: { trigger: el, start: "top 95%", once: true },
          },
        );
      }
    }, el);
    return () => ctx.revert();
  }, [scrub, delay, mode]);

  const words = text.split(" ");
  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {words.map((w, i) => {
        const clean = w.replace(/[.,!?]/g, "");
        const hl = highlight?.includes(clean);
        const st = strong?.includes(clean);
        return (
          <span key={i} aria-hidden className={scrub || mode === "fade" ? "inline" : "reveal-word"}>
            <span data-word className={`inline-block ${hl ? "text-gradient" : ""} ${st ? "text-fg" : ""}`}>
              {w}
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </Tag>
  );
}

/** Small uppercase label with an accent dot, used above section headings. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`eyebrow flex items-center gap-3 ${className}`}>
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inset-0 animate-ping rounded-full bg-accent/60" />
        <span className="relative h-1.5 w-1.5 rounded-full bg-accent" />
      </span>
      {children}
    </p>
  );
}
