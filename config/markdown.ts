import type { MarkdownOptions } from 'vitepress'
import markdownItIns from 'markdown-it-ins'
import markdownItMark from 'markdown-it-mark'
import markdownItSub from 'markdown-it-sub'
import markdownItSup from 'markdown-it-sup'
import { groupIconMdPlugin } from 'vitepress-plugin-group-icons'
import { penxTimelinePlugin } from './timeline.ts'

// 复用已解析的 Markdown，避免在浏览器读取整篇 DOM 和重复计算。
function countWords(text: string): number {
  return text.match(/\p{Script=Han}|[a-zA-Z0-9]+(?:['’][a-zA-Z0-9]+)*/gu)?.length ?? 0
}

/** 站点仅覆盖指定的选项。保留 VitePress 原有的 false 关闭语义。 */
export function createMarkdownOptions(options: MarkdownOptions = {}): MarkdownOptions {
  const { tasklist, codeCopyButton, container, config, ...rest } = options
  return {
    lineNumbers: true,
    math: true,
    ...rest,
    // VitePress 2 已内置任务列表，重复注册插件会生成多组复选框。
    tasklist: tasklist === false ? false : {
      containerClass: 'task-list',
      ...(typeof tasklist === 'object' ? tasklist : {}),
    },
    codeCopyButton: {
      tooltipText: '复制代码',
      copiedText: '已复制',
      ...codeCopyButton,
    },
    container: container === false ? false : {
      infoLabel: '信息',
      tipLabel: '提示',
      warningLabel: '警告',
      dangerLabel: '危险',
      detailsLabel: '详情',
      noteLabel: '注意',
      importantLabel: '重要',
      cautionLabel: '小心',
      ...(typeof container === 'object' ? container : {}),
    },

    config(md) {
      md.use(groupIconMdPlugin)
      penxTimelinePlugin(md)
      md.use(markdownItMark)
      md.use(markdownItIns)
      md.use(markdownItSub)
      md.use(markdownItSup)
      md.core.ruler.push('penx-word-count', (state) => {
        const fm = state.env?.frontmatter
        if (state.inlineMode || !fm || fm.layout === 'home' || fm.layout === 'page'
          || fm.article === false)
          return
        let total = 0
        let summary = ''
        let paragraph = false
        // 统计标题、正文、链接文字和行内代码，排除代码块、组件与行号。
        for (const token of state.tokens) {
          if (token.type === 'paragraph_open') paragraph = true
          if (token.type === 'paragraph_close') paragraph = false
          if (token.type !== 'inline' || !token.children)
            continue
          if (paragraph && !summary.trim())
            summary += token.children.filter(t => ['text', 'code_inline'].includes(t.type))
              .map(t => t.content).join('') + ' '
          for (const child of token.children) {
            if (child.type === 'text' || child.type === 'code_inline')
              total += countWords(child.content)
          }
        }
        if (fm.articleMeta !== false) fm.penxWordCount = total
        if (!fm.description && summary.trim())
          fm.description = Array.from(summary.trim().replace(/\s+/g, ' ')).slice(0, 140).join('')
      })

      // 兼容站点展开导出的 markdown 预设，避免再次执行同一组插件。
      if (config && config !== markdown.config)
        return config(md)
    },
  }
}

export const markdown: MarkdownOptions = createMarkdownOptions()
