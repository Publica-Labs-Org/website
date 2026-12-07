import type { MetadataRoute } from "next"

import { site } from "@/content/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/projects", "/projects/sitesee", "/approach", "/about"].map((path) => ({ url: `${site.origin}${path === "/" ? "" : path}` }))
}
