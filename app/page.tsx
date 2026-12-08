import { Experience } from "@/components/Experience"
import { GraphInspector } from "@/components/GraphInspector"
import { Mark } from "@/components/Mark"
import { LitText, Words } from "@/components/Words"
import { graphAsOf, graphStats } from "@/content/graph"
import { about, approach, art, economics, hero, history, join, type LabProject, type Pair } from "@/content/lab"
import places from "@/content/places.json"
import { appStoreURL, projects } from "@/content/projects"
import { photoPage, photoURL, site } from "@/content/site"

const sections = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "approach", label: "Approach" },
  { id: "contact", label: "Join" },
]

/** Large figures are shown to the thousand below, with a plus. */
const floor = (n: number, step: number) => Math.floor(n / step) * step

/** A field's projects, numbered H.01, E.01, A.01. */
function Projects({ items, field }: { items: LabProject[]; field: string }) {
  return (
    <ol className="projects">
      {items.map((project, i) => (
        <li key={project.name} className="reveal">
          <div className="project-head">
            <span className="caps">
              {field}.{String(i + 1).padStart(2, "0")}
            </span>
            <span className={`status caps status-${project.status === "Live" ? "live" : project.status === "Research" ? "research" : "building"}`}>
              {project.status}
            </span>
          </div>
          <h4>{project.name}</h4>
          <p>{project.line}</p>
          <ul className="tags caps" aria-label="Methods">
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

function Pairs({ items, field }: { items: Pair[]; field?: string }) {
  return (
    <ul className="threads">
      {items.map(([title, line], i) => (
        <li key={title} className="reveal">
          {field && (
            <span className="caps">
              {field}.{String(i + 1).padStart(2, "0")}
            </span>
          )}
          <strong>{title}</strong>
          <p>{line}</p>
        </li>
      ))}
    </ul>
  )
}

function Chips({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="chips caps reveal" aria-label={label}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function Stat({ value, step, label }: { value: number; step: number; label: string }) {
  const shown = floor(value, step)
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <span data-count={shown}>{shown.toLocaleString("en-GB")}</span>+
      </dd>
    </div>
  )
}

export default function Home() {
  const sitesee = projects.find((project) => project.slug === "sitesee")!
  const photo = sitesee.photo!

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
        <a className="live" href="#history">
          <i aria-hidden="true" />
          History graph · live
        </a>
      </header>

      <main id="content">
        {/* ---------- Hero ---------- */}
        <section className="hero" id="top" data-stage="hero" data-name="Publica Labs">
          <p className="kicker caps reveal">{hero.kicker}</p>
          <h1 className="hero-title split">
            <Words lines={["Taking on hard problems", "in the humanities,", "*for the public.*"]} />
          </h1>
          <div className="hero-foot">
            <p className="hero-lede reveal">{hero.lede}</p>
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section className="about" id="about" data-stage="about" data-name="About">
          <p className="label caps reveal">
            <span>01</span>About
          </p>
          <LitText className="manifesto" text={about.manifesto} />
          <ul className="pillars">
            {about.pillars.map(([title, line], i) => (
              <li key={title} className="reveal">
                <span className="caps">{String(i + 1).padStart(2, "0")}</span>
                <strong>{title}</strong>
                <p>{line}</p>
              </li>
            ))}
          </ul>
          <p className="about-note reveal">
            The name comes from the Latin <em>publica</em>: public things, what belongs to everyone.
          </p>
        </section>

        <div className="marquee" aria-hidden="true" data-marquee>
          <div className="marquee-track">
            {Array.from({ length: 2 }).map((_, n) => (
              <span key={n}>
                <i className="m-history">History</i> <b>✦</b> <i className="m-economics">Economics</i> <b>✦</b> <i className="m-art">Art</i> <b>✦</b>{" "}
                <i className="m-history">History</i> <b>✦</b> <i className="m-economics">Economics</i> <b>✦</b> <i className="m-art">Art</i> <b>✦</b>{" "}
              </span>
            ))}
          </div>
        </div>

        <div id="work">
          {/* ---------- History ---------- */}
          <section className="field field-left" id="history" data-stage="history" data-name="History">
            <div className="column">
              <p className="label caps reveal">
                <span>02</span>History · <em className="on">Live</em>
              </p>
              <h2 className="field-title split">
                <Words lines={["A graph of", "*world history.*"]} />
              </h2>
              <p className="field-line reveal">{history.lede}</p>
              <dl className="stats stats-grid reveal">
                <Stat value={graphStats.claims} step={1000} label="Verified claims" />
                <Stat value={graphStats.entities} step={1000} label="Linked entities" />
                <Stat value={graphStats.sources} step={1000} label="Cited sources" />
                <Stat value={places.places.length} step={100} label="Places" />
              </dl>
              <p className="note caps reveal">
                <i aria-hidden="true" /> Live figures, {graphAsOf}. {places.countries} countries, {graphStats.themes} themes. Each bright point on the globe is a
                place in the graph.
              </p>

              <h3 className="small-head caps reveal">Projects</h3>
              <Projects items={history.projects} field="H" />

              <figure className="plate">
                <div className="plate-frame">
                  <img
                    src={photoURL(photo, 1280)}
                    srcSet={`${photoURL(photo, 960)} 960w, ${photoURL(photo, 1280)} 1280w, ${photoURL(photo, 1920)} 1920w`}
                    sizes="(min-width: 900px) 46vw, 92vw"
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption className="caps">
                  {photo.place}. Photograph: <a href={photoPage(photo)}>{photo.credit}</a>, {photo.license}
                </figcaption>
              </figure>

              <GraphInspector />

              <h3 className="small-head caps reveal">How the graph is built</h3>
              <Pairs items={history.threads} />

              <h3 className="small-head caps reveal">Built for discovery</h3>
              <p className="field-line field-line-small reveal">{history.discovery}</p>
              <ul className="audiences">
                {history.audiences.map(([title, line]) => (
                  <li key={title} className="reveal">
                    <strong className="caps">{title}</strong>
                    <p>{line}</p>
                  </li>
                ))}
              </ul>

              <div className="product reveal">
                <span id="sitesee" className="anchor" />
                <p className="product-kicker caps">
                  <i aria-hidden="true" /> Live · Built on the graph
                </p>
                <h3 className="product-name">SiteSee</h3>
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
            </div>
          </section>

          {/* ---------- Economics ---------- */}
          <section className="field field-right" id="economics" data-stage="economics" data-name="Economics">
            <div className="column">
              <p className="label caps reveal">
                <span>03</span>Economics · Research
              </p>
              <h2 className="field-title split">
                <Words lines={["Economies,", "*in motion.*"]} />
              </h2>
              <p className="field-line reveal">{economics.lede}</p>

              <figure className="chain reveal">
                <ol aria-label="Event model, from an event to its effects">
                  {economics.chain.map((step) => (
                    <li key={step} className="caps">
                      {step}
                    </li>
                  ))}
                </ol>
                <figcaption className="caps">Event model · schematic</figcaption>
              </figure>

              <h3 className="small-head caps reveal">Projects</h3>
              <Projects items={economics.projects} field="E" />

              <h3 className="small-head caps reveal">Methods</h3>
              <Chips items={economics.methods} label="Methods" />
            </div>
          </section>

          {/* ---------- Art ---------- */}
          <section className="field field-left" id="art" data-stage="art" data-name="Art">
            <div className="column">
              <p className="label caps reveal">
                <span>04</span>Art · Research
              </p>
              <h2 className="field-title split">
                <Words lines={["Art you can", "*step inside.*"]} />
              </h2>
              <p className="field-line reveal">{art.lede}</p>
              <p className="note caps reveal">
                <i aria-hidden="true" /> A first sketch: Claude Monet, <em>Impression, Sunrise</em>, 1872. Musée Marmottan Monet, Paris. Public domain, rebuilt
                here from points of light. Move through it.
              </p>

              <h3 className="small-head caps reveal">Projects</h3>
              <Projects items={art.projects} field="A" />

              <h3 className="small-head caps reveal">Methods</h3>
              <Chips items={art.methods} label="Methods" />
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
              <Words lines={["Hard problems,", "*honest answers.*"]} />
            </h2>
            <p className="field-line reveal">{approach.lede}</p>
            <ol className="principles">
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

          <div className="pipeline" data-pipeline>
            <h3 className="small-head caps reveal">How every project works</h3>
            <div className="pipeline-rail" aria-hidden="true">
              <i />
            </div>
            <ol>
              {approach.pipeline.map(([title, line], i) => (
                <li key={title} className="reveal">
                  <span className="caps">{String(i + 1).padStart(2, "0")}</span>
                  <strong>{title}</strong>
                  <p>{line}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="stack">
            <h3 className="small-head caps reveal">The stack</h3>
            <dl>
              {approach.stack.map(([layer, items]) => (
                <div key={layer} className="reveal">
                  <dt className="caps">{layer}</dt>
                  <dd>
                    <ul className="chips caps">
                      {items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------- Join ---------- */}
        <section className="contact" id="contact" data-stage="contact" data-name="Join">
          <p className="label caps reveal">
            <span>06</span>Join
          </p>
          <h2 className="contact-title split">
            <Words lines={["Build with us."]} />
          </h2>
          <p className="contact-line reveal">{join.line}</p>
          <div className="join">
            <div className="reveal">
              <h3 className="caps">Engineers and researchers</h3>
              <ul>
                {join.areas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
            </div>
            <div className="reveal">
              <h3 className="caps">Partners</h3>
              <p>{join.partners}</p>
            </div>
          </div>
          <a className="email" href={`mailto:${site.email}`} data-magnetic>
            {site.email}
          </a>
          <ul className="contact-links caps reveal">
            <li>
              <a href={site.github}>GitHub ↗</a>
            </li>
          </ul>

          <footer className="colophon caps">
            <p>
              <strong>{site.name}</strong> — AI for public benefit.
            </p>
            <p>Photographs and paintings from Wikimedia Commons, credited where shown.</p>
            <a href="#top">Back to top ↑</a>
          </footer>
        </section>
      </main>
    </>
  )
}
