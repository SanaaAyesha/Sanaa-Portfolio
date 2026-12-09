import { AboutBento } from '../about/AboutBento'
import { Eyebrow, RevealLines, SectionContent } from '../components/SectionContent'

export function AboutBackdrop() {
  return <div className="absolute inset-0 bg-[#e8e5dd]" />
}

export function About() {
  return (
    <SectionContent className="ab-section !pt-[5.5rem] text-navy">
      <Eyebrow index="04" className="text-royal">
        About
      </Eyebrow>
      <RevealLines
        lines={['A little about me']}
        className="mt-2 font-display text-[clamp(1.4rem,min(8vw,4.8vh),3.2rem)] leading-[1.1] font-semibold tracking-[-0.02em]"
      />
      <div data-reveal="fade" className="mt-[clamp(0.5rem,1.6vh,1.25rem)] min-h-0 w-full flex-1">
        <AboutBento />
      </div>
    </SectionContent>
  )
}
