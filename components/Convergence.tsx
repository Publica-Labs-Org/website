"use client"

import { useEffect, useRef, useState } from "react"

import { FIELD_NAMES as NAMES } from "./convergence/fields"
import type { Convergence as Spectacle } from "./convergence/scene"


/** The About section's spectacle: every social science, as graph data, drawn into one network. */
export function Convergence() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<(HTMLLIElement | null)[]>([])
  const paused = useRef(false)
  const wake = useRef(() => {})
  const [held, setHeld] = useState(false)

  useEffect(() => {
    const figure = root.current!
    const element = canvas.current!
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const pointer = { x: 0, y: 0 }
    let spectacle: Spectacle | null = null
    let frame = 0
    let last = 0
    let t = still ? 19 : 0.4
    let visible = false
    let near = false
    let loading = false
    let gone = false

    const draw = () => {
      if (!spectacle) return
      const places = spectacle.render(t, pointer)
      const { clientWidth: w, clientHeight: h } = element
      places.forEach((p, i) => {
        const label = labels.current[i]
        if (!label) return
        label.style.transform = `translate3d(${p.x * w}px, ${p.y * h}px, 0) translateX(-50%)`
        label.style.opacity = p.opacity.toFixed(2)
      })
    }
    const tick = (now: number) => {
      t += last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      draw()
      frame = requestAnimationFrame(tick)
    }
    const run = () => {
      cancelAnimationFrame(frame)
      last = 0
      if (spectacle && visible && !still && !paused.current) frame = requestAnimationFrame(tick)
    }
    wake.current = run

    const resize = () => {
      spectacle?.resize(element.clientWidth, element.clientHeight)
      draw()
    }

    // the drawing code is fetched only as the section comes near
    const load = async () => {
      if (loading) return
      loading = true
      try {
        const { createConvergence } = await import("./convergence/scene")
        if (gone) return
        spectacle = createConvergence(element, window.innerWidth <= 760)
        resize()
        figure.classList.add("is-ready")
        run()
      } catch {
        figure.hidden = true // it could not be drawn: the page reads on without it
      }
    }

    const nearby = new IntersectionObserver(
      (entries) => {
        near = entries[entries.length - 1].isIntersecting
        if (near) load()
      },
      { rootMargin: "800px 0px" },
    )
    nearby.observe(figure)
    const watching = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      run()
    })
    watching.observe(figure)
    const sizes = new ResizeObserver(resize)
    sizes.observe(element)

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const r = element.getBoundingClientRect()
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1
      pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1
    }
    figure.addEventListener("pointermove", move, { passive: true })

    return () => {
      gone = true
      cancelAnimationFrame(frame)
      nearby.disconnect()
      watching.disconnect()
      sizes.disconnect()
      figure.removeEventListener("pointermove", move)
      spectacle?.dispose()
    }
  }, [])

  const toggle = () => {
    paused.current = !held
    setHeld(!held)
    wake.current()
  }

  return (
    <figure className="convergence" ref={root} data-spectacle>
      <canvas
        ref={canvas}
        role="img"
        aria-label={`Animation: the social sciences (${NAMES.join(", ").toLowerCase()}) begin as separate networks, join into one graph, and links fire across it.`}
      />
      <ul className="caps" aria-hidden="true">
        {NAMES.map((name, i) => (
          <li key={name} ref={(el) => void (labels.current[i] = el)}>
            {name}
          </li>
        ))}
      </ul>
      <button type="button" onClick={toggle} aria-label={held ? "Play the animation" : "Pause the animation"}>
        {held ? "▶" : "❚❚"}
      </button>
    </figure>
  )
}
