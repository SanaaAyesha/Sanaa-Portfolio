/**
 * Makes the pictures harder to save. This is a deterrent only: anything a browser shows can still be
 * captured (screenshots, dev tools, the network tab), so it stops casual copying, not a determined one.
 * - No right-click menu ("Save image as…") and no drag-out of a picture.
 * - Keyboard shortcuts to save the page, view its source or open dev tools are swallowed.
 * - The styles in index.css stop long-press saving on phones and selecting pictures.
 */
export function guardImages() {
  const isPicture = (t: EventTarget | null) =>
    t instanceof Element && Boolean(t.closest('img, picture, svg image, .pb-face, .pb-fill, .pb-board, .pb-frame, .wb-art, .xp-picture'))

  document.addEventListener('contextmenu', (e) => {
    if (isPicture(e.target)) e.preventDefault()
  })
  document.addEventListener('dragstart', (e) => {
    if (isPicture(e.target)) e.preventDefault()
  })
  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase()
    const mod = e.ctrlKey || e.metaKey
    if (
      e.key === 'F12' ||
      (mod && (k === 's' || k === 'u')) ||
      (mod && (e.shiftKey || e.altKey) && (k === 'i' || k === 'j' || k === 'c'))
    )
      e.preventDefault()
  })
}
