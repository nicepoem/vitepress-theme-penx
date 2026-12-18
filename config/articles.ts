import { createContentLoader, type HeadConfig, type PageData, type SiteConfig } from 'vitepress'

function list(value: unknown): string[] {
  return [value].flat().filter((s): s is string => typeof s === 'string' && !!s.trim())
}

function labels(fm: Record<string, unknown>) {
  return [...new Set([...list(fm.tags), ...list(fm.categories ?? fm.category)])]
}

export function searchTerms(fm: Record<string, unknown>) {
  return [...labels(fm), ...list(fm.keywords)].join(' ').replace(/[&<>]/g, ' ')
}

function route(path: string, clean: boolean) {
  return '/' + path.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, clean ? '' : '.html')
}

async function buildIndex(site: SiteConfig) {
  const index = new Map<string, Map<string, string>>()
  const files = site.pages.filter(p => !p.includes('[')).map(p => site.srcDir + '/' + p)
  const posts = await createContentLoader('**/*.md', { includeSrc: true }).load(files)
  for (const { frontmatter: fm, src, url } of posts) {
    if (fm.draft || fm.archive === false || fm.article === false || fm.layout && fm.layout !== 'doc')
      continue
    const title = fm.title || src?.match(/^#\s+(.+)$/m)?.[1]?.trim()
    if (!title) continue
    for (const key of labels(fm)) {
      if (!index.has(key)) index.set(key, new Map())
      index.get(key)!.set(url, title)
    }
  }
  return index
}

export function articleData(hostname?: string) {
  let pages: Set<string> | undefined
  let pending: ReturnType<typeof buildIndex> | undefined
  return {
    invalidate() { pages = undefined; pending = undefined },
    async apply(page: PageData, site: SiteConfig) {
      const fm = page.frontmatter
      if (page.isNotFound || page.relativePath === '404.md') return
      pages ??= new Set(site.pages.map(p => site.rewrites.map[p] || p))
      const dirs = page.relativePath.split('/').slice(0, -1)
      fm.penxIndexes = dirs.map((_, i) => '/' + dirs.slice(0, i + 1).join('/'))
        .filter(dir => pages!.has(dir.slice(1) + '/index.md'))
      const url = route(page.relativePath, !!site.cleanUrls)
      const head: HeadConfig[] = fm.head ??= []
      function meta(property: string, content?: string) {
        if (content && !head.some(([, attrs]) => attrs?.property === property))
          head.push(['meta', { property, content }])
      }
      meta('og:title', page.title || site.site.title)
      meta('og:description', page.description || site.site.description)
      meta('og:type', fm.layout === 'home' ? 'website' : 'article')
      if (hostname) {
        const base = new URL(site.site.base, hostname)
        const href = new URL(url.slice(1), base).href
        if (!head.some(([, attrs]) => attrs?.rel === 'canonical'))
          head.push(['link', { rel: 'canonical', href }])
        meta('og:url', href)
        if (typeof fm.cover === 'string')
          meta('og:image', new URL(fm.cover.replace(/^\//, ''), base).href)
      }
      const keys = labels(fm)
      if (!keys.length || fm.related === false || fm.article === false || fm.layout && fm.layout !== 'doc'
        || site.site.themeConfig.penx?.related === false) return
      const index = await (pending ??= buildIndex(site))
      const scores = new Map<string, { url: string, title: string, score: number }>()
      for (const key of keys) {
        for (const [link, title] of index.get(key) ?? []) {
          if (link === url) continue
          const score = (scores.get(link)?.score ?? 0) + (list(fm.tags).includes(key) ? 3 : 1)
          scores.set(link, { url: link, title, score })
        }
      }
      fm.penxRelated = [...scores.values()].sort((a, b) => b.score - a.score || a.url.localeCompare(b.url))
        .slice(0, 3).map(({ url, title }) => ({ url, title }))
    },
  }
}
