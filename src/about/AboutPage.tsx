import { useEffect, useRef } from 'react'
import { leaveCaseStudy } from '../utils/route'
import { lockScroll } from '../utils/scrollLock'
import { AboutBoardGame } from './board/AboutBoardGame'
import { ThemeToggle } from '../components/ThemeToggle'
import './about.css'
import { SiteBrand } from '../components/SiteBrand'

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
        <div className="site-brand-lead">
          <SiteBrand />
          <button type="button" className="ab-back" onClick={leaveCaseStudy}>
            <span aria-hidden>←</span> <span className="back-label">Back to projects</span>
          </button>
        </div>
        <div className="flex items-center gap-4">
          <p className="ab-top-title">About</p>
          <ThemeToggle />
        </div>
      </header>

      <div className="ab-body">
        <AboutBoardGame />
      </div>
    </div>
  )
}
