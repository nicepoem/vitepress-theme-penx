import { reactive, watch } from 'vue'
import {
  DEFAULT_STATE,
  STORAGE_KEY,
  type LayoutMode,
  type ThemeColorId,
  type ThemeEnhanceState,
} from './types'

function readStorage(): ThemeEnhanceState {
  if (typeof window === 'undefined')
    return { ...DEFAULT_STATE }

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw)
      return { ...DEFAULT_STATE }
    const parsed = JSON.parse(raw) as Partial<ThemeEnhanceState>
    return {
      ...DEFAULT_STATE,
      layoutMode: parsed.layoutMode ?? DEFAULT_STATE.layoutMode,
      themeColor: parsed.themeColor ?? DEFAULT_STATE.themeColor,
      themeSpread: parsed.themeSpread ?? DEFAULT_STATE.themeSpread,
    }
  }
  catch {
    return { ...DEFAULT_STATE }
  }
}

function persist(state: ThemeEnhanceState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }
  catch {
    // ignore
  }
}

function applyDom(state: ThemeEnhanceState) {
  if (typeof document === 'undefined')
    return

  const root = document.documentElement
  root.setAttribute('layout-mode', state.layoutMode)
  root.setAttribute('layout-mode-animated', 'true')
  root.setAttribute('theme-color', state.themeColor)
  root.setAttribute('data-theme-spread', state.themeSpread ? 'true' : 'false')
  root.removeAttribute('data-spotlight')
  root.removeAttribute('data-spotlight-style')

  root.style.removeProperty('--vp-teek-page-max-width')
  root.style.removeProperty('--vp-teek-doc-max-width')
  root.style.removeProperty('--vp-teek-full-width-max-width')
}

export function createThemeEnhanceStore() {
  const state = reactive<ThemeEnhanceState>(readStorage())

  applyDom(state)

  watch(
    state,
    (value) => {
      applyDom(value)
      persist(value)
    },
    { deep: true },
  )

  return {
    state,
    setLayoutMode(mode: LayoutMode) {
      state.layoutMode = mode
    },
    setThemeColor(color: ThemeColorId) {
      state.themeColor = color
    },
    setThemeSpread(value: boolean) {
      state.themeSpread = value
    },
  }
}

export type ThemeEnhanceStore = ReturnType<typeof createThemeEnhanceStore>
