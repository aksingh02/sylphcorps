import { RevealText } from "@/components/motion/Reveal";
import Fireflies from "@/components/visuals/Fireflies";
import Wave from "@/components/visuals/Wave";

/** Shared header for inner pages: morning mist, drifting light and the brand's soft wave edge. */
export default function PageHeader({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="relative overflow-hidden bg-ink-2 pb-[clamp(80px,12vw,160px)] pt-40 md:pt-52">
      <div aria-hidden className="absolute inset-0">
        <div className="absolute -top-40 left-1/3 h-[36rem] w-[50rem] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(var(--leaf-rgb)/0.15),transparent)]" />
        <div className="absolute -right-20 top-10 h-[28rem] w-[28rem] bg-[radial-gradient(closest-side,rgb(var(--accent-rgb)/0.15),transparent)]" />
        <Fireflies count={10} />
      </div>
      <div className="container-x relative">
        <p className="mb-6 text-[0.7rem] font-medium uppercase tracking-[0.34em] text-leaf">{eyebrow}</p>
        <RevealText
          as="h1"
          text={title}
          className="max-w-4xl font-display text-[clamp(2.8rem,6.4vw,6rem)] font-medium italic leading-[0.95] tracking-[-0.022em]"
        />
        {intro && (
          <RevealText as="p" mode="fade" delay={0.2} text={intro} className="mt-8 max-w-2xl text-lg leading-relaxed text-muted" />
        )}
        {children}
      </div>
      <Wave />
    </header>
  );
}
