import ReadingTools from './ReadingTools.vue'
import { defineComponent, h, onMounted, watch } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import SidebarCollapse from './SidebarCollapse.vue'
import BackToTop from './BackToTop.vue'
import ThemeEnhance from './theme-enhance/ThemeEnhance.vue'
import DocTopBar from './breadcrumb/DocTopBar.vue'
import SiteFooter from './footer/SiteFooter.vue'
import type { PenxThemeConfig } from './breadcrumb/types'
import { disableTitleTooltips } from './disableTitleTooltips'

/** 自定义 Layout：滚动条 + 侧栏折叠 + 返回顶部 + 顶栏 + 主题增强 + 增强页脚 */
export const Layout = defineComponent({
  name: 'ThemeLayout',
  setup(_, { slots }) {
    const { theme, page } = useData<PenxThemeConfig>()

    onMounted(disableTitleTooltips)
    watch(page, disableTitleTooltips, { flush: 'post' })

    return () => {
      const features = theme.value.penx
      return h(DefaultTheme.Layout, {
        class: { 'penx-scrollbars': features?.customScrollbar !== false },
      }, {
        // 保留默认主题的所有插槽。同名插槽先显示 Penx 组件，再显示站点内容。
        ...slots,
        'layout-top': () => [
          features?.sidebarCollapse !== false && h(SidebarCollapse),
          features?.backToTop !== false && h(BackToTop),
          slots['layout-top']?.(),
        ],
        'nav-bar-content-after': () => [
          features?.themeEnhance !== false && h(ThemeEnhance),
          slots['nav-bar-content-after']?.(),
        ],
        'doc-after': () => [
          h(ReadingTools, { key: page.value.relativePath }),
          slots['doc-after']?.(),
        ],
        'doc-before': () => [h(DocTopBar), slots['doc-before']?.()],
        'layout-bottom': () => [h(SiteFooter), slots['layout-bottom']?.()],
      })
    }
  },
})
