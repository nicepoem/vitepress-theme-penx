import type { PageData } from 'vitepress'
import type { PenxPrivateOptions } from '../src/private/types'

type HeadConfig = [string, Record<string, string>, string?]

function isPrivateEnabled(raw: unknown): raw is PenxPrivateOptions {
  return !!raw && raw !== false && typeof raw === 'object'
}

/**
 * 私密页构建期增强：自动 search:false + noscript 跳转。
 * 由 definePenxConfig 调用；也可单独在站点 transformPageData 中使用。
 */
export function applyPenxPrivatePageData(
  pageData: PageData,
  penxPrivate: PenxPrivateOptions | false | undefined,
): void {
  if (pageData.frontmatter.private !== true)
    return
  if (!isPrivateEnabled(penxPrivate))
    return

  if (penxPrivate.autoExcludeSearch !== false && pageData.frontmatter.search === undefined)
    pageData.frontmatter.search = false

  const redirect = penxPrivate.noscriptRedirect?.trim()
  if (!redirect)
    return

  const head = (pageData.frontmatter.head ??= []) as HeadConfig[]
  const already = head.some(
    item => Array.isArray(item) && item[0] === 'noscript' && String(item[2] || '').includes('http-equiv'),
  )
  if (already)
    return

  // 简单转义，避免破坏 HTML 属性
  const safeUrl = redirect.replace(/"/g, '&quot;')
  head.push([
    'noscript',
    {},
    `<meta http-equiv="refresh" content="0; url=${safeUrl}">`,
  ])
}
