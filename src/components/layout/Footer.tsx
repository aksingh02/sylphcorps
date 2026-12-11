import Link from "next/link";
import { family, site, terms } from "@/lib/site";
import { Wordmark } from "@/components/brand/Logo";
import Copyright from "@/components/layout/Copyright";
import Wave from "@/components/visuals/Wave";
import Fireflies from "@/components/visuals/Fireflies";

const explore = [
  { label: "Home", href: "/#top" },
  { label: "About Us", href: "/about" },
  { label: "Healing the Earth", href: "/#heal" },
  { label: "What We Guard", href: "/#guard" },
  { label: "Our Way", href: "/#approach" },
  { label: "Join the Corps", href: "/#join" },
];

/** Soft, layered hills along the top of the footer; the far ridge drifts slowly. */
function Hills() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-[clamp(48px,8vw,120px)] h-[clamp(48px,8vw,120px)] overflow-hidden">
      <svg viewBox="0 0 2880 120" preserveAspectRatio="none" className="hills-drift absolute inset-y-0 left-0 h-full w-[200%]">
        <path
          d="M0 70 C240 20 480 20 720 55 S1200 100 1440 70 S1920 20 2160 55 S2640 100 2880 70 V120 H0 Z"
          className="fill-ink-2 opacity-40"
        />
      </svg>
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 95 C200 60 380 58 560 80 S920 112 1100 88 S1340 62 1440 74 V120 H0 Z" className="fill-ink-2 opacity-70" />
        <path d="M0 108 C260 88 480 86 720 100 S1180 118 1440 98 V120 H0 Z" className="fill-ink-2" />
      </svg>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="relative mt-[clamp(48px,8vw,120px)] bg-ink-2">
      <Hills />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -bottom-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(var(--leaf-rgb)/0.10),transparent)]" />
        <Fireflies count={10} />
      </div>

      <div className="container-x relative grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <Wordmark />
          <p className="mt-6 max-w-sm font-display text-[1.7rem] italic leading-tight">
            Guardians of nature — for the air, the water, the land and every living being.
          </p>
          <a href={`mailto:${site.email}`} className="leaf-link mt-6 inline-block pb-0.5 text-sm text-fg">
            {site.email}
          </a>
        </div>

        <nav aria-label="Explore" className="md:col-span-2">
          <h2 className="mb-4 text-[0.65rem] uppercase tracking-[0.3em] text-dim">Explore</h2>
          <ul className="space-y-2.5 text-sm">
            {explore.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="leaf-link pb-0.5 text-muted hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="The name" className="md:col-span-3">
          <h2 className="mb-4 text-[0.65rem] uppercase tracking-[0.3em] text-dim">The name</h2>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/meaning" className="leaf-link pb-0.5 text-muted hover:text-fg">
                What is SylphCorps?
              </Link>
            </li>
            {terms.map((t) => (
              <li key={t.slug}>
                <Link href={`/meaning/${t.slug}`} className="leaf-link pb-0.5 text-muted hover:text-fg">
                  {t.word} — meaning &amp; pronunciation
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Our family" className="md:col-span-2">
          <h2 className="mb-4 text-[0.65rem] uppercase tracking-[0.3em] text-dim">Our family</h2>
          <ul className="space-y-2.5 text-sm">
            {family.map((b) => (
              <li key={b.url}>
                <a href={b.url} target="_blank" rel="noopener noreferrer" className="leaf-link pb-0.5 text-muted hover:text-fg">
                  {b.name}
                </a>
              </li>
            ))}
            <li>
              <Link href="/privacy" className="leaf-link pb-0.5 text-muted hover:text-fg">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="leaf-link pb-0.5 text-muted hover:text-fg">
                Terms
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="relative overflow-hidden">
        <p
          aria-hidden
          className="container-x select-none pb-4 text-center font-display text-[19vw] font-semibold italic leading-[0.8] tracking-[-0.04em] text-fg/[0.06]"
        >
          SylphCorps
        </p>
        <Wave />

      </div>

      <div className="relative bg-ink">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-dim md:flex-row md:items-center md:justify-between">
          <Copyright />
          <p className="font-display text-sm italic">Let the Earth live again.</p>
        </div>
      </div>
    </footer>
  );
}
