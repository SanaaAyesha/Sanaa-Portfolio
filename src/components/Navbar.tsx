import { useEffect, useId, useState, type MouseEvent } from 'react'
import { ThemeToggle } from './ThemeToggle'
import type { SectionTheme } from './PuzzleSection'

export interface NavItem {
  id: string
  label: string
}

interface NavbarProps {
  items: readonly NavItem[]
  active: number
  theme: SectionTheme
  onNavigate: (index: number) => void
}

/** A single jigsaw piece: knob on top and right, matching notch on the left. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true" focusable="false">
      <path
        d="M4 9H9.8a3.6 3.6 0 1 1 6.4 0H24V14.8a3.6 3.6 0 1 1 0 6.4V27H4V21.2a3.6 3.6 0 1 0 0-6.4Z"
        fill="var(--color-electric)"
      />
    </svg>
  )
}

/**
 * Fixed top navigation. `items[0]` is the hero and is reached through the logo.
 * Colours follow the active section's theme so the nav stays legible on light pieces.
 */
export function Navbar({ items, active, theme, onNavigate }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const links = items.slice(1)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (index: number) => (e: MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    onNavigate(index)
  }

  const light = theme === 'light' && !open
  const tone = light ? 'text-navy' : 'text-ink'
  // Solid-ish pills keep the nav legible over the connector sitting at the top of
  // each piece. No backdrop blur: it would re-blur moving content every frame.
  const pill = `rounded-full transition-colors duration-500 ${
    light ? 'bg-ice/85 ring-1 ring-ink/10' : 'bg-ice/55 ring-1 ring-ink/10'
  }`

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[100] transition-colors duration-500 ${tone}`}
      data-nav-theme={light ? 'light' : 'dark'}
    >
      <nav
        aria-label="Primary"
        className="relative z-10 mx-auto flex h-18 max-w-[105rem] items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        <a
          href={`#${items[0].id}`}
          onClick={go(0)}
          className={`group relative z-10 -ml-3 flex items-center gap-2.5 py-2 pr-4 pl-3 font-sans text-[clamp(0.8rem,4.4vw,1rem)] font-semibold tracking-[0.01em] transition-opacity duration-500 ${pill} ${active === 0 && !open ? 'pointer-events-none opacity-0' : ''}`}
          aria-label="Sanaa Ayesha, back to top"
          aria-hidden={active === 0 && !open ? true : undefined}
          tabIndex={active === 0 && !open ? -1 : undefined}
        >
          <Logo className="h-7 w-7 transition-transform duration-500 ease-out-expo group-hover:rotate-12" />
          <span className="whitespace-nowrap">Sanaa Ayesha</span>
        </a>

        <div className="flex items-center gap-5 lg:gap-4">
          <ul className={`hidden items-center gap-0.5 p-1 lg:flex ${pill}`}>
            {links.map((item, i) => {
              const index = i + 1
              const isActive = index === active
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={go(index)}
                    aria-current={isActive ? 'true' : undefined}
                    className="group relative flex items-center gap-2 rounded-full px-3 py-2 font-mono xl:px-4 text-[0.6875rem] tracking-[0.2em] uppercase"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full bg-ember transition-all duration-500 ease-out-expo ${
                        isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                      }`}
                    />
                    <span className={`transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'}`}>
                      {item.label}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
          <ThemeToggle className="relative z-10" />
          <button
            type="button"
            className={`relative z-10 -mr-2 grid h-10 w-10 place-items-center lg:hidden ${pill}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="relative block h-2.5 w-5">
              <span
                className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ease-out-expo ${
                  open ? 'translate-y-[5px] rotate-45' : ''
                }`}
              />
              <span
                className={`absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ease-out-expo ${
                  open ? '-translate-y-[4px] -rotate-45' : ''
                }`}
              />
            </span>
          </button>
        </div>
      </nav>

      <div
        id={menuId}
        hidden={!open}
        className="menu-overlay fixed inset-0 -z-0 overflow-y-auto overscroll-contain bg-electric/95 px-5 pt-[clamp(4.75rem,14vh,7rem)] pb-6 lg:hidden"
      >
        <ul className="flex flex-col gap-2">
          {links.map((item, i) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={go(i + 1)}
                aria-current={i + 1 === active ? 'true' : undefined}
                className="flex items-baseline gap-4 border-b border-ink/10 py-[clamp(0.4rem,2vh,1rem)] font-sans text-[clamp(1.4rem,5.4vh,2.25rem)] font-medium tracking-tight"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
