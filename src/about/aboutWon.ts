/** Whether the home page's About puzzle is won (solved or skipped): the story section shows only then, on phones. */
let won = false
const listeners = new Set<() => void>()

export const getAboutWon = () => won
export function setAboutWon(next: boolean) {
  if (next === won) return
  won = next
  listeners.forEach((l) => l())
}
export function subscribeAboutWon(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}
