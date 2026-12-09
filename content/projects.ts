import type { Photo } from "./site"

export type Field = "History" | "Economics" | "Art"

export type Project = {
  slug: string
  name: string
  field: Field
  line: string
  status: "Live" | "In preparation"
  url?: string
  page?: string
  photo?: Photo
}

export const fields: { name: Field; line: string }[] = [
  { name: "History", line: "Places, people and events, told from the sources and set on a map." },
  { name: "Economics", line: "How people earned, traded and spent, read from records that are hard to reach." },
  { name: "Art", line: "Works and the people who made them, described plainly and linked to where they are." },
]

/** Every project the lab shows. Adding a project means adding one entry here. */
export const projects: Project[] = [
  {
    slug: "sitesee",
    name: "SiteSee",
    field: "History",
    line: "The first production surface on the graph: a geospatial atlas of historical places, each with its narrative, a synthesised spoken history and its full source list. On iPhone and the web.",
    status: "Live",
    url: "https://getsitesee.com",
    page: "/projects/sitesee",
    photo: {
      file: "4/46/Rievaulx_Abbey-001.jpg",
      alt: "The roofless nave of Rievaulx Abbey in North Yorkshire, its tall pointed arches against the sky",
      place: "Rievaulx Abbey",
      credit: "Tilman2007/Dr. Volkmar Rudolf",
      license: "CC BY-SA 4.0",
    },
  },
]

export const appStoreURL = "https://apps.apple.com/app/id6787304526"
