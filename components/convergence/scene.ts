import { FIELDS } from "./fields"

/**
 * The social sciences as graph data. Each field starts as its own network; slowly the nodes are
 * drawn into one graph, a few links appear between distant parts of it, and the fields draw
 * apart again. Kept quiet on purpose: little on screen, and nothing moves quickly.
 */

const COUNT = FIELDS.length
const LOOP = 28
const THEMES = 18

type RGB = [number, number, number]
const GOLD: RGB = [240, 205, 120]
const INK: RGB = [236, 230, 218]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ramp = (t: number, from: number, to: number) => {
  const v = clamp((t - from) / (to - from))
  return v * v * (3 - 2 * v)
}
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`

/** A soft point of light, drawn once and stamped many times. */
function sprite(c: RGB) {
  const el = document.createElement("canvas")
  el.width = el.height = 32
  const g = el.getContext("2d")!
  const glow = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  glow.addColorStop(0, rgba(c, 1))
  glow.addColorStop(0.2, rgba(c, 0.85))
  glow.addColorStop(0.45, rgba(c, 0.1))
  glow.addColorStop(1, rgba(c, 0))
  g.fillStyle = glow
  g.fillRect(0, 0, 32, 32)
  return el
}

export type Convergence = ReturnType<typeof createConvergence>

export function createConvergence(canvas: HTMLCanvasElement, small: boolean) {
  const ctx = canvas.getContext("2d", { alpha: false })!
  let seed = 20261209
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const gauss = () => Math.sqrt(-2 * Math.log(random() + 1e-9)) * Math.cos(2 * Math.PI * random())
  const pick = (n: number) => Math.floor(random() * n)

  const colors = FIELDS.map(([, hex]) => [1, 3, 5].map((i, k) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.62 + INK[k] * 0.38)) as RGB)
  const sprites = colors.map(sprite)
  const spark = sprite(GOLD)

  /* ---------- the nodes: a place in their own field, and one in the shared graph ---------- */
  const n = small ? 480 : 1200
  const field = new Uint8Array(n)
  const home = new Float32Array(n * 3) // offset from the field's centre, in galaxy-free field radii
  const joined = new Float32Array(n * 3) // on a sphere of radius 1
  const delay = new Float32Array(n)
  const hub = new Uint8Array(n)
  const theme = new Uint8Array(n)

  // themes spread evenly over a sphere
  const themes = Array.from({ length: THEMES }, (_, k) => {
    const y = 1 - (2 * (k + 0.5)) / THEMES
    const r = Math.sqrt(1 - y * y)
    const a = k * 2.399963
    return [Math.cos(a) * r * 0.82, y * 0.82, Math.sin(a) * r * 0.82]
  })
  // each field is a lumpy network: a few knots with nodes strung round them
  const knots = Array.from({ length: COUNT }, () => Array.from({ length: 5 }, () => [gauss() * 0.55, gauss() * 0.5, gauss() * 0.5]))
  for (let i = 0; i < n; i++) {
    const f = i % COUNT
    field[i] = f
    const knot = knots[f][pick(5)]
    home.set([knot[0] + gauss() * 0.26, knot[1] + gauss() * 0.26, knot[2] + gauss() * 0.26], i * 3)
    theme[i] = pick(THEMES)
    const c = themes[theme[i]]
    joined.set([c[0] + gauss() * 0.12, c[1] + gauss() * 0.12, c[2] + gauss() * 0.12], i * 3)
    delay[i] = random()
    hub[i] = random() < 0.022 ? 1 : 0
  }

  /** Each node tied to its nearest neighbours among those it shares a group with. */
  const neighbours = (at: Float32Array, group: Uint8Array, k: number) => {
    const members: number[][] = []
    for (let i = 0; i < n; i++) (members[group[i]] ||= []).push(i)
    const edges: [number, number][] = []
    for (const list of members) {
      for (const a of list) {
        const near = list
          .filter((b) => b !== a)
          .map((b) => [(at[a * 3] - at[b * 3]) ** 2 + (at[a * 3 + 1] - at[b * 3 + 1]) ** 2 + (at[a * 3 + 2] - at[b * 3 + 2]) ** 2, b])
          .sort((x, y) => x[0] - y[0])
        for (let j = 0; j < k && j < near.length; j++) edges.push([a, near[j][1]])
      }
    }
    return edges
  }
  const own = neighbours(home, field, 2)
  const shared = neighbours(joined, theme, 2)
  // spokes from the hubs make each part read as a network, not a cloud
  const hubs = Array.from({ length: n }, (_, i) => i).filter((i) => hub[i])
  for (const h of hubs) {
    for (let k = 0, made = 0; k < 400 && made < 6; k++) {
      const other = pick(n)
      if (field[other] === field[h]) (own.push([h, other]), made++)
    }
    for (let k = 0, made = 0; k < 400 && made < 4; k++) {
      const other = pick(n)
      if (theme[other] === theme[h]) (shared.push([h, other]), made++)
    }
  }
  const byColor = (edges: [number, number][]) => colors.map((_, f) => edges.filter(([a]) => field[a] === f))
  const ownByColor = byColor(own)
  const sharedByColor = byColor(shared)

  // long links between distant parts of the shared graph
  const links: { a: number; b: number; at: number }[] = []
  const total = small ? 7 : 12
  while (links.length < total) {
    const a = pick(n)
    const b = pick(n)
    const apart = Math.hypot(joined[a * 3] - joined[b * 3], joined[a * 3 + 1] - joined[b * 3 + 1], joined[a * 3 + 2] - joined[b * 3 + 2])
    if (field[a] !== field[b] && apart > 0.8) links.push({ a, b, at: 12.5 + (links.length / total) * 5 })
  }
  const pulses = Array.from({ length: small ? 24 : 60 }, () => ({ e: random(), phase: random(), speed: 0.12 + random() * 0.18 }))
  const dust = Array.from({ length: small ? 40 : 90 }, () => [random(), random(), random()])

  /* ---------- the screen ---------- */
  let W = 1
  let H = 1
  let unit = 1
  let rx = 1
  let ry = 1
  let spread = 0.2 // radius of one field's network
  let radius = 1 // of the shared graph
  const screen = new Float32Array(n * 3) // x, y, depth scale
  const centres = FIELDS.map(() => [0, 0, 0])

  const resize = (width: number, height: number) => {
    W = width
    H = height
    const ratio = Math.min(small ? 1.5 : 1.75, window.devicePixelRatio || 1)
    canvas.width = Math.round(W * ratio)
    canvas.height = Math.round(H * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.fillStyle = "#070708"
    ctx.fillRect(0, 0, W, H)
    unit = Math.min(W / 3.2, H / 2.6)
    rx = (W * (W < H ? 0.345 : 0.39)) / unit
    ry = (H * 0.31) / unit
    spread = clamp(Math.min(rx, ry) * 0.17, 0.1, 0.24)
    // on a tall screen the shared graph takes most of the width
    radius = W < H ? (W * 0.4) / unit : clamp(Math.min(rx * 0.85, ry * 1.2), 0.6, 1.02)
    centres.forEach((c, i) => {
      const a = (i / COUNT) * Math.PI * 2 - Math.PI / 2 + Math.PI / COUNT
      c[0] = Math.cos(a) * rx
      c[1] = Math.sin(a) * ry
      c[2] = Math.sin(a * 3) * 0.25
    })
  }

  let cy = 1
  let sy = 0
  let cp = 1
  let sp = 0
  const place = (x: number, y: number, z: number): [number, number, number] => {
    const x1 = x * cy - z * sy
    const z1 = x * sy + z * cy
    const y1 = y * cp - z1 * sp
    const z2 = y * sp + z1 * cp
    const k = 3.6 / (3.6 + z2)
    return [W / 2 + x1 * unit * k, H / 2 + y1 * unit * k, k]
  }
  const stamp = (image: HTMLCanvasElement, x: number, y: number, size: number, alpha: number) => {
    if (alpha <= 0.01) return
    ctx.globalAlpha = Math.min(1, alpha)
    ctx.drawImage(image, x - size / 2, y - size / 2, size, size)
  }
  const web = (groups: [number, number][][], alpha: number) => {
    if (alpha <= 0.005) return
    ctx.globalAlpha = 1
    ctx.lineWidth = 0.8
    groups.forEach((edges, f) => {
      ctx.beginPath()
      for (const [a, b] of edges) {
        ctx.moveTo(screen[a * 3], screen[a * 3 + 1])
        ctx.lineTo(screen[b * 3], screen[b * 3 + 1])
      }
      ctx.strokeStyle = rgba(colors[f], alpha)
      ctx.stroke()
    })
  }

  const look = { x: 0, y: 0 }
  const grain = small ? 0.72 : 1 // smaller points on a small screen, or they burn into one another

  /**
   * Draws the moment `t` seconds in. Returns where each field's name belongs, in fractions of the
   * canvas, and how strongly it should show.
   */
  const render = (t: number, pointer: { x: number; y: number }) => {
    const at = t % LOOP
    const merge = ramp(at, 4.5, 12.5) * (1 - ramp(at, 21.5, 27.5))
    const lit = ramp(at, 12, 13.5) * (1 - ramp(at, 20.5, 22.5))

    look.x += (pointer.x - look.x) * 0.03
    look.y += (pointer.y - look.y) * 0.03
    // never more than a few degrees a second; none of it while the fields stand apart
    const yaw = ((at - 15) * 0.032 + look.x * 0.14) * merge
    const pitch = 0.16 * merge + look.y * 0.08
    cy = Math.cos(yaw)
    sy = Math.sin(yaw)
    cp = Math.cos(pitch)
    sp = Math.sin(pitch)
    ctx.globalCompositeOperation = "source-over"
    ctx.globalAlpha = 1
    ctx.fillStyle = "#070708"
    ctx.fillRect(0, 0, W, H)
    ctx.globalCompositeOperation = "lighter"

    for (const [x, y, z] of dust) {
      ctx.fillStyle = rgba(INK, 0.08 + z * 0.12)
      ctx.fillRect(((x + t * 0.0015 * (0.4 + z)) % 1) * W, y * H, 1 + z * 0.5, 1 + z * 0.5)
    }

    // three faint rings close round the shared graph
    ctx.lineWidth = 1
    ctx.strokeStyle = rgba(INK, 0.06 * merge)
    for (let ring = 0; ring < 3 && merge > 0.05; ring++) {
      ctx.beginPath()
      const turn = (ring / 3) * Math.PI
      const r = radius * 1.14
      for (let s = 0; s <= 72; s++) {
        const a = (s / 72) * Math.PI * 2
        const [x, y] = place(Math.cos(a) * Math.cos(turn) * r, Math.sin(a) * r, Math.cos(a) * Math.sin(turn) * r)
        if (s) ctx.lineTo(x, y)
        else ctx.moveTo(x, y)
      }
      ctx.stroke()
    }

    for (let i = 0; i < n; i++) {
      const m = ramp(merge, delay[i] * 0.4, delay[i] * 0.4 + 0.6)
      const c = centres[field[i]]
      const drift = 0.008
      const hx = c[0] + home[i * 3] * spread + Math.sin(t * 0.4 + i) * drift
      const hy = c[1] + home[i * 3 + 1] * spread + Math.cos(t * 0.3 + i * 1.7) * drift
      const hz = c[2] + home[i * 3 + 2] * spread
      const bow = Math.sin(m * Math.PI) * (delay[i] - 0.5) * 0.18
      const [px, py, k] = place(
        hx + (joined[i * 3] * radius - hx) * m,
        hy + (joined[i * 3 + 1] * radius - hy) * m + bow,
        hz + (joined[i * 3 + 2] * radius - hz) * m + bow,
      )
      screen[i * 3] = px
      screen[i * 3 + 1] = py
      screen[i * 3 + 2] = k
    }

    const calm = 1 - 0.3 * lit
    // links fade while their ends are travelling, or they stretch into a tangle
    web(ownByColor, 0.2 * (1 - merge) ** 4 * calm)
    web(sharedByColor, 0.13 * merge ** 8 * calm)

    // messages running along the links
    const live = merge > 0.5 ? shared : own
    for (const p of pulses) {
      const u = (t * p.speed + p.phase) % 1
      const [a, b] = live[Math.floor(p.e * live.length)]
      stamp(
        sprites[field[a]],
        screen[a * 3] + (screen[b * 3] - screen[a * 3]) * u,
        screen[a * 3 + 1] + (screen[b * 3 + 1] - screen[a * 3 + 1]) * u,
        7,
        Math.sin(u * Math.PI) * 0.8,
      )
    }

    for (let i = 0; i < n; i++) {
      const k = screen[i * 3 + 2]
      stamp(sprites[field[i]], screen[i * 3], screen[i * 3 + 1], (hub[i] ? 17 : 8) * k * k * grain, clamp(0.85 * k - 0.15) * calm)
    }

    // a few links between distant parts, drawn out one after another
    if (lit > 0) {
      links.forEach((l, index) => {
        const grow = ramp(at, l.at, l.at + 2)
        if (grow <= 0) return
        const ax = screen[l.a * 3]
        const ay = screen[l.a * 3 + 1]
        const bx = screen[l.b * 3]
        const by = screen[l.b * 3 + 1]
        // bowed away from the middle of the graph
        const mx = (ax + bx) / 2 + ((ax + bx) / 2 - W / 2) * 0.45
        const my = (ay + by) / 2 + ((ay + by) / 2 - H / 2) * 0.45
        const on = (u: number): [number, number] => {
          const v = 1 - u
          return [v * v * ax + 2 * v * u * mx + u * u * bx, v * v * ay + 2 * v * u * my + u * u * by]
        }
        ctx.globalAlpha = 1
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        for (let s = 1; s <= 24; s++) ctx.lineTo(...on((s / 24) * grow))
        ctx.lineWidth = 1
        ctx.strokeStyle = rgba(GOLD, 0.5 * lit)
        ctx.stroke()
        const head = (t * 0.16 + index * 0.137) % 1
        if (head < grow) stamp(spark, ...on(head), 11, lit * Math.sin(head * Math.PI))
        for (const i of [l.a, l.b]) {
          stamp(sprites[field[i]], screen[i * 3], screen[i * 3 + 1], 15, lit * grow)
          ctx.globalAlpha = 1
          ctx.lineWidth = 1
          ctx.strokeStyle = rgba(INK, 0.3 * lit * grow)
          ctx.beginPath()
          ctx.arc(screen[i * 3], screen[i * 3 + 1], 5, 0, Math.PI * 2)
          ctx.stroke()
        }
      })
    }
    ctx.globalAlpha = 1

    const shown = 1 - ramp(merge, 0.05, 0.45)
    return centres.map((c) => {
      const [x, y] = place(c[0], c[1], c[2])
      const below = y > H / 2 ? 1 : -1
      return { x: x / W, y: clamp((y + below * (spread * unit * 1.75 + 10) - 7) / H, 0.02, 0.96), opacity: shown }
    })
  }

  const dispose = () => ctx.clearRect(0, 0, W, H)

  return { resize, render, dispose }
}
