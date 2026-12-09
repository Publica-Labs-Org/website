/**
 * The lab's words. Publica Labs builds AI for public benefit in history, economics and the arts.
 * Each field has projects: History Graph and SiteSee are live; the rest are research directions,
 * and their names are working titles.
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
  lede: "We are building machine intelligence for human activity, past and present: systems that read, ground, link and reason over history, economics and art, where evidence is sparse, multilingual, contradictory and still arriving. We aim to release what we build as public infrastructure.",
}

export const about = {
  manifesto:
    "Human activity has never been legible as a whole. We want to make it computable: a living, verifiable world model of how people live, trade and create, then and now, with provenance on every edge, built as a public good.",
  pillars: [
    ["Public infrastructure", "A substrate for researchers, students, institutions and agents alike. Optimised for knowledge, not engagement."],
    ["Hard problems", "Rare languages, missing records, a changing world and questions of cause that no experiment can settle. This is where today's AI tests fall short."],
    ["Verifiable by construction", "The design rule: every assertion carries its provenance, its epistemic status and a path back to source. Trust should be checked, not asked for."],
  ] as Pair[],
}

export const history = {
  lede: "Our vision: the definitive computable record of the human past. Every surviving source read in every script, every assertion grounded, dated and contested, all of it fused into one probabilistic world model that can be queried, audited and simulated.",
  projects: [
    {
      name: "History Graph",
      status: "Live",
      line: "The first kernel, running today: a temporal knowledge graph in which model-extracted claims are tied to passages in SiteSee’s written histories and checked by a second model.",
      tags: ["LLM extraction", "Entity resolution", "Temporal knowledge graphs"],
    },
    {
      name: "Universal Reader",
      status: "Research",
      line: "A foundation model for the whole documentary record: cuneiform to shorthand, damaged or never transcribed, with calibrated uncertainty on every glyph.",
      tags: ["Multimodal pretraining", "Cross-script transfer", "HTR at corpus scale"],
    },
    {
      name: "Counterfactual History",
      status: "Research",
      line: "Causal world models and agent populations that stress-test explanations of why empires fell, prices broke and ideas spread.",
      tags: ["Causal world models", "Agent-based simulation", "Mechanism discovery"],
    },
  ] as LabProject[],
  discovery:
    "At completeness, history becomes an experimental science: hypotheses tested against the whole record at once, lost connections inferred, and the gaps themselves mapped.",
  audiences: [
    ["For academia", "The aim: any question across any span of time, answered with its evidence, its dissent and its confidence."],
    ["For frontier AI", "A grounded, temporal, contradiction-aware benchmark and training substrate for long-horizon reasoning."],
    ["For everyone", "The whole past, explorable by anyone, in their own language."],
  ] as Pair[],
}

export const economics = {
  lede: "Economic knowledge is a tangle of causal claims with uneven identification. We want to compile it into a machine-readable evidence graph: every effect traceable to its design, its sample and its dissenters.",
  projects: [
    {
      name: "Causal Evidence Graph",
      status: "Research",
      line: "Extracting estimands, identification strategies and effect sizes from the literature into one graph, where heterogeneity and disagreement are first-class objects.",
      tags: ["Causal inference", "Meta-science", "Knowledge graphs"],
    },
    {
      name: "Roads and Routes",
      status: "Research",
      line: "How trade networks formed, how they shifted, and what happened to the places they bypassed.",
      tags: ["Network modelling", "Spatial economics", "Historical geography"],
    },
    {
      name: "Institutions in Practice",
      status: "Research",
      line: "How rules on property, credit and labour worked on the ground, not only on paper, pieced together from many indirect and unlike sources.",
      tags: ["Heterogeneous proxies", "Institutional economics", "Multimodal fusion"],
    },
  ] as LabProject[],
}

export const art = {
  lede: "Art is a high-dimensional record of how ideas move. We want to model it relationally: influence, iconography, provenance and reception as one connected, evidence-bearing graph.",
  projects: [
    {
      name: "Transmission Graph",
      status: "Research",
      line: "Planetary-scale pattern recognition across movements, countries and centuries: surfacing shared motifs, parallel inventions and hidden lines of influence. Visual similarity proposes, documentary evidence disposes.",
      tags: ["Multimodal embeddings", "Cross-cultural pattern mining", "Computational iconography"],
    },
    {
      name: "Latent Aesthetics",
      status: "Research",
      line: "Mechanistic interpretability over vision foundation models trained on the history of art, surfacing visual concepts and lineages that no art historian has named.",
      tags: ["Mechanistic interpretability", "Sparse autoencoders", "Self-supervised vision"],
    },
    {
      name: "The Laws of Style",
      status: "Research",
      line: "Is there a science of how styles are born, spread and die? We look for regularities and test them against the whole visual record.",
      tags: ["Cultural evolution", "Dynamical systems", "Vision foundation models"],
    },
  ] as LabProject[],
}

export const approach = {
  lede: "The same principles guide our work in every field.",
  principles: [
    ["Question first", "The problem chooses the method, never the reverse."],
    ["Evidence you can follow", "A conclusion should lead back to what supports it."],
    ["Honest about uncertainty", "Disagreement and doubt are shown, not smoothed away."],
    ["Open and responsible", "We aim to share our work, while respecting rights, privacy and source communities."],
  ] as Pair[],
}

export const join = {
  line: "We welcome researchers, museums, archives, libraries and funders who care about these questions.",
}
