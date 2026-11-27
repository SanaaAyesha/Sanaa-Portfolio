import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cardPiece } from '../utils/puzzleRail'

interface PieceCardProps {
  /** Fill classes for the face and the side edge, plus the text colour that suits them. */
  tone: { face: string; edge: string; text: string }
  /** Length of the tab along its side, px. */
  knob: number
  /** The side facing the road, which gets a tab at `tabAt` px from the left. */
  roadSide?: 'top' | 'bottom'
  tabAt?: number
  /** Narrow the card as far as its text allows without growing any taller. */
  hug?: boolean
  style?: CSSProperties
  /** Told the card's laid-out size whenever it changes. */
  onResize?: (width: number, height: number) => void
  className?: string
  children: ReactNode
}

/** A rounded card with a jigsaw tab, as if lifted out of the road. */
export function PieceCard({ tone, knob, roadSide, tabAt = 0, hug = false, style, onResize, className = '', children }: PieceCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  // Wrapped text rarely fills its box. Search for the narrowest width that keeps
  // the same number of lines, again whenever the space or the fonts change.
  useEffect(() => {
    const el = ref.current!
    if (!hug) return
    const room = el.parentElement!
    // Each trial width must apply at once to be measured. (The reduced-motion
    // styles give every element a very short transition, which would delay it.)
    el.style.setProperty('transition', 'none', 'important')
    let measured = 0
    const fit = () => {
      measured = room.clientWidth
      el.style.width = `${measured}px`
      const height = el.offsetHeight
      let [low, high] = [measured / 2, measured]
      while (high - low > 1) {
        const middle = (low + high) / 2
        el.style.width = `${middle}px`
        // Too narrow if the text gains a line, or a long word sticks out.
        if (el.offsetHeight > height || el.lastElementChild!.scrollWidth > el.lastElementChild!.clientWidth) low = middle
        else high = middle
      }
      el.style.width = `${Math.ceil(high)}px`
    }
    const observer = new ResizeObserver(() => {
      if (room.clientWidth !== measured) fit()
    })
    observer.observe(room)
    document.fonts.ready.then(fit)
    return () => {
      observer.disconnect()
      el.style.width = ''
      el.style.removeProperty('transition')
    }
  }, [hug])

  // The outline follows the text, so it is drawn once the card has been laid out.
  useEffect(() => {
    const el = ref.current!
    const observer = new ResizeObserver(() => {
      setSize({ w: el.offsetWidth, h: el.offsetHeight })
      onResize?.(el.offsetWidth, el.offsetHeight)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [onResize])

  const outline = size.w ? cardPiece(size.w, size.h, knob, roadSide, tabAt) : ''

  return (
    <div ref={ref} style={style} className={`relative shrink-0 ${tone.text} ${className}`}>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-full w-full overflow-visible drop-shadow-[0_10px_10px_rgba(27,39,51,0.2)]"
      >
        <path d={outline} transform="translate(0 5)" className={tone.edge} />
        <path d={outline} className={`stroke-ice ${tone.face}`} strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <div className="relative">{children}</div>
    </div>
  )
}
