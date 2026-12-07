import type { Metadata } from "next"

import { Eyebrow } from "@/components/Chrome"
import { site } from "@/content/site"

export const metadata: Metadata = {
  title: "About",
  description: site.description,
  alternates: { canonical: "/about" },
}

export default function AboutPage() {
  return (
    <>
      <section className="hero wrap">
        <Eyebrow>About</Eyebrow>
        <h1 className="display">An independent lab for public things</h1>
      </section>

      <section className="section wrap">
        <div className="reading">
          <p>
            Publica Labs is an independent lab that works on public research projects in the humanities: history, economics and art. We use AI models and current
            technology to read large bodies of sources, and we publish the results as things anyone can use.
          </p>
          <p>
            The name comes from the Latin <em>publica</em>, public things: what belongs to everyone. The past is one of them. Much of it is written down, but
            scattered, hard to read, or locked in specialist language. We want to make it easy to reach without making it up.
          </p>
          <p>Our first project is SiteSee, a map of historical places. Economics and art come next.</p>
          <h2>Get in touch</h2>
          <p>
            Write to <a href={`mailto:${site.email}`}>{site.email}</a>, or follow the work on <a href={site.github}>GitHub</a>.
          </p>
        </div>
      </section>
    </>
  )
}
