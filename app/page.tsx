import { Fragment } from "react"
import { Experience } from "@/components/Experience"
import { GraphInspector } from "@/components/GraphInspector"
import { Mark } from "@/components/Mark"
import { LitText, Words } from "@/components/Words"
import { graphAsOf, graphStats } from "@/content/graph"
import { about, approach, art, economics, hero, history, join, type LabProject, type Status } from "@/content/lab"
import { appStoreURL, projects } from "@/content/projects"
import { site } from "@/content/site"

const sections = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "approach", label: "Approach" },
  { id: "contact", label: "Join" },
]

const fmt = (n: number) => n.toLocaleString("en-GB")

/** A field's projects, numbered H.01, E.01, A.01; `start` carries the numbering on from an earlier list. */
function Projects({ items, field, start = 1 }: { items: LabProject[]; field: string; start?: number }) {
  return (
    <ol className="projects" role="list" start={start}>
      {items.map((project, i) => (
        <li key={project.name} className="reveal">
          <span className="project-number caps">
            {field}.{String(start + i).padStart(2, "0")}
          </span>
          <h4>{project.name}</h4>
          <p>{project.line}</p>
          {project.tags.length > 0 && (
            <ul className="tags caps" role="list" aria-label="Methods">
              {project.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  )
}

/** Live work needs no heading; the rest are headed by how far along they are. */
const statusHeads: Record<Status, string | null> = { Live: null, "In development": "In development", Research: "In research" }

/** A field's projects in runs of the same status, each run under its heading, numbered on from `start`. */
function ProjectGroups({ items, field, start = 1 }: { items: LabProject[]; field: string; start?: number }) {
  const groups: { status: Status; items: LabProject[]; start: number }[] = []
  items.forEach((project, i) => {
    const last = groups.at(-1)
    if (last?.status === project.status) last.items.push(project)
    else groups.push({ status: project.status, items: [project], start: start + i })
  })
  return groups.map((group) => {
    const head = statusHeads[group.status]
    return (
      <Fragment key={group.start}>
        {head && <h3 className="small-head caps reveal">{head}</h3>}
        <Projects items={group.items} field={field} start={group.start} />
      </Fragment>
    )
  })
}

export default function Home() {
  const sitesee = projects.find((project) => project.slug === "sitesee")!
  // history's live work comes before the SiteSee card, the rest after it
  const historyLive = history.projects.filter((project) => project.status === "Live")
  const historyRest = history.projects.filter((project) => project.status !== "Live")

  return (
    <>
      <Experience />

      <header className="nav">
        <a href="#top" className="brand" aria-label={`${site.name}, top of the page`}>
          <Mark />
          <span>{site.name}</span>
        </a>
        <nav aria-label="Sections">
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.label}
            </a>
          ))}
        </nav>
      </header>

      <main id="content">
        {/* ---------- Hero ---------- */}
        <section className="hero" id="top" data-stage="hero" data-name="Publica Labs">
          <h1 className="hero-title split">
            <Words lines={hero.lines} />
          </h1>
          <div className="hero-foot">
            <p className="hero-lede reveal">{hero.lede}</p>
            <div className="actions hero-actions reveal">
              <a className="button" href="#work" data-magnetic>
                Explore our work <span aria-hidden="true">↓</span>
              </a>
              <a className="button ghost" href="#approach" data-magnetic>
                Our approach
              </a>
            </div>
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section className="about" id="about" data-stage="about" data-name="About">
          <p className="label caps reveal">
            <span>01</span>About
          </p>
          <LitText className="manifesto" text={about.manifesto} />
          {/* unobstructed room for the 3D network behind to draw its links */}
          <div className="about-graph" data-graph aria-hidden="true" />
        </section>

        <div id="work">
          {/* ---------- History ---------- */}
          <section className="field field-left" id="history" data-stage="history" data-name="History">
            <div className="column">
              <p className="label caps reveal">
                <span>02</span>History
              </p>
              <h2 className="field-title split">
                <Words lines={["What happened,", "*and how we know.*"]} />
              </h2>
              <p className="field-line reveal">{history.lede}</p>

              <ProjectGroups items={historyLive} field="H" />

              <div className="telemetry-wrap reveal">
                <dl className="telemetry" aria-label={`History Graph snapshot as of ${graphAsOf}`}>
                  <div>
                    <dt className="caps">Mapped claims</dt>
                    <dd data-count={graphStats.claims}>{fmt(graphStats.claims)}</dd>
                  </div>
                  <div>
                    <dt className="caps">Linked entities</dt>
                    <dd data-count={graphStats.entities}>{fmt(graphStats.entities)}</dd>
                  </div>
                  <div>
                    <dt className="caps">Cited sources</dt>
                    <dd data-count={graphStats.sources}>{fmt(graphStats.sources)}</dd>
                  </div>
                  <div>
                    <dt className="caps">Published places · {graphStats.countries} countries</dt>
                    <dd data-count={graphStats.places}>{fmt(graphStats.places)}</dd>
                  </div>
                </dl>
                <p className="telemetry-meta caps">
                  History Graph snapshot · {graphAsOf}
                </p>
              </div>

              <GraphInspector />

              <div className="product reveal">
                <span id="sitesee" className="anchor" />
                <p className="product-kicker caps">
                  First product
                </p>
                <h4 className="product-name">SiteSee</h4>
                <p className="product-line">{sitesee.line}</p>
                <div className="actions">
                  <a className="button" href={sitesee.url} data-magnetic>
                    Open the map <span aria-hidden="true">↗</span>
                  </a>
                  <a className="button ghost" href={appStoreURL} data-magnetic>
                    Get it on iPhone
                  </a>
                </div>
              </div>

              <ProjectGroups items={historyRest} field="H" start={historyLive.length + 1} />
            </div>
          </section>

          {/* ---------- Economics ---------- */}
          <section className="field field-right" id="economics" data-stage="economics" data-name="Economics">
            <div className="column">
              <p className="label caps reveal">
                <span>03</span>Economics
              </p>
              <h2 className="field-title split">
                <Words lines={["Measuring markets,", "*institutions and change.*"]} />
              </h2>
              <p className="field-line reveal">{economics.lede}</p>

              <ProjectGroups items={economics.projects} field="E" />
            </div>
          </section>

          {/* ---------- Art ---------- */}
          <section className="field field-left" id="art" data-stage="art" data-name="Art">
            <div className="column">
              <p className="label caps reveal">
                <span>04</span>Art
              </p>
              <h2 className="field-title split">
                <Words lines={["New ways to see,", "*search and inhabit art.*"]} />
              </h2>
              <p className="field-line reveal">{art.lede}</p>

              <ProjectGroups items={art.projects} field="A" />
            </div>
          </section>
        </div>

        {/* ---------- Approach ---------- */}
        <section className="approach" id="approach" data-stage="approach" data-name="Approach">
          <div className="column">
            <p className="label caps reveal">
              <span>05</span>Approach
            </p>
            <h2 className="field-title split">
              <Words lines={["Qualitative depth,", "*computational scale.*"]} />
            </h2>
            <p className="field-line reveal">{approach.lede}</p>
            <ol className="principles" role="list">
              {approach.principles.map(([title, line], i) => (
                <li key={title} className="reveal">
                  <span className="caps">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{line}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Join ---------- */}
        <section className="contact" id="contact" data-stage="contact" data-name="Join">
          <p className="label caps reveal">
            <span>06</span>Join
          </p>
          <h2 className="contact-title split">
            <Words lines={["Work with us."]} />
          </h2>
          <p className="contact-line reveal">{join.line}</p>
          <ul className="audiences ways" role="list">
            {join.ways.map(([title, line]) => (
              <li key={title} className="reveal">
                <strong className="caps">{title}</strong>
                <p>{line}</p>
              </li>
            ))}
          </ul>
          <a className="email" href={`mailto:${site.email}`} data-magnetic>
            {site.email}
          </a>
          <ul className="contact-links caps reveal" role="list">
            <li>
              <a className="github" href={site.github} aria-label="Publica Labs on GitHub">
                <svg viewBox="0 0 16 16" width="26" height="26" fill="currentColor" aria-hidden="true">
                  <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
                </svg>
              </a>
            </li>
          </ul>

          <footer className="colophon caps">
            <span>Publica Labs · History · Economics · Art</span>
            <a href="#top">Back to top ↑</a>
          </footer>
        </section>
      </main>
    </>
  )
}
