import type { Metadata } from "next";
import Link from "next/link";
import { Globe2, HeartHandshake, Sprout, Heart, type LucideIcon } from "lucide-react";
import { family, guards, nameVariants, site, values, type ValueIcon } from "@/lib/site";
import PictureHeader from "@/components/layout/PictureHeader";
import Lexicon from "@/components/sections/Lexicon";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About SylphCorps — Guardians of Nature & the Meaning of Our Name",
  description:
    "Who SylphCorps is and what the name means. Sylph, a guardian spirit of the air, + Corps, a body of people united in purpose: a dedicated force of guardians protecting and reviving nature for every living being.",
  keywords: [...nameVariants, "about SylphCorps", "SylphCorps meaning", "Sylph meaning", "Corps meaning", "guardians of nature"],
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About SylphCorps — Guardians of Nature",
    description: "Who we are, what we stand for, and what the name Sylph + Corps means.",
    url: `${site.url}/about`,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${site.url}/about#page`,
      url: `${site.url}/about`,
      name: "About SylphCorps",
      about: { "@id": `${site.url}/#organization` },
      isPartOf: { "@id": `${site.url}/#website` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: site.url },
        { "@type": "ListItem", position: 2, name: "About", item: `${site.url}/about` },
      ],
    },
  ],
};

const icons: Record<ValueIcon, LucideIcon> = { globe: Globe2, sprout: Sprout, hands: HeartHandshake, heart: Heart };

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PictureHeader scene="about" focus="45% 50%" kicker="About us" crumbs={[{ label: "Home", href: "/" }, { label: "About" }]}>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(3rem,8vw,7rem)] font-semibold italic leading-[0.9] tracking-[-0.03em]">
          We stand guard for the living Earth.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85">
          <strong className="font-medium text-white">SylphCorps</strong> is a dedicated force of guardians of nature —
          protecting and reviving the air, the water, the land and every life they hold.
        </p>
      </PictureHeader>

      {/* Who we are */}
      <section aria-labelledby="who-title" className="py-20 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.3em] text-leaf">Who we are</p>
            <RevealText
              as="h2"
              id="who-title"
              text="A corps of people who choose to care for nature, together."
              highlight={["nature"]}
              className="mt-4 font-display text-[clamp(2.2rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.02em]"
            />
          </div>
          <Reveal className="space-y-5 text-lg leading-relaxed text-muted lg:col-span-6 lg:pt-10">
            <p>
              Rivers carrying waste to the sea. Forests thinning on the hills. Skies grey with smoke. Species losing the
              places they call home. None of it stands alone — it is one living world, under strain.
            </p>
            <p>
              SylphCorps exists to help that world become livable again: for people, and for every organism, species and
              living being that shares it. We guard the air and the sky, rivers and oceans, mountains and forests, and the
              wildlife that depends on them.
            </p>
            <p>
              What you read on this site is what we stand for and what we set out to do. We would rather show the work
              than make claims about it.
            </p>
          </Reveal>
        </div>

        <ul className="container-x mt-14 flex flex-wrap gap-2" aria-label="What we guard">
          {guards.map((g) => (
            <li key={g.title} className="rounded-full bg-ink-2/80 px-4 py-2 font-display text-lg italic">
              {g.title}
            </li>
          ))}
        </ul>
      </section>

      {/* What we believe */}
      <section aria-labelledby="believe-title" className="bg-ink-2/40 py-20 md:py-28">
        <div className="container-x">
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.3em] text-leaf">What we believe</p>
          <h2 id="believe-title" className="mt-4 max-w-2xl font-display text-[clamp(2.2rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.02em]">
            Simple beliefs, <span className="italic text-forest">held firmly.</span>
          </h2>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {values.map((v, i) => {
              const Icon = icons[v.icon];
              return (
                <Reveal key={v.title} delay={i * 0.06}>
                  <div className="h-full rounded-[1.8rem] bg-ink p-7 md:p-9">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-leaf to-accent text-white dark:text-ink">
                      <Icon aria-hidden className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                    <h3 className="mt-5 font-display text-3xl font-semibold italic leading-tight">{v.title}</h3>
                    <p className="mt-3 leading-relaxed text-muted">{v.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* The meaning of our name */}
      <Lexicon />

      {/* How to say and write it */}
      <section aria-labelledby="say-title" className="py-20 md:py-24">
        <div className="container-x grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <h2 id="say-title" className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-medium leading-tight">
              Say it <span className="italic text-forest">“SILF-core”.</span>
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted">
              The p and s of Corps are silent, as in Marine Corps. The official spelling is SylphCorps — one word, capital
              S and capital C.
            </p>
            <Link href="/meaning" className="leaf-link mt-6 inline-block pb-1 text-sm font-medium text-fg">
              Questions about the name
            </Link>
          </div>
          <div>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.3em] text-dim">Also written as</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {nameVariants.map((n) => (
                <li key={n} className="rounded-full bg-ink-2/80 px-4 py-2 text-sm">
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Stand with us */}
      <section aria-labelledby="stand-title" className="pb-24">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] bg-ink-2 p-8 md:p-14">
            <div aria-hidden className="absolute -right-20 -top-20 h-80 w-80 bg-[radial-gradient(closest-side,rgb(var(--leaf-rgb)/0.25),transparent)]" />
            <h2 id="stand-title" className="relative max-w-2xl font-display text-[clamp(2.2rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.02em]">
              Stand with us for <span className="italic text-forest">a living Earth.</span>
            </h2>
            <p className="relative mt-4 max-w-lg leading-relaxed text-muted">
              Volunteer, partner with us or simply say hello. And meet the rest of the family:{" "}
              {family.map((b, i) => (
                <span key={b.url}>
                  <a href={b.url} target="_blank" rel="noopener noreferrer" className="leaf-link pb-0.5 text-fg">
                    {b.name}
                  </a>
                  {i < family.length - 1 ? " and " : "."}
                </span>
              ))}
            </p>
            <div className="relative mt-8">
              <ButtonLink href="/#join">Join the Corps</ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
