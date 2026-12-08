// Saves a picture of the history graph for the History section: every published place, the facts
// checked about it, the people, orders and owners those facts share, and the themes. The layout is
// worked out here, once, so the page only draws it.
// Reads the public catalog with the anon key (the same one the SiteSee web app ships):
//   SUPABASE_URL=… SUPABASE_ANON_KEY=… node scripts/build-graph.mjs
// Writes public/graph.bin (positions, kinds, links) and public/graph.json (names and the focus).
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { forceLink, forceManyBody, forceSimulation, forceX, forceY } from "d3-force"


const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_ANON_KEY
const cache = process.env.GRAPH_CACHE // a file to keep the downloaded catalog in, while tuning the layout
const LEAVES = Number(process.env.GRAPH_LEAVES ?? 14) // facts of its own kept for each place

/** The place the section zooms into, and its eight claims in the order of content/graph.ts. */
const FOCUS = "Rievaulx Abbey"
const FOCUS_CLAIMS = ["Henry VIII of England", "Walter Espec", "Melrose Abbey", "Aelred of Rievaulx", "Clairvaux Abbey", "wool trade", "Thurstan", "Cistercians"]

const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" }

async function download() {
  if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_ANON_KEY")
  const places = []
  for (let from = 0; ; from += 1000) {
    const response = await fetch(`${url}/rest/v1/historical_sites?select=id,name,country,latitude,longitude&publication_status=eq.published&order=id`, {
      headers: { ...headers, Range: `${from}-${from + 999}` },
    })
    if (!response.ok) throw new Error(`${response.status} ${await response.text()}`)
    const page = await response.json()
    places.push(...page)
    if (page.length < 1000) break
  }
  const call = async (name, body) => {
    for (let attempt = 0; ; attempt++) {
      const response = await fetch(`${url}/rest/v1/rpc/${name}`, { method: "POST", headers, body: JSON.stringify(body) })
      if (response.ok) return response.json()
      if (attempt === 3) throw new Error(`${name} ${response.status} ${await response.text()}`)
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
    }
  }
  const themes = await call("theme_index", {})
  const connections = {}
  let next = 0
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      while (next < places.length) {
        const place = places[next++]
        connections[place.id] = await call("place_connections", { site: place.id })
        if (Object.keys(connections).length % 100 === 0) console.log(`${Object.keys(connections).length} of ${places.length}`)
      }
    }),
  )
  return { places, themes, connections }
}

const data = cache && existsSync(cache) ? JSON.parse(readFileSync(cache, "utf8")) : await download()
if (cache && !existsSync(cache)) writeFileSync(cache, JSON.stringify(data))

// ---------- the graph ----------

const PLACE = 0
const SHARED = 1 // a person, order, owner or event that more than one place shares
const LEAF = 2 // a fact of one place's own
const THEME = 3

const nodes = [] // { kind, name? }
const index = new Map()
const edges = new Set()
const node = (key, kind, name) => {
  if (!index.has(key)) {
    index.set(key, nodes.length)
    nodes.push({ kind, name })
  }
  return index.get(key)
}
const link = (a, b) => {
  if (a !== b) edges.add(a < b ? `${a} ${b}` : `${b} ${a}`)
}
const norm = (s) => String(s ?? "").trim().toLowerCase()

const placeByName = new Map()
for (const p of data.places) {
  node(`p:${p.id}`, PLACE, p.name)
  placeByName.set(norm(p.name), p.id)
}

// the same person can come with a page (a slug) in one place's facts and by name in another's
const slugOfName = new Map()
for (const p of data.places) {
  const c = data.connections[p.id] ?? {}
  for (const f of [...(c.facts ?? []), ...(c.people ?? []), ...(c.events ?? [])]) if (f?.slug && f.name) slugOfName.set(norm(f.name), f.slug)
}
const sharedKey = (f) => `s:${f.slug ?? slugOfName.get(norm(f.name)) ?? norm(f.name)}`
const linkPlaces = (at, ids) => {
  for (const id of ids ?? []) if (index.has(`p:${id}`)) link(at, index.get(`p:${id}`))
}

