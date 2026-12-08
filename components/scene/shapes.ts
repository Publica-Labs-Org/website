/**
 * Where every point of light goes in each form the field takes.
 * One point has one place in each form; the shader moves it between them as the page scrolls.
 *
 *   0 temple   the lab's mark: three columns under a lintel, on a step
 *   1 galaxy   the record: more than anyone can read
 *   2 globe    History: the land, and SiteSee's published places, brighter
 *   3 ridges   Economics: a landscape of lines (drawn in the shader)
 *   4 painting Art: Monet's Impression, Sunrise, one point per sample
 *   5 lattice  Approach: order, with a check sweeping through it
 */

export const SHAPES = { temple: 0, galaxy: 1, globe: 2, ridges: 3, painting: 4, lattice: 5 } as const

export type Targets = {
  count: number
  random: Float32Array // vec4
  temple: Float32Array // vec4: xyz, shade
  globe: Float32Array // vec4: xyz, kind (0 ocean, 1 land, 2 place, 3 air)
  ridges: Float32Array // vec3: x, line, z
  painting: Float32Array // vec3
  paintingColor: Float32Array // vec3
  lattice: Float32Array // vec3
  paintingGrid: { cols: number; rows: number; width: number; height: number }
}

/** Impression, Sunrise is 5773 × 4478 on Commons. */
export const PAINTING_ASPECT = 5773 / 4478

type Rand = () => number

function mulberry(seed: number): Rand {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ---------- 0 temple ---------- */

type Primitive = { area: number; sample: (r: Rand, out: number[]) => void }

function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, light: number): Primitive {
  const w = x1 - x0
  const h = y1 - y0
  const d = z1 - z0
  const faces = [
    { a: w * h, f: (u: number, v: number) => [x0 + u * w, y0 + v * h, z1], s: 1 }, // front
    { a: w * h, f: (u: number, v: number) => [x0 + u * w, y0 + v * h, z0], s: 0.45 }, // back
    { a: w * d, f: (u: number, v: number) => [x0 + u * w, y1, z0 + v * d], s: 1.15 }, // top
    { a: w * d, f: (u: number, v: number) => [x0 + u * w, y0, z0 + v * d], s: 0.35 }, // bottom
    { a: h * d, f: (u: number, v: number) => [x0, y0 + u * h, z0 + v * d], s: 0.7 }, // left
    { a: h * d, f: (u: number, v: number) => [x1, y0 + u * h, z0 + v * d], s: 0.7 }, // right
  ]
  const total = faces.reduce((sum, face) => sum + face.a, 0)
  return {
    area: total,
    sample(r, out) {
      let pick = r() * total
      let face = faces[0]
      for (const f of faces) {
        face = f
        if ((pick -= f.a) <= 0) break
      }
      const [x, y, z] = face.f(r(), r())
      out.push(x, y, z, face.s * light)
    },
  }
}

function column(cx: number, y0: number, y1: number, radius: number): Primitive {
  const h = y1 - y0
  return {
    area: 2 * Math.PI * radius * h,
    sample(r, out) {
      const a = r() * Math.PI * 2
      const y = y0 + r() * h
      // fluted shaft that narrows a little toward the top
      const taper = 1 - ((y - y0) / h) * 0.08
      const flute = 1 + Math.cos(a * 18) * 0.045
      const rr = radius * taper * flute
      // light from the upper left front
      const shade = 0.45 + 0.55 * Math.max(0, Math.cos(a - 0.5))
      out.push(cx + Math.sin(a) * rr, y, Math.cos(a) * rr, shade)
    },
  }
}

function temple(n: number, r: Rand): Float32Array {
  // The mark is drawn on a 32-unit square: lintel y 9.5–11.5, columns y 13–22, step y 23.5–25.5.
  const S = 0.145
  const X = (x: number) => (x - 16) * S
  const Y = (y: number) => (17.5 - y) * S
  const prims: Primitive[] = [
    box(X(8), X(24), Y(11.5), Y(9.5), -0.38, 0.38, 1.1), // lintel
    box(X(8.6), X(23.4), Y(12.5), Y(11.6), -0.3, 0.3, 0.8), // frieze under it
    column(X(11.5), Y(22), Y(13), 1.55 * S),
    column(X(16), Y(22), Y(13), 1.55 * S),
    column(X(20.5), Y(22), Y(13), 1.55 * S),
    box(X(9.2), X(22.8), Y(22.9), Y(22), -0.32, 0.32, 0.8), // plinth
    box(X(7), X(25), Y(25.5), Y(23.5), -0.5, 0.5, 1), // step
  ]
  const total = prims.reduce((sum, p) => sum + p.area, 0)
  const out: number[] = []
  const body = Math.floor(n * 0.86)
  for (const p of prims) {
    const k = Math.round((p.area / total) * body)
    for (let i = 0; i < k; i++) p.sample(r, out)
  }
  // a ring of dust the temple stands in
  const baseY = Y(25.5)
  while (out.length / 4 < Math.floor(n * 0.96)) {
    const a = r() * Math.PI * 2
    const rad = 1.7 + Math.pow(r(), 1.8) * 1.6
    out.push(Math.cos(a) * rad, baseY + (r() - 0.5) * 0.04, Math.sin(a) * rad, 0.22 + r() * 0.3)
  }
  // and a little drifting in the air around it
  while (out.length / 4 < n) {
    const u = r() * 2 - 1
    const a = r() * Math.PI * 2
    const rad = 2 + r() * 2.5
    const s = Math.sqrt(1 - u * u)
    out.push(Math.cos(a) * s * rad, u * rad * 0.6, Math.sin(a) * s * rad, 0.15 + r() * 0.2)
  }
  return new Float32Array(out.slice(0, n * 4))
}

