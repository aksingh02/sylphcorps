/**
 * The soft, flowing edge from the SylphCorps artwork. The curve slowly
 * breathes (SMIL path morph, paused for reduced motion by the browser's
 * own animation settings where supported). Fills with the page colour.
 */
export default function Wave({
  className = "",
  flip = false,
  tone = "fill-ink",
}: {
  className?: string;
  /** Put the wave on top of a section instead of the bottom. */
  flip?: boolean;
  tone?: string;
}) {
  const a = "M0 60 C 240 10 420 110 720 70 C 1000 30 1180 0 1440 40 L1440 120 L0 120 Z";
  const b = "M0 50 C 260 90 480 20 760 55 C 1040 90 1220 30 1440 60 L1440 120 L0 120 Z";
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 h-[clamp(48px,8vw,120px)] w-full ${
        flip ? "top-0 rotate-180" : "bottom-0"
      } ${className}`}
    >
      <path d={a} className="fill-leaf/25" transform="translate(0 -14)">
        <animate attributeName="d" dur="14s" repeatCount="indefinite" values={`${a};${b};${a}`} />
      </path>
      <path d={b} className={tone}>
        <animate attributeName="d" dur="11s" repeatCount="indefinite" values={`${b};${a};${b}`} />
      </path>
    </svg>
  );
}
