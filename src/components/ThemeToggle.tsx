import { useId, useSyncExternalStore } from 'react'
import { getMode, setMode, subscribeTheme } from '../utils/theme'

/**
 * Light / dark switch: the sun rolls across the track and becomes a crescent moon,
 * and the clouds turn into stars (see `.sun-moon` in index.css).
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const dark = useSyncExternalStore(subscribeTheme, getMode) === 'dark'
  const maskId = `crescent-${useId().replace(/:/g, '')}`
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        setMode(dark ? 'light' : 'dark', { x: box.left + box.width / 2, y: box.top + box.height / 2 })
      }}
      className={`flex h-10 shrink-0 cursor-pointer items-center rounded-full ${className}`}
    >
      <span aria-hidden="true" className={`sun-moon${dark ? ' is-night' : ''}`}>
        <svg className="sm-orb" viewBox="0 0 20 20">
          <defs>
            <mask id={maskId}>
              <rect width="20" height="20" fill="white" />
              <circle className="sm-cutout" cx="6.5" cy="10" r="9" fill="black" />
            </mask>
          </defs>
          <circle className="sm-disc" cx="10" cy="10" r="10" mask={`url(#${maskId})`} />
        </svg>
        <span className="sm-cloud sm-cloud-left" />
        <span className="sm-cloud sm-cloud-middle" />
        <span className="sm-cloud sm-cloud-right" />
        <span className="sm-cloud sm-cloud-top" />
        <span className="sm-star sm-star-1" />
        <span className="sm-star sm-star-2" />
        <span className="sm-star sm-star-3" />
        <span className="sm-star sm-star-4" />
      </span>
    </button>
  )
}
