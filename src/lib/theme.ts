export type ThemePreference = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'car-diary-theme'
const listeners = new Set<() => void>()

function loadThemePreference(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (value === 'light' || value === 'dark') return value
  } catch {
    // Storage can be unavailable, then the device setting is used
  }
  return 'system'
}

let current: ThemePreference = loadThemePreference()

export function getThemePreference(): ThemePreference {
  return current
}

export function subscribeThemePreference(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

// Adds or removes the "dark" class on the page according to the chosen preference
function applyTheme() {
  const dark = current === 'dark' || (current === 'system' && systemPrefersDark())
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

export function setThemePreference(preference: ThemePreference) {
  current = preference
  try {
    if (preference === 'system') {
      localStorage.removeItem(STORAGE_KEY)
    } else {
      localStorage.setItem(STORAGE_KEY, preference)
    }
  } catch {
    // The choice just will not be remembered
  }
  applyTheme()
  listeners.forEach((listener) => listener())
}

export function initTheme() {
  applyTheme()

  // While "follow device" is chosen, react when the device switches between light and dark
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (current === 'system') applyTheme()
  })

  // Printing (yearly report) is always light, so the text stays readable on white paper
  window.addEventListener('beforeprint', () => {
    document.documentElement.classList.remove('dark')
  })
  window.addEventListener('afterprint', applyTheme)
}