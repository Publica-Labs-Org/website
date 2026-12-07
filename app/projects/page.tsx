import type { Metadata } from "next"
import Link from "next/link"

import { Eyebrow, Figure } from "@/components/Chrome"
import { fields, projects } from "@/content/projects"

export const metadata: Metadata = {
  title: "Projects",
  description: "The public research projects of Publica Labs.",
  alternates: { canonical: "/projects" },
}

export default function ProjectsPage() {
  const waiting = fields.filter((field) => !projects.some((project) => project.field === field.name))

  return (
    <>
      <section className="hero wrap">
        <Eyebrow>Projects</Eyebrow>
        <h1 className="display">What we are making</h1>
        <p className="lede">Each project takes one part of the humanities and makes it easier to reach, from the sources up.</p>
      </section>

      <section className="section wrap">
        <ul className="project-list">
          {projects.map((project) => (
            <li key={project.slug}>
              <article className="feature">
                {project.photo ? <Figure photo={project.photo} /> : null}
                <div className="feature-text">
                  <Eyebrow>
                    {project.field} · {project.status}
                  </Eyebrow>
                  <h3>{project.name}</h3>
                  <p>{project.line}</p>
                  <div className="actions">
                    {project.url ? (
                      <a className="button" href={project.url}>
                        Visit {project.name}
                      </a>
                    ) : null}
                    {project.page ? (
                      <Link className="button quiet" href={project.page}>
                        About the project
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {waiting.length ? (
        <section className="section wrap">
          <h2>Next</h2>
          <div className="fields">
            {waiting.map((field) => (
              <div className="field" key={field.name}>
                <h3>{field.name}</h3>
                <p>{field.line}</p>
                <p className="status waiting">In preparation</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}
