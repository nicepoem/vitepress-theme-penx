import { computed, type Ref } from 'vue'
import type { PageData } from 'vitepress'
import {
  defaultArticleMetaOptions,
  type PenxArticleMetaOptions,
  type PenxAuthor,
  type PenxThemeConfig,
} from './types'

export interface ArticleMetaItem {
  key: string
  label: string
  href?: string
  icon: 'author' | 'date' | 'update' | 'words' | 'time'
}

export function formatDate(
  input: string | number | Date | undefined,
  format: PenxArticleMetaOptions['dateFormat'] = 'yyyy-MM-dd',
  timeZone = defaultArticleMetaOptions.timeZone,
): string {
  if (input == null || input === '')
    return ''
  const showTime = format === 'yyyy-MM-dd hh:mm:ss'
  // 手写的无时区日期采用原始日历值，不能按浏览器本地时区解析。
  if (typeof input === 'string') {
    const local = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2})(?::(\d{2}))?)?$/.exec(input)
    if (local)
      return showTime ? `${local[1]} ${local[2] ?? '00:00'}:${local[3] ?? '00'}` : local[1]
  }
  const d = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(d.getTime()))
    return String(input)

  // sv-SE 输出 yyyy-MM-dd HH:mm:ss，时间戳统一按站点时区显示。
  return new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'short',
    timeStyle: showTime ? 'medium' : undefined,
    timeZone,
  }).format(d)
}

function resolveAuthor(
  theme: PenxThemeConfig | undefined,
  frontmatter: Record<string, unknown>,
): PenxAuthor | undefined {
  const raw = frontmatter.author ?? theme?.author
  if (!raw)
    return undefined
  if (typeof raw === 'string')
    return { name: raw }
  if (typeof raw === 'object' && raw && 'name' in raw && typeof (raw as PenxAuthor).name === 'string')
    return raw as PenxAuthor
  return undefined
}

function resolveCreateDate(frontmatter: Record<string, unknown>): string | number | undefined {
  const v = frontmatter.date ?? frontmatter.createTime ?? frontmatter.createDate
  if (typeof v === 'string' || typeof v === 'number')
    return v
  return undefined
}

function normalizeMetaOptions(
  theme: PenxThemeConfig | undefined,
  frontmatter: Record<string, unknown>,
): Required<PenxArticleMetaOptions> & { enabled: boolean } {
  if (frontmatter.article === false || frontmatter.articleMeta === false)
    return { ...defaultArticleMetaOptions, enabled: false }

  const raw = theme?.articleMeta
  if (raw === false)
    return { ...defaultArticleMetaOptions, enabled: false }

  return {
    ...defaultArticleMetaOptions,
    ...(typeof raw === 'object' ? raw : {}),
    enabled: true,
  }
}

export function useArticleMeta(
  page: Ref<PageData>,
  frontmatter: Ref<Record<string, any>>,
  theme: Ref<PenxThemeConfig | undefined>,
) {
  const options = computed(() => normalizeMetaOptions(theme.value, frontmatter.value))

  const items = computed((): ArticleMetaItem[] => {
    const opts = options.value
    if (!opts.enabled || !opts.showInfo)
      return []

    const list: ArticleMetaItem[] = []
    const author = resolveAuthor(theme.value, frontmatter.value)
    const createDate = resolveCreateDate(frontmatter.value)
    const updateDate = page.value.lastUpdated
    const wordCount = frontmatter.value.penxWordCount ?? 0

    if (opts.showAuthor && author?.name) {
      list.push({
        key: 'author',
        label: author.name,
        href: author.link,
        icon: 'author',
      })
    }

    if (opts.showCreateDate && createDate != null) {
      list.push({
        key: 'create',
        label: formatDate(createDate, opts.dateFormat, opts.timeZone),
        icon: 'date',
      })
    }

    if (opts.showUpdateDate && updateDate) {
      list.push({
        key: 'update',
        label: formatDate(updateDate, opts.dateFormat, opts.timeZone),
        icon: 'update',
      })
    }

    if (opts.showWordCount && wordCount > 0) {
      list.push({
        key: 'words',
        label: `${wordCount} 字`,
        icon: 'words',
      })
    }

    if (opts.showReadingTime && wordCount > 0) {
      const speed = opts.wordsPerMinute > 0 ? opts.wordsPerMinute : defaultArticleMetaOptions.wordsPerMinute
      const minutes = Math.max(1, Math.ceil(wordCount / speed))
      list.push({
        key: 'time',
        label: `${minutes} 分钟`,
        icon: 'time',
      })
    }

    return list
  })

  return { options, items }
}
