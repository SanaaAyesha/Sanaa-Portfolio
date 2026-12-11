import { lazy, Suspense } from 'react'
import { usePath } from '../utils/route'

const AboutPage = lazy(() => import('./AboutPage'))

/** The About page opens over the portfolio at /about, the way the case studies do. */
export function AboutRoute() {
  const path = usePath().replace(/\/+$/, '')
  if (path !== '/about') return null
  return (
    <Suspense fallback={<div className="fixed inset-0 z-[400]" style={{ background: 'var(--c-f7f6f1)' }} />}>
      <AboutPage />
    </Suspense>
  )
}
