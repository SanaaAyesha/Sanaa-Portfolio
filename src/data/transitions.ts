import type { PuzzleDefinition } from '../utils/puzzleGeometry'

/**
 * One entry per boundary, top to bottom: `transitions[i]` joins section i to
 * section i+1. Every joint is the same knob shape (only its size, position and up/down direction differ), plus its own gap, timing and snap feel.
 */
export interface TransitionDef {
  from: string
  to: string
  puzzle: PuzzleDefinition
  /**
   * Phase boundaries, as fractions of this transition's scroll distance:
   *   0 → pan      the camera moves up with the current piece, revealing its
   *                edge, the empty gap and the waiting next piece
   *   pan → rise   the next piece travels up on its own and slows down
   *   rise → align it straightens and creeps close enough for the magnet
   *   align        the magnet snaps it in (a short tween, see `snap`)
   *   carry → 1    the locked pair moves up together until the new piece fills the screen
   * Keep `align` late (≥ 0.84): the snap should only happen near alignment.
   */
  timing: { pan: number; rise: number; align: number; carry: number }
  /** How the piece arrives misaligned: x offset in desktop px, rotation in degrees. */
  entry: { x: number; rotate: number }
  /** Snap: duration in seconds, impact depth in px (how far the pieces press in before settling). */
  snap: { duration: number; overshoot: number }
}

export const TRANSITIONS: TransitionDef[] = [
  {
    from: 'hero',
    to: 'projects',
    puzzle: { shape: 'large-center-tab', position: 0.28, size: 360, depth: 116, gap: 170 },
    timing: { pan: 0.16, rise: 0.64, align: 0.87, carry: 0.91 },
    entry: { x: 36, rotate: 0.3 },
    snap: { duration: 0.9, overshoot: 10 },
  },
  {
    from: 'projects',
    to: 'timeline',
    puzzle: { shape: 'reverse-tab', position: 0.7, size: 260, depth: 84, gap: 130 },
    timing: { pan: 0.18, rise: 0.62, align: 0.86, carry: 0.9 },
    entry: { x: 28, rotate: 0.4 },
    snap: { duration: 0.85, overshoot: 9 },
  },
  {
    from: 'timeline',
    to: 'testimonials',
    puzzle: { shape: 'reverse-tab', position: 0.3, size: 260, depth: 84, gap: 120 },
    timing: { pan: 0.18, rise: 0.62, align: 0.86, carry: 0.9 },
    entry: { x: 24, rotate: 0.4 },
    snap: { duration: 0.85, overshoot: 9 },
  },
  {
    from: 'testimonials',
    to: 'about',
    // Testimonials carries the tab, pointing down into About, over the "me" of "A little about me.".
    puzzle: { shape: 'large-center-tab', position: 0.23, size: 260, depth: 84, gap: 120 },
    timing: { pan: 0.18, rise: 0.62, align: 0.86, carry: 0.9 },
    entry: { x: -24, rotate: -0.4 },
    snap: { duration: 0.85, overshoot: 9 },
  },
  {
    from: 'about',
    to: 'contact',
    // About carries the tab, pointing down into Contact.
    puzzle: { shape: 'large-center-tab', position: 0.5, size: 280, depth: 90, gap: 110 },
    timing: { pan: 0.18, rise: 0.62, align: 0.85, carry: 0.89 },
    entry: { x: -20, rotate: -0.5 },
    snap: { duration: 0.8, overshoot: 8 },
  },
]
