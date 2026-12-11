/**
 * The lab's words.
 *
 * Guiding thesis: Making the qualitative world measurable and computable — turning raw material
 * across history, economics and art into datasets, models and products.
 */

export type Status = "Live" | "In development" | "Research"

export type LabProject = {
  name: string
  status: Status
  line: string
  tags: string[]
}

/** A short name and what it means. */
export type Pair = readonly [title: string, line: string]

export const hero = {
  lines: ["Making the qualitative", "world *measurable*", "*and computable.*"],
  lede: "Publica Labs builds AI models, datasets and applications across history, economics and art — turning raw material into new knowledge, tools and products for the public.",
}

export const about = {
  manifesto:
    "Human societies leave vast, unruly traces — centuries of texts, shifting markets, millions of visual works. Until recently, most of that material had to be studied one piece at a time. We build AI systems capable of working across it at scale — turning scattered archives into living maps, measuring economic life at finer resolution, and opening up new ways to inhabit and experience art.",
}

export const history = {
  lede: "Written history is qualitative by nature — millions of pages of narrative, testimony and argument. History is where our first systems are live: turning historical texts and primary sources into computable graphs, living maps and quantitative tests.",
  projects: [
    {
      name: "History Graph",
      status: "Live",
      line: "A temporal knowledge graph built alongside SiteSee, linking places, historical actors, institutions and events. Every claim traces back to its supporting passage, and conflicting accounts are preserved rather than smoothed away.",
      tags: ["Temporal knowledge graphs", "Entity resolution", "Source grounding"],
    },
    {
      name: "Archival Vision",
      status: "Research",
      line: "Most historical records have never been transcribed. We are developing multimodal document models to read cursive manuscripts, marginalia, ledgers and degraded scans across scripts and languages, with calibrated confidence on uncertain spans.",
      tags: ["Document vision", "Paleography", "Calibrated uncertainty"],
    },
    {
      name: "Testing Historical Explanations",
      status: "Research",
      line: "Historians debate why states fiscalise, prices break or movements spread, often without formal tests. We pair historical series with quantitative and simulation models to stress-test competing explanations and show where evidence runs thin.",
      tags: ["Quantitative history", "Simulation", "Sensitivity analysis"],
    },
  ] as LabProject[],
}

export const economics = {
  lede: "Much of economic reality begins as qualitative evidence — filings, contracts, trade records, field studies — long before it ever becomes a clean series. We build AI systems to measure economic life directly from raw sources and map what empirical research establishes.",
  projects: [
    {
      name: "Granular Economic Measurement",
      status: "Research",
      line: "Turning contemporary and historical micro-sources — filings, trade manifests, price catalogues, procurement and labour records — into high-resolution panel datasets for phenomena aggregate statistics miss.",
      tags: ["Economic measurement", "Panel construction", "Raw microdata"],
    },
    {
      name: "Causal Evidence Atlas",
      status: "Research",
      line: "Extracting research designs, identification strategies, sample populations and treatment effects across empirical economics papers into a computable map — surfacing consensus, heterogeneity and replication conflicts.",
      tags: ["Causal inference", "Econometric synthesis", "Meta-analysis"],
    },
    {
      name: "Networks & Institutional Friction",
      status: "Research",
      line: "Modelling how credit, trade and production propagate shocks through real networks — and measuring the gap between formal economic rules on paper and how markets and institutions operate on the ground.",
      tags: ["Network economics", "Shock propagation", "Institutional data"],
    },
  ] as LabProject[],
}

export const art = {
  lede: "Art resists simple labels, yet holds deep formal and historical patterns across millions of works. We use vision models, interpretability and spatial computing to measure how visual ideas evolve — and to open up new ways to inhabit and explore them.",
  projects: [
    {
      name: "Visual Lineage",
      status: "Research",
      line: "Mapping how compositions, motifs and techniques travel and mutate across workshops, movements and centuries. Multimodal embeddings surface visual affinities at scale; provenance and historical records test whether a link reflects real transmission.",
      tags: ["Multimodal embeddings", "Provenance", "Computational art history"],
    },
    {
      name: "Latent Aesthetics",
      status: "Research",
      line: "Using mechanistic interpretability to probe vision models trained across visual culture — isolating internal features for light, space, brushwork and composition that standard catalogue labels fail to capture.",
      tags: ["Mechanistic interpretability", "Representation learning", "Visual features"],
    },
    {
      name: "Spatial Canvas",
      status: "Research",
      line: "Moving beyond flat thumbnail grids: using 3D reconstruction and generative world models to build spatial, interactive environments for inhabiting artworks, architectural spaces and collections.",
      tags: ["3D & world models", "Spatial interfaces", "Interactive environments"],
    },
  ] as LabProject[],
}

export const approach = {
  lede: "Turning unruly human material into datasets, models and products takes care at every layer — from how raw evidence is read to how people experience what comes out.",
  principles: [
    ["Question before method", "We start from an open question or missing capability in a field, then design the dataset, model or medium the problem actually demands."],
    ["Measure without flattening", "Making qualitative material computable should not mean stripping away context. Our representations keep provenance, nuance and competing accounts intact."],
    ["Build from raw material", "Clean benchmarks rarely exist for the domains we care about. We go back to primary texts, micro-records and visual collections to construct new data substrates."],
    ["Ship things people use", "Research does not stop at a paper. Every programme aims to leave behind working software, models or datasets that others can explore, test and build on."],
  ] as Pair[],
}

export const join = {
  line: "We are an independent lab looking for engineers, researchers and partners excited by making complex human domains computable — and turning that work into real products.",
  ways: [
    ["Engineers & AI researchers", "Build across multimodal and language models, data construction, quantitative modelling, interpretability and interactive spatial software."],
    ["Domain researchers", "Economists, historians and art historians with ambitious questions or raw material that call for new models and datasets."],
    ["Collections & partners", "Archives, museums, data providers and institutions interested in opening up collections or collaborating on new datasets and products."],
  ] as Pair[],
}
