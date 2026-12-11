"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { family, mainNav, site, terms } from "@/lib/site";
import { Wordmark } from "@/components/brand/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";

const ease = [0.22, 1, 0.36, 1] as const;

const sheet = {
  hidden: { x: "100%" },
  show: { x: "0%", transition: { duration: 0.7, ease, when: "beforeChildren" as const, staggerChildren: 0.045 } },
  exit: { x: "100%", transition: { duration: 0.5, ease: [0.65, 0, 0.35, 1] as const } },
};
const item = {
  hidden: { opacity: 0, x: 28 },
  show: { opacity: 1, x: 0, transition: { duration: 0.55, ease } },
};

/**
 * A floating glassy-watery bar that steps aside while you read (hides on
 * scroll down, returns on scroll up). The menu slides in from the right as a
 * sheet of glass, its links arriving one after another.
 */
export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      if (pathname !== "/")
        setOverHero((pathname === "/about" || pathname.startsWith("/meaning")) && y < window.innerHeight * 0.35);
      setHidden((h) => (y > 160 && y > lastY + 4 ? true : y < lastY - 4 ? false : h));
      lastY = y;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // On the home page the opening tells us when its photo (rather than the page) is behind the header.
  useEffect(() => {
    if (pathname !== "/") return;
    // The opening may have spoken before we started listening.
    queueMicrotask(() => setOverHero(window.__heroBackdrop ?? false));
    const on = (e: Event) => setOverHero((e as CustomEvent<boolean>).detail);
    window.addEventListener("hero-backdrop", on);
    return () => window.removeEventListener("hero-backdrop", on);
  }, [pathname]);

  // Lock page scroll while the menu is open; close on Escape.
  useEffect(() => {
    const lenis = window.__lenis;
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const light = overHero && !open;
  const close = () => setOpen(false);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ease-[var(--ease-out-expo)] md:px-6 md:pt-4 ${
          hidden && !open ? "-translate-y-[130%]" : "translate-y-0"
        }`}
      >
        <div className={`glass-water mx-auto max-w-[1400px] rounded-full transition-colors duration-500 ${light ? "text-white" : "text-fg"}`}>
          <nav aria-label="Primary" className="flex h-14 items-center justify-between pl-4 pr-2 md:h-16 md:pl-6 md:pr-3">
            <Link href="/#top" aria-label={`${site.name} — home`} className="rounded-lg" onClick={close}>
              <Wordmark />
            </Link>

            <div className="flex items-center gap-1.5 md:gap-2">
              <Link
                href="/about"
                className={`leaf-link mr-2 hidden pb-0.5 text-sm md:inline-block ${light ? "text-white/90" : "text-muted hover:text-fg"}`}
              >
                About us
              </Link>
              <ThemeToggle className={light ? "!bg-white/15 !text-white" : ""} />
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="site-menu"
                className={`flex h-10 items-center gap-2.5 rounded-full pl-4 pr-3.5 text-sm transition-colors ${
                  light ? "bg-white/15" : "bg-ink-2/70"
                }`}
              >
                <span className="hidden md:inline">{open ? "Close" : "Menu"}</span>
                <span aria-hidden className="relative block h-3 w-5">
                  <span
                    className={`absolute left-0 h-px w-5 bg-current transition-all duration-500 ease-[var(--ease-out-expo)] ${
                      open ? "top-1.5 rotate-45" : "top-0.5"
                    }`}
                  />
                  <span
                    className={`absolute h-px bg-current transition-all duration-500 ease-[var(--ease-out-expo)] ${
                      open ? "left-0 top-1.5 w-5 -rotate-45" : "left-1.5 top-2.5 w-3.5"
                    }`}
                  />
                </span>
                <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              </button>
            </div>
          </nav>
          <div aria-hidden className="mx-6 h-px overflow-hidden rounded-full">
            <div ref={bar} className="h-px origin-left scale-x-0 bg-gradient-to-r from-leaf via-accent to-violet" />
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="scrim"
              aria-hidden
              className="fixed inset-0 z-40 bg-black/30"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
              transition={{ duration: 0.5 }}
              onClick={close}
            />
            <motion.div
              key="menu"
              id="site-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              data-lenis-prevent
              className="glass-sheet fixed inset-y-0 right-0 z-40 flex w-full flex-col overflow-y-auto px-7 pb-8 pt-24 will-change-transform sm:w-[26rem] md:pt-28"
              variants={sheet}
              initial="hidden"
              animate="show"
              exit="exit"
            >
              <ul className="space-y-1">
                {mainNav.map((n) => {
                  const here = n.href === pathname || (n.href === "/#top" && pathname === "/");
                  return (
                    <motion.li key={n.href} variants={item}>
                      <Link href={n.href} onClick={close} className="group block rounded-2xl px-3 py-2.5 transition-colors duration-300 hover:bg-fg/5">
                        <span className="flex items-center gap-3">
                          <span
                            aria-hidden
                            className={`h-1.5 w-1.5 rounded-full bg-leaf transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                              here ? "scale-100" : "scale-0 group-hover:scale-100"
                            }`}
                          />
                          <span className="font-display text-[1.7rem] font-medium italic leading-tight text-fg/90 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-hover:text-fg">
                            {n.label}
                          </span>
                        </span>
                        <span className="mt-0.5 block pl-[1.125rem] text-xs text-dim">{n.note}</span>
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>

              <motion.div variants={item} className="mt-auto grid grid-cols-2 gap-6 pt-10 text-sm">
                <div>
                  <p className="mb-2 text-[0.62rem] uppercase tracking-[0.28em] text-dim">The name</p>
                  <ul className="space-y-1.5">
                    <li>
                      <Link href="/meaning" onClick={close} className="leaf-link pb-0.5 text-muted hover:text-fg">
                        What it means
                      </Link>
                    </li>
                    {terms
                      .filter((t) => t.slug !== "sylphcorps")
                      .map((t) => (
                        <li key={t.slug}>
                          <Link href={`/meaning/${t.slug}`} onClick={close} className="leaf-link pb-0.5 text-muted hover:text-fg">
                            {t.word}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-2 text-[0.62rem] uppercase tracking-[0.28em] text-dim">The family</p>
                  <ul className="space-y-1.5">
                    {family.map((b) => (
                      <li key={b.url}>
                        <a href={b.url} target="_blank" rel="noopener noreferrer" className="leaf-link pb-0.5 text-muted hover:text-fg">
                          {b.role}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="col-span-2">
                  <a href={`mailto:${site.email}`} className="leaf-link pb-0.5 text-fg">
                    {site.email}
                  </a>
                  <p className="mt-2 font-display text-lg italic text-muted">{site.tagline}</p>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
