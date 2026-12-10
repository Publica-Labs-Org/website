import * as THREE from "three"

import places from "@/content/places.json"
import { worldPoints } from "@/content/world-points"

import { fragmentShader, vertexShader, dustFragment, dustVertex } from "./shaders"
import { makeTargets, samplePainting, type Targets } from "./shapes"

/** Impression, Sunrise (1872), public domain, at one of Commons' standard thumbnail widths. */
const PAINTING_URL = "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Monet_-_Impression%2C_Sunrise.jpg/500px-Monet_-_Impression%2C_Sunrise.jpg"

export type Layout = { x: number; y: number; scale: number; opacity: number }

const FOV = 40
const DISTANCE = 8

/**
 * The field of light behind the page. One set of points, six forms; the page tells it which two
 * forms it sits between and how far along it is, and where on the screen to stand.
 */
export class Scene {
  readonly count: number
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  private material!: THREE.ShaderMaterial
  private dustMaterial!: THREE.ShaderMaterial
  private points!: THREE.Points
  private targets!: Targets
  private geometry!: THREE.BufferGeometry
  private motion: boolean
  private wide = true

  private mouse = new THREE.Vector2(9, 9)
  private mouseTarget = new THREE.Vector2(9, 9)
  private mouseSpeed = 0
  private layout: Layout = { x: 0, y: 0, scale: 1, opacity: 1 }
  private layoutTarget: Layout = { x: 0, y: 0, scale: 1, opacity: 1 }
  private intro = 0
  private introStart = -1
  private last = 0
  private elapsed = 0
  private scroll = 0
  private slow = 0
  private sharp = true

  constructor(
    private canvas: HTMLCanvasElement,
    { count, motion }: { count: number; motion: boolean },
  ) {
    this.count = count
    this.motion = motion
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" })
    this.renderer.setClearColor(0x070708, 1)
    this.camera.position.set(0, 0, DISTANCE)
    if (!motion) this.intro = 1
  }

  /** Builds every form. The land outline is fetched; the painting arrives later and recolours its form. */
  async load() {
    let land: Uint8Array | null = null
    try {
      const response = await fetch("/land.bin")
      if (response.ok) land = new Uint8Array(await response.arrayBuffer())
    } catch {
      land = null
    }
    this.wide = window.innerWidth > 760
    this.targets = makeTargets(this.count, land, [...(places.places as [number, number][]), ...worldPoints], this.wide)
    this.build()
    this.resize()
    this.loadPainting()
  }

