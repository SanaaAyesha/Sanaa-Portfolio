import { useSyncExternalStore } from 'react'
import { getTheme, setTheme, subscribeTheme } from '../utils/theme'

/** A switch between the two colour themes: knob to the left for classic, to the right for citrus. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const citrus = useSyncExternalStore(subscribeTheme, getTheme) === 'citrus'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={citrus}
      aria-label="Citrus colour theme"
      title={citrus ? 'Switch to the classic colours' : 'Switch to the citrus colours'}
      onClick={() => setTheme(citrus ? 'classic' : 'citrus')}
      className={`flex h-10 shrink-0 cursor-pointer items-center rounded-full bg-ice/85 px-2 ring-1 ring-ink/10 ${className}`}
    >
      <span
        aria-hidden="true"
        className="relative block h-6 w-11 rounded-full ring-1 ring-ink/15 transition-colors duration-500"
        style={{ background: citrus ? '#fce281' : '#8fb1d1' }}
      >
        <span
          className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full shadow transition-transform duration-500 ease-out-expo"
          style={{ background: citrus ? '#ff7012' : '#f7f6f1', transform: citrus ? 'translateX(1.25rem)' : 'none' }}
        />
      </span>
    </button>
  )
}
