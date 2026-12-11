export const site = {
  name: "Publica Labs",
  origin: "https://publicalabs.org",
  description:
    "Publica Labs builds AI models, datasets and applications across history, economics and art — turning raw material into new knowledge, tools and products for the public.",
  email: "hello@publicalabs.org",
  github: "https://github.com/Publica-Labs-Org",
} as const

/** A Wikimedia Commons photograph, shown at a standard thumbnail width, with its credit. */
export type Photo = {
  file: string // the path under upload.wikimedia.org/wikipedia/commons, e.g. "4/46/Rievaulx_Abbey-001.jpg"
  alt: string
  place: string
  credit: string
  license: string
}

const commons = "https://upload.wikimedia.org/wikipedia/commons"

/** Commons serves thumbnails only at standard widths. */
export const photoWidths = [960, 1280, 1920] as const

export function photoURL(photo: Photo, width: (typeof photoWidths)[number]) {
  const name = photo.file.split("/").pop()!
  return `${commons}/thumb/${photo.file}/${width}px-${name}`
}

export function photoPage(photo: Photo) {
  return `https://commons.wikimedia.org/wiki/File:${photo.file.split("/").pop()}`
}
