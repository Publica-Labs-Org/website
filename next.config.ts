import type { NextConfig } from "next"

const config: NextConfig = {
  images: { unoptimized: true },
  /** The site is one page now; the old pages open on their section. */
  async redirects() {
    return [
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/approach", destination: "/#approach", permanent: true },
      { source: "/projects", destination: "/#work", permanent: true },
      { source: "/projects/sitesee", destination: "/#sitesee", permanent: true },
      // every section's name opens on it, as /about and /approach do
      { source: "/work", destination: "/#work", permanent: true },
      { source: "/history", destination: "/#history", permanent: true },
      { source: "/economics", destination: "/#economics", permanent: true },
      { source: "/art", destination: "/#art", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/join", destination: "/#contact", permanent: true },
    ]
  },
}

export default config
