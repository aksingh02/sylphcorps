import type { Metadata } from "next";
import Link from "next/link";
import { faqs, nameVariants, site, terms } from "@/lib/site";
import PictureHeader from "@/components/layout/PictureHeader";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "SylphCorps Meaning — Sylph + Corps, Pronunciation & Origin",
  description:
    "What does SylphCorps mean? Sylph is a spirit of the air; Corps is a body of people united in purpose. Together: a dedicated force of guardians protecting and reviving nature. Pronounced “SILF-core”.",
  keywords: [...nameVariants, "SylphCorps meaning", "Sylph meaning", "Corps meaning", "what is a sylph", "how to pronounce SylphCorps"],
  alternates: { canonical: "/meaning" },
  openGraph: {
    title: "What does SylphCorps mean?",
    description: "Sylph (a spirit of the air) + Corps (a body of guardians) = SylphCorps.",
    url: `${site.url}/meaning`,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${site.url}/meaning#page`,
      url: `${site.url}/meaning`,
      name: "The meaning of SylphCorps",
      about: { "@id": `${site.url}/#organization` },
      mainEntity: { "@id": `${site.url}/meaning#glossary` },
      isPartOf: { "@id": `${site.url}/#website` },
    },
    {
      "@type": "FAQPage",
      "@id": `${site.url}/meaning#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: site.url },
        { "@type": "ListItem", position: 2, name: "Meaning", item: `${site.url}/meaning` },
      ],
    },
  ],
};

export default function MeaningPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PictureHeader scene="meaning" kicker="The meaning of the name" crumbs={[{ label: "Home", href: "/" }, { label: "Meaning" }]}>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(3rem,8vw,7.5rem)] font-semibold italic leading-[0.88] tracking-[-0.03em]">
          What does SylphCorps mean?
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85">
          <strong className="font-medium text-white">SylphCorps</strong> (say “SILF-core”) joins two words:{" "}
          <em>Sylph</em>, a spirit of the air, and <em>Corps</em>, a body of people united in purpose. Together they
          mean a dedicated force of guardians protecting and reviving nature.
        </p>
      </PictureHeader>

      {/* The equation */}
      <section aria-label="Sylph plus Corps" className="py-20 md:py-28">
        <div className="container-x grid gap-6 md:grid-cols-3">
          {terms.map((t, i) => (
            <Reveal key={t.slug} delay={i * 0.08}>
              <Link
                href={`/meaning/${t.slug}`}
                className="group relative flex h-full flex-col rounded-[1.8rem] bg-ink-2/70 p-7 transition-colors duration-500 hover:bg-ink-2 md:p-9"
              >
                                <h2 className="mt-2 font-display text-[clamp(2.6rem,4vw,3.6rem)] font-semibold italic leading-none">
                  {t.slug === "sylphcorps" ? (
                    <>
                      Sylph<span className="text-leaf">Corps</span>
                    </>
                  ) : (
                    <span className={t.slug === "corps" ? "text-leaf" : ""}>{t.word}</span>
                  )}
                </h2>
                <p className="mt-3 text-sm text-dim">
                  {t.say} · say “{t.sayPlain}” · {t.kind}
                </p>
                <p className="mt-5 flex-1 font-display text-xl leading-snug">{t.short}</p>
                <span className="view-pill relative mt-6 inline-flex self-start rounded-full px-4 py-2 text-xs font-medium">
                  Meaning of {t.word}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Spelling */}
      <section aria-labelledby="spelling-title" className="pb-20 md:pb-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[0.7rem] font-medium uppercase tracking-[0.34em] text-leaf">One name, many spellings</p>
            <h2 id="spelling-title" className="mt-4 font-display text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-[1] tracking-[-0.02em]">
              Sylph Corps, Sylphcorps, Sylphcorp — <span className="italic text-forest">all SylphCorps.</span>
            </h2>
          </div>
          <div className="space-y-5 leading-relaxed text-muted lg:col-span-7">
            <p>
              The official spelling is <strong className="font-medium text-fg">SylphCorps</strong>: one word, with a
              capital S and a capital C. People also write it as{" "}
              {nameVariants
                .filter((n) => n !== "SylphCorps")
                .map((n, i, arr) => (
                  <span key={n}>
                    <em className="text-fg">{n}</em>
                    {i < arr.length - 2 ? ", " : i === arr.length - 2 ? " or " : ""}
                  </span>
                ))}
              . Every one of these refers to SylphCorps, the guardians of nature.
            </p>
            <p>
              The final <em>s</em> is part of the word <em>Corps</em> — it is not a plural. That is why
              “Sylphcorp” is simply a common misspelling of the same name. Both the <em>p</em> and the <em>s</em> of
              Corps are silent, so the whole name sounds like “SILF-core”.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="bg-ink-2/50 py-20 md:py-28">
        <div className="container-x max-w-4xl">
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.34em] text-leaf">Questions</p>
          <h2 id="faq-title" className="mt-4 font-display text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-[1] tracking-[-0.02em]">
            Asked about the name
          </h2>
          <div className="mt-10 divide-y divide-line">
            {faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-[1.5rem] italic leading-snug marker:hidden">
                  {f.q}
                  <span
                    aria-hidden
                    className="relative h-4 w-4 shrink-0 before:absolute before:left-0 before:top-1/2 before:h-px before:w-4 before:bg-current after:absolute after:left-1/2 after:top-0 after:h-4 after:w-px after:bg-current after:transition-transform after:duration-500 group-open:after:scale-y-0"
                  />
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
