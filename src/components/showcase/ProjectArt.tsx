/**
 * The project covers, drawn as 1600 × 900 SVG artwork. Each is defined once and
 * referenced by its board card and by the overview.
 *
 * To use a real image instead, set `cover` on the project in data/content.ts.
 */
import type { ReactNode } from 'react'
import type { Project } from '../../data/content'

export const coverId = (projectId: string) => `work-cover-${projectId}`

const ART_W = 1600
const ART_H = 900

const NAVY = '#192B3B'
const BLUE = '#91B2D2'
const DISPLAY = 'Parkinsans, ui-sans-serif, system-ui, sans-serif'

function Pill({ x, y, w, h = 12, fill = NAVY, opacity = 1 }: { x: number; y: number; w: number; h?: number; fill?: string; opacity?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} opacity={opacity} />
}

function Lock({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 24})`} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round">
      <rect x="5" y="11" width="14" height="9" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </g>
  )
}

function PhoneFrame({ transform, children }: { transform: string; children: ReactNode }) {
  return (
    <g transform={transform}>
      <rect x="14" y="30" width="330" height="690" rx="54" fill={NAVY} opacity="0.12" />
      <rect width="330" height="690" rx="54" fill={NAVY} />
      <rect x="10" y="10" width="310" height="670" rx="46" fill="#FBFAF6" />
      <Pill x={115} y={30} w={100} h={14} opacity={0.15} />
      {children}
    </g>
  )
}

function SkinArt() {
  return (
    <>
      <rect width={ART_W} height={ART_H} fill="#EEF3F8" />
      <circle cx="1390" cy="90" r="500" fill={BLUE} opacity="0.45" />
      <circle cx="190" cy="930" r="450" fill="#F3E9DA" />
      <circle cx="800" cy="420" r="170" fill="#fff" opacity="0.7" />

      <PhoneFrame transform="translate(430 95) rotate(-4 165 345)">
        <g fontFamily={DISPLAY} fontWeight="600" fill={NAVY}>
          <Pill x={38} y={86} w={92} opacity={0.25} />
          <text x="38" y="140" fontSize="29">Good morning,</text>
          <text x="38" y="178" fontSize="29">your skin today</text>
          <circle cx="165" cy="338" r="122" fill="#E6EEF6" />
          <circle cx="165" cy="338" r="92" fill="none" stroke={BLUE} strokeWidth="14" strokeLinecap="round" strokeDasharray="440 578" transform="rotate(-90 165 338)" />
          <text x="165" y="361" fontSize="66" textAnchor="middle">82</text>
        </g>
        <rect x="38" y="496" width="118" height="102" rx="24" fill="#F3E9DA" />
        <rect x="174" y="496" width="118" height="102" rx="24" fill="#DDE8F2" />
        <Pill x={105} y={640} w={120} opacity={0.15} />
      </PhoneFrame>

      <PhoneFrame transform="translate(850 135) rotate(4 165 345)">
        <text x="38" y="110" fontFamily={DISPLAY} fontWeight="600" fontSize="29" fill={NAVY}>Morning routine</text>
        {[BLUE, '#F3E9DA', '#DDE8F2', '#E9E3F3'].map((color, i) => (
          <g key={color} transform={`translate(32 ${146 + i * 118})`}>
            <rect width="266" height="100" rx="24" fill="#fff" />
            <rect x="18" y="20" width="60" height="60" rx="16" fill={color} />
            <Pill x={96} y={32} w={104} h={13} opacity={0.3} />
            <Pill x={96} y={58} w={68} h={10} opacity={0.15} />
            <circle cx="232" cy="50" r="15" fill={i < 2 ? BLUE : 'none'} stroke={i < 2 ? BLUE : '#CFD4DA'} strokeWidth="4" />
          </g>
        ))}
        <Pill x={105} y={640} w={120} opacity={0.15} />
      </PhoneFrame>
    </>
  )
}

function DashboardArt() {
  const bars = [42, 68, 55, 80, 62, 90, 74]
  return (
    <>
      <rect width={ART_W} height={ART_H} fill="#E4EAF0" />
      <circle cx="1450" cy="40" r="330" fill={BLUE} opacity="0.3" />
      <circle cx="90" cy="880" r="300" fill="#F3E9DA" />
      <rect x="150" y="130" width="1340" height="690" rx="42" fill={NAVY} opacity="0.1" />
      <rect x="130" y="100" width="1340" height="690" rx="42" fill="#fff" opacity="0.94" />
      <rect x="164" y="134" width="226" height="622" rx="28" fill={NAVY} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Pill key={i} x={200} y={192 + i * 56} w={i === 1 ? 154 : 112} h={15} fill={i === 1 ? BLUE : '#fff'} opacity={i === 1 ? 1 : 0.25} />
      ))}
      {[BLUE, '#DDE8F2', '#F3E9DA'].map((color, i) => (
        <g key={color} transform={`translate(${422 + i * 342} 134)`}>
          <rect width="320" height="160" rx="26" fill={color} />
          <Pill x={32} y={42} w={130} h={15} opacity={0.22} />
          <Pill x={32} y={92} w={190} h={28} opacity={0.32} />
        </g>
      ))}
      <rect x="422" y="320" width="1004" height="326" rx="26" fill="#F4F7FA" />
      {bars.map((value, i) => (
        <rect key={i} x={462 + i * 136} y={620 - value * 3} width="108" height={value * 3} rx="14" fill={i === 5 ? NAVY : BLUE} opacity={i === 5 ? 0.85 : 0.6} />
      ))}
      {[900, 700, 800].map((w, i) => (
        <Pill key={i} x={422} y={678 + i * 30} w={w} h={14} opacity={0.1} />
      ))}
      <g>
        <rect x="1138" y="718" width="332" height="86" rx="43" fill={NAVY} />
        <Lock x={1174} y={740} size={40} color="#F7F6F1" />
        <text x="1228" y="771" fontFamily={DISPLAY} fontWeight="600" fontSize="26" letterSpacing="2" fill="#F7F6F1">
          CONFIDENTIAL
        </text>
      </g>
    </>
  )
}

interface Tone {
  name: string
  from: string
  to: string
  accent: string
  card: string
}

const PEACH: Tone = { name: 'peach', from: '#FCE6D6', to: '#F6C9A8', accent: '#EE8A4F', card: '#FFF4EA' }
const LAVENDER: Tone = { name: 'lavender', from: '#E7E3F5', to: '#C9D6EC', accent: '#9B8FD0', card: '#F3F1FA' }

function AppScreen({ tone: t, x, y, tilt }: { tone: Tone; x: number; y: number; tilt: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt} 165 265)`}>
      <rect x="14" y="26" width="330" height="530" rx="44" fill={NAVY} opacity="0.1" />
      <rect width="330" height="530" rx="44" fill={t.card} />
      <rect x="34" y="34" width="262" height="170" rx="28" fill={t.accent} opacity="0.5" />
      <Pill x={34} y={238} w={180} h={20} opacity={0.3} />
      <Pill x={34} y={278} w={126} h={14} opacity={0.15} />
      {[0, 1].map((row) => (
        <g key={row} transform={`translate(34 ${326 + row * 90})`}>
          <rect width="262" height="72" rx="20" fill="#fff" />
          <circle cx="38" cy="36" r="18" fill={t.accent} opacity="0.75" />
          <Pill x={74} y={22} w={130} h={12} opacity={0.25} />
          <Pill x={74} y={44} w={86} h={9} opacity={0.14} />
        </g>
      ))}
    </g>
  )
}

