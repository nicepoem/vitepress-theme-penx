import { withMermaid } from 'vitepress-plugin-mermaid'
import type { UserConfig } from 'vitepress'
import type { SidebarOption } from 'vitepress-plugin-sidebar-resolve'
import { markdown as defaultMarkdown } from './markdown.ts'
import { mermaid as defaultMermaid } from './mermaid.ts'
import { search as defaultSearch } from './search.ts'
import { createViteConfig } from './vite.ts'
import { sidebarOption as defaultSidebarOption } from './sidebar.ts'

export type PenxConfig = UserConfig & {
  /** 覆盖自动侧栏策略（传入 vitepress-plugin-sidebar-resolve） */
  penxSidebar?: SidebarOption
}

/**
 * Penx 站点配置封装
 * - 内置 markdown / mermaid / vite（侧栏、group-icons、Mermaid 别名）
 * - 默认启用 VitePress 本地搜索（中文文案）；可用 themeConfig.search 覆盖
 * - 站点可覆盖任意 UserConfig 字段
 */
export function definePenxConfig(config: PenxConfig = {}) {
  const { penxSidebar, markdown, mermaid, vite, themeConfig, ...rest } = config
  const sidebarOption = penxSidebar ?? defaultSidebarOption
  const baseVite = createViteConfig(sidebarOption)

  // rest 放前面，避免站点字段覆盖内置 markdown / vite / search
  return withMermaid({
    ...rest,
    markdown: markdown ?? defaultMarkdown,
    mermaid: mermaid ?? defaultMermaid,
    themeConfig: {
      search: defaultSearch,
      ...themeConfig,
    },
    vite: {
      ...baseVite,
      ...vite,
      resolve: {
        ...baseVite.resolve,
        ...vite?.resolve,
        alias: {
          ...(baseVite.resolve?.alias as Record<string, string> | undefined),
          ...(vite?.resolve?.alias as Record<string, string> | undefined),
        },
      },
      optimizeDeps: {
        ...baseVite.optimizeDeps,
        ...vite?.optimizeDeps,
        include: [
          ...(baseVite.optimizeDeps?.include ?? []),
          ...(vite?.optimizeDeps?.include ?? []),
        ],
      },
      plugins: [
        ...(baseVite.plugins ?? []),
        ...(vite?.plugins ?? []),
      ],
    },
  })
}

export { markdown } from './markdown.ts'
export { mermaid } from './mermaid.ts'
export { search } from './search.ts'
export { sidebarOption } from './sidebar.ts'
export { vite, createViteConfig } from './vite.ts'
