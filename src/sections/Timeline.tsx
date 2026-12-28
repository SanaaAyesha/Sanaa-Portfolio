import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { JourneyMap } from '../components/JourneyMap'
import { PieceCard } from '../components/PieceCard'
import { RevealLines, SectionContent } from '../components/SectionContent'
import { timeline } from '../data/content'
import { NARROW_ROAD, WIDE_ROAD, type RoadLayout, type RoadStop } from '../data/timelineRoad'
import { useRoadJourney } from '../hooks/useRoadJourney'
import { useViewportWidth } from '../hooks/useViewportWidth'
import { buildPuzzleRoad, knobSocket, type Curve, type Point } from '../utils/puzzleRail'

export function TimelineBackdrop() {
  return <div className="absolute inset-0 bg-ice" />
}

/** Piece colours, one piece per entry, alternating along the chain. */
const TONES = [
  { face: 'fill-electric', edge: 'fill-royal', text: 'text-navy' },
  { face: 'fill-royal', edge: 'fill-navy-2', text: 'text-ice' },
]
const tone = (i: number) => TONES[i % TONES.length]
/** Tab length as a share of a card's height. */
const KNOB_SHARE = 0.55
/** Longest tab on a desktop card, px. */
const MAX_KNOB = 56

/** Where an entry's box goes inside the map. */
function boxStyle({ size }: RoadLayout, stop: RoadStop): CSSProperties {
  const x = { left: `${(stop.left / size.x) * 100}%`, width: `${(stop.width / size.x) * 100}%` }
  const y = (stop.y / size.y) * 100
  if (stop.place === 'above') return { ...x, bottom: `${100 - y}%` }
  if (stop.place === 'below') return { ...x, top: `${y}%` }
  return { ...x, top: `${y}%`, transform: 'translateY(-50%)' }
}

