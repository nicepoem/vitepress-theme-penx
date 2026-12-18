import { reactive, watch } from 'vue'
import {
  DEFAULT_STATE,
  LAYOUT_MODES,
  STORAGE_KEY,
  THEME_COLOR_OPTIONS,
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
      layoutMode: LAYOUT_MODES.find(item => item.id === parsed.layoutMode)?.id ?? DEFAULT_STATE.layoutMode,
      themeColor: THEME_COLOR_OPTIONS.find(item => item.id === parsed.themeColor)?.id ?? DEFAULT_STATE.themeColor,
      themeSpread: typeof parsed.themeSpread === 'boolean' ? parsed.themeSpread : DEFAULT_STATE.themeSpread,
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

function applyDom(state: ThemeEnhanceState, animated: boolean) {
  if (typeof document === 'undefined')
    return

  const root = document.documentElement
  root.setAttribute('layout-mode', state.layoutMode)
  if (animated)
    root.setAttribute('layout-mode-animated', 'true')
  else
    root.removeAttribute('layout-mode-animated')
  root.setAttribute('theme-color', state.themeColor)
  root.setAttribute('data-theme-spread', state.themeSpread ? 'true' : 'false')
  root.removeAttribute('data-spotlight')
  root.removeAttribute('data-spotlight-style')

  root.style.removeProperty('--vp-penx-page-max-width')
  root.style.removeProperty('--vp-penx-doc-max-width')
  root.style.removeProperty('--vp-penx-full-width-max-width')
}

export function createThemeEnhanceStore() {
  const state = reactive<ThemeEnhanceState>(readStorage())
  let ready = false

  // 首屏应用 localStorage 时不带动画，避免宽度跳动
  applyDom(state, false)

  watch(
    state,
    (value) => {
      applyDom(value, ready)
      persist(value)
    },
    { deep: true },
  )

  // 下一帧起才允许过渡（用户切换布局 / 主题色）
  if (typeof window !== 'undefined') {
    requestAnimationFrame(() => {
      ready = true
    })
  }

  return {
    state,
    setLayoutMode(mode: LayoutMode) {
      ready = true
      state.layoutMode = mode
    },
    setThemeColor(color: ThemeColorId) {
      ready = true
      state.themeColor = color
    },
    setThemeSpread(value: boolean) {
      ready = true
      state.themeSpread = value
    },
  }
}

export type ThemeEnhanceStore = ReturnType<typeof createThemeEnhanceStore>
