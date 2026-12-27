import { AboutBoardGame } from '../about/board/AboutBoardGame'
import { SectionContent } from '../components/SectionContent'
import { setAboutWon } from '../about/aboutWon'

export function AboutBackdrop() {
  return <div className="absolute inset-0 bg-ice" />
}

export function About() {
  return (
    <SectionContent className="!pt-[4.25rem]">
      <div data-reveal="fade" className="pb-home min-h-0 w-full flex-1">
        <AboutBoardGame onWon={setAboutWon} />
      </div>
    </SectionContent>
  )
}