/** The map: a winding chain of puzzle pieces with the entries pinned along it. */
function RoadMap({ layout }: { layout: RoadLayout }) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height })
    })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  /** Laid-out sizes of the cards: their tabs, and the notches to match, follow their height. */
  const [cards, setCards] = useState<{ w: number; h: number }[]>([])
  const reporters = useMemo(
    () =>
      timeline.items.map((_, i) => (w: number, h: number) => {
        setCards((all) => {
          if (all[i]?.w === w && all[i]?.h === h) return all
          const next = [...all]
          next[i] = { w, h }
          return next
        })
      }),
    [],
  )

  /** Length of the tab on card i, px: in proportion to its height. */
  const cardKnob = (i: number) => Math.min(MAX_KNOB, (cards[i]?.h ?? 100) * KNOB_SHARE)

  // Drawn in real pixels so the thickness and knobs never stretch.
  const road = useMemo(() => {
    const { w, h } = size
    if (!w || !h) return null
    const px = ([x, y]: Point): Point => [(x / layout.size.x) * w, (y / layout.size.y) * h]
    const start = px(layout.start)
    const curves = layout.curves.map(([a, b, c]): Curve => [px(a), px(b), px(c)])
    const stops = layout.stops.map((s) => s.at)
    /** The start, then the end of each curve. */
    const joins = [start, ...curves.map((c) => c[2])]
    const geometry = buildPuzzleRoad(start, curves, stops, layout.widths)
    const { pieces, thickness, edges } = geometry

    // The footprints carry on from where the road has faded away: a gentle
    // curve that leaves the road along its last heading.
    const [, lastControl, end] = curves[curves.length - 1]
    const last = px(layout.trail.to)
    const reach = Math.hypot(last[0] - end[0], last[1] - end[1]) / 2
    const heading = Math.hypot(end[0] - lastControl[0], end[1] - lastControl[1]) || 1
    const bend = end.map((v, k) => v + ((v - lastControl[k]) / heading) * reach)
    const prints = Array.from({ length: layout.trail.steps }, (_, i) => {
      /** 0 at the end of the road, 1 at the last footprint. */
      const t = i / (layout.trail.steps - 1)
      const at = (k: 0 | 1) => (1 - t) ** 2 * end[k] + 2 * (1 - t) * t * bend[k] + t * t * last[k]
      const slope = (k: 0 | 1) => (1 - t) * (bend[k] - end[k]) + t * (last[k] - bend[k])
      return { x: at(0), y: at(1), angle: (Math.atan2(slope(1), slope(0)) * 180) / Math.PI }
    })

    // At each stop a piece has come out of the side of the road: it is the card, which sits square off the road and leans with it.
    const pulls = layout.stops.map((stop, i) => {
      if (stop.place === 'beside') return null
      /** The way the road is heading as it reaches the stop. */
      const [, control, join] = curves[stop.at - 1]
      let heading = Math.atan2(join[1] - control[1], join[0] - control[0])
      if (heading > Math.PI / 2) heading -= Math.PI
      if (heading < -Math.PI / 2) heading += Math.PI
      // Narrower screens squeeze the road into steeper slopes: limit the lean to keep text readable.
      const limit = ((w < 1100 ? 11 : 17) * Math.PI) / 180
      const angle = Math.max(-limit, Math.min(limit, heading))
      const degrees = (radians: number) => (radians * 180) / Math.PI

      const up = stop.place === 'above' ? 1 : -1
      const flatY = (stop.y / layout.size.y) * h
      /** The road's edge on the card's side, where the notch is. */
      const sideIndex = up * edges[i][0].y <= up * edges[i][1].y ? 0 : 1
      const edge = edges[i][sideIndex]
      const slope = Math.atan(Math.tan(edge.slope))
      // The card is lined up on its notch, not on the middle of the road, so its
      // tab sits square across from the U however the road slopes there.
      const length = Math.max(Math.abs(flatY - edge.y), MAX_KNOB * 0.32 + 18)
      const tip: Point = [edge.x + up * length * Math.sin(angle), edge.y - up * length * Math.cos(angle)]
      const originX = edge.x - (stop.left / layout.size.x) * w
      // A card hugging its text is narrower than its box: place it so the pin
      // keeps the same share of the way along it.
      const room = (stop.width / layout.size.x) * w
      const cardWidth = cards[i]?.w ?? room
      // Keep the tab clear of the rounded corners; the card shifts instead, so
      // the tab still lands exactly on the notch.
      const cardHeight = cards[i]?.h ?? 100
      const clearance = Math.min(18, cardHeight / 4) + Math.min(cardKnob(i), thickness[i] * 1.4) / 2 + 4
      const tabAt = Math.max(clearance, Math.min(cardWidth - clearance, (originX / room) * cardWidth))

      // The notch is the socket the card's tab came out of: the same U shape and
      // size. Both are held back where the road is too thin for a bigger one.
      const knob = Math.min(cardKnob(i), thickness[i] * 1.4)
      const notch = knobSocket(knob, up, 0)
      const notchAt = `translate(${edge.x} ${edge.y}) rotate(${degrees(slope)})`
      return {
        /** Animation poses, all for the tab's base point (the card's transform origin). */
        motion: {
          /** Where the tab base sits with no transform applied. */
          anchor: [edge.x, flatY] as Point,
          /** Seated in its notch on the road. */
          dock: { at: [edge.x, edge.y] as Point, rotate: degrees(slope) },
          /** Its resting place beside the road. */
          rest: { at: tip, rotate: degrees(angle) },
          /** Which side of the road the notch is on, -0.5 or 0.5. */
          side: sideIndex ? 0.5 : -0.5,
          /** Which way the notch cuts into the road, in its own frame. */
          into: up as 1 | -1,
          /** Away from the road, as a unit vector. */
          out: [up * Math.sin(slope), -up * Math.cos(slope)] as Point,
        },
        /** Length of the U, shared by the card's tab and the road's notch. */
        knob,
        notch,
        notchAt,
        /** Where the card's tab goes, px from its left edge: straight across from the notch. */
        tabAt,
        /** How far in from the left of its box the card sits, px. */
        inset: originX - tabAt,
        style: {
          transformOrigin: `${originX}px ${up > 0 ? '100%' : '0%'}`,
          transform: `translate(${tip[0] - edge.x}px, ${tip[1] - flatY}px) rotate(${degrees(angle)}deg)`,
        } satisfies CSSProperties,
      }
    })
    return { pieces, joins, prints, pulls, geometry }
  }, [layout, size, cards])

  const wide = layout.stops[0].place !== 'beside'

  // Parts the entrance animation moves.
  const pieceRefs = useRef<(SVGGElement | null)[][]>([])
  const shineRef = useRef<SVGPathElement>(null)
  const glowRefs = useRef<(SVGGElement | null)[]>([])
  const cardRefs = useRef<(HTMLLIElement | null)[]>([])
  const printsRef = useRef<SVGGElement>(null)
  const continuedRef = useRef<HTMLParagraphElement>(null)
  const parts = useMemo(
    () => ({ container: ref, pieces: pieceRefs, shine: shineRef, glows: glowRefs, cards: cardRefs, prints: printsRef, continued: continuedRef }),
    [],
  )
  const motions = useMemo(() => road?.pulls.map((pull) => pull?.motion ?? null) ?? null, [road])
  useRoadJourney(parts, road?.geometry ?? null, motions)
  /** Only the last piece fades, towards the end of the road. */
  const fadeLast = (i: number) => (i === timeline.items.length - 1 ? 'url(#road-fade)' : undefined)

  return (
    <div ref={ref} data-reveal="fade" className="relative mt-[clamp(0.75rem,2vh,2rem)] road-map h-[min(62vh,40rem)] lg:h-[min(60vh,36rem)]">
      <svg aria-hidden="true" width={size.w} height={size.h} className="pointer-events-none absolute inset-0 overflow-visible">
        {road && (
          <>
            <defs>
              <radialGradient
                id="road-fade-gradient"
                gradientUnits="userSpaceOnUse"
                cx={road.joins[road.joins.length - 1][0]}
                cy={road.joins[road.joins.length - 1][1]}
                r={layout.fade}
              >
                {/* Several stops ease the road out, so there is no visible start to the fade. */}
                <stop offset="0.04" stopColor="#000" />
                <stop offset="0.25" stopColor="#2b2b2b" />
                <stop offset="0.45" stopColor="#6e6e6e" />
                <stop offset="0.65" stopColor="#b0b0b0" />
                <stop offset="0.83" stopColor="#e4e4e4" />
                <stop offset="1" stopColor="#fff" />
              </radialGradient>
              <mask id="road-fade" maskUnits="userSpaceOnUse" x={-size.w} y={-size.h} width={size.w * 3} height={size.h * 3}>
                <rect x={-size.w} y={-size.h} width={size.w * 3} height={size.h * 3} fill="url(#road-fade-gradient)" />
              </mask>
            </defs>
            {/* Cuts the missing edge pieces out of the road. */}
            <mask id="road-notches" maskUnits="userSpaceOnUse" x={-size.w} y={-size.h} width={size.w * 3} height={size.h * 3}>
              <rect x={-size.w} y={-size.h} width={size.w * 3} height={size.h * 3} fill="#fff" />
              {road.pulls.map((pull, i) => pull && <path key={i} d={pull.notch} transform={pull.notchAt} fill="#000" />)}
            </mask>
            {/* The side edge is cut by the same U, lined up with the edge itself, so a
                notch on the road's lower side leaves a clean U and no extra gap below it. */}
            <mask id="road-notches-edge" maskUnits="userSpaceOnUse" x={-size.w} y={-size.h} width={size.w * 3} height={size.h * 3}>
              <rect x={-size.w} y={-size.h} width={size.w * 3} height={size.h * 3} fill="#fff" />
              {road.pulls.map(
                (pull, i) =>
                  pull &&
                  (pull.motion.into > 0 ? (
                    <path key={i} d={pull.notch} transform={pull.notchAt} fill="#000" />
                  ) : (
                    <g key={i} fill="#000">
                      {/* Through the face's U, and the same U where it shows in the edge below. */}
                      <path d={knobSocket(pull.knob, -1, 0)} transform={pull.notchAt} />
                      <path d={knobSocket(pull.knob, -1, 1)} transform={`translate(0 7) ${pull.notchAt}`} />
                    </g>
                  )),
              )}
            </mask>
            <g>
            {/* Each piece's side edge, giving it thickness. The notches are cut clean
                through it, so no edge shows inside them. */}
            <g mask="url(#road-notches-edge)">
              <g transform="translate(0 7)">
                {road.pieces.map((d, i) => (
                  <g key={i} mask={fadeLast(i)} ref={(el) => void ((pieceRefs.current[i] ??= [])[0] = el)}>
                    <path d={d} className={tone(i).edge} />
                  </g>
                ))}
              </g>
            </g>
            <g mask="url(#road-notches)">
              {road.pieces.map((d, i) => (
                <g key={i} mask={fadeLast(i)} ref={(el) => void ((pieceRefs.current[i] ??= [])[1] = el)}>
                  <path d={d} className={`stroke-ice ${tone(i).face}`} strokeWidth="3" strokeLinejoin="round" />
                </g>
              ))}
            </g>
            {/* Light travelling along the road. */}
            <path
              ref={shineRef}
              d={road.geometry.centre}
              fill="none"
              stroke="#fff"
              strokeOpacity="0.32"
              strokeWidth={wide ? 14 : 7}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="0.08 2"
              strokeDashoffset={0.1}
              className="blur-[3px]"
            />
            {/* Each notch's rim, lit as its piece arrives and locks in. */}
            {road.pulls.map(
              (pull, i) =>
                pull && (
                  <g key={i} ref={(el) => void (glowRefs.current[i] = el)} transform={pull.notchAt} opacity={0}>
                    <path d={knobSocket(pull.knob, pull.motion.into, 0)} fill="none" className="stroke-ice blur-[4px]" strokeWidth="7" />
                    <path d={knobSocket(pull.knob, pull.motion.into, 0)} fill="none" className="stroke-ice" strokeWidth="2" />
                  </g>
                ),
            )}
            </g>
            {/* Footprints carrying on past the road, left and right in turn, darkest by the road and paler as they walk away. */}
            <g ref={printsRef}>
            {road.prints.map((p, i) => (
              <g
                key={i}
                transform={`translate(${p.x} ${p.y}) rotate(${p.angle}) translate(0 ${(i % 2 ? 1 : -1) * (wide ? 8 : 4)}) scale(${wide ? 1.6 : 1})`}
                className="fill-navy"
                opacity={0.3 + (0.5 * (road.prints.length - i)) / road.prints.length}
              >
                <ellipse cx="2.5" rx="4.5" ry="2.8" />
                <ellipse cx="-4.5" rx="2.3" ry="2.2" />
              </g>
            ))}
            </g>
          </>
        )}
      </svg>

      {road && (
        <p
          ref={continuedRef}
          // Held against the right edge, so the larger text never runs off screen.
          className="absolute right-0 -translate-y-full font-display text-sm tracking-[0.1em] whitespace-nowrap text-royal italic sm:text-lg lg:text-[1.15rem] xl:text-[1.4rem]"
          style={{ top: road.prints[road.prints.length - 1].y - (wide ? 70 : 24) }}
        >
          {timeline.continued}
        </p>
      )}

      <ol>
        {timeline.items.map((item, i) => {
          // On narrow screens each card hugs the screen edge furthest from its bend.
          const alignRight = !wide && layout.stops[i].left > 0
          return (
            <li
              key={item.years + item.role}
              ref={(el) => void (cardRefs.current[i] = el)}
              style={{ ...boxStyle(layout, layout.stops[i]), ...road?.pulls[i]?.style }}
              className={`absolute flex ${alignRight ? 'justify-end text-right' : ''}`}
            >
              <PieceCard
                tone={tone(i)}
                knob={road?.pulls[i]?.knob ?? 0}
                roadSide={wide ? (layout.stops[i].place === 'above' ? 'bottom' : 'top') : undefined}
                tabAt={road?.pulls[i]?.tabAt}
                onResize={reporters[i]}
                hug={wide}
                style={wide ? { marginLeft: road?.pulls[i]?.inset } : undefined}
                className="relative z-10 max-w-[calc(100vw-2.5rem)] py-1.5 pr-4 pl-3 lg:px-3 lg:py-2"
              >
                {/* With a logo, the picture sits inside the card down its right side. */}
                <div className={wide && 'logo' in item ? 'flex items-stretch gap-2.5' : undefined}>
                  <div className="min-w-0">
                    <p className="font-mono text-[0.625rem] tracking-[0.06em] uppercase tabular-nums sm:text-[0.6875rem] sm:tracking-[0.14em]">
                      {item.years} · {item.place}
                    </p>
                    <h3 className="mt-0.5 font-display text-[0.95rem] leading-tight font-semibold tracking-[-0.015em] sm:text-[clamp(0.95rem,2.3vh,1.2rem)]">
                      {item.role}
                    </h3>
                    {/* Descriptions need height: hidden on phones so all five entries fit one screen. */}
                    <p className="road-text mt-1 text-[0.75rem] leading-snug xl:text-[0.8125rem]">
                      {item.text}
                    </p>
                  </div>
                  {wide && 'logo' in item && (
                    <img
                      src={item.logo}
                      alt={`${item.place} logo`}
                      style={'logoBg' in item ? { background: item.logoBg } : undefined}
                      className={`shrink-0 self-center rounded-xl bg-[linear-gradient(#e11f27,#b71d22)] object-contain ${'logoPad' in item ? 'size-[5.25rem] p-3' : 'size-[4.5rem]'}`}
                    />
                  )}
                </div>
              </PieceCard>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function Timeline() {
  const width = useViewportWidth()
  const layout = width >= 1024 ? WIDE_ROAD : NARROW_ROAD

  return (
    <SectionContent className="tl-section text-navy">
      {/* Sized by width and height so it always stays on one line. */}
      <RevealLines
        lines={timeline.title}
        className="font-display text-[clamp(1.5rem,min(8.2vw,6.5vh),4.6rem)] leading-[1.1] font-semibold tracking-[-0.02em] whitespace-nowrap"
      />
      {width < 768 ? <JourneyMap /> : <RoadMap layout={layout} />}
    </SectionContent>
  )
}
