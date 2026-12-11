import Image from "next/image";

/**
 * SylphCorps mark: a leaf whose midrib curls into a gust of wind — the
 * spirit of air carried by living green. Artwork in artwork/logo.
 */
export function LogoMark({ className = "h-7 w-7", title }: { className?: string; title?: string }) {
  return (
    <span className={`relative inline-block ${className}`}>
      <Image
        src="/brand/sylphcorps-mark.webp"
        alt={title ?? ""}
        aria-hidden={title ? undefined : true}
        fill
        sizes="48px"
        className="object-contain"
      />
    </span>
  );
}

/** Calligraphic wordmark, echoing the SylphCorps script logo with its leaf flourish. */
export function Wordmark({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-8 w-8 shrink-0" />
      <span className="relative flex flex-col leading-none">
        <svg
          aria-hidden
          viewBox="0 0 60 12"
          className="absolute -top-2 right-0 h-3 w-14 text-leaf"
          fill="none"
        >
          <path d="M2 10C18 3 38 2 52 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M50 6c1.5-3.5 4.5-5 8-4.5-1 3.5-4 5-8 4.5Z" fill="currentColor" />
          <path d="M46 5.5c-.5-3 1-5 3.8-5.6.6 2.8-.8 4.7-3.8 5.6Z" fill="currentColor" opacity="0.7" />
        </svg>
        <span className="font-display text-[1.45rem] font-semibold italic tracking-[-0.01em]">
          <span className="text-current">Sylph</span>
          <span className="text-leaf">Corps</span>
        </span>
        {!compact && (
          <span className="mt-0.5 text-[0.5rem] font-medium uppercase tracking-[0.3em] opacity-70">
            Guardians of nature
          </span>
        )}
      </span>
    </span>
  );
}
