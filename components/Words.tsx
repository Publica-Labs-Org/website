import { Fragment, type CSSProperties } from "react"

/**
 * Text split into words, each in a mask, so it can rise into place.
 * Lines are kept apart; words between asterisks are picked out in the accent colour.
 * The words stay plain text for readers, search and screen readers.
 */
export function Words({ lines, start = 0 }: { lines: string[]; start?: number }) {
  let i = start
  return (
    <>
      {lines.map((line, n) => {
        let italic = false
        const words = line.split(" ").filter(Boolean)
        return (
          <span className="line" key={n}>
            {words.map((raw, k) => {
              const opens = raw.startsWith("*")
              const closes = raw.endsWith("*")
              if (opens) italic = true
              const word = raw.replace(/\*/g, "")
              const em = italic
              if (closes) italic = false
              const style = { "--i": i++ } as CSSProperties
              return (
                <Fragment key={k}>
                  <span className="w">
                    <span className={em ? "em" : undefined} style={style}>
                      {word}
                    </span>
                  </span>
                  {k < words.length - 1 ? " " : null}
                </Fragment>
              )
            })}
            {n < lines.length - 1 ? " " : null}
          </span>
        )
      })}
    </>
  )
}

/** A paragraph whose words light up one by one as it passes through the screen. */
export function LitText({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ")
  return (
    <p className={className} data-lit style={{ "--n": words.length } as CSSProperties}>
      {words.map((word, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {word}
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  )
}
