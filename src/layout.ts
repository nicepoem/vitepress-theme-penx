import { defineComponent, h, nextTick, onMounted, watch } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { onContentUpdated, useRoute } from 'vitepress'
import SidebarCollapse from './SidebarCollapse.vue'
import BackToTop from './BackToTop.vue'
import ThemeEnhance from './theme-enhance/ThemeEnhance.vue'
import DocTopBar from './breadcrumb/DocTopBar.vue'
import SiteFooter from './footer/SiteFooter.vue'
import {
  setupCodeBlockScrollbars,
  setupGlobalScrollbar,
  setupSidebarScrollbar,
} from './customScrollbar'
import { setupDisableTitleTooltips } from './disableTitleTooltips'

/** 自定义 Layout：滚动条 + 侧栏折叠 + 返回顶部 + 顶栏 + 主题增强 + 增强页脚 */
export const Layout = defineComponent({
  name: 'ThemeLayout',
  setup() {
    const route = useRoute()

    const remountDocScrollbars = () => {
      requestAnimationFrame(() => {
        setupSidebarScrollbar()
        setupCodeBlockScrollbars()
      })
    }

    const mountScrollbars = () => {
      setupGlobalScrollbar()
      remountDocScrollbars()
    }

    onMounted(() => {
      requestAnimationFrame(() => {
        mountScrollbars()
        setupDisableTitleTooltips()
      })
    })

    onContentUpdated(() => {
      nextTick(remountDocScrollbars)
    })

    watch(
      () => route.path,
      () => {
        remountDocScrollbars()
      },
    )

    return () =>
      h(DefaultTheme.Layout, null, {
        // https://vitepress.dev/guide/extending-default-theme#layout-slots
        'layout-top': () => [h(SidebarCollapse), h(BackToTop)],
        'nav-bar-content-after': () => h(ThemeEnhance),
        'doc-before': () => h(DocTopBar),
        'layout-bottom': () => h(SiteFooter),
      })
  },
})