function ConsumerArt({ tone }: { tone: Tone }) {
  return (
    <>
      <linearGradient id={`work-tone-${tone.name}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={tone.from} />
        <stop offset="1" stopColor={tone.to} />
      </linearGradient>
      <rect width={ART_W} height={ART_H} fill={`url(#work-tone-${tone.name})`} />
      <circle cx="1390" cy="800" r="420" fill={tone.accent} opacity="0.7" />
      <circle cx="190" cy="80" r="260" fill="#fff" opacity="0.45" />
      <AppScreen tone={tone} x={420} y={150} tilt={-5} />
      <AppScreen tone={tone} x={850} y={210} tilt={5} />
    </>
  )
}

/** Stand-in for projects that have no picture yet: its name on a soft backdrop. */
function NamedArt({ name, from, to, accent }: { name: string; from: string; to: string; accent: string }) {
  const id = `work-named-${name.replace(/\W/g, '')}`
  return (
    <>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
      <rect width={ART_W} height={ART_H} fill={`url(#${id})`} />
      <circle cx="1400" cy="120" r="360" fill={accent} opacity="0.55" />
      <circle cx="170" cy="820" r="300" fill="#fff" opacity="0.5" />
      <text x={ART_W / 2} y="500" textAnchor="middle" fontFamily={DISPLAY} fontWeight="600" fontSize="150" fill={NAVY}>
        {name}
      </text>
    </>
  )
}

const DRAWN: Record<string, () => ReactNode> = {
  penstar: () => <NamedArt name="Penstar" from="#E7E3F5" to="#C9D6EC" accent="#9B8FD0" />,
  'bajaj-finserv': () => <NamedArt name="Bajaj Finserv" from="#E4EEF7" to="#BFD4EA" accent={BLUE} />,
  vault: () => <NamedArt name="Vault" from="#F6F0E6" to="#E8DCC8" accent="#D8BF96" />,
  personal: SkinArt,
  confidential: DashboardArt,
  goyolo: () => <ConsumerArt tone={PEACH} />,
  'ctrl-alt-heal': () => <ConsumerArt tone={LAVENDER} />,
}

/** Mount once: the hidden definitions the cards point at. */
export function ProjectArtDefs({ items }: { items: readonly Project[] }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        {items.map(({ id, cover }) => {
          const Art = DRAWN[id]
          return (
            <g key={id} id={coverId(id)}>
              {cover ? (
                // Cropped to fill 16:9, never stretched.
                <image href={cover} width={ART_W} height={ART_H} preserveAspectRatio="xMidYMid slice" />
              ) : Art ? (
                <Art />
              ) : (
                <rect width={ART_W} height={ART_H} fill={BLUE} />
              )}
            </g>
          )
        })}
      </defs>
    </svg>
  )
}
