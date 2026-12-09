"use client"

import Lenis from "lenis"
import { useEffect, useRef } from "react"

import type { Layout, Scene } from "./scene/Scene"

/** Which form each section shows, and where it stands: x and y in fractions of the half screen. */
type Stage = { shape: number } & Layout
/** The sections that carry a field's own colour. */
const FIELDS = new Set(["history", "economics", "art"])

const WIDE: Record<string, Stage> = {
  hero: { shape: 0, x: 0.5, y: 0.04, scale: 1.08, opacity: 1 },
  about: { shape: 1, x: 0.12, y: 0, scale: 1.05, opacity: 0.36 },
  history: { shape: 2, x: 0.44, y: 0, scale: 1.08, opacity: 1 },
  economics: { shape: 3, x: -0.42, y: -0.1, scale: 0.8, opacity: 1 },
  art: { shape: 4, x: 0.42, y: 0.02, scale: 1.14, opacity: 1 },
  approach: { shape: 5, x: 0.5, y: 0, scale: 1, opacity: 0.7 },
  contact: { shape: 0, x: 0.5, y: 0.22, scale: 0.78, opacity: 0.95 },
}
const NARROW: Record<string, Stage> = {
  hero: { shape: 0, x: 0, y: 0.3, scale: 0.72, opacity: 1 },
  about: { shape: 1, x: 0, y: 0, scale: 0.8, opacity: 0.35 },
  history: { shape: 2, x: 0, y: 0.5, scale: 0.62, opacity: 0.42 },
  economics: { shape: 3, x: 0, y: -0.5, scale: 0.66, opacity: 0.7 },
  art: { shape: 4, x: 0, y: 0.55, scale: 0.5, opacity: 0.6 },
  approach: { shape: 5, x: 0, y: 0.35, scale: 0.6, opacity: 0.32 },
  contact: { shape: 0, x: 0, y: -0.46, scale: 0.36, opacity: 0.7 },
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (v: number) => v * v * (3 - 2 * v)

/**
 * Everything that moves: smooth scrolling, the field of light, the pointer,
 * words that rise into place, the lit paragraph, counters, the marquee and the readout.
 * Without JavaScript none of it runs and the page reads as plain text.
 */
export function Experience() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const hudIndex = useRef<HTMLSpanElement>(null)
  const hudName = useRef<HTMLSpanElement>(null)
  const hudPct = useRef<HTMLSpanElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches
    const fine = matchMedia("(pointer: fine)").matches
    let alive = true
    let raf = 0
    let scene: Scene | null = null

    /* ---------- smooth scrolling ---------- */
    const lenis = motion ? new Lenis({ autoRaf: false, anchors: true, lerp: 0.085, wheelMultiplier: 0.9 }) : null

    /* ---------- sections ---------- */
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-stage]"))
    let tops: number[] = []
    let heights: number[] = []
    let vh = window.innerHeight
    let narrow = window.innerWidth <= 760
    const measure = () => {
      vh = window.innerHeight
      narrow = window.innerWidth <= 760
      const y = window.scrollY
      tops = sections.map((s) => s.getBoundingClientRect().top + y)
      heights = sections.map((s) => s.offsetHeight)
      scene?.resize()
    }
    measure()

    /* ---------- the field of light ---------- */
    const start = async () => {
      if (!canvas.current) return
      try {
        const { Scene } = await import("./scene/Scene")
        if (!alive) return
        const small = window.innerWidth <= 760 || (navigator.hardwareConcurrency || 8) <= 4
        scene = new Scene(canvas.current, { count: small ? 36000 : 82000, motion })
        await scene.load()
        if (!alive) return scene.dispose()
        root.classList.add("has-scene")
        measure()
        scene.arrive()
      } catch {
        root.classList.add("no-webgl")
      }
    }
    start()

    /* ---------- pointer ---------- */
    const pointer = { x: -100, y: -100, rx: -100, ry: -100, on: false }
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      if (!pointer.on) {
        pointer.rx = e.clientX
        pointer.ry = e.clientY
        pointer.on = true
        root.classList.add("pointer-on")
      }
      scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
      const t = e.target as Element | null
      root.classList.toggle("pointer-link", !!t?.closest?.("a, button"))
    }
    const onLeave = () => {
      pointer.on = false
      root.classList.remove("pointer-on")
      scene?.clearPointer()
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("pointerleave", onLeave)
    if (fine && motion) root.classList.add("has-cursor")

    // magnetic buttons
    const magnets = Array.from(document.querySelectorAll<HTMLElement>("[data-magnetic]"))
    const magnetOff: (() => void)[] = []
    if (fine && motion) {
      for (const el of magnets) {
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect()
          const dx = e.clientX - (r.left + r.width / 2)
          const dy = e.clientY - (r.top + r.height / 2)
          el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.32}px)`
        }
        const leave = () => (el.style.transform = "")
        el.addEventListener("pointermove", move)
        el.addEventListener("pointerleave", leave)
        magnetOff.push(() => {
          el.removeEventListener("pointermove", move)
          el.removeEventListener("pointerleave", leave)
        })
      }
    }

    /* ---------- reveals and counters ---------- */
    const counters = new Set<HTMLElement>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target as HTMLElement
          el.classList.add("in")
          io.unobserve(el)
          for (const c of el.querySelectorAll<HTMLElement>("[data-count]")) counters.add(c)
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    )
    for (const el of document.querySelectorAll(".reveal, .split")) {
      // the opening screen is shown whole, at once
      if (el.closest(".hero")) el.classList.add("in")
      else io.observe(el)
    }
    const counting = new Map<HTMLElement, number>()
    const tickCounters = (now: number) => {
      for (const el of counters) {
        if (!counting.has(el)) counting.set(el, now)
        const target = Number(el.dataset.count)
        const p = clamp((now - counting.get(el)!) / 1800)
        const eased = 1 - Math.pow(2, -10 * p)
        el.textContent = Math.round(target * (p >= 1 ? 1 : eased)).toLocaleString("en-GB")
        if (p >= 1) counters.delete(el)
      }
    }

    /* ---------- lit paragraph, marquee ---------- */
    const lit = Array.from(document.querySelectorAll<HTMLElement>("[data-lit]"))
    const marquee = document.querySelector<HTMLElement>("[data-marquee] .marquee-track")
    const band = document.querySelector<HTMLElement>("[data-marquee]")
    let marqueeX = 0

    /* ---------- each frame ---------- */
    let lastSection = -1
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      lenis?.raf(now)

      const y = lenis ? lenis.scroll : window.scrollY
      const center = y + vh / 2

      // which section holds the middle of the screen, and which boundary we are crossing
      let current = 0
      for (let i = 0; i < sections.length; i++) if (center >= tops[i]) current = i
      let from = current
      let to = current
      let mix = 0
      const reach = (i: number) => Math.min(vh * 0.42, heights[i] * 0.45, (heights[i + 1] ?? Infinity) * 0.45)
      if (current + 1 < sections.length) {
        const boundary = tops[current + 1]
        const w = reach(current)
        if (center > boundary - w) {
          to = current + 1
          mix = smooth(clamp((center - (boundary - w)) / (2 * w)))
        }
      }
      if (current > 0 && from === to) {
        const boundary = tops[current]
        const w = reach(current - 1)
        if (center < boundary + w) {
          from = current - 1
          mix = smooth(clamp((center - (boundary - w)) / (2 * w)))
        }
      }

      const table = narrow ? NARROW : WIDE
      const stageOf = (stage: string | undefined): Stage => {
        const s = (stage && table[stage]) || WIDE.hero
        if (narrow || stage !== "hero") return s
        // in a window narrower than 16:10 the temple shrinks and moves up and right, clear of the headline
        const fit = clamp(window.innerWidth / window.innerHeight / 1.6, 0.6, 1)
        return { ...s, x: s.x + (1 - fit) * 0.5, y: s.y + (1 - fit) * 0.9, scale: s.scale * fit }
      }
      const A = stageOf(sections[from].dataset.stage)
      const B = stageOf(sections[to].dataset.stage)
      const spinOf = (i: number) => (center - (tops[i] + heights[i] / 2)) / vh
      // the field of light steps back while the marquee crosses the screen, so the words read on dark
      let dim = 0
      if (band) {
        const r = band.getBoundingClientRect()
        const edge = vh * 0.25
        dim = smooth(clamp((vh - r.top) / edge) * clamp(r.bottom / edge))
      }
      if (scene) {
        scene.setForm(A.shape, B.shape, from === to ? 0 : mix, spinOf(from), spinOf(to))
        scene.setLayout({
          x: A.x + (B.x - A.x) * mix,
          y: A.y + (B.y - A.y) * mix,
          scale: A.scale + (B.scale - A.scale) * mix,
          opacity: (A.opacity + (B.opacity - A.opacity) * mix) * (1 - 0.82 * dim),
        })
        scene.setScroll(y)
        scene.render(now)
      }

      // readout
      const named = mix > 0.5 ? to : from
      if (named !== lastSection) {
        lastSection = named
        if (hudIndex.current) hudIndex.current.textContent = `${String(named).padStart(2, "0")} / ${String(sections.length - 1).padStart(2, "0")}`
        if (hudName.current) hudName.current.textContent = sections[named].dataset.name ?? ""
        // history, economics and art each colour the chrome
        const stage = sections[named].dataset.stage ?? ""
        if (FIELDS.has(stage)) document.documentElement.dataset.field = stage
        else delete document.documentElement.dataset.field
        for (const link of document.querySelectorAll<HTMLAnchorElement>(".nav nav a")) {
          const id = link.getAttribute("href")!.slice(1)
          const owner = sections[named].closest(`#${id}`) || sections[named].id === id
          link.classList.toggle("is-here", !!owner)
        }
      }
      const max = document.documentElement.scrollHeight - vh
      if (hudPct.current) hudPct.current.textContent = String(Math.round(clamp(y / Math.max(1, max)) * 100)).padStart(3, "0")

      // the paragraph lights word by word while it crosses the screen
      for (const el of lit) {
        const r = el.getBoundingClientRect()
        const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3))
        el.style.setProperty("--p", p.toFixed(4))
      }
      // marquee runs, faster and leaning with the scroll
      if (marquee && motion) {
        const v = lenis?.velocity ?? 0
        marqueeX -= (40 + Math.abs(v) * 18) * dt
        const half = marquee.scrollWidth / 2
        if (half > 0 && -marqueeX > half) marqueeX += half
        marquee.style.transform = `translate3d(${marqueeX}px,0,0) skewX(${clamp(-v * 0.6, -12, 12)}deg)`
      }

      // cursor
      if (pointer.on && ring.current && dot.current) {
        const k = 1 - Math.pow(0.0001, dt)
        pointer.rx += (pointer.x - pointer.rx) * k
        pointer.ry += (pointer.y - pointer.ry) * k
        dot.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`
        ring.current.style.transform = `translate3d(${pointer.rx}px, ${pointer.ry}px, 0)`
      }

      tickCounters(now)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    /* ---------- sizes ---------- */
    let resizeTimer = 0
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(measure, 120)
    }
    window.addEventListener("resize", onResize)
    const ro = new ResizeObserver(onResize)
    ro.observe(document.body)
    document.fonts?.ready.then(measure)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("resize", onResize)
      ro.disconnect()
      io.disconnect()
      magnetOff.forEach((off) => off())
      lenis?.destroy()
      scene?.dispose()
    }
  }, [])

  return (
    <>
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      <div className="veil" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <div className="hud caps" aria-hidden="true">
        <span ref={hudIndex}>00 / 06</span>
        <span ref={hudName}>Publica Labs</span>
      </div>
      <div className="hud hud-right caps" aria-hidden="true">
        <span ref={hudPct}>000</span>
        <span>%</span>
      </div>

      <div className="cursor-ring" ref={ring} aria-hidden="true" />
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  )
}
