import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { Layout } from './layout'
import { enhanceApp } from './plugins'
import { setupMediumZoom } from './mediumZoom'
import 'vitepress-infographic-preview/dist/index.css'
import 'virtual:group-icons.css'

export type {
  PenxPrivateOptions,
  PenxLoginInfo,
  PenxAuthScope,
  PenxAuthTarget,
  PenxAuthRecord,
} from './private/types'
export {
  tryLogin,
  isAuthenticated,
  resolveAuthTargets,
  clearAuth,
  clearAuthTargets,
  parseExpireMs,
} from './private/auth'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp,
  setup() {
    setupMediumZoom()
  },
} satisfies Theme
