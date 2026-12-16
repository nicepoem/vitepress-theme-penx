import type { UserConfig } from 'vitepress'
import type { SidebarOption } from 'vitepress-plugin-sidebar-resolve'
import { markdown as defaultMarkdown } from './markdown.ts'
import { search as defaultSearch } from './search.ts'
import { createViteConfig } from './vite.ts'
import { sidebarOption as defaultSidebarOption } from './sidebar.ts'
import { applyPenxPrivatePageData } from './private-page.ts'
import type { PenxPrivateOptions } from '../src/private/types'

export type PenxConfig = UserConfig & {
  /** 覆盖自动侧栏策略（传入 vitepress-plugin-sidebar-resolve） */
  penxSidebar?: SidebarOption
}

/**
 * Penx 站点配置封装
 * - 内置 markdown / vite（侧栏、group-icons）
 * - 默认启用 VitePress 本地搜索（中文文案）；可用 themeConfig.search 覆盖
 * - 私密页自动 search:false / noscript（见 penxPrivate）
 * - 站点可覆盖任意 UserConfig 字段
 */
export function definePenxConfig(config: PenxConfig = {}): UserConfig {
  const { penxSidebar, markdown, vite, themeConfig, transformPageData, ...rest } = config
  const sidebarOption = penxSidebar ?? defaultSidebarOption
  const baseVite = createViteConfig(sidebarOption)
  const penxPrivate = themeConfig?.penxPrivate as PenxPrivateOptions | false | undefined

  // rest 放前面，避免站点字段覆盖内置 markdown / vite / search
  return {
    ...rest,
    markdown: markdown ?? defaultMarkdown,
    themeConfig: {
      search: defaultSearch,
      ...themeConfig,
    },
    transformPageData(pageData, ctx) {
      transformPageData?.(pageData, ctx)
      applyPenxPrivatePageData(pageData, penxPrivate)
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
  }
}

export { markdown } from './markdown.ts'
export { search } from './search.ts'
export { sidebarOption } from './sidebar.ts'
export { vite, createViteConfig } from './vite.ts'
export { applyPenxPrivatePageData } from './private-page.ts'
