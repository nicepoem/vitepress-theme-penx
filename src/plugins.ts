import { defineAsyncComponent, type App } from 'vue'

/** 注册主题侧客户端插件 / 全局组件 */
export function enhanceApp({ app }: { app: App }) {
  app.component('PenxArchive', defineAsyncComponent(() => import('./archive/PenxArchive.vue')))
  app.component('PenxTaxonomy', defineAsyncComponent(() => import('./taxonomy/PenxTaxonomy.vue')))
  app.component('PenxFriends', defineAsyncComponent(() => import('./friends/PenxFriends.vue')))
}
