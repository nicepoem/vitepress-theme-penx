export type LayoutMode =
  | 'fullWidth'
  | 'sidebarWidthAdjustableOnly'
  | 'bothWidthAdjustable'
  | 'original'

export type ThemeColorId =
  | 'vp-default'
  | 'vp-green'
  | 'vp-yellow'
  | 'vp-red'
  | 'ep-blue'
  | 'ep-green'
  | 'ep-yellow'
  | 'ep-red'

export interface ThemeEnhanceState {
  layoutMode: LayoutMode
  themeColor: ThemeColorId
  themeSpread: boolean
}

/** 变更默认布局时升版本，避免旧 localStorage 锁死窄版 */
export const STORAGE_KEY = 'vp-theme-enhance-v2'

export const DEFAULT_STATE: ThemeEnhanceState = {
  layoutMode: 'bothWidthAdjustable',
  themeColor: 'vp-default',
  themeSpread: false,
}

export const LAYOUT_MODES: {
  id: LayoutMode
  title: string
  tip: string
}[] = [
  {
    id: 'fullWidth',
    title: '全部展开',
    tip: '页面宽度 100%，侧栏与内容占满屏幕',
  },
  {
    id: 'sidebarWidthAdjustableOnly',
    title: '页面加宽',
    tip: '页面最大宽度 98%，内容区保持相对克制',
  },
  {
    id: 'bothWidthAdjustable',
    title: '双侧加宽',
    tip: '页面 98%、内容 92%，两侧同步加宽',
  },
  {
    id: 'original',
    title: '原始宽度',
    tip: 'VitePress 默认布局宽度',
  },
]

export const THEME_COLOR_OPTIONS: {
  id: ThemeColorId
  label: string
  color: string
}[] = [
  { id: 'vp-default', label: '预设', color: '#3451b2' },
  { id: 'vp-green', label: '绿色', color: '#18794e' },
  { id: 'vp-yellow', label: '黄色', color: '#915930' },
  { id: 'vp-red', label: '红色', color: '#b8272c' },
  { id: 'ep-blue', label: '蓝色', color: '#409eff' },
  { id: 'ep-green', label: '绿色', color: '#67c23a' },
  { id: 'ep-yellow', label: '黄色', color: '#e6a23c' },
  { id: 'ep-red', label: '红色', color: '#f56c6c' },
]
