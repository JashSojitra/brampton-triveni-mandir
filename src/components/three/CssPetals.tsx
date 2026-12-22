/** A handful of marigold petals drifting down, in plain CSS. The light stand-in for the 3D petals on phones. */
const PETALS = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  d: `${10 + ((i * 7) % 8)}s`,
  delay: `${-((i * 3.1) % 12)}s`,
  sway: `${(i % 2 ? 1 : -1) * (20 + ((i * 13) % 40))}px`,
  scale: 0.7 + ((i * 17) % 6) / 10,
}));

export default function CssPetals() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="css-petal"
          style={{ left: p.left, scale: String(p.scale), ["--d" as string]: p.d, ["--delay" as string]: p.delay, ["--sway" as string]: p.sway }}
        />
      ))}
    </div>
  );
}
