/** The two colour themes (see themes.css). "classic" is the default; the choice is remembered. */
export type Theme = 'classic' | 'citrus'

const KEY = 'theme'
const listeners = new Set<() => void>()

export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'citrus' ? 'citrus' : 'classic')

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Private browsing: the choice lasts for this visit only.
  }
  listeners.forEach((l) => l())
}

/** Before the first paint, so a returning visitor sees no flash of the other theme. */
export function restoreTheme() {
  try {
    if (localStorage.getItem(KEY) === 'citrus') document.documentElement.dataset.theme = 'citrus'
  } catch {
    // Storage is blocked: stay with the default.
  }
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
