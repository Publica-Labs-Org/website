"use client"

import { useEffect, useRef, useState } from "react"
import { graphPlaces } from "@/content/graph"

/**
 * The history graph, drawn whole: every published place, the people, orders and owners those
 * places share, their facts and their themes, laid out once by scripts/build-graph.mjs. It opens
 * on the whole graph, then flies to Rievaulx Abbey and steps through its claims; the other places
 * can be chosen beside it. Each claim has the
 * passage it was checked against. Hover names a dot; choosing one flies to it.
 * Drag to move around; pinch, double-click, ⌘ or Ctrl with the wheel, or the buttons to zoom.
 * A plain wheel still scrolls the page.
 */

const PLACE = 0
const SHARED = 1
const FACT = 2
const THEME = 3

type Meta = { nodes: number; links: number; places: number; shared: number; facts: number; themes: number; takenAt: string }

type Graph = {
  n: number
  x: Float32Array
  y: Float32Array
  kind: Uint8Array
  degree: Uint16Array
  a: Uint32Array
  b: Uint32Array
  start: Uint32Array // the neighbours of i are next[start[i] .. start[i + 1]]
  next: Uint32Array
  byKind: Uint32Array[]
  names: Map<number, string>
  focus: number
  claims: number[]
  meta: Meta
  targets: { focus: number; claims: number[] }[] // the dots for each of graphPlaces
}

async function load(): Promise<Graph> {
  const [bin, meta] = await Promise.all([fetch("/graph.bin").then((r) => r.arrayBuffer()), fetch("/graph.json").then((r) => r.json())])
  const view = new DataView(bin)
  const n = view.getUint32(4, true)
  const header = view.getUint32(8, true)
  const wide = (header & 0x80000000) !== 0
  const m = header & 0x7fffffff
  const xs = new Int16Array(bin.slice(12, 12 + n * 2))
  const ys = new Int16Array(bin.slice(12 + n * 2, 12 + n * 4))
  const kind = new Uint8Array(bin.slice(12 + n * 4, 12 + n * 5))
  const at = 12 + n * 5 + (n % 2)
  const pairs = wide ? new Uint32Array(bin.slice(at, at + m * 8)) : new Uint16Array(bin.slice(at, at + m * 4))
  const x = new Float32Array(n)
  const y = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    x[i] = xs[i] / 32767
    y[i] = ys[i] / 32767
  }
  const a = new Uint32Array(m)
  const b = new Uint32Array(m)
  const degree = new Uint16Array(n)
  for (let e = 0; e < m; e++) {
    a[e] = pairs[e * 2]
    b[e] = pairs[e * 2 + 1]
    degree[a[e]]++
    degree[b[e]]++
  }
  const start = new Uint32Array(n + 1)
  for (let i = 0; i < n; i++) start[i + 1] = start[i] + degree[i]
  const fill = start.slice(0, n)
  const next = new Uint32Array(m * 2)
  for (let e = 0; e < m; e++) {
    next[fill[a[e]]++] = b[e]
    next[fill[b[e]]++] = a[e]
  }
  const byKind = [PLACE, SHARED, FACT, THEME].map((k) => {
    const list: number[] = []
    for (let i = 0; i < n; i++) if (kind[i] === k) list.push(i)
    return Uint32Array.from(list)
  })
  const { names, focus, claims: claimNodes, ...counts } = meta
  // each place flies to its own dot; its claims borrow the dots linked to it, topped up with spare facts
  const named = names as [number, string][]
  const targets = graphPlaces.map((place, at) => {
    if (at === 0) return { focus, claims: claimNodes }
    const found = named.find(([i, name]) => kind[i] === PLACE && name === place.name)
    const dot = found ? found[0] : focus
    const dots = new Set<number>()
    for (let j = start[dot]; j < start[dot + 1] && dots.size < place.claims.length; j++) if (next[j] !== dot) dots.add(next[j])
    for (let j = 0; dots.size < place.claims.length && j < byKind[FACT].length; j++) dots.add(byKind[FACT][j])
    return { focus: dot, claims: [...dots] }
  })
  return { n, x, y, kind, degree, a, b, start, next, byKind, names: new Map(named), focus, claims: claimNodes, meta: counts, targets }
}

