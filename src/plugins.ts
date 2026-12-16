import type { App } from 'vue'
import { initComponent } from 'vitepress-infographic-preview/component'

/** 注册主题侧客户端插件 / 全局组件 */
export function enhanceApp({ app }: { app: App }) {
  initComponent(app)
}
