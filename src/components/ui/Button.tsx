import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "ghost" | "link";

const base =
  "group relative inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium tracking-tight transition-[background-color,color,border-color] duration-500 ease-[var(--ease-out-expo)] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "btn-soft btn-air h-12 px-6",
  ghost:
    "btn-soft-ghost h-12 px-6 bg-ink-2/60 text-fg",
  link: "text-fg hover:text-fg",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
  ...rest
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const external = /^(https?:|mailto:)/.test(href);
  const inner = <span className="relative">{children}</span>;
  const cls = `${base} ${variants[variant]} ${className}`;
  const el = external ? (
    <a href={href} className={cls} {...rest}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls} {...rest}>
      {inner}
    </Link>
  );
  return el;
}
