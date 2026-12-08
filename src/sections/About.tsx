import { AboutBoard } from '../about/AboutBoard'
import { Eyebrow, RevealLines, SectionContent } from '../components/SectionContent'

export function AboutBackdrop() {
  return <div className="absolute inset-0 bg-[#e8e5dd]" />
}

export function About() {
  return (
    <SectionContent className="ab-section text-navy">
      <Eyebrow index="04" className="text-royal">
        About
      </Eyebrow>
      <RevealLines
        lines={['A little about me']}
        className="mt-2 font-display text-[clamp(1.5rem,min(8.2vw,5.5vh),3.8rem)] leading-[1.1] font-semibold tracking-[-0.02em]"
      />
      <div data-reveal="fade" className="mt-[clamp(0.75rem,2.5vh,1.75rem)] h-[64svh] w-full">
        <AboutBoard />
      </div>
    </SectionContent>
  )
}