for (const p of data.places) {
  const at = index.get(`p:${p.id}`)
  const c = data.connections[p.id] ?? {}
  const own = []
  for (const f of c.facts ?? []) {
    const name = String(f.name ?? "").trim()
    if (!name) continue
    const samePlace = placeByName.get(norm(name))
    if (samePlace && samePlace !== p.id) link(at, index.get(`p:${samePlace}`))
    else if (f.slug || slugOfName.has(norm(name)) || (f.places?.length ?? 0) > 0) {
      const shared = node(sharedKey(f), SHARED, name)
      link(at, shared)
      linkPlaces(shared, f.places)
    } else own.push(name)
  }
  const keep = p.name === FOCUS ? own.filter((n) => FOCUS_CLAIMS.some((c) => norm(c) === norm(n))).concat(own) : own
  for (const name of [...new Set(keep.map(norm))].slice(0, LEAVES)) {
    const original = keep.find((n) => norm(n) === name)
    link(at, node(`l:${p.id}:${name}`, LEAF, p.name === FOCUS ? original : undefined))
  }
  for (const who of [...(c.people ?? []), ...(c.events ?? [])]) {
    if (!who?.name) continue
    const shared = node(sharedKey(who), SHARED, who.name)
    link(at, shared)
    linkPlaces(shared, who.places)
  }
  for (const other of c.links ?? []) {
    const id = other?.id ?? other?.site ?? other?.place
    if (id && index.has(`p:${id}`)) link(at, index.get(`p:${id}`))
  }
}

for (const t of data.themes ?? []) {
  const at = node(`t:${t.slug}`, THEME, t.name)
  if (t.parent) link(at, node(`t:${t.parent}`, THEME))
  for (const p of t.places ?? []) if (index.has(`p:${p.id}`)) link(at, index.get(`p:${p.id}`))
}

{
  const count = new Uint32Array(nodes.length)
  for (const e of edges) for (const i of e.split(" ")) count[Number(i)]++
  nodes.forEach((n, i) => {
    if (n.kind === SHARED && count[i] < 2) n.kind = LEAF
  })
}

// the focus and its eight claims: found among its neighbours, else anywhere, else added
const focus = index.get(`p:${data.places.find((p) => p.name === FOCUS).id}`)
const edgeList = [...edges].map((e) => e.split(" ").map(Number))
const neighbours = new Set(edgeList.flatMap(([a, b]) => (a === focus ? [b] : b === focus ? [a] : [])))
const focusClaims = FOCUS_CLAIMS.map((name) => {
  const matches = nodes.map((n, i) => [n, i]).filter(([n]) => n.name && norm(n.name) === norm(name))
  const found = matches.find(([, i]) => neighbours.has(i)) ?? matches[0]
  const i = found ? found[1] : node(`l:focus:${norm(name)}`, LEAF, name)
  link(focus, i)
  nodes[i].name ??= name
  return i
})

// ---------- layout ----------

const links = [...edges].map((e) => {
  const [source, target] = e.split(" ").map(Number)
  return { source, target }
})
const degree = new Uint16Array(nodes.length)
for (const { source, target } of links) {
  degree[source]++
  degree[target]++
}
// each place leans towards its country, and the countries sit roughly where they are on a map,
// pushed apart until none overlaps, so the graph falls into clusters joined by what they share
const byCountry = new Map()
for (const p of data.places) {
  const c = p.country || "Unknown"
  if (!byCountry.has(c)) byCountry.set(c, [])
  byCountry.get(c).push(p)
}
const countries = [...byCountry].map(([name, places]) => {
  const located = places.filter((p) => p.latitude != null && p.longitude != null)
  const lon = located.reduce((t, p) => t + p.longitude, 0) / (located.length || 1)
  const lat = located.reduce((t, p) => t + p.latitude, 0) / (located.length || 1)
  return { name, size: places.length, x: lon * 14, y: -lat * 18, r: 30 * Math.sqrt(places.length) + 40 }
})
for (let round = 0; round < 400; round++) {
  for (const a of countries)
    for (const b of countries) {
      if (a === b) continue
      const dx = b.x - a.x
      const dy = b.y - a.y
      const d = Math.hypot(dx, dy) || 1
      const gap = a.r + b.r - d
      if (gap <= 0) continue
      const push = (gap / d) * 0.5
      const wa = b.size / (a.size + b.size)
      a.x -= dx * push * wa
      a.y -= dy * push * wa
      b.x += dx * push * (1 - wa)
      b.y += dy * push * (1 - wa)
    }
}
const cx = countries.reduce((t, c) => t + c.x * c.size, 0) / data.places.length
const cy = countries.reduce((t, c) => t + c.y * c.size, 0) / data.places.length
const home = new Map(countries.map((c) => [c.name, { x: c.x - cx, y: c.y - cy }]))
const target = nodes.map(() => null)
data.places.forEach((p) => (target[index.get(`p:${p.id}`)] = home.get(p.country || "Unknown")))

