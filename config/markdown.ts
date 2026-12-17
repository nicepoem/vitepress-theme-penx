import type { MarkdownOptions } from 'vitepress'
import markdownItIns from 'markdown-it-ins'
import markdownItMark from 'markdown-it-mark'
import markdownItSub from 'markdown-it-sub'
import markdownItSup from 'markdown-it-sup'
import markdownItTaskCheckbox from 'markdown-it-task-checkbox'
import { groupIconMdPlugin } from 'vitepress-plugin-group-icons'
import { vitepressInfographicPreview } from 'vitepress-infographic-preview'
import { penxTimelinePlugin } from './timeline.ts'

/** Markdown 能力：行号、公式、Infographic、时间轴、代码组图标、高亮/下划线/上下标、任务列表 */
export const markdown: MarkdownOptions = {
  lineNumbers: true,
  math: true,
  /** 代码块复制按钮中文文案（写入 button[data-copied]） */
  codeCopyButton: {
    tooltipText: '复制代码',
    copiedText: '已复制',
  },
  /** 自定义容器默认标题（::: info / tip / warning / danger / details） */
  container: {
    infoLabel: '信息',
    tipLabel: '提示',
    warningLabel: '警告',
    dangerLabel: '危险',
    detailsLabel: '详情',
    noteLabel: '注意',
    importantLabel: '重要',
    cautionLabel: '小心',
  },

  config: (md) => {
    md.use(groupIconMdPlugin)
    penxTimelinePlugin(md)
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
