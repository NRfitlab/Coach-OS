import { useCallback, useEffect, useState } from 'react'

export type ThemePref = 'light' | 'dark'

const KEY = 'coachos-theme'
const COLORS = { light: '#f6f6f2', dark: '#0e0f11' } as const

/* Sombre par défaut ; une ancienne valeur « system » retombe sur sombre. */
function read(): ThemePref {
  try {
    return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

function apply(t: ThemePref) {
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[t])
}

export function useTheme() {
  const [pref, setPrefState] = useState<ThemePref>(read)

  useEffect(() => {
    apply(pref)
  }, [pref])

  const setPref = useCallback((p: ThemePref) => {
    try {
      localStorage.setItem(KEY, p)
    } catch {
      /* stockage indisponible : le réglage vaut pour la session */
    }
    setPrefState(p)
  }, [])

  return { pref, setPref }
}