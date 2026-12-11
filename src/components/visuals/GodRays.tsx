const beams = [
  { x: "8%", w: "5%", t: "8s", d: "0s" },
  { x: "17%", w: "2.5%", t: "11s", d: "-3s" },
  { x: "24%", w: "7%", t: "9s", d: "-6s" },
  { x: "36%", w: "3%", t: "12s", d: "-2s" },
  { x: "45%", w: "5.5%", t: "10s", d: "-7s" },
];

/** Soft sunbeams slanting down from the upper right, gently brightening and fading. */
export default function GodRays({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`god-rays ${className}`}>
      {beams.map((b, i) => (
        <span key={i} style={{ "--x": b.x, "--w": b.w, "--t": b.t, "--d": b.d } as React.CSSProperties} />
      ))}
    </div>
  );
}
