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
    ]
  },
}

export default config
