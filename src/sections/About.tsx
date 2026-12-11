import { AboutBoardGame } from '../about/board/AboutBoardGame'
import { SectionContent } from '../components/SectionContent'

export function AboutBackdrop() {
  return <div className="absolute inset-0 bg-ice" />
}

export function About() {
  return (
    <SectionContent className="!pt-[5.5rem]">
      <div data-reveal="fade" className="min-h-0 w-full flex-1">
        <AboutBoardGame />
      </div>
    </SectionContent>
  )
}
