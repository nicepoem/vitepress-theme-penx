import { articleData } from './articles.ts'
import type { UserConfig } from 'vitepress'
import type { SidebarOption } from 'vitepress-plugin-sidebar-resolve'
import type { PenxThemeConfig } from '../src/breadcrumb/types.ts'
import { createMarkdownOptions } from './markdown.ts'
import { search as defaultSearch } from './search.ts'
import { createViteConfig } from './vite.ts'

type SiteConfig = UserConfig<PenxThemeConfig & Record<string, unknown>>

export type PenxConfig = SiteConfig & {
  /** 覆盖自动侧栏默认选项。设为 false 或手写 themeConfig.sidebar 时停用自动生成。 */
  penxHostname?: string
  penxSidebar?: SidebarOption | false
}

/**
 * Penx 站点配置封装
 * - 内置 markdown / vite（侧栏、group-icons）
 * - 默认启用 VitePress 本地搜索（中文文案）；可用 themeConfig.search 覆盖
 * - 站点可覆盖任意 UserConfig 字段
 */
export function definePenxConfig(config: PenxConfig = {}): SiteConfig {
  const { penxHostname, transformPageData, penxSidebar, markdown, vite, themeConfig, ...rest } = config
  const articles = articleData(penxHostname ?? config.sitemap?.hostname)
  const manualSidebar = themeConfig?.sidebar !== undefined
    || Object.values(config.locales ?? {}).some(locale => locale.themeConfig?.sidebar !== undefined)
  const baseVite = createViteConfig(manualSidebar ? false : penxSidebar)

  return {
    ...rest,
    sitemap: config.sitemap ?? (penxHostname ? { hostname: penxHostname } : undefined),
    async transformPageData(page, ctx) {
      const extra = await transformPageData?.(page, ctx)
      if (extra) Object.assign(page, extra)
      await articles.apply(page, ctx.siteConfig)
    },
    markdown: createMarkdownOptions(markdown),
    themeConfig: {
      search: defaultSearch,
      ...themeConfig,
    },
    vite: {
      ...baseVite,
      ...vite,
      plugins: [
        { name: 'penx:articles', watchChange(id) { if (id.endsWith('.md')) articles.invalidate() } },
        ...(baseVite.plugins ?? []),
        ...(vite?.plugins ?? []),
      ],
    },
  }
}

export type { PenxFeatures, PenxThemeConfig } from '../src/breadcrumb/types.ts'
export { markdown } from './markdown.ts'
export { search } from './search.ts'
export { sidebarOption } from './sidebar.ts'
export { vite, createViteConfig } from './vite.ts'
