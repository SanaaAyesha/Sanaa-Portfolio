import { useEffect, useState } from 'react'

export type RGB = readonly [number, number, number]
/** Average colour along each edge of a picture, and in a small patch at each corner. */
export interface EdgeColors {
  l: RGB
  r: RGB
  t: RGB
  b: RGB
  tl: RGB
  tr: RGB
  bl: RGB
  br: RGB
  /** Colours along each edge, in order (left to right, or top to bottom), for extending it outward. */
  along: { t: RGB[]; b: RGB[]; l: RGB[]; r: RGB[] }
}

const cache = new Map<string, Promise<EdgeColors | null>>()

function sample(url: string): Promise<EdgeColors | null> {
  let found = cache.get(url)
  if (!found) {
    found = new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        const [w, h] = [64, 36]
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) return resolve(null)
        ctx.drawImage(img, 0, 0, w, h)
        const avg = (x: number, y: number, pw: number, ph: number): RGB => {
          const { data } = ctx.getImageData(x, y, pw, ph)
          let r = 0
          let g = 0
          let b = 0
          for (let i = 0; i < data.length; i += 4) {
            r += data[i]
            g += data[i + 1]
            b += data[i + 2]
          }
          const n = data.length / 4
          return [r / n, g / n, b / n]
        }
        resolve({
          l: avg(0, 0, 3, h),
          r: avg(w - 3, 0, 3, h),
          t: avg(0, 0, w, 2),
          b: avg(0, h - 2, w, 2),
          tl: avg(0, 0, 8, 5),
          tr: avg(w - 8, 0, 8, 5),
          bl: avg(0, h - 5, 8, 5),
          br: avg(w - 8, h - 5, 8, 5),
          along: {
            t: Array.from({ length: 16 }, (_, i) => avg(i * 4, 0, 4, 2)),
            b: Array.from({ length: 16 }, (_, i) => avg(i * 4, h - 2, 4, 2)),
            l: Array.from({ length: 12 }, (_, i) => avg(0, i * 3, 2, 3)),
            r: Array.from({ length: 12 }, (_, i) => avg(w - 2, i * 3, 2, 3)),
          },
        })
      }
      img.onerror = () => resolve(null)
      img.src = url
    })
    cache.set(url, found)
  }
  return found
}

/** Edge colours of each project's cover picture by project id, as they load. */
export function useEdgeColors(covers: { id: string; cover?: string }[]) {
  const [colors, setColors] = useState<Record<string, EdgeColors>>({})
  const key = covers.map((c) => `${c.id}:${c.cover ?? ''}`).join('|')
  useEffect(() => {
    let live = true
    for (const { id, cover } of covers) {
      if (!cover) continue
      sample(cover).then((c) => c && live && setColors((prev) => (prev[id] ? prev : { ...prev, [id]: c })))
    }
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return colors
}
