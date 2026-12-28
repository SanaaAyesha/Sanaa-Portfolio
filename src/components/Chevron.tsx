/** The one arrow used across the site: a rounded chevron that takes the text colour and size. */
export function Chevron({ dir = 'right', className = '' }: { dir?: 'left' | 'right'; className?: string }) {
  return (
    <svg aria-hidden="true" className={`chev ${className}`.trim()} viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  )
}

/** The up-right arrow for links that leave the site (drawn, so it never turns into an emoji). */
export function ExternalArrow({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={`chev ${className}`.trim()} viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17L17 7M8 7h9v9" />
    </svg>
  )
}

/** A plain right arrow (line and head), for the "view case study" buttons. */
export function RightArrow({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={`chev ${className}`.trim()} viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
