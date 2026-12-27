import { aboutMe } from '../data/content'
import { SectionContent } from '../components/SectionContent'

export function AboutStoryBackdrop() {
  return <div className="absolute inset-0 bg-ice" />
}

/** The story under the About puzzle, a section of its own once the puzzle is won (phones only). */
export function AboutStory() {
  return (
    <SectionContent className="!pt-[5.5rem]" align="center">
      <div className="ab-story-sec" data-lenis-prevent="">
        {[...aboutMe.paragraphs, aboutMe.closing].map((t, i, all) => (
          <p key={t} className={i === all.length - 1 ? 'ab-story-close' : undefined}>
            {t}
          </p>
        ))}
      </div>
    </SectionContent>
  )
}
