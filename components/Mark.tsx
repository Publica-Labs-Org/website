/** The lab's mark: three columns under a lintel, on a step. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="mark">
      <rect width="32" height="32" rx="7" fill="var(--accent)" />
      <path d="M8 9.5h16v2H8z M10 13h3v9h-3z M14.5 13h3v9h-3z M19 13h3v9h-3z M7 23.5h18v2H7z" fill="var(--bg)" />
    </svg>
  )
}
