/**
 * The lab's words. The guiding line is the hero's: Publica Labs is an independent research group
 * working across the social sciences, using AI to build apps, tools and datasets for the public.
 * Everything on the page should agree with it.
 * History Graph and SiteSee are live; the rest are research directions, and their names are
 * working titles. Say so plainly wherever a project has not been built yet.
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
  lede: "Publica Labs is an independent research group working across the social sciences. We use AI to build apps, tools and datasets for the public.",
}

export const about = {
  manifesto:
    "We are researchers working across the social sciences, in history, economics and art. We use AI to build apps, tools and datasets that readers, students, teachers and researchers can use.",
  pillars: [
    ["Research first", "Every project starts with a real question from the social sciences, and ends with something people can pick up and use."],
    ["AI as a working tool", "AI helps us read, sort and connect more sources than one person could. People decide what to ask and check what comes back."],
    ["Made for the public", "We build for readers, students, teachers and researchers, and we aim to share what we make so others can use it and build on it."],
  ] as Pair[],
}

export const history = {
  lede: "History is where we have built the most. We read the written histories of places, pick out who did what, when and where, and link it together, keeping the passage each fact came from.",
  projects: [
    {
      name: "History Graph",
      status: "Live",
      line: "A connected record of people, places and events, built from SiteSee’s written histories. Every fact links back to the passage it came from, and a second AI model checks it.",
      tags: ["Reading with AI", "People, places, events", "Checked against sources"],
    },
    {
      name: "Universal Reader",
      status: "Research",
      line: "An idea we want to explore: AI that helps read old documents in many scripts, including handwriting and damaged pages, and says how sure it is of each reading.",
      tags: ["Old scripts", "Handwriting", "Many languages"],
    },
    {
      name: "Counterfactual History",
      status: "Research",
      line: "Another idea: using models to test explanations for why empires fell, prices broke or ideas spread, and to show where the evidence is thin.",
      tags: ["Cause and effect", "Simulation", "Testing explanations"],
    },
  ] as LabProject[],
  discovery:
    "As the graph grows, so do the questions it can help with: who links these places, what changed after this event, where the sources run thin.",
  audiences: [
    ["For readers", "Places and their history, in plain language, with the sources in view."],
    ["For researchers and students", "Linked claims, each with the passage behind it, to search, check and build on."],
    ["For museums and archives", "A way to link a collection to the places and people in it. We would like to work on this with you."],
  ] as Pair[],
}

export const economics = {
  lede: "Economic history is spread across records that are hard to reach and hard to compare. We want to gather what economists have found and what the records show, and make it easier to search and check.",
  projects: [
    {
      name: "Causal Evidence Graph",
      status: "Research",
      line: "A searchable collection of what economic studies found: what changed, what it affected, how the researchers know, and where studies disagree.",
      tags: ["Reading studies", "Cause and effect", "Datasets"],
    },
    {
      name: "Roads and Routes",
      status: "Research",
      line: "How trade routes formed and shifted, and what happened to the places they bypassed.",
      tags: ["Trade networks", "Maps", "Historical geography"],
    },
    {
      name: "Institutions in Practice",
      status: "Research",
      line: "How rules on property, credit and work operated day to day, not only on paper, pieced together from many different kinds of records.",
      tags: ["Property and credit", "Labour", "Many kinds of records"],
    },
  ] as LabProject[],
}

export const art = {
  lede: "Artworks, artists, places and ideas are linked in ways no single collection shows. We want to map those links: who influenced whom, where a motif travelled, and where a work has been.",
  projects: [
    {
      name: "Transmission Graph",
      status: "Research",
      line: "Tracing shared motifs and lines of influence across movements, countries and centuries. Pictures that look alike suggest a link; documents have to confirm it.",
      tags: ["Image similarity", "Influence", "Iconography"],
    },
    {
      name: "Latent Aesthetics",
      status: "Research",
      line: "Looking inside AI models trained on art to see which visual ideas they pick up, and whether they point to connections art historians have not described.",
      tags: ["Looking inside AI models", "Visual ideas", "Art history"],
    },
    {
      name: "The Laws of Style",
      status: "Research",
      line: "Is there a pattern to how styles begin, spread and fade? We want to look for regularities and test them against the visual record.",
      tags: ["Cultural change", "Patterns", "Art history"],
    },
  ] as LabProject[],
}

export const approach = {
  lede: "The same principles guide our work in every field.",
  principles: [
    ["Question first", "The problem chooses the method, never the reverse, and the result should be something people can use."],
    ["Evidence you can follow", "A conclusion should lead back to what supports it."],
    ["Honest about uncertainty", "Disagreement and doubt are shown, not smoothed away."],
    ["Responsible", "We aim to share what we make with the public, while respecting rights, privacy and source communities."],
  ] as Pair[],
}

export const join = {
  line: "We are a small group, and we like to start with a conversation. Tell us what you are working on, or what you wish existed.",
  ways: [
    ["Researchers", "Bring a question from history, economics or art. We can help turn it into a tool or a dataset."],
    ["Museums, archives and libraries", "Tell us about a collection. We would like to link records to places, people and sources, with your rights and wishes first."],
    ["Funders", "Support the work, from SiteSee, which is live, to the projects still in research. Each one is meant to leave something the public can use."],
  ] as Pair[],
}
