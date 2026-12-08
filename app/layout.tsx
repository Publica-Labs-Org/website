import type { Metadata, Viewport } from "next"
import { Geist } from "next/font/google"

import { site } from "@/content/site"
import "lenis/dist/lenis.css"
import "./globals.css"

/** One typeface for the whole page. */
const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: { default: `${site.name} — AI for public benefit`, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: { title: site.name, description: site.description, url: site.origin, siteName: site.name, type: "website" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: "#070708",
  colorScheme: "dark",
}

/**
 * Marks the page as scripted before it paints, so the preloader and the reveals only hide
 * content when something will show it again. A visitor who asks for reduced motion gets no preloader.
 */
const boot = `(function(d){var c=d.documentElement.classList;c.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){c.add('preload')}})(document)`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