/** "#5cc8ff" or "rgb(92, 200, 255)" as [r, g, b], through the canvas's own colour parser. */
function rgbOf(color: string, fallback: [number, number, number]): [number, number, number] {
  const ctx = document.createElement("canvas").getContext("2d")
  if (!ctx || !color) return fallback
  ctx.fillStyle = color
  const hex = String(ctx.fillStyle)
  return /^#[0-9a-f]{6}$/i.test(hex) ? [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)] : fallback
}

const relation = (r: string) => r.replace(/_/g, " ")
const format = (n: number) => n.toLocaleString("en-GB")

type Mode = { kind: "whole" } | { kind: "focus" } | { kind: "node"; i: number }

export function GraphInspector() {
  const [at, setAt] = useState(0)
  const [active, setActive] = useState(0)
  const [held, setHeld] = useState(false)
  const [mode, setMode] = useState<Mode>({ kind: "whole" })
  const [meta, setMeta] = useState<Meta | null>(null)
  const [visible, setVisible] = useState(false)
  const { name: placeName, claims } = graphPlaces[at]
  const root = useRef<HTMLElement>(null)
  const view = useRef({ x: 0, y: 0, k: 1 }) // the reader's own pan and zoom, on top of the camera
  const zoomBy = useRef<(factor: number) => void>(() => {})
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ at: 0, active: 0, mode: { kind: "whole" } as Mode, visible: false, touched: false })
  live.current.at = at
  live.current.active = active
  live.current.mode = mode
  live.current.visible = visible

  const choose = (i: number) => {
    setActive(i)
    setHeld(true)
    live.current.touched = true
    if (live.current.mode.kind !== "focus") setMode({ kind: "focus" })
  }

  // in view or not; the drawing only runs while it is
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px 0px" })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  // step through the claims while a place is shown, until the reader chooses one
  useEffect(() => {
    if (held || !visible || mode.kind !== "focus" || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => setActive((i) => (i + 1) % claims.length), 4200)
    return () => window.clearInterval(timer)
  }, [held, visible, mode.kind, claims.length])

  // load the graph when the section comes near, then draw it while it is in view
  useEffect(() => {
    const element = canvas.current!
    const figure = root.current!
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    let graph: Graph | null = null
    let frame = 0
    let cancelled = false
    let W = 0
    let H = 0
    let dpr = 1

    const ctx = element.getContext("2d")!
    const accent = rgbOf(getComputedStyle(figure).getPropertyValue("--accent").trim(), [92, 200, 255])
    const ink: [number, number, number] = [236, 230, 218]
    const font = getComputedStyle(figure).fontFamily
    const rgba = (c: [number, number, number], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`

    const cam = { x: 0, y: 0, k: 1 }
    const user = view.current
    let blend = 0 // 0 the graph as laid out, 1 Rievaulx's claims spread round it
    let angle = 0
    let spin = reduce ? 0 : 0.00022
    let born = -1 // when the dots began to spread out
    let hover = -1
    let shownAt = 0
    let sx = new Float32Array(0)
    let sy = new Float32Array(0)
    const seed = (i: number) => {
      const s = Math.sin(i * 12.9898) * 43758.5453
      return s - Math.floor(s)
    }

    const resize = () => {
      const rect = element.getBoundingClientRect()
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = rect.width
      H = rect.height
      element.width = Math.round(W * dpr)
      element.height = Math.round(H * dpr)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(element)
    resize()

    /** Where Rievaulx's claims sit when spread out: an ellipse round it, in screen pixels. */
    const spread = (c: number) => {
      const narrow = W < 560
      const rx = narrow ? W * 0.3 : Math.min(W * 0.3, 250)
      const ry = narrow ? H * 0.31 : Math.min(H * 0.32, 160)
      const t = -Math.PI / 2 + ((c + 0.5) / graphPlaces[live.current.at].claims.length) * Math.PI * 2
      return { dx: Math.cos(t) * rx, dy: Math.sin(t) * ry, cos: Math.cos(t), sin: Math.sin(t) }
    }

    const label = (text: string, x: number, y: number, align: CanvasTextAlign, color: string, size: number) => {
      ctx.font = `${size}px ${font}`
      ctx.textAlign = align
      ctx.lineJoin = "round"
      ctx.lineWidth = 4
      ctx.strokeStyle = "rgba(10,10,11,0.92)"
      ctx.strokeText(text, x, y)
      ctx.fillStyle = color
      ctx.fillText(text, x, y)
    }

    const draw = (now: number) => {
      frame = 0
      if (!graph || cancelled) return
      const g = graph
      const { name: placeName, claims } = graphPlaces[live.current.at]
      if (shownAt !== live.current.at) {
        shownAt = live.current.at
        Object.assign(g, g.targets[shownAt])
        blend = 0 // the claims spread out afresh
      }
      const S = Math.min(W, H) * 0.48
      const mode = live.current.mode
      if (born < 0) born = reduce ? now - 1e6 : now
      // the whole graph first, then the flight to Rievaulx
      if (!live.current.touched && mode.kind === "whole" && now - born > 3200) {
        live.current.touched = true
        setMode({ kind: "focus" })
      }

      // the camera eases towards what is chosen; the whole graph turns slowly
      const moved = user.x !== 0 || user.y !== 0 || user.k !== 1
      if (moved) spin = 0 // the graph holds still while the reader looks around
      else spin += ((mode.kind === "whole" && !reduce ? 0.00022 : 0) - spin) * 0.04
      angle += spin
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      let tx = 0
      let ty = 0
      let tk = 1
      if (mode.kind !== "whole") {
        const at = mode.kind === "focus" ? g.focus : mode.i
        tx = g.x[at] * cos - g.y[at] * sin
        ty = g.x[at] * sin + g.y[at] * cos
        // close enough that a place's own facts stand apart from it
        let near = 0
        let count = 0
        for (let j = g.start[at]; j < g.start[at + 1]; j++) {
          const o = g.next[j]
          near += Math.min(0.08, Math.hypot(g.x[o] - g.x[at], g.y[o] - g.y[at]))
          count++
        }
        const d = count ? near / count : 0.02
        tk = Math.max(3, Math.min(mode.kind === "focus" ? 24 : 16, 60 / (d * S)))
      }
      const ease = reduce ? 1 : 0.05
      cam.x += (tx - cam.x) * ease
      cam.y += (ty - cam.y) * ease
      cam.k = Math.exp(Math.log(cam.k) + (Math.log(tk) - Math.log(cam.k)) * ease)
      blend += ((mode.kind === "focus" ? 1 : 0) - blend) * (reduce ? 1 : 0.045)
      const z = cam.k * S * user.k

      // project every dot; the first time, the dots spread out from the middle
      if (sx.length !== g.n) {
        sx = new Float32Array(g.n)
        sy = new Float32Array(g.n)
      }
      const life = now - born
      for (let i = 0; i < g.n; i++) {
        const k = g.kind[i]
        const delay = k === THEME ? 0 : k === SHARED ? 150 : k === PLACE ? 300 : 500 + seed(i) * 900
        const p = Math.min(1, Math.max(0, (life - delay) / 1600))
        const grow = 0.04 + 0.96 * (1 - Math.pow(1 - p, 3))
        const rx = (g.x[i] * cos - g.y[i] * sin) * grow
        const ry = (g.x[i] * sin + g.y[i] * cos) * grow
        sx[i] = W / 2 + user.x + (rx - cam.x) * z
        sy[i] = H / 2 + user.y + (ry - cam.y) * z
      }
      const fx = sx[g.focus]
      const fy = sy[g.focus]
      const b = 1 - Math.pow(1 - Math.min(1, blend), 2)
      if (b > 0.001) {
        g.claims.forEach((i, c) => {
          const s = spread(c)
          sx[i] += (fx + s.dx * user.k - sx[i]) * b
          sy[i] += (fy + s.dy * user.k - sy[i]) * b
        })
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const off = (x: number, y: number) => x < -40 || y < -40 || x > W + 40 || y > H + 40
      // the rest of the graph steps back while Rievaulx's claims are spread out
      const fade = Math.min(1, Math.max(0, life / 900)) * (1 - 0.6 * b)

      // links
      ctx.lineWidth = 0.6
      ctx.strokeStyle = rgba(ink, (0.055 + Math.min(0.08, cam.k * 0.005)) * fade)
      ctx.beginPath()
      for (let e = 0; e < g.a.length; e++) {
        const p = g.a[e]
        const q = g.b[e]
        if (off(sx[p], sy[p]) && off(sx[q], sy[q])) continue
        ctx.moveTo(sx[p], sy[p])
        ctx.lineTo(sx[q], sy[q])
      }
      ctx.stroke()

      // the links of the dot under the pointer, or of the dot flown to
      const lit = hover >= 0 ? hover : mode.kind === "node" ? mode.i : -1
      if (lit >= 0) {
        ctx.strokeStyle = rgba(accent, 0.6)
        ctx.lineWidth = 0.9
        ctx.beginPath()
        for (let j = g.start[lit]; j < g.start[lit + 1]; j++) {
          ctx.moveTo(sx[lit], sy[lit])
          ctx.lineTo(sx[g.next[j]], sy[g.next[j]])
        }
        ctx.stroke()
      }

      // dots, a batch for each kind
      const zs = Math.min(W < 560 ? 1.35 : 1.8, 0.7 + 0.2 * Math.sqrt(cam.k * user.k))
      const styles: [number, string, number, number][] = [
        [FACT, rgba(ink, 0.36 * fade), 0.7, 0.1],
        [PLACE, rgba(accent, 0.9 * fade), 1.2, 0.28],
        [SHARED, rgba(ink, 0.92 * fade), 1.1, 0.34],
        [THEME, rgba(accent, fade), 1.8, 0.3],
      ]
      for (const [k, color, base, grow] of styles) {
        ctx.fillStyle = color
        ctx.beginPath()
        const list = g.byKind[k]
        for (let j = 0; j < list.length; j++) {
          const i = list[j]
          if (off(sx[i], sy[i])) continue
          const r = (base + grow * Math.sqrt(g.degree[i])) * zs
          if (r < 1.1) ctx.rect(sx[i] - r, sy[i] - r, r * 2, r * 2)
          else {
            ctx.moveTo(sx[i] + r, sy[i])
            ctx.arc(sx[i], sy[i], r, 0, Math.PI * 2)
          }
        }
        ctx.fill()
      }
      // themes carry a ring
      ctx.strokeStyle = rgba(accent, 0.35 * fade)
      ctx.lineWidth = 1
      ctx.beginPath()
      for (const i of g.byKind[THEME]) {
        if (off(sx[i], sy[i])) continue
        const r = (1.8 + 0.3 * Math.sqrt(g.degree[i])) * zs + 3
        ctx.moveTo(sx[i] + r, sy[i])
        ctx.arc(sx[i], sy[i], r, 0, Math.PI * 2)
      }
      ctx.stroke()

      // the chosen place and its claims
      if (b > 0.01) {
        const on = live.current.active
        g.claims.forEach((i, c) => {
          ctx.strokeStyle = rgba(accent, (c === on ? 0.95 : 0.32) * b)
          ctx.lineWidth = c === on ? 1.4 : 0.9
          ctx.setLineDash(c === on ? [3, 5] : [])
          ctx.lineDashOffset = reduce ? 0 : -now * 0.013
          ctx.beginPath()
          ctx.moveTo(fx, fy)
          ctx.lineTo(sx[i], sy[i])
          ctx.stroke()
        })
        ctx.setLineDash([])
        ctx.fillStyle = rgba(accent, 0.12 * b)
        ctx.strokeStyle = rgba(accent, 0.45 * b)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(fx, fy, 22 * b, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = rgba(accent, b)
        ctx.beginPath()
        ctx.arc(fx, fy, 6.5, 0, Math.PI * 2)
        ctx.fill()
        label(placeName, fx, fy - 32, "center", rgba(ink, b), 13.5)
        g.claims.forEach((i, c) => {
          const s = spread(c)
          ctx.beginPath()
          ctx.arc(sx[i], sy[i], 4.5, 0, Math.PI * 2)
          ctx.fillStyle = c === on ? rgba(accent, b) : rgba([10, 10, 11], b)
          ctx.fill()
          ctx.strokeStyle = c === on ? rgba(accent, b) : rgba(ink, 0.6 * b)
          ctx.lineWidth = 1.2
          ctx.stroke()
          // on a phone every name sits above or below its dot, so none runs off the edge
          const side: CanvasTextAlign = W < 560 ? "center" : s.cos > 0.25 ? "left" : s.cos < -0.25 ? "right" : "center"
          const lx = side === "left" ? sx[i] + 12 : side === "right" ? sx[i] - 12 : sx[i]
          const ly = side === "center" ? (s.sin < 0 ? sy[i] - 13 : sy[i] + 22) : sy[i] + 4.5
          label(claims[c].node, lx, ly, side, c === on ? rgba(ink, b) : rgba(ink, 0.65 * b), 13)
        })
        const i = g.claims[on]
        label(relation(claims[on].relation).toUpperCase(), fx + (sx[i] - fx) * 0.56, fy + (sy[i] - fy) * 0.56 + 4, "center", rgba(accent, b), 10.5)
      }

      // names: the dot under the pointer and its neighbours, or the dot flown to
      if (lit >= 0 && !(b > 0.5 && (lit === g.focus || g.claims.includes(lit)))) {
        let shown = 0
        for (let j = g.start[lit]; j < g.start[lit + 1] && shown < 14; j++) {
          const o = g.next[j]
          const name = g.names.get(o)
          if (!name || off(sx[o], sy[o])) continue
          label(name, sx[o] + 7, sy[o] - 6, "left", rgba(ink, 0.62), 11.5)
          shown++
        }
        const name = g.names.get(lit)
        if (name) {
          ctx.strokeStyle = rgba(accent, 0.9)
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.arc(sx[lit], sy[lit], 7, 0, Math.PI * 2)
          ctx.stroke()
          label(name, sx[lit] + 11, sy[lit] - 9, "left", rgba(ink, 1), 13.5)
        }
      }

      if (live.current.visible) frame = requestAnimationFrame(draw)
    }

    const run = () => {
      if (!frame && graph && live.current.visible) frame = requestAnimationFrame(draw)
    }

    // the pointer names the nearest dot; a claim under a mouse is chosen
    const point = (event: MouseEvent) => {
      const rect = element.getBoundingClientRect()
      return [event.clientX - rect.left, event.clientY - rect.top]
    }
    const claimAt = (x: number, y: number) => {
      if (!graph || blend < 0.5) return -1
      let best = -1
      let bestD = 22
      graph.claims.forEach((i, c) => {
        const d = Math.hypot(sx[i] - x, sy[i] - y)
        if (d < bestD) {
          best = c
          bestD = d
        }
      })
      return best
    }
    const nearest = (x: number, y: number) => {
      if (!graph) return -1
      let best = -1
      let bestD = 12
      for (const [i] of graph.names) {
        const d = Math.abs(sx[i] - x) + Math.abs(sy[i] - y)
        if (d < bestD) {
          best = i
          bestD = d
        }
      }
      return best
    }
    /** Zooms about a point of the canvas, which stays where it is. */
    const zoom = (factor: number, x = W / 2, y = H / 2) => {
      const k = Math.min(14, Math.max(0.35, user.k * factor))
      const f = k / user.k
      user.x = x - W / 2 - (x - W / 2 - user.x) * f
      user.y = y - H / 2 - (y - H / 2 - user.y) * f
      user.k = k
      live.current.touched = true // no automatic flight once the reader takes over
      run()
    }
    zoomBy.current = zoom

    // one pointer drags, two pinch
    const pointers = new Map<number, [number, number]>()
    let travelled = 0
    const spreadOf = () => {
      const [p, q] = [...pointers.values()]
      return { d: Math.hypot(p[0] - q[0], p[1] - q[1]), x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2 }
    }
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return
      if (!pointers.size) travelled = 0
      const [x, y] = point(event)
      pointers.set(event.pointerId, [x, y])
      element.setPointerCapture(event.pointerId)
    }
    const onUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId)
      element.style.cursor = "grab"
    }
    const onWheel = (event: WheelEvent) => {
      // a trackpad pinch arrives as a wheel with Ctrl held; a plain wheel is left to the page
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      event.stopPropagation()
      const [x, y] = point(event)
      zoom(Math.exp(-Math.max(-60, Math.min(60, event.deltaY)) * 0.01), x, y)
    }
    const onDouble = (event: MouseEvent) => {
      const [x, y] = point(event)
      zoom(1.8, x, y)
    }
    element.addEventListener("pointerdown", onDown)
    element.addEventListener("pointerup", onUp)
    element.addEventListener("pointercancel", onUp)
    element.addEventListener("wheel", onWheel, { passive: false })
    element.addEventListener("dblclick", onDouble)

    const onMove = (event: PointerEvent) => {
      const [x, y] = point(event)
      const last = pointers.get(event.pointerId)
      if (last) {
        const before = pointers.size > 1 ? spreadOf() : null
        pointers.set(event.pointerId, [x, y])
        travelled += Math.hypot(x - last[0], y - last[1])
        if (before) {
          const after = spreadOf()
          travelled += 10
          user.x += after.x - before.x
          user.y += after.y - before.y
          if (before.d > 0) zoom(after.d / before.d, after.x, after.y)
        } else if (travelled > 4) {
          user.x += x - last[0]
          user.y += y - last[1]
          live.current.touched = true
          hover = -1
          element.style.cursor = "grabbing"
          run()
        }
        return
      }
      const c = claimAt(x, y)
      if (c >= 0) {
        hover = -1
        element.style.cursor = "pointer"
        if (event.pointerType === "mouse" && c !== live.current.active) choose(c)
        return
      }
      hover = nearest(x, y)
      element.style.cursor = hover >= 0 ? "pointer" : "grab"
    }
    const onLeave = () => {
      hover = -1
    }
    const onClick = (event: MouseEvent) => {
      if (travelled > 4) return // the end of a drag
      const [x, y] = point(event)
      const c = claimAt(x, y)
      if (c >= 0) return choose(c)
      const i = nearest(x, y)
      if (i < 0 || !graph) return
      live.current.touched = true
      setHeld(true)
      if (i !== graph.focus) Object.assign(user, { x: 0, y: 0, k: 1 })
      setMode(i === graph.focus ? { kind: "focus" } : { kind: "node", i })
    }
    element.addEventListener("pointermove", onMove)
    element.addEventListener("pointerleave", onLeave)
    element.addEventListener("click", onClick)

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || graph) return
        near.disconnect()
        load()
          .then((g) => {
            if (cancelled) return
            graph = g
            setMeta(g.meta)
            if (reduce) setMode({ kind: "focus" })
            run()
          })
          .catch(() => {})
      },
      { rootMargin: "800px 0px" },
    )
    near.observe(figure)
    const poll = window.setInterval(run, 250) // starts the drawing again when the figure comes back into view

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      window.clearInterval(poll)
      near.disconnect()
      ro.disconnect()
      element.removeEventListener("pointermove", onMove)
      element.removeEventListener("pointerleave", onLeave)
      element.removeEventListener("click", onClick)
      element.removeEventListener("pointerdown", onDown)
      element.removeEventListener("pointerup", onUp)
      element.removeEventListener("pointercancel", onUp)
      element.removeEventListener("wheel", onWheel)
      element.removeEventListener("dblclick", onDouble)
    }
    // the drawing reads what changes through `live`, so it is set up once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pick = (next: Mode) => {
    live.current.touched = true
    Object.assign(view.current, { x: 0, y: 0, k: 1 })
    if (next.kind === "whole") setHeld(true)
    setMode(next)
  }

  return (
    <figure className="inspector reveal" ref={root} aria-label="Inside today’s graph">
      <div className="graph-stage">
        <canvas
          ref={canvas}
          role="img"
          aria-label={
            meta
              ? `The history graph: ${format(meta.places)} places, ${format(meta.shared)} people, orders and owners they share, ${format(meta.facts)} facts and ${format(meta.themes)} themes, joined by ${format(meta.links)} links.`
              : "The history graph"
          }
        />
        <div className="graph-controls">
          <button type="button" className="caps" aria-pressed={mode.kind === "whole"} onClick={() => pick({ kind: "whole" })}>
            Whole graph
          </button>
          {graphPlaces.map((place, i) => (
            <button
              key={place.name}
              type="button"
              className="caps"
              aria-pressed={mode.kind === "focus" && i === at}
              onClick={() => {
                setAt(i)
                setActive(0)
                setHeld(false)
                pick({ kind: "focus" })
              }}
            >
              {place.tab}
            </button>
          ))}
        </div>
        <div className="graph-legend caps" aria-hidden="true">
          <span>
            <i className="dot-place" />
            Place
          </span>
          <span>
            <i className="dot-shared" />
            Shared entity
          </span>
          <span>
            <i className="dot-fact" />
            Claim
          </span>
          <span>
            <i className="dot-theme" />
            Theme
          </span>
        </div>
        <div className="graph-zoom">
          <button type="button" aria-label="Zoom in" onClick={() => zoomBy.current(1.5)}>
            +
          </button>
          <button type="button" aria-label="Zoom out" onClick={() => zoomBy.current(1 / 1.5)}>
            −
          </button>
          <button type="button" aria-label="Reset the view" onClick={() => pick(mode.kind === "node" ? { kind: "whole" } : mode)}>
            ⟲
          </button>
        </div>
      </div>

      <div className="inspector-side">
        <div className="inspector-head caps">
          <span>Claims · {placeName}</span>
          <button
            type="button"
            className="cycle-toggle caps"
            onClick={() => {
              live.current.touched = true
              if (mode.kind !== "focus") setMode({ kind: "focus" })
              setHeld((h) => !h)
            }}
          >
            {held ? "Auto-step" : "Pause"}
          </button>
        </div>
        <div className="claim-picks" role="group" aria-label={`Claims for ${placeName}`}>
          {claims.map((claim, i) => (
            <button
              key={claim.node}
              type="button"
              className={claim.certainty === "disputed" ? "caps is-disputed" : "caps"}
              aria-pressed={i === active}
              onClick={() => choose(i)}
            >
              {claim.node}
              {claim.certainty === "disputed" ? <span className="visually-hidden"> (disputed)</span> : null}
            </button>
          ))}
        </div>

        {/* every claim sits in the same place, so the card keeps the height of the longest */}
        <div className="claims">
          {claims.map((claim, i) => (
            <div key={claim.node} className={i === active ? "claim on" : "claim"} aria-hidden={i !== active}>
              <p className="claim-triple">
                <span>{claim.subject}</span>
                <b className="caps">{relation(claim.relation)}</b>
                <span>{claim.object}</span>
              </p>
              <dl className="claim-meta caps">
                {claim.when && (
                  <div>
                    <dt>When</dt>
                    <dd>{claim.when}</dd>
                  </div>
                )}
                {claim.role && (
                  <div>
                    <dt>Role</dt>
                    <dd>{claim.role}</dd>
                  </div>
                )}
                <div>
                  <dt>Status</dt>
                  <dd className={claim.certainty === "disputed" ? "disputed" : "verified"}>
                    {claim.certainty === "disputed" ? "Disputed in sources" : "Source-backed"}
                  </dd>
                </div>
              </dl>
              <blockquote className="claim-evidence">
                <span className="caps">Source passage · SiteSee corpus</span>“{claim.evidence}”
              </blockquote>
            </div>
          ))}
        </div>
      </div>
    </figure>
  )
}
