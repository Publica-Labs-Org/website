import Link from "next/link"

import { Eyebrow, Figure } from "@/components/Chrome"
import { fields, projects } from "@/content/projects"
import { principles } from "@/content/principles"

export default function Home() {
  const sitesee = projects.find((project) => project.slug === "sitesee")!

  return (
    <>
      <section className="hero wrap">
        <Eyebrow>Publica Labs</Eyebrow>
        <h1 className="display">Public research in the humanities, made with new tools.</h1>
        <p className="lede">
          We use AI and current technology to read, sort and check the record of the past, and we publish what we make as things anyone can use: maps, guides,
          recordings and data. History first, then economics and art.
        </p>
        <div className="actions">
          <Link className="button" href="/projects">
            See the projects
          </Link>
          <Link className="button quiet" href="/approach">
            How we work
          </Link>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="current">
        <div className="section-head">
          <h2 id="current">Current project</h2>
          <Link href="/projects">All projects</Link>
        </div>
        <article className="feature">
          {sitesee.photo ? <Figure photo={sitesee.photo} priority /> : null}
          <div className="feature-text">
            <Eyebrow>{sitesee.field} · {sitesee.status}</Eyebrow>
            <h3>{sitesee.name}</h3>
            <p>{sitesee.line}</p>
            <div className="actions">
              <a className="button" href={sitesee.url}>
                Open the map
              </a>
              <Link className="button quiet" href={sitesee.page!}>
                About the project
              </Link>
            </div>
          </div>
        </article>
      </section>

      <section className="section wrap" aria-labelledby="fields">
        <h2 id="fields">Three fields</h2>
        <div className="fields">
          {fields.map((field) => {
            const live = projects.filter((project) => project.field === field.name && project.status === "Live")
            return (
              <div className="field" key={field.name}>
                <h3>{field.name}</h3>
                <p>{field.line}</p>
                <p className={live.length ? "status" : "status waiting"}>{live.length ? live.map((project) => project.name).join(", ") : "In preparation"}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="how">
        <div className="section-head">
          <h2 id="how">How we work</h2>
          <Link href="/approach">Our approach</Link>
        </div>
        <ol className="principles">
          {principles.map((principle) => (
            <li key={principle.title}>
              <h3>{principle.title}</h3>
              <p>{principle.line}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
