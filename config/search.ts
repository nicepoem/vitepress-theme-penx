import { searchTerms } from './articles.ts'
import type { DefaultTheme } from 'vitepress'

/** VitePress 内置本地搜索（minisearch）默认配置，中文 UI */
export const search: DefaultTheme.Config['search'] = {
  provider: 'local',
  options: {
    async _render(raw, env, md) {
      const html = await md.renderAsync(raw, env)
      const fm = env.frontmatter ?? {}
      if (fm.search === false) return ''
      const terms = [searchTerms(fm), html.includes('侧边栏') ? '侧栏' : ''].join(' ')
      return html.replace(/<\/h[1-6]>/i, end => end + ' ' + terms + ' ')
    },
    detailedView: true,
    translations: {
      button: {
        buttonText: '搜索',
        buttonAriaLabel: '搜索文档',
      },
      modal: {
        displayDetails: '显示详细列表',
        resetButtonTitle: '清除查询',
        backButtonTitle: '关闭搜索',
        noResultsText: '没有相关结果',
        footer: {
          selectText: '选择',
          selectKeyAriaLabel: '回车',
          navigateText: '切换',
          navigateUpKeyAriaLabel: '上箭头',
          navigateDownKeyAriaLabel: '下箭头',
          closeText: '关闭',
          closeKeyAriaLabel: 'Esc',
        },
      },
    },
  },
}