const sim = forceSimulation(nodes.map((n, i) => ({ i, kind: n.kind, x: (target[i]?.x ?? 0) + (Math.random() - 0.5) * 200, y: (target[i]?.y ?? 0) + (Math.random() - 0.5) * 200 })))
  .force(
    "link",
    forceLink(links)
      .distance((l) => (l.source.kind === LEAF || l.target.kind === LEAF ? 11 : l.source.kind === THEME || l.target.kind === THEME ? 70 : 34))
      .strength((l) => (l.source.kind === LEAF || l.target.kind === LEAF ? 0.9 : 0.6 / Math.min(degree[l.source.index], degree[l.target.index]))),
  )
  .force("charge", forceManyBody().strength((n) => (n.kind === LEAF ? -5 : n.kind === PLACE ? -26 : -30 - Math.min(degree[n.i], 80))).theta(0.9).distanceMax(320))
  .force("x", forceX((n) => target[n.i]?.x ?? 0).strength((n) => (target[n.i] ? 0.07 : 0.004)))
  .force("y", forceY((n) => target[n.i]?.y ?? 0).strength((n) => (target[n.i] ? 0.07 : 0.004)))
  .alphaDecay(0.012)
  .stop()
const ticks = 520
for (let t = 0; t < ticks; t++) {
  sim.tick()
  if (t % 100 === 0) console.log(`layout ${t} / ${ticks}`)
}
const points = sim.nodes()
// a place with nothing linked yet has no force to place it, and settles into a stiff grid:
// scatter those loosely through their country instead
const radius = new Map(countries.map((c) => [c.name, c.r]))
let alone = 0
data.places.forEach((p) => {
  const i = index.get(`p:${p.id}`)
  if (degree[i] > 0) return
  const home = target[i]
  const r = (radius.get(p.country || "Unknown") ?? 60) * 0.85 * Math.sqrt(Math.random())
  const t = Math.random() * Math.PI * 2
  points[i].x = home.x + Math.cos(t) * r
  points[i].y = home.y + Math.sin(t) * r
  alone++
})
console.log(`${alone} places with nothing linked yet`)
const radii = points.map((p) => Math.hypot(p.x, p.y)).sort((a, b) => a - b)
const scale = radii[Math.floor(radii.length * 0.997)] || 1

// ---------- save ----------

const n = nodes.length
const m = links.length
const wide = n > 65535
const buffer = new ArrayBuffer(12 + n * 5 + (n % 2) + m * (wide ? 8 : 4))
const view = new DataView(buffer)
view.setUint32(0, 0x67726168, true) // "harg"
view.setUint32(4, n, true)
view.setUint32(8, m | (wide ? 0x80000000 : 0), true)
let o = 12
const clamp = (v) => Math.max(-32767, Math.min(32767, Math.round(v)))
for (const p of points) view.setInt16(o, clamp((p.x / scale) * 32767), true), (o += 2)
for (const p of points) view.setInt16(o, clamp((p.y / scale) * 32767), true), (o += 2)
for (const node of nodes) view.setUint8(o++, node.kind)
o += n % 2
for (const { source, target } of links) {
  if (wide) view.setUint32(o, source.index, true), view.setUint32(o + 4, target.index, true), (o += 8)
  else view.setUint16(o, source.index, true), view.setUint16(o + 2, target.index, true), (o += 4)
}
writeFileSync(new URL("../public/graph.bin", import.meta.url), Buffer.from(buffer))

const counts = [0, 0, 0, 0]
for (const node of nodes) counts[node.kind]++
const takenAt = new Date().toISOString().slice(0, 10)
const names = nodes.flatMap((node, i) => (node.name && node.kind !== LEAF) || focusClaims.includes(i) ? [[i, node.name]] : [])
writeFileSync(
  new URL("../public/graph.json", import.meta.url),
  JSON.stringify({ takenAt, nodes: n, links: m, places: counts[PLACE], shared: counts[SHARED], facts: counts[LEAF], themes: counts[THEME], focus, claims: focusClaims, names }),
)
console.log(`${n} nodes (${counts.join(" / ")} place/shared/fact/theme), ${m} links, ${(buffer.byteLength / 1024).toFixed(0)} KB, ${takenAt}`)
