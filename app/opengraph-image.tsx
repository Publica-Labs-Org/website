import { ImageResponse } from "next/og"

export const alt = "Publica Labs: public research in the humanities"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#fbfaf7", color: "#141414", padding: 80 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="7" fill="#7a2c22" />
            <path d="M8 9.5h16v2H8z M10 13h3v9h-3z M14.5 13h3v9h-3z M19 13h3v9h-3z M7 23.5h18v2H7z" fill="#fff" />
          </svg>
          <div style={{ fontSize: 40, fontWeight: 700 }}>Publica Labs</div>
        </div>
        <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>Public research in the humanities, made with new tools.</div>
        <div style={{ fontSize: 28, color: "#5e5b55" }}>History · Economics · Art — publicalabs.org</div>
      </div>
    ),
    size,
  )
}
