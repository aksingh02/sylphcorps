import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { nameVariants, site, termBySlug, terms } from "@/lib/site";
import PictureHeader from "@/components/layout/PictureHeader";
import { Reveal } from "@/components/motion/Reveal";

export function generateStaticParams() {
  return terms.map((t) => ({ term: t.slug }));
}

const titles: Record<string, string> = {
  sylph: "Sylph Meaning — What Is a Sylph? Definition, Origin & Pronunciation",
  corps: "Corps Meaning — Definition, Origin & How to Pronounce Corps",
  sylphcorps: "SylphCorps — Meaning, Pronunciation & Spelling (Sylph Corps, Sylphcorp)",
};

export async function generateMetadata({ params }: PageProps<"/meaning/[term]">): Promise<Metadata> {
  const { term } = await params;
  const t = termBySlug(term);
  if (!t) return {};
  const description = `${t.word} (${t.say}, say “${t.sayPlain}”): ${t.short} ${t.senses[0]} Learn its origin and how it gives SylphCorps its name.`;
  return {
    title: { absolute: `${titles[t.slug]} · SylphCorps` },
    description,
    keywords:
      t.slug === "sylphcorps"
        ? [...nameVariants, "SylphCorps meaning", "SylphCorps pronunciation"]
        : [t.word, `${t.word} meaning`, `what is ${t.word.toLowerCase()}`, `${t.word} pronunciation`, `${t.word} origin`, "SylphCorps"],
    alternates: { canonical: `/meaning/${t.slug}` },
    openGraph: { title: `${t.word} — meaning`, description, url: `${site.url}/meaning/${t.slug}`, type: "article" },
  };
}

export default async function TermPage({ params }: PageProps<"/meaning/[term]">) {
  const { term } = await params;
  const t = termBySlug(term);
  if (!t) notFound();
  const others = terms.filter((o) => o.slug !== t.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTerm",
        "@id": `${site.url}/meaning/${t.slug}#term`,
        name: t.word,
        alternateName: t.slug === "sylphcorps" ? nameVariants.filter((n) => n !== "SylphCorps") : undefined,
        description: `${t.short} ${t.senses.join(" ")}`,
        url: `${site.url}/meaning/${t.slug}`,
        inDefinedTermSet: { "@id": `${site.url}/meaning#glossary` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.url },
          { "@type": "ListItem", position: 2, name: "Meaning", item: `${site.url}/meaning` },
          { "@type": "ListItem", position: 3, name: t.word, item: `${site.url}/meaning/${t.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PictureHeader
        scene="meaning"
        focus={t.slug === "sylphcorps" ? "60% 55%" : "50% 35%"}
        kicker={`Meaning of ${t.word}`}
        crumbs={[{ label: "Home", href: "/" }, { label: "Meaning", href: "/meaning" }, { label: t.word }]}
      >
        <h1 className="mt-4 font-display text-[clamp(4rem,13vw,11rem)] font-semibold italic leading-[0.85] tracking-[-0.03em]">
          {t.word}
        </h1>
        <p className="mt-5 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-white/80">
          <span className="font-display text-2xl text-white">{t.say}</span>
          <span>say “{t.sayPlain}”</span>
          <span className="italic">{t.kind}</span>
        </p>
        <p className="mt-6 max-w-2xl font-display text-[clamp(1.5rem,2.4vw,2.2rem)] leading-snug">{t.short}</p>
      </PictureHeader>

      <article className="py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <section aria-labelledby="def-title">
              <h2 id="def-title" className="text-[0.7rem] font-medium uppercase tracking-[0.34em] text-leaf">
                Definition of {t.word}
              </h2>
              <ul className="mt-6 space-y-5">
                {t.senses.map((s) => (
                  <li key={s} className="flex gap-5">
                    <span aria-hidden className="mt-4 h-2 w-2 shrink-0 rounded-full bg-leaf" />
                    <p className="font-display text-[1.6rem] leading-snug">{s}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="origin-title" className="mt-16">
              <h2 id="origin-title" className="text-[0.7rem] font-medium uppercase tracking-[0.34em] text-leaf">
                Origin of {t.word}
              </h2>
              <div className="mt-6 space-y-5 text-lg leading-relaxed text-muted">
                {t.origin.map((o) => (
                  <p key={o}>{o}</p>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-4 lg:col-span-5">
            {t.notes.map((n, i) => (
              <Reveal key={n.title} delay={i * 0.08}>
                <div className="rounded-[1.6rem] bg-ink-2/70 p-6 md:p-8">
                  <h3 className="font-display text-2xl font-semibold italic">{n.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{n.body}</p>
                </div>
              </Reveal>
            ))}
          </aside>
        </div>
      </article>

      <section aria-label="Related meanings" className="pb-24">
        <div className="container-x">
          <div className="rounded-[2rem] bg-ink-2/60 p-8 md:p-12">
            <p className="font-display text-[clamp(1.8rem,3vw,2.6rem)] italic leading-tight">
              Sylph <span className="text-dim">+</span> <span className="text-leaf">Corps</span>{" "}
              <span className="text-dim">=</span> SylphCorps — a dedicated force of guardians protecting and reviving
              nature.
            </p>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              {others.map((o) => (
                <Link key={o.slug} href={`/meaning/${o.slug}`} className="leaf-link pb-0.5 font-medium">
                  Meaning of {o.word}
                </Link>
              ))}
              <Link href="/meaning" className="leaf-link pb-0.5 font-medium">
                All about the name
              </Link>
              <Link href="/#join" className="leaf-link pb-0.5 font-medium">
                Join the Corps
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
