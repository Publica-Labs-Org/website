import Link from "next/link"

import { photoPage, photoURL, site, type Photo } from "@/content/site"

/** The lab's mark: a column standing on a step, in a square of iron-gall ink. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="mark">
      <rect width="32" height="32" rx="7" fill="var(--accent)" />
      <path d="M8 9.5h16v2H8z M10 13h3v9h-3z M14.5 13h3v9h-3z M19 13h3v9h-3z M7 23.5h18v2H7z" fill="var(--on-accent)" />
    </svg>
  )
}

const links = [
  { href: "/projects", label: "Projects" },
  { href: "/approach", label: "Approach" },
  { href: "/about", label: "About" },
]

export function Header() {
  return (
    <header className="masthead">
      <div className="wrap masthead-row">
        <Link href="/" className="wordmark" aria-label={`${site.name}, home`}>
          <Mark />
          <span>{site.name}</span>
        </Link>
        <nav aria-label="Main">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="colophon">
      <div className="wrap colophon-row">
        <p>
          <strong>{site.name}</strong>. Public research in the humanities.
        </p>
        <p className="muted">
          <a href={`mailto:${site.email}`}>{site.email}</a> · <a href={site.github}>GitHub</a> · Photographs from Wikimedia Commons, credited where shown.
        </p>
      </div>
    </footer>
  )
}

/** A Commons photograph with its credit under it. The credit never changes. */
export function Figure({ photo, priority = false, className }: { photo: Photo; priority?: boolean; className?: string }) {
  return (
    <figure className={className ? `photo ${className}` : "photo"}>
      <img
        src={photoURL(photo, 1280)}
        srcSet={`${photoURL(photo, 960)} 960w, ${photoURL(photo, 1280)} 1280w, ${photoURL(photo, 1920)} 1920w`}
        sizes="(min-width: 1100px) 1040px, 100vw"
        alt={photo.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
      <figcaption>
        {photo.place}. Photograph: <a href={photoPage(photo)}>{photo.credit}</a>, {photo.license}
      </figcaption>
    </figure>
  )
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow">{children}</p>
}
