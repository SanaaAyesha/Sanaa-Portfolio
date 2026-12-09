import { useEffect, useRef } from 'react'
import { leaveCaseStudy } from '../utils/route'
import { lockScroll } from '../utils/scrollLock'
import { AboutBento } from './AboutBento'

export default function AboutPage() {
  const page = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const release = lockScroll()
    const html = document.documentElement
    const prev = html.style.overflow
    const title = document.title
    html.style.overflow = 'hidden'
    document.title = 'About · Sanaa Ayesha'
    page.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && leaveCaseStudy()
    window.addEventListener('keydown', onKey)
    return () => {
      release()
      html.style.overflow = prev
      document.title = title
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div ref={page} className="ab" tabIndex={-1} role="document" aria-label="About" data-lenis-prevent>
      <header className="ab-top">
        <button type="button" className="ab-back" onClick={leaveCaseStudy}>
          <span aria-hidden>←</span> Back to projects
        </button>
        <p className="ab-top-title">About</p>
      </header>

      <div className="ab-body">
        <AboutBento />
      </div>
    </div>
  )
}
