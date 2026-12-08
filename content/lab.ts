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
  kicker: "Publica Labs · Applied AI lab",
  lede: "We apply the most capable AI to history, economics and art, where commercial AI rarely goes, and release everything we make in the open.",
}

export const about = {
  manifesto:
    "Understanding how people live, trade and create should be public. Much of what it takes is still out of reach: economies no survey measures, prices that move faster than official statistics, collections no one can search, scrolls too fragile to open. AI can now estimate a village's wealth from orbit, simulate how an economy answers a shock, look beneath the paint of a masterpiece and read a sealed scroll. Publica Labs points that capability at public problems, and puts what it builds in public hands.",
  pillars: [
    ["For the public", "Open by default. Built for researchers, students, public institutions and curious people, not for engagement."],
    ["Hard problems", "We take on what commercial AI leaves alone: damaged objects, sparse data, centuries of change, whole economies in motion."],
    ["Shows its working", "Every result says how sure it is and what it rests on, so anyone can check it."],
  ] as Pair[],
}

export const history = {
  lede: "Our history programme turns the scattered record into connected, verifiable data. At its core is an open knowledge graph of world history, built by language models and checked claim by claim, with tools and apps on top of it.",
  projects: [
    {
      name: "History Graph",
      status: "Live",
      line: "An open knowledge graph of places, people, events and the relations between them. Every claim is extracted by a language model, grounded in a verbatim passage and checked by a second model.",
      tags: ["LLM extraction", "Entity resolution", "Knowledge graphs"],
    },
    {
      name: "Archive Reader",
      status: "Research",
      line: "Handwritten text recognition and layout analysis for parish registers, letters, charters and court rolls, so records no one has transcribed become searchable, linked and citable.",
      tags: ["Vision-language models", "HTR", "Layout analysis"],
    },
    {
      name: "Old Maps",
      status: "Research",
      line: "Historical maps georeferenced and vectorised by vision models, so roads, field boundaries and lost villages can be compared across centuries and joined to the graph.",
      tags: ["Segmentation", "Georeferencing", "GIS"],
    },
    {
      name: "Ask the Record",
      status: "Research",
      line: "Question answering over the graph and its sources, where every sentence of an answer cites the passage it rests on, and says so when the record is silent.",
      tags: ["GraphRAG", "Citation grounding", "Evaluation"],
    },
  ] as LabProject[],
  threads: [
    ["Claim extraction", "Language models read each history sentence by sentence and emit typed, dated claims (founded, held, besieged, dissolved by), each tied to the sentence it came from."],
    ["Evidence grounding", "A claim is accepted only when its evidence appears word for word in a stored source. No passage, no claim, so a model's guess has nowhere to land."],
    ["Entity resolution", "Names are matched to known people, places, groups and events, so Walter l'Espec and Walter Espec become one node across every document."],
    ["Cross-model verification", "An independent second model reviews every claim against its evidence. Anything it does not confirm is dropped."],
    ["Calibrated uncertainty", "Where the record disagrees, the graph keeps both accounts and labels them disputed, probable or legend, instead of averaging them away."],
    ["Thematic structure", "Nested themes (empires, dynasties, wars, crusades, revolutions) connect local events to the larger stories they belong to."],
  ] as Pair[],
  discovery:
    "Connected, the record shows patterns no single archive does: networks of patrons, chains of daughter houses, the reach of a dynasty or a trade.",
  audiences: [
    ["For academia", "Query connections across centuries and regions, with every edge traceable to a passage you can cite."],
    ["For independent researchers", "Leads, networks and timelines that would take months to assemble by hand, open and free."],
    ["For everyone", "Practical, trustworthy history in apps people use every day."],
  ] as Pair[],
}

export const economics = {
  lede: "Economies are hard to see. Official figures arrive months late, miss the poorest places and say little about cause. We are building AI that measures economies from new kinds of data, traces how shocks spread from firm to firm and country to country, and tests policies in simulation before anyone has to live with them.",
  chain: ["Event", "Prices", "Wages", "Trade", "Development"],
  projects: [
    {
      name: "Event Models",
      status: "Research",
      line: "Wars, droughts, epidemics, strikes and reforms pulled from news and archives as structured events, linked to the prices, wages and trade they moved, to measure what each one changed.",
      tags: ["Event extraction", "Event studies", "Causal inference"],
    },
    {
      name: "Wealth from Orbit",
      status: "Research",
      line: "Living standards estimated village by village from satellite imagery and night lights, for the places surveys rarely reach, with an uncertainty range on every estimate.",
      tags: ["Remote sensing", "Vision transformers", "Small-area estimation"],
    },
    {
      name: "Shock Networks",
      status: "Research",
      line: "Graph neural networks over supply chains and trade routes that trace how a closed port, a failed harvest or a sanction spreads through the economy.",
      tags: ["Graph neural networks", "Production networks", "Contagion"],
    },
    {
      name: "Agent Economies",
      status: "Research",
      line: "Thousands of language-model agents acting as households, firms and governments, so a tax or a subsidy can be tested in simulation first, and reinforcement learning can search for better designs.",
      tags: ["LLM agents", "Multi-agent simulation", "Reinforcement learning"],
    },
    {
      name: "Nowcasting",
      status: "Research",
      line: "Estimates of growth, prices and jobs for today rather than months from now, from shipping traffic, online prices and the language of the news.",
      tags: ["Time-series foundation models", "Text as data", "Conformal prediction"],
    },
    {
      name: "Climate Exposure",
      status: "Research",
      line: "Crop yields and flood losses predicted from satellite and weather data, so the places most exposed to a changing climate can see their risk early.",
      tags: ["Earth observation", "Downscaling", "Risk modelling"],
    },
  ] as LabProject[],
  methods: ["Double machine learning", "Causal forests", "Synthetic controls", "Census record linkage", "Bayesian time series"],
}

