/** While locked, the section-stepping scroll system ignores wheel, swipe and key input. */
let locks = 0

export const isScrollLocked = () => locks > 0

/** Returns the matching release; calling it twice is harmless. */
export function lockScroll() {
  locks++
  let held = true
  return () => {
    if (!held) return
    held = false
    locks--
  }
}
