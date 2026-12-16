import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { Layout } from './layout'
import { enhanceApp } from './plugins'
import 'vitepress-infographic-preview/dist/index.css'
import 'virtual:group-icons.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp,
} satisfies Theme
