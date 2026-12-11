"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
// Mobile browsers resize the viewport as the address bar shows/hides;
// skipping those refreshes stops animations from jumping mid-scroll.
ScrollTrigger.config({ ignoreMobileResize: true });

declare global {
  interface Window {
    __lenis?: Lenis;
    /** Whether the home opening currently shows its photo behind the header. */
    __heroBackdrop?: boolean;
  }
}

const NAV_OFFSET = -72;

/** Scroll to an in-page target, using Lenis when it is running. */
export function scrollToTarget(target: string | HTMLElement) {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return false;
  const lenis = window.__lenis;
  if (lenis) {
    lenis.scrollTo(el, { offset: NAV_OFFSET, duration: 1.2, onComplete: () => ScrollTrigger.update() });
  } else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = el.getBoundingClientRect().top + window.scrollY + NAV_OFFSET;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }
  // Move focus for keyboard and screen-reader users without a second jump.
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  return true;
}

/**
 * Lenis smooth scrolling synced with GSAP ScrollTrigger.
 * Disabled entirely for users who prefer reduced motion.
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | undefined;
    let tick: ((time: number) => void) | undefined;

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.9 });
      window.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis!.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Intercept same-page hash links so they glide instead of jumping. This listens in the
    // capture phase, before Next's <Link> handles the click, so the router never pushes the
    // hash (which left "#top" stuck in the address bar and ignored a second click on the logo).
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank") return;
      const href = a.getAttribute("href");
      if (!href || !href.includes("#")) return;
      const url = new URL(href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      const isTop = url.hash === "#top";
      if (!isTop && !document.querySelector(url.hash)) return;
      const go = () => (isTop ? scrollTop() : scrollToTarget(url.hash));
      // A link inside the open menu: scrolling is paused until the menu has closed.
      if (window.__lenis?.isStopped) window.setTimeout(go, 90);
      else go();
      e.preventDefault();
      // Keep the address clean: a section name in it would go stale as soon as you scroll on.
      history.replaceState(history.state, "", url.pathname + url.search);
    };

    function scrollTop() {
      if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.4 });
      else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      return true;
    }

    document.addEventListener("click", onClick, true);

    return () => {
      document.removeEventListener("click", onClick, true);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  // On route change: honour an incoming hash, otherwise start at the top.
  useEffect(() => {
    const hash = window.location.hash;
    const id = window.setTimeout(() => {
      if (hash && hash !== "#top") scrollToTarget(hash);
      else window.__lenis?.scrollTo(0, { immediate: true });
      // Arriving from another page with a hash: scroll there, then tidy the address.
      if (hash) history.replaceState(history.state, "", window.location.pathname + window.location.search);
      ScrollTrigger.refresh();
    }, 60);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
