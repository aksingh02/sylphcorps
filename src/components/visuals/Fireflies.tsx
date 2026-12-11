/** Floating motes of light: warm sun seeds by day, green fireflies at night. */
export default function Fireflies({ count = 18, className = "" }: { count?: number; className?: string }) {
  // Deterministic spread so server and client render the same markup.
  const dots = Array.from({ length: count }, (_, i) => {
    const r = (n: number) => ((Math.sin((i + 1) * n) * 10000) % 1 + 1) % 1;
    return {
      x: `${(r(12.9898) * 100).toFixed(2)}%`,
      y: `${(30 + r(78.233) * 65).toFixed(2)}%`,
      d: `${(7 + r(37.719) * 8).toFixed(2)}s`,
      delay: `${(-r(4.1414) * 12).toFixed(2)}s`,
    };
  });
  return (
    <div aria-hidden className={`fireflies pointer-events-none absolute inset-0 ${className}`}>
      {dots.map((d, i) => (
        <span
          key={i}
          style={{ "--x": d.x, "--y": d.y, "--d": d.d, "--delay": d.delay } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
