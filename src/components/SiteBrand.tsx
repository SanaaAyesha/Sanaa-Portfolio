import { leaveCaseStudy } from '../utils/route'
import { Logo } from './Navbar'
import './siteBrand.css'

/** Logo and name for the pages that open over the portfolio (case studies, About). */
export function SiteBrand() {
  return (
    <button type="button" className="site-brand" onClick={leaveCaseStudy} aria-label="Sanaa Ayesha, back to portfolio">
      <Logo className="site-brand-logo" />
      <span>Sanaa Ayesha</span>
    </button>
  )
}