/* ---------- 2 globe ---------- */

const LAND_W = 720
const LAND_H = 360

function isLand(land: Uint8Array, lat: number, lon: number) {
  const row = Math.min(LAND_H - 1, Math.max(0, Math.floor((90 - lat) / 0.5)))
  const col = Math.min(LAND_W - 1, Math.max(0, Math.floor((lon + 180) / 0.5)))
  const n = row * LAND_W + col
  return (land[n >> 3] & (1 << (n & 7))) !== 0
}

function onSphere(lat: number, lon: number, radius: number, out: Float32Array, i: number, kind: number) {
  const phi = (lat * Math.PI) / 180
  const lam = (lon * Math.PI) / 180
  out[i * 4] = Math.cos(phi) * Math.sin(lam) * radius
  out[i * 4 + 1] = Math.sin(phi) * radius
  out[i * 4 + 2] = Math.cos(phi) * Math.cos(lam) * radius
  out[i * 4 + 3] = kind
}

/** Fibonacci points: evenly spread, so the globe reads as a dotted map. */
function fibonacci(total: number, keep: (lat: number, lon: number) => boolean) {
  const found: [number, number][] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < total; i++) {
    const y = 1 - (i / (total - 1)) * 2
    const lon = ((((i * golden) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI
    const lat = Math.asin(y)
    const la = (lat * 180) / Math.PI
    const lo = (lon * 180) / Math.PI
    if (keep(la, lo)) found.push([la, lo])
  }
  return found
}

function globe(n: number, r: Rand, land: Uint8Array | null, places: [number, number][]): Float32Array {
  const R = 1.72
  const out = new Float32Array(n * 4)
  let i = 0
  const perPlace = Math.max(3, Math.min(12, Math.floor((n * 0.12) / Math.max(1, places.length))))
  for (const [lat, lon] of places) {
    for (let k = 0; k < perPlace && i < n; k++) {
      const j = k === 0 ? 0 : 0.35 + r() * 0.5
      const a = r() * Math.PI * 2
      onSphere(lat + Math.sin(a) * j, lon + (Math.cos(a) * j) / Math.max(0.2, Math.cos((lat * Math.PI) / 180)), R * 1.008, out, i++, 2)
    }
  }
  const air = Math.floor(n * 0.05)
  const rest = n - i - air
  const landCount = land ? Math.floor(rest * 0.72) : 0
  const sea = rest - landCount

  if (land && landCount > 0) {
    const pts = fibonacci(Math.ceil((landCount / 0.29) * 1.08), (la, lo) => isLand(land, la, lo))
    const step = pts.length / landCount
    for (let k = 0; k < landCount; k++) {
      const [la, lo] = pts[Math.min(pts.length - 1, Math.floor(k * step))]
      onSphere(la, lo, R, out, i++, 1)
    }
  }
  {
    const pts = land ? fibonacci(Math.ceil((sea / 0.71) * 1.05), (la, lo) => !isLand(land, la, lo)) : fibonacci(sea, () => true)
    const step = pts.length / sea
    for (let k = 0; k < sea; k++) {
      const [la, lo] = pts[Math.min(pts.length - 1, Math.floor(k * step))]
      onSphere(la, lo, R * 0.995, out, i++, 0)
    }
  }
  while (i < n) {
    const u = r() * 2 - 1
    const a = r() * Math.PI * 2
    const s = Math.sqrt(1 - u * u)
    const rad = R * (1.03 + Math.pow(r(), 2.2) * 0.22)
    out[i * 4] = Math.cos(a) * s * rad
    out[i * 4 + 1] = u * rad
    out[i * 4 + 2] = Math.sin(a) * s * rad
    out[i * 4 + 3] = 3
    i++
  }
  return out
}

/* ---------- 3 ridges, 4 painting, 5 lattice ---------- */

function ridges(n: number, r: Rand, wide: boolean): Float32Array {
  const lines = wide ? 64 : 44
  const per = Math.ceil(n / lines)
  const half = wide ? 3.6 : 2.4
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const line = Math.floor(i / per)
    const k = (i % per) / per
    out[i * 3] = -half + k * half * 2 + (r() - 0.5) * 0.004
    out[i * 3 + 1] = line / (lines - 1)
    out[i * 3 + 2] = -1.9 + (line / (lines - 1)) * 3.6
  }
  return out
}

function painting(n: number, r: Rand) {
  const rows = Math.floor(Math.sqrt(n / PAINTING_ASPECT))
  const cols = Math.floor(n / rows)
  const height = 3.05
  const width = height * PAINTING_ASPECT
  const pos = new Float32Array(n * 3)
  const color = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const cell = i < rows * cols ? i : Math.floor(r() * rows * cols)
    const cx = cell % cols
    const cy = Math.floor(cell / cols)
    const u = (cx + 0.5 + (r() - 0.5) * 0.6) / cols
    const v = (cy + 0.5 + (r() - 0.5) * 0.6) / rows
    pos[i * 3] = (u - 0.5) * width
    pos[i * 3 + 1] = (0.5 - v) * height
    pos[i * 3 + 2] = (r() - 0.5) * 0.02
    // until the painting arrives: its haze, blue over grey, with the sun low on the left
    const sun = Math.exp(-(((u - 0.38) ** 2) / 0.004 + ((v - 0.42) ** 2) / 0.004))
    color[i * 3] = 0.22 + 0.3 * v + sun * 0.8
    color[i * 3 + 1] = 0.3 + 0.18 * v + sun * 0.25
    color[i * 3 + 2] = 0.42 - 0.08 * v
  }
  return { pos, color, grid: { cols, rows, width, height } }
}

