import type { MarkdownOptions } from 'vitepress'
import markdownItIns from 'markdown-it-ins'
import markdownItMark from 'markdown-it-mark'
import markdownItSub from 'markdown-it-sub'
import markdownItSup from 'markdown-it-sup'
import markdownItTaskCheckbox from 'markdown-it-task-checkbox'
import { groupIconMdPlugin } from 'vitepress-plugin-group-icons'
import { vitepressInfographicPreview } from 'vitepress-infographic-preview'

/** Markdown 能力：行号、公式、Infographic、代码组图标、高亮/下划线/上下标、任务列表 */
export const markdown: MarkdownOptions = {
  lineNumbers: true,
  math: true,
  config: (md) => {
    md.use(groupIconMdPlugin)
    md.use(markdownItMark)
    md.use(markdownItIns)
    md.use(markdownItSub)
    md.use(markdownItSup)
    md.use(markdownItTaskCheckbox, {
      disabled: true,
      ulClass: 'task-list',
      liClass: 'task-list-item',
    })
    vitepressInfographicPreview(md, {
      showToolbar: false,
    })
  },
}
