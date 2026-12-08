// Saves where SiteSee's published places are, for the globe on the home page.
// Reads the public catalog with the anon key (the same one the SiteSee web app ships):
//   SUPABASE_URL=… SUPABASE_ANON_KEY=… node scripts/build-places.mjs
import { writeFileSync } from "node:fs"

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_ANON_KEY
if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_ANON_KEY")

const rows = []
for (let from = 0; ; from += 1000) {
  const response = await fetch(`${url}/rest/v1/historical_sites?select=latitude,longitude,country&publication_status=eq.published&order=id`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, Range: `${from}-${from + 999}` },
  })
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`)
  const page = await response.json()
  rows.push(...page)
  if (page.length < 1000) break
}

const round = (n) => Math.round(n * 100) / 100
const places = rows.filter((r) => r.latitude != null && r.longitude != null).map((r) => [round(r.latitude), round(r.longitude)])
const countries = new Set(rows.map((r) => r.country).filter(Boolean)).size
const takenAt = new Date().toISOString().slice(0, 10)

writeFileSync(new URL("../content/places.json", import.meta.url), JSON.stringify({ takenAt, countries, places }))
console.log(`${places.length} places in ${countries} countries, ${takenAt}`)
