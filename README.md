# publicalabs.org

The website of [Publica Labs](https://publicalabs.org) — making the qualitative world measurable and computable across history, economics and art, turning raw material into new knowledge, tools and products for the public.

Its first live product is [SiteSee](https://getsitesee.com), a living map of historical places.

## Run

```bash
npm install
npm run dev
```

## The page

The site is one page (`app/page.tsx`). The old addresses (`/about`, `/approach`, `/projects`, `/projects/sitesee`) and each section's name (`/work`, `/history`, `/economics`, `/art`, `/contact`, `/join`) redirect to their sections in `next.config.ts`.

Behind it is one field of about 80,000 points of light (36,000 on phones), drawn with three.js in `components/scene/`. As the page scrolls the points move between six forms, one for each section: the lab's mark, a network whose long links draw out as you scroll, the globe, a landscape of lines, Monet's *Impression, Sunrise*, and a wire lattice. The pointer pushes them aside. `components/Experience.tsx` runs smooth scrolling (Lenis), the forms and where they stand on screen, the word reveals and the counters. Without JavaScript, or without WebGL, the page reads as plain text on a dark ground; a visitor who asks for reduced motion gets no movement.

The bright points on the globe are SiteSee's published places plus invented ones around historic centres elsewhere (`content/world-points.ts`), so it shows the world the graph is aiming for.

Two more files feed the globe:

- `public/land.bin`, the world's land as a 720 × 360 bit mask, made from Natural Earth (via `world-atlas`) by `node scripts/build-land.mjs`.
- `content/places.json`, where SiteSee's published places are, and how many countries they are in. Refresh it with the SiteSee catalog's public URL and anon key:

```bash
SUPABASE_URL=… SUPABASE_ANON_KEY=… node scripts/build-places.mjs
```

The graph drawn in the History section (`public/graph.bin` and `public/graph.json`) is every published place, the people, orders and owners those places share, up to 14 facts of each place's own, and the themes, laid out once and saved. Make it again from the same public catalog when the catalog grows:

```bash
SUPABASE_URL=… SUPABASE_ANON_KEY=… node scripts/build-graph.mjs
```

The History section shows what exists today: the graph panel shows real claims from the graph, and the projects that are only ideas are marked Research. Keep it that way; the page should not claim more than has been built. The section words live in `content/lab.ts`. The history graph's figures and the Rievaulx Abbey claims shown in the History section are a dated snapshot in `content/graph.ts`, counted in the SiteSee database (accepted claims, entities, cited sources); count again and update it when they move on. Projects live in `content/projects.ts`. Photographs and the painting load from Wikimedia Commons at standard thumbnail widths and keep their credits.

Deployed on Vercel from `main`.