/** A wire lattice: 8 × 8 × 8 nodes joined by straight edges, with points running along every edge. */
function lattice(n: number, r: Rand): Float32Array {
  const side = 8
  const size = 2.6
  const step = size / (side - 1)
  const edges: [number, number, number, number][] = [] // x, y, z of the start node, axis
  for (let axis = 0; axis < 3; axis++)
    for (let a = 0; a < side; a++)
      for (let b = 0; b < side; b++)
        for (let c = 0; c < side - 1; c++) {
          // put the running coordinate on the edge's own axis
          const node = axis === 0 ? [c, a, b] : axis === 1 ? [a, c, b] : [a, b, c]
          edges.push([node[0], node[1], node[2], axis])
        }
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const [x, y, z, axis] = edges[i % edges.length]
    const t = r()
    out[i * 3] = (x + (axis === 0 ? t : 0)) * step - size / 2
    out[i * 3 + 1] = (y + (axis === 1 ? t : 0)) * step - size / 2
    out[i * 3 + 2] = (z + (axis === 2 ? t : 0)) * step - size / 2
  }
  return out
}

export function makeTargets(count: number, land: Uint8Array | null, places: [number, number][], wide: boolean): Targets {
  const r = mulberry(1872)
  const random = new Float32Array(count * 4)
  for (let i = 0; i < random.length; i++) random[i] = r()
  const art = painting(count, r)
  // Shuffle the temple so its parts do not travel as blocks between forms.
  const t = temple(count, r)
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    for (let k = 0; k < 4; k++) {
      const a = t[i * 4 + k]
      t[i * 4 + k] = t[j * 4 + k]
      t[j * 4 + k] = a
    }
  }
  return {
    count,
    random,
    temple: t,
    globe: globe(count, r, land, places),
    ridges: ridges(count, r, wide),
    painting: art.pos,
    paintingColor: art.color,
    paintingGrid: art.grid,
    lattice: lattice(count, r),
  }
}

/** Reads Impression, Sunrise into the points' colors once the picture has loaded. */
export function samplePainting(image: HTMLImageElement, targets: Targets) {
  const { cols, rows, width, height } = targets.paintingGrid
  const canvas = document.createElement("canvas")
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return false
  ctx.drawImage(image, 0, 0, cols, rows)
  let data: Uint8ClampedArray
  try {
    data = ctx.getImageData(0, 0, cols, rows).data
  } catch {
    return false
  }
  const { painting: pos, paintingColor: color, count } = targets
  for (let i = 0; i < count; i++) {
    const u = pos[i * 3] / width + 0.5
    const v = 0.5 - pos[i * 3 + 1] / height
    const x = Math.min(cols - 1, Math.max(0, Math.floor(u * cols)))
    const y = Math.min(rows - 1, Math.max(0, Math.floor(v * rows)))
    const p = (y * cols + x) * 4
    // light paint stands a little forward, so the canvas has some relief when it turns
    const rr = data[p] / 255
    const gg = data[p + 1] / 255
    const bb = data[p + 2] / 255
    color[i * 3] = rr
    color[i * 3 + 1] = gg
    color[i * 3 + 2] = bb
    pos[i * 3 + 2] = (0.299 * rr + 0.587 * gg + 0.114 * bb) * 0.22
  }
  return true
}
