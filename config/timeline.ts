import type MarkdownIt from 'markdown-it'
import container from 'markdown-it-container'

/**
 * Penx 时间轴：::: timeline 标题
 * 不依赖第三方 timeline 包，避免 ESM/CJS 互操作导致插件未注册
 */
export function penxTimelinePlugin(md: MarkdownIt) {
  // container 的声明使用 markdown-it 的 CJS 类型，VitePress 使用其 ESM 类型。
  container(md as unknown as Parameters<typeof container>[0], 'timeline', {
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
