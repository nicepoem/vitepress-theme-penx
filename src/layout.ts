import { defineComponent, h, onMounted, watch } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useRoute } from 'vitepress'
import SidebarCollapse from './SidebarCollapse.vue'
import BackToTop from './BackToTop.vue'
import ThemeEnhance from './theme-enhance/ThemeEnhance.vue'
import DocTopBar from './breadcrumb/DocTopBar.vue'
import SiteFooter from './footer/SiteFooter.vue'
import PrivateGate from './private/PrivateGate.vue'
import { setupGlobalScrollbar, setupSidebarScrollbar } from './customScrollbar'
import { setupDisableTitleTooltips } from './disableTitleTooltips'

/** 自定义 Layout：滚动条 + 侧栏折叠 + 返回顶部 + 顶栏 + 主题增强 + 增强页脚 + 私密门禁 */
export const Layout = defineComponent({
  name: 'ThemeLayout',
  setup() {
    const route = useRoute()

    const mountScrollbars = () => {
      setupGlobalScrollbar()
      setupSidebarScrollbar()
    }

    onMounted(() => {
      requestAnimationFrame(() => {
        mountScrollbars()
        setupDisableTitleTooltips()
      })
    })

    watch(
      () => route.path,
      () => {
        requestAnimationFrame(setupSidebarScrollbar)
      },
    )

    return () =>
      h(DefaultTheme.Layout, null, {
        // https://vitepress.dev/guide/extending-default-theme#layout-slots
        'layout-top': () => [h(SidebarCollapse), h(BackToTop), h(PrivateGate)],
        'nav-bar-content-after': () => h(ThemeEnhance),
        'doc-before': () => h(DocTopBar),
        'layout-bottom': () => h(SiteFooter),
      })
  },
})
