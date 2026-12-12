import { ref } from 'vue'

export type BookThemeId = 'acid' | 'mesh' | 'wabi'

const STORAGE_KEY = 'allen-book-theme'

export const BOOK_THEMES: Array<{
  id: BookThemeId
  short: string
  label: string
  dot: string
}> = [
  { id: 'acid', short: '01 酸性', label: '01 酸性金属 · 瞬态交互', dot: '#D4FF00' },
  { id: 'mesh', short: '02 弥散', label: '02 弥散光影 · 迷幻玻璃', dot: '#38BDF8' },
  { id: 'wabi', short: '03 侘寂', label: '03 东方侘寂 · 纸本策展', dot: '#9E5A3C' }
]

const currentTheme = ref<BookThemeId>('acid')
const currentMeshPreset = ref<number>(0)

function applyDomTheme(theme: BookThemeId) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.setAttribute('data-book-theme', theme)
  if (theme === 'wabi') {
    root.classList.remove('dark')
  } else {
    root.classList.add('dark')
  }
}

export function useBookTheme() {
  const setTheme = (theme: BookThemeId) => {
    currentTheme.value = theme
    applyDomTheme(theme)
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, theme)
      } catch {
        // Ignore storage access errors in restricted contexts
      }
    }
  }

  const initTheme = () => {
    if (typeof window === 'undefined') return
    let saved: string | null = null
    try {
      saved = window.localStorage.getItem(STORAGE_KEY)
    } catch {
      saved = null
    }
    const valid: BookThemeId =
      saved === 'acid' || saved === 'mesh' || saved === 'wabi' ? saved : 'acid'
    currentTheme.value = valid
    applyDomTheme(valid)
  }

  const setMeshPreset = (idx: number) => {
    currentMeshPreset.value = idx
  }

  return {
    currentTheme,
    currentMeshPreset,
    setTheme,
    initTheme,
    setMeshPreset
  }
}
