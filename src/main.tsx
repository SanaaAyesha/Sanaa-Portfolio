import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AboutRoute } from './about/AboutRoute'
import { CaseStudyRoute } from './case-study/CaseStudyRoute'
import './index.css'
import './themes.css'
import './case-study/caseStudyDark.css'
import { restoreTheme } from './utils/theme'
import { guardImages } from './utils/guardImages'

guardImages()
restoreTheme()

// A bare "#" left in the address bar by an old link: drop it without adding a history entry.
if (location.href.endsWith('#')) history.replaceState(history.state, '', location.pathname + location.search)

// Dev-only shape preview: http://localhost:5173/?gallery
const ShapeGallery =
  import.meta.env.DEV && new URLSearchParams(location.search).has('gallery')
    ? lazy(() => import('./dev/ShapeGallery').then((m) => ({ default: m.ShapeGallery })))
    : null

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {ShapeGallery ? (
      <Suspense>
        <ShapeGallery />
      </Suspense>
    ) : (
      <>
        <App />
        <CaseStudyRoute />
        <AboutRoute />
      </>
    )}
  </StrictMode>,
)
