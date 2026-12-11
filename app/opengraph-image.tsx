import { ImageResponse } from "next/og"

export const alt = "Publica Labs: making the qualitative world measurable and computable."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/** A field of points, drawn once, for the share card's background. */
function dots() {
  const out: { x: number; y: number; r: number; o: number }[] = []
  let seed = 1872
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  for (let i = 0; i < 420; i++) {
    const a = rand() * Math.PI * 2
    const d = Math.pow(rand(), 0.6) * 330
    out.push({ x: 860 + Math.cos(a) * d * 1.25, y: 300 + Math.sin(a) * d * 0.55, r: 1 + rand() * 2.2, o: 0.15 + rand() * 0.7 * (1 - d / 360) })
  }
  return out
}

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#070708", color: "#ece6da", padding: 72 }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          {dots().map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={i % 7 === 0 ? "#ffd23f" : "#ece6da"} opacity={d.o} />
          ))}
        </svg>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <svg width="56" height="56" viewBox="0 0 32 32">
              <rect width="32" height="32" rx="7" fill="#ffd23f" />
              <path d="M8 9.5h16v2H8z M10 13h3v9h-3z M14.5 13h3v9h-3z M19 13h3v9h-3z M7 23.5h18v2H7z" fill="#070708" />
            </svg>
            <div style={{ fontSize: 32, fontWeight: 700 }}>Publica Labs</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 68, lineHeight: 1.04, letterSpacing: -2, fontWeight: 400 }}>
            <div>Making the qualitative</div>
            <div style={{ display: "flex", gap: 18 }}>
              <span>world</span>
              <span style={{ color: "#ffe07a" }}>measurable</span>
            </div>
            <div style={{ color: "#ffe07a" }}>and computable.</div>
          </div>
          <div style={{ fontSize: 24, color: "#9a948a", letterSpacing: 4, textTransform: "uppercase" }}>History · Economics · Art — publicalabs.org</div>
        </div>
      </div>
    ),
    size,
  )
}