export const art = {
  lede: "Most of the world's art is out of reach: in storerooms, under later paint, in scrolls too fragile to open, in buildings that no longer stand. We use AI to see what the eye cannot, rebuild what was lost, and open every collection to everyone, including people who cannot see it.",
  projects: [
    {
      name: "Living Gallery",
      status: "Research",
      line: "Rooms, buildings and scenes rebuilt with Gaussian splatting and neural radiance fields, so people can walk into a work's world on the web, a phone or a headset.",
      tags: ["3D Gaussian splatting", "NeRF", "WebGPU"],
    },
    {
      name: "Unseen Layers",
      status: "Research",
      line: "Hyperspectral and X-ray fluorescence scans unmixed by machine learning to reveal underdrawings, earlier paintings hidden beneath, and maps of the pigments a painter used.",
      tags: ["Hyperspectral imaging", "Spectral unmixing", "Self-supervised learning"],
    },
    {
      name: "Sealed Texts",
      status: "Research",
      line: "Scrolls and books too damaged to open, scanned with X-ray CT, unwrapped virtually and read by models trained to find ink the eye cannot see.",
      tags: ["Volumetric segmentation", "Ink detection", "3D deep learning"],
    },
    {
      name: "Lost Works",
      status: "Research",
      line: "Destroyed buildings and artworks rebuilt from archival and visitors' photographs, and faded colour restored as clearly labelled hypotheses, with the original untouched.",
      tags: ["Multi-view reconstruction", "Diffusion inpainting", "Uncertainty"],
    },
    {
      name: "Open Collections",
      status: "Research",
      line: "Every open collection searchable by what a work shows, its composition, motifs, gestures and saints, and described for blind and partially sighted visitors in any language.",
      tags: ["Multimodal embeddings", "Vision-language models", "Accessibility"],
    },
    {
      name: "Provenance Tracer",
      status: "Research",
      line: "Who owned a work and when, pulled from auction catalogues and dealers' stock books into one chain, to support research into looted art.",
      tags: ["Document AI", "Record linkage", "Knowledge graphs"],
    },
  ] as LabProject[],
  methods: ["Neural rendering", "Diffusion models", "Pose estimation", "Optical music recognition", "Audio restoration"],
}

export const approach = {
  lede: "The same standards apply in every field. We choose problems that matter to the public and are hard for AI, build the models they need, measure how well those models work, and release what we learn.",
  principles: [
    ["Problems first", "We start from a public question and choose the method it needs, from a fine-tuned model to a new architecture, not the other way round."],
    ["Measured, not assumed", "We test every model on data it has not seen, and publish how often it is wrong beside what it found."],
    ["Honest uncertainty", "Estimates come with ranges, reconstructions are labelled as hypotheses, and disagreement is shown rather than averaged away."],
    ["Model-agnostic", "Open or commercial, fine-tuned or trained from scratch: each task goes to what does it best for its cost."],
    ["Open by default", "Open data, open-source code and open weights wherever rights allow. Free to use, without an account."],
    ["Responsible by design", "Rights, licences, privacy and the communities a collection comes from are respected from the first scan, and every image keeps its credit."],
  ] as Pair[],
  pipeline: [
    ["Question", "A public problem, shaped with the people who know it best: historians, economists, curators and communities."],
    ["Data", "Scans, images, texts, prices, satellite passes and recordings, gathered with their licences."],
    ["Model", "Models trained, fine-tuned or composed for the task, from 3D scenes to simulated economies."],
    ["Test", "Held-out benchmarks, independent checks and expert review decide what is good enough to ship."],
    ["Release", "Open data, open-source tools, apps and papers, released for public use."],
  ] as Pair[],
  stack: [
    ["Vision", ["Vision transformers", "Satellite imagery", "Hyperspectral unmixing", "Volumetric segmentation", "Pose estimation"]],
    ["3D", ["3D Gaussian splatting", "Neural radiance fields", "Multi-view reconstruction", "Diffusion inpainting"]],
    ["Language", ["LLM extraction", "Long-context reasoning", "Multilingual models", "Retrieval-augmented generation"]],
    ["Graphs", ["Knowledge graphs", "Graph neural networks", "Entity resolution", "Record linkage"]],
    ["Modelling", ["Causal machine learning", "LLM agent simulation", "Reinforcement learning", "Time-series foundation models"]],
    ["Evaluation", ["Held-out benchmarks", "Conformal prediction", "Calibration", "Red-teaming"]],
    ["Infrastructure", ["Agent orchestration", "Distributed training", "Vector search", "WebGPU"]],
  ] as [string, string[]][],
}

export const join = {
  line: "We are a small lab with large ambitions. If you want to work on hard AI problems that matter to the public, with real data, real users and work that is open by default, we want to hear from you.",
  areas: [
    "Computer vision and remote sensing",
    "Imaging science: hyperspectral, X-ray and CT",
    "3D reconstruction and neural rendering",
    "Causal machine learning and multi-agent simulation",
    "Language models, knowledge graphs and evaluation",
  ],
  partners:
    "Museums, archives and libraries with collections to open up. Universities, statistics offices and researchers with questions to ask. Funders who back public-benefit AI.",
}
