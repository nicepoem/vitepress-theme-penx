import type MarkdownIt from 'markdown-it'
import container from 'markdown-it-container'

/**
 * Penx 时间轴：::: timeline 标题
 * 不依赖第三方 timeline 包，避免 ESM/CJS 互操作导致插件未注册
 */
export function penxTimelinePlugin(md: MarkdownIt) {
  md.use(container, 'timeline', {
    render(tokens, idx) {
      const token = tokens[idx]
      if (token.nesting === 1) {
        const title = token.info.trim().slice('timeline'.length).trim()
        const titleHtml = title ? md.renderInline(title) : ''
        return `<div class="timeline-dot"><span class="timeline-dot-title">${titleHtml}</span>\n`
      }
      return `</div>\n`
    },
  })
}
