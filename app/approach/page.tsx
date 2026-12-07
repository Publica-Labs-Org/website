import type { Metadata } from "next"

import { Eyebrow } from "@/components/Chrome"
import { principles } from "@/content/principles"

export const metadata: Metadata = {
  title: "Approach",
  description: "How Publica Labs uses AI in public research: sources first, checked claims, plain words, open to everyone.",
  alternates: { canonical: "/approach" },
}

export default function ApproachPage() {
  return (
    <>
      <section className="hero wrap">
        <Eyebrow>Approach</Eyebrow>
        <h1 className="display">Sources first, then the tools</h1>
        <p className="lede">
          AI lets a small lab read more of the record than any person could. That only helps if what it writes can be trusted, so the work is built around the
          sources and the checks, not the model.
        </p>
      </section>

      <section className="section wrap">
        <ol className="principles">
          {principles.map((principle) => (
            <li key={principle.title}>
              <h3>{principle.title}</h3>
              <p>{principle.line}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section wrap">
        <div className="reading">
          <h2>What the models do</h2>
          <p>
            Models find and read sources, draft accounts from them, and propose facts: who built a place, which war a battle belonged to, what was found when it
            was dug. They work from pages we store, so every draft can be traced back to what it was written from.
          </p>
          <h2>What the checks do</h2>
          <p>
            A drafted claim is kept only when its passage is in a stored page word for word, its names match things we know, its dates are possible, and a second
            model agrees. Anything else is dropped, not softened. When two sources disagree, the text gives both in one plain sentence.
          </p>
          <h2>What we leave out</h2>
          <p>
            No invented dates, descriptions or visiting advice. No sentences about the research in the text a reader meets. No paywall, and no account needed to
            read.
          </p>
        </div>
      </section>
    </>
  )
}
