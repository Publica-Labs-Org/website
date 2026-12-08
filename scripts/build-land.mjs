// Draws the world's land as a 720 × 360 bit mask (half a degree a cell) for the globe on the home page.
//   node scripts/build-land.mjs
import { readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { feature } from "topojson-client"

const require = createRequire(import.meta.url)
const topology = JSON.parse(readFileSync(require.resolve("world-atlas/land-50m.json"), "utf8"))
const land = feature(topology, topology.objects.land)

const W = 720
const H = 360
const rings = []
for (const f of land.features) {
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const poly of polys) for (const ring of poly) rings.push(ring)
}

const bits = new Uint8Array((W * H) / 8)
for (let row = 0; row < H; row++) {
  const lat = 90 - (row + 0.5) * (180 / H)
  const xs = []
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [x1, y1] = ring[j]
      const [x2, y2] = ring[i]
      if (y1 > lat !== y2 > lat) xs.push(x1 + ((lat - y1) / (y2 - y1)) * (x2 - x1))
    }
  }
  xs.sort((a, b) => a - b)
  for (let k = 0; k + 1 < xs.length; k += 2) {
    const c0 = Math.max(0, Math.ceil((xs[k] + 180) / (360 / W) - 0.5))
    const c1 = Math.min(W - 1, Math.floor((xs[k + 1] + 180) / (360 / W) - 0.5))
    for (let col = c0; col <= c1; col++) {
      const n = row * W + col
      bits[n >> 3] |= 1 << (n & 7)
    }
  }
}

writeFileSync(new URL("../public/land.bin", import.meta.url), bits)
let on = 0
for (let n = 0; n < W * H; n++) if (bits[n >> 3] & (1 << (n & 7))) on++
console.log(`land: ${((on / (W * H)) * 100).toFixed(1)}% of cells, ${bits.length} bytes`)
// a quick look: every 8th cell
for (let row = 0; row < H; row += 12) {
  let line = ""
  for (let col = 0; col < W; col += 6) {
    const n = row * W + col
    line += bits[n >> 3] & (1 << (n & 7)) ? "#" : "."
  }
  console.log(line)
}
