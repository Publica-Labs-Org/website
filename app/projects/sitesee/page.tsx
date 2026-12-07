import type { Metadata } from "next"

import { Eyebrow, Figure } from "@/components/Chrome"
import { appStoreURL, projects } from "@/content/projects"
import type { Photo } from "@/content/site"

export const metadata: Metadata = {
  title: "SiteSee",
  description: "SiteSee is a map of historical places, with the story of each one, a spoken history, and the sources behind it.",
  alternates: { canonical: "/projects/sitesee" },
}

const wall: Photo = {
  file: "3/3a/Section_of_Hadrian%27s_Wall_1.jpg",
  alt: "A stretch of Hadrian's Wall running over green hills in Northumberland",
  place: "Hadrian's Wall",
  credit: "quisnovus from Gloucester, England",
  license: "CC BY 2.0",
}

const holds = [
  ["The story", "A short account of why the place matters and what happened there, and the full history for those who want it."],
  ["A spoken history", "An episode in one calm voice, from twenty minutes to about three quarters of an hour for the best-known places."],
  ["Photographs", "Openly licensed pictures from Wikimedia Commons, each with its photographer's credit."],
  ["People & places", "The builders, owners, battles and wars connected to a place, and the places linked to it."],
  ["Visiting notes", "Opening hours and entry rules when an official source states them, and directions."],
  ["Sources", "The pages the account was written from, listed on every place."],
]

const steps = [
  ["Choose", "Places come from Wikidata: castles, abbeys, forts, monuments, battlefields and ancient sites that are well documented or heritage-listed, starting with Britain, then Europe and the rest of the world."],
  ["Read", "The place's own pages are read with the pages they link to for the people and events of the time, alongside heritage agencies, UNESCO and official sites."],
  ["Write", "A long report is written from those sources; the short account and the spoken history are written only from that report."],
  ["Check", "A model may propose a fact for the history graph, but it is kept only when its passage is found word for word in a stored page and a second model agrees."],
  ["Publish", "A place is published with its sources. Nothing about dates or visiting is invented in the app: when no source says it, the page says nothing."],
]

export default function SiteSeePage() {
  const project = projects.find((p) => p.slug === "sitesee")!

  return (
    <>
      <section className="hero wrap">
        <Eyebrow>History · Live</Eyebrow>
        <h1 className="display">SiteSee</h1>
        <p className="lede">
          A map of historical places, on iPhone and at getsitesee.com. Open the map, read a place like a well-made guidebook entry, listen to its history, and keep
          the ones you mean to see.
        </p>
        <ul className="facts">
          <li>More than 1,100 places published</li>
          <li>iPhone and the web</li>
          <li>Free, no account needed</li>
        </ul>
        <div className="actions">
          <a className="button" href={project.url}>
            Open the map
          </a>
          <a className="button quiet" href={appStoreURL}>
            Get it on iPhone
          </a>
        </div>
      </section>

      <section className="wrap">{project.photo ? <Figure photo={project.photo} className="wide" priority /> : null}</section>

      <section className="section wrap" aria-labelledby="holds">
        <h2 id="holds">What a place holds</h2>
        <ol className="principles">
          {holds.map(([title, line]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{line}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section wrap" aria-labelledby="made">
        <h2 id="made">How it is made</h2>
        <p className="reading">
          SiteSee is built by workers that research, write and check each place against one written standard that every writer follows. The models
          do the reading at a scale no one could by hand; the rules decide what is allowed onto the page.
        </p>
        <ol className="steps">
          {steps.map(([title, line]) => (
            <li key={title}>
              <strong>{title}</strong>
              <p>{line}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section wrap">
        <Figure photo={wall} className="wide" />
      </section>
    </>
  )
}
