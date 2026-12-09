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
    ["Frontier-hard problems", "Long-tail languages, noisy and missing data, shifting distributions, live events, causal questions with no counterfactual. The places benchmarks stop."],
    ["Verifiable by construction", "The design rule: every assertion carries its provenance, its epistemic status and a path back to source. Trust should be checked, not asked for."],
  ] as Pair[],
}

export const history = {
  lede: "Our vision: the definitive computable record of the human past. Every surviving source read in every script, every assertion grounded, dated and contested, all of it fused into one probabilistic world model that can be queried, audited and simulated.",
  projects: [
    {
      name: "History Graph",
      status: "Live",
      line: "The first kernel, running today: a temporal knowledge graph in which model-extracted claims are grounded in source passages and checked by a second model.",
      tags: ["LLM extraction", "Entity resolution", "Temporal knowledge graphs"],
    },
    {
      name: "Universal Reader",
      status: "Research",
      line: "A foundation model for the whole documentary record: cuneiform to shorthand, damaged or never transcribed, with calibrated uncertainty on every glyph.",
      tags: ["Multimodal pretraining", "Cross-script transfer", "HTR at corpus scale"],
    },
    {
      name: "Chronology Engine",
      status: "Research",
      line: "Global probabilistic inference over dates, joining texts, stratigraphy, radiocarbon, tree rings and astronomy, so one new observation re-dates everything it touches.",
      tags: ["Bayesian inference", "Probabilistic programming", "Multi-proxy fusion"],
    },
    {
      name: "Counterfactual History",
      status: "Research",
      line: "Causal world models and agent populations that stress-test explanations of why empires fell, prices broke and ideas spread.",
      tags: ["Causal world models", "Agent-based simulation", "Mechanism discovery"],
    },
  ] as LabProject[],
  threads: [
    ["Multimodal ingestion", "Agent swarms stream archives, scans, inscriptions, maps and excavation data through a unified script-agnostic encoder into a content-addressed evidence lake."],
    ["Neurosymbolic extraction", "Schema-constrained decoding emits n-ary, event-centric hyperedges with bitemporal validity: when it held, and when it was asserted."],
    ["Joint world inference", "Identity, chronology and geography are solved together by amortised variational inference over a multi-billion-node factor graph, not resolved one pair at a time."],
    ["Source-dependence modelling", "Latent stemmatics infers who copied whom, so evidential weight reflects independent witnesses, never repetition."],
    ["Adversarial verification", "Heterogeneous model ensembles run structured debate and counter-evidence search, with conformally calibrated error estimates and experts adjudicating the frontier."],
    ["Continual belief revision", "New evidence propagates incrementally through posteriors, with full lineage, so any past state of knowledge can be replayed."],
    ["Active inference", "Expected information gain ranks the next manuscript to scan, site to excavate or sample to date, closing the loop with the physical world."],
    ["Temporal graph foundation model", "Pretrained on the graph itself for link prediction, lacuna restoration and counterfactual query, every answer checked back against its evidence."],
  ] as Pair[],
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
  chain: ["Event", "Prices", "Wages", "Trade", "Development"],
  projects: [
    {
      name: "Causal Evidence Graph",
      status: "Research",
      line: "Extracting estimands, identification strategies and effect sizes from the literature into one graph, where heterogeneity and disagreement are first-class objects.",
      tags: ["Causal inference", "Meta-science", "Knowledge graphs"],
    },
    {
      name: "Historical Analogues",
      status: "Research",
      line: "Retrieval over centuries of shocks to find structurally similar episodes, with explicit similarity criteria and honest limits on transportability.",
      tags: ["Representation learning", "Event studies", "External validity"],
    },
    {
      name: "Latent Economy",
      status: "Research",
      line: "Inferring the activity official statistics never observe, from heterogeneous proxies, with calibrated intervals on every estimate.",
      tags: ["Small-area estimation", "Multimodal fusion", "Conformal prediction"],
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
      name: "Generative Process Models",
      status: "Research",
      line: "World models of how a work was made, inferring the sequence of strokes, materials and decisions, to test attributions and simulate lost works as labelled hypotheses.",
      tags: ["Inverse rendering", "Video diffusion", "Simulation-based inference"],
    },
  ] as LabProject[],
}

export const approach = {
  lede: "One epistemology across every field, and the standard we are building towards: pick problems where the public stakes are high and current models fail; build what they need; evaluate adversarially; report the error as prominently as the result.",
  principles: [
    ["Problem-first research", "The question selects the method, from prompt-level orchestration to novel architectures. Never the reverse."],
    ["Evaluation as a first-class artefact", "We aim for held-out, source-disjoint evaluation, with error rates published beside findings."],
    ["Calibrated uncertainty", "The goal: intervals on estimates, status labels on claims, abstention over confabulation."],
    ["Model-agnostic", "Open or frontier, distilled or trained from scratch: each task routes to the best capability per unit cost."],
    ["Aiming to be open", "Our goal is open data, code and weights wherever rights allow, usable without an account."],
    ["Responsible by design", "Rights, licensing, privacy and source communities are design constraints from the first token, not a review at the end."],
  ] as Pair[],
  pipeline: [
    ["Question", "A public problem, specified with the domain experts who know where it breaks."],
    ["Corpus", "Texts, images, studies and series, ingested with provenance and licence metadata."],
    ["Model", "Composed, fine-tuned or trained for the task."],
    ["Evaluate", "Held-out benchmarks, cross-model checks and expert review will gate each research release."],
    ["Release", "Products first, then data, tooling and papers, opened wherever rights allow."],
  ] as Pair[],
  stack: [
    ["Language", ["LLM information extraction", "Long-context reasoning", "Cross-lingual transfer", "Retrieval-augmented generation"]],
    ["Graphs", ["Temporal knowledge graphs", "Entity resolution", "Record linkage"]],
    ["Vision", ["Vision-language models", "Multimodal embeddings", "Remote sensing"]],
    ["Inference", ["Causal machine learning", "Small-area estimation", "Conformal prediction"]],
    ["Evaluation", ["Source-disjoint benchmarks", "Calibration", "Cross-model adjudication"]],
  ] as [string, string[]][],
}

export const join = {
  line: "A small lab with a civilisation-scale agenda. If you want unsolved problems in grounding, reasoning and evaluation, on real corpora with real users, in work meant to be open, talk to us.",
  areas: [
    "Information extraction and knowledge graphs",
    "Evaluation, calibration and uncertainty",
    "Causal inference and computational economics",
    "Multimodal learning and digital art history",
    "Human-AI interaction and accessibility",
  ],
  partners:
    "Museums, archives and libraries with corpora to unlock. Universities and statistics offices with questions current tools cannot answer. Funders who want public-benefit AI infrastructure to exist.",
}
