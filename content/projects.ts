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

/** Every shipped product the lab operates. Adding a product means adding one entry here. */
export const projects: Project[] = [
  {
    slug: "sitesee",
    name: "SiteSee",
    field: "History",
    line: "A living map of historical places across 35 countries. Each place pairs a concise written history and spoken audio guide with its full bibliography. Available on iPhone and the web.",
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
