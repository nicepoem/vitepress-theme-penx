import type { App } from 'vue'
import { initComponent } from 'vitepress-infographic-preview/component'
import PenxArchive from './archive/PenxArchive.vue'
import PenxFriends from './friends/PenxFriends.vue'
import PenxTaxonomy from './taxonomy/PenxTaxonomy.vue'
import PenxLoginPage from './private/LoginPage.vue'

/** 注册主题侧客户端插件 / 全局组件 */
export function enhanceApp({ app }: { app: App }) {
  initComponent(app)
  app.component('PenxArchive', PenxArchive)
  app.component('PenxTaxonomy', PenxTaxonomy)
  app.component('PenxFriends', PenxFriends)
  app.component('PenxLoginPage', PenxLoginPage)
}
