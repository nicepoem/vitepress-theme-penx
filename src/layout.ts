import { defineComponent, h, onMounted, watch } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useRoute } from 'vitepress'
import SidebarCollapse from './SidebarCollapse.vue'
import ThemeEnhance from './theme-enhance/ThemeEnhance.vue'
import { setupGlobalScrollbar, setupSidebarScrollbar } from './customScrollbar'
import { setupDisableTitleTooltips } from './disableTitleTooltips'

/** 自定义 Layout：滚动条 + 侧边栏折叠 + 主题增强（布局/主题色） */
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
        'layout-top': () => h(SidebarCollapse),
        'nav-bar-content-after': () => h(ThemeEnhance),
      })
  },
})
