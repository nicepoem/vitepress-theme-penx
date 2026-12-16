import { computed, onMounted, ref, watch, type Ref } from 'vue'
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

function pad(n: number) {
  return n < 10 ? `0${n}` : String(n)
}

export function formatDate(
  input: string | number | Date | undefined,
  format: PenxArticleMetaOptions['dateFormat'] = 'yyyy-MM-dd',
): string {
  if (input == null || input === '')
    return ''
  const d = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(d.getTime()))
    return String(input)

  const yyyy = d.getFullYear()
  const MM = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const mm = pad(d.getMinutes())
  const ss = pad(d.getSeconds())

  if (format === 'yyyy-MM-dd hh:mm:ss')
    return `${yyyy}-${MM}-${dd} ${hh}:${mm}:${ss}`
  return `${yyyy}-${MM}-${dd}`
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

function countDocWords(): number {
  if (typeof document === 'undefined')
    return 0
  const el = document.querySelector('.vp-doc')
  if (!el)
    return 0
  const text = (el.textContent || '').replace(/\s+/g, '')
  // 中文按字，英文按词近似：非 ASCII 计 1，ASCII 字母串计 1
  const cn = (text.match(/[\u4e00-\u9fff]/g) || []).length
  const en = (text.match(/[a-zA-Z0-9]+/g) || []).length
  return cn + en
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
  const wordCount = ref(0)

  const refreshWords = () => {
    wordCount.value = countDocWords()
  }

  onMounted(() => {
    requestAnimationFrame(refreshWords)
  })

  watch(
    () => page.value.relativePath,
    () => {
      wordCount.value = 0
      requestAnimationFrame(() => requestAnimationFrame(refreshWords))
    },
  )

  const items = computed((): ArticleMetaItem[] => {
    const opts = options.value
    if (!opts.enabled || !opts.showInfo)
      return []

    const list: ArticleMetaItem[] = []
    const author = resolveAuthor(theme.value, frontmatter.value)
    const createDate = resolveCreateDate(frontmatter.value)
    const updateDate = page.value.lastUpdated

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
        label: formatDate(createDate, opts.dateFormat),
        icon: 'date',
      })
    }

    if (opts.showUpdateDate && updateDate) {
      list.push({
        key: 'update',
        label: formatDate(updateDate, opts.dateFormat),
        icon: 'update',
      })
    }

    if (opts.showWordCount && wordCount.value > 0) {
      list.push({
        key: 'words',
        label: `${wordCount.value} 字`,
        icon: 'words',
      })
    }

    if (opts.showReadingTime && wordCount.value > 0) {
      const minutes = Math.max(1, Math.ceil(wordCount.value / opts.wordsPerMinute))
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