  private build() {
    const t = this.targets
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.count * 3), 3))
    g.setAttribute("aRandom", new THREE.BufferAttribute(t.random, 4))
    g.setAttribute("aTemple", new THREE.BufferAttribute(t.temple, 4))
    g.setAttribute("aGlobe", new THREE.BufferAttribute(t.globe, 4))
    g.setAttribute("aRidge", new THREE.BufferAttribute(t.ridges, 3))
    g.setAttribute("aPainting", new THREE.BufferAttribute(t.painting, 3))
    g.setAttribute("aPaintingColor", new THREE.BufferAttribute(t.paintingColor, 3))
    g.setAttribute("aLattice", new THREE.BufferAttribute(t.lattice, 3))
    g.setAttribute("aNet", new THREE.BufferAttribute(t.network, 4))
    g.setAttribute("aNetColor", new THREE.BufferAttribute(t.networkColor, 4))
    this.geometry = g

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uFrom: { value: 0 },
        uTo: { value: 0 },
        uMix: { value: 0 },
        uIntro: { value: this.intro },
        uScale: { value: 1000 },
        uPixelRatio: { value: 1 },
        uMouse: { value: this.mouse },
        uMouseForce: { value: 0 },
        uAspect: { value: 1 },
        uMotion: { value: this.motion ? 1 : 0 },
        uSpinA: { value: 0 },
        uSpinB: { value: 0 },
        uReach: { value: 0 },
        uOpacity: { value: 1 },
      },
    })
    this.points = new THREE.Points(g, this.material)
    this.points.frustumCulled = false
    this.scene.add(this.points)

    // dust
    const dustCount = this.wide ? 1400 : 600
    const dust = new THREE.BufferGeometry()
    const pos = new Float32Array(dustCount * 3)
    const rnd = new Float32Array(dustCount * 4)
    for (let i = 0; i < dustCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12
      pos[i * 3 + 2] = -8 + Math.random() * 13
      for (let k = 0; k < 4; k++) rnd[i * 4 + k] = Math.random()
    }
    dust.setAttribute("position", new THREE.BufferAttribute(pos, 3))
    dust.setAttribute("aRandom", new THREE.BufferAttribute(rnd, 4))
    this.dustMaterial = new THREE.ShaderMaterial({
      vertexShader: dustVertex,
      fragmentShader: dustFragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uScroll: { value: 0 }, uScale: { value: 1000 }, uPixelRatio: { value: 1 } },
    })
    const dustPoints = new THREE.Points(dust, this.dustMaterial)
    dustPoints.frustumCulled = false
    this.scene.add(dustPoints)
  }

  private loadPainting() {
    const image = new Image()
    image.crossOrigin = "anonymous"
    image.decoding = "async"
    image.onload = () => {
      if (!this.geometry) return
      if (samplePainting(image, this.targets)) {
        this.geometry.getAttribute("aPainting").needsUpdate = true
        this.geometry.getAttribute("aPaintingColor").needsUpdate = true
      }
    }
    image.src = PAINTING_URL
  }

  /** Starts the points falling in from far away. */
  arrive() {
    if (this.introStart < 0) this.introStart = this.elapsed
  }

  /** Which two forms the field is between, and how far along. */
  setForm(from: number, to: number, mix: number, spinFrom: number, spinTo: number) {
    if (!this.material) return
    const u = this.material.uniforms
    u.uFrom.value = from
    u.uTo.value = to
    u.uMix.value = this.motion ? mix : mix < 0.5 ? 0 : 1
    u.uSpinA.value = this.motion ? spinFrom : 0
    u.uSpinB.value = this.motion ? spinTo : 0
  }

  /** Where the form stands, in fractions of the half screen, and how strongly it shows. */
  setLayout(layout: Layout) {
    this.layoutTarget = layout
  }

  /** How far the About graph's long links are drawn out, 0 to 1. */
  setReach(reach: number) {
    if (this.material) this.material.uniforms.uReach.value = reach
  }

  setScroll(pixels: number) {
    this.scroll = pixels
  }

  /** The pointer, in clip space (−1 to 1). */
  setPointer(x: number, y: number) {
    if (this.mouseTarget.x < 5) this.mouseSpeed += Math.hypot(x - this.mouseTarget.x, y - this.mouseTarget.y)
    this.mouseTarget.set(x, y)
  }

  clearPointer() {
    this.mouseTarget.set(9, 9)
  }

  resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    const ratio = this.sharp ? Math.min(window.devicePixelRatio || 1, w > 760 ? 2 : 1.75) : 1
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    const scale = h / (2 * Math.tan(((FOV / 2) * Math.PI) / 180))
    if (this.material) {
      this.material.uniforms.uScale.value = scale
      this.material.uniforms.uPixelRatio.value = ratio
      this.material.uniforms.uAspect.value = w / h
      this.dustMaterial.uniforms.uScale.value = scale
      this.dustMaterial.uniforms.uPixelRatio.value = ratio
    }
  }

  render(now: number) {
    if (!this.material) return
    const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016)
    this.last = now
    this.elapsed += dt

    // a machine that cannot keep up gets fewer pixels, once
    if (this.sharp && this.intro >= 1) {
      this.slow = dt > 0.03 ? this.slow + 1 : Math.max(0, this.slow - 2)
      if (this.slow > 90) {
        this.sharp = false
        this.resize()
      }
    }
    const u = this.material.uniforms

    if (this.introStart >= 0 && this.intro < 1) this.intro = Math.min(1, (this.elapsed - this.introStart) / 2.6)
    u.uIntro.value = this.intro
    u.uTime.value = this.elapsed

    // layout eases toward where the page wants it
    const ease = 1 - Math.pow(0.0015, dt)
    const L = this.layout
    const T = this.layoutTarget
    L.x += (T.x - L.x) * ease
    L.y += (T.y - L.y) * ease
    L.scale += (T.scale - L.scale) * ease
    L.opacity += (T.opacity - L.opacity) * ease
    const halfH = DISTANCE * Math.tan(((FOV / 2) * Math.PI) / 180)
    const halfW = halfH * this.camera.aspect
    this.points.position.set(L.x * halfW, L.y * halfH, 0)
    this.points.scale.setScalar(L.scale)
    u.uOpacity.value = L.opacity

    // pointer: follows with a little lag, pushes harder when it moves fast
    if (this.motion) {
      if (this.mouse.x > 5 && this.mouseTarget.x < 5) this.mouse.copy(this.mouseTarget)
      this.mouse.lerp(this.mouseTarget, 1 - Math.pow(0.0005, dt))
      this.mouseSpeed *= Math.pow(0.02, dt)
      u.uMouseForce.value = Math.min(1.4, 0.45 + this.mouseSpeed * 3)
      const mx = this.mouse.x < 5 ? this.mouse.x : 0
      const my = this.mouse.y < 5 ? this.mouse.y : 0
      this.camera.position.x += (mx * 0.35 - this.camera.position.x) * ease * 0.5
      this.camera.position.y += (my * 0.2 - this.camera.position.y) * ease * 0.5
      this.camera.lookAt(0, 0, 0)
    } else {
      u.uMouseForce.value = 0
    }

    this.dustMaterial.uniforms.uTime.value = this.elapsed
    this.dustMaterial.uniforms.uScroll.value = this.scroll * 0.0012
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.geometry?.dispose()
    this.material?.dispose()
    this.dustMaterial?.dispose()
    this.renderer.dispose()
  }
}
