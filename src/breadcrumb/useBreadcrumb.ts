import { computed, type Ref } from 'vue'
import { withBase, type PageData } from 'vitepress'
import {
  defaultBreadcrumbOptions,
  type PenxBreadcrumbOptions,
  type PenxThemeConfig,
} from './types'

export interface BreadcrumbItem {
  text: string
  link?: string
}

/** 去掉目录/文件名序号前缀：`01.xxx` / `60.数据库` → `xxx` / `数据库` */
export function stripIndexPrefix(name: string): string {
  return name.replace(/^\d+[.\-_]+/, '')
}

function normalizeOptions(
  theme: PenxThemeConfig | undefined,
  frontmatter: Record<string, unknown>,
): Required<PenxBreadcrumbOptions> & { enabled: boolean } {
  if (frontmatter.breadcrumb === false)
    return { ...defaultBreadcrumbOptions, enabled: false }

  const raw = theme?.breadcrumb
  if (raw === false)
    return { ...defaultBreadcrumbOptions, enabled: false }

  return {
    ...defaultBreadcrumbOptions,
    ...(typeof raw === 'object' ? raw : {}),
  }
}

/**
 * 按 Markdown 所在目录层级生成面包屑。
 * 标题默认取去序号后的目录名；可选显示当前文章标题。
 */
export function useBreadcrumb(
  page: Ref<PageData>,
  frontmatter: Ref<Record<string, any>>,
  theme: Ref<PenxThemeConfig | undefined>,
) {
  const options = computed(() => normalizeOptions(theme.value, frontmatter.value))

  const items = computed((): BreadcrumbItem[] => {
    const opts = options.value
    if (!opts.enabled)
      return []

    const relativePath = page.value.relativePath?.replace(/\\/g, '/') ?? ''
    if (!relativePath || relativePath === 'index.md')
      return []

    const parts = relativePath.split('/').filter(Boolean)
    const fileName = parts.pop()
    if (!fileName)
      return []

    const crumbs: BreadcrumbItem[] = []
    let acc = ''

    for (const part of parts) {
      acc += `/${part}`
      crumbs.push({
        text: stripIndexPrefix(part),
        link: withBase(`${acc}/`),
      })
    }

    if (opts.showCurrentName) {
      const base = fileName.replace(/\.md$/i, '')
      const isIndex = /^index$/i.test(base)
      crumbs.push({
        text: isIndex
          ? (page.value.title || stripIndexPrefix(parts[parts.length - 1] || base))
          : (page.value.title || stripIndexPrefix(base)),
      })
    }

    return crumbs
  })

  return { options, items }
}
