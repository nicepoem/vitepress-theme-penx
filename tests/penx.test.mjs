import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { gzipSync } from 'node:zlib'
import { definePenxConfig } from 'vitepress-theme-penx/config'

test('局部覆盖保留 Markdown 默认能力、Vite 别名与手动侧栏', () => {
  const alias = [{ find: /^@app\//, replacement: '/src/' }]
  const plugin = { name: 'user-plugin' }
  const options = definePenxConfig({
    markdown: { lineNumbers: false, container: { tipLabel: '小贴士' } },
    vite: { resolve: { alias }, plugins: [plugin] },
    themeConfig: { sidebar: { '/guide/': [{ text: '指南', link: '/guide/' }] } },
  })
  assert.equal(options.markdown.lineNumbers, false)
  assert.equal(options.markdown.math, true)
  assert.equal(options.markdown.container.tipLabel, '小贴士')
  assert.equal(options.markdown.container.warningLabel, '警告')
  assert.deepEqual(options.vite.resolve.alias, alias)
  assert.equal(options.vite.plugins.at(-1), plugin)
  const automatic = definePenxConfig().vite.plugins
  const manual = definePenxConfig({ penxSidebar: false }).vite.plugins
  assert.equal(automatic.length, manual.length + 1)
  assert.equal(options.vite.plugins.length, manual.length + 1)
})

// 独立的最小站点，不依赖模板使用者是否保留示例文章。
for (const { base, cleanUrls, customScrollbar } of [
  { base: '/', cleanUrls: true, customScrollbar: true },
  { base: '/penx/', cleanUrls: false, customScrollbar: false },
]) {
  const suffix = cleanUrls ? '' : '.html'
  test(`生产构建 ${base}，cleanUrls=${cleanUrls}`, () => {
    const site = join('.vitepress/cache', base === '/' ? 'test-default' : 'test-subpath')
    const dist = join(site, '.vitepress/dist')
    mkdirSync(join(site, '.vitepress/theme'), { recursive: true })
    mkdirSync(join(site, 'docs/.data'), { recursive: true })
    writeFileSync(join(site, 'docs/.data/archive.data.ts'), `
import { createContentLoader } from 'vitepress'
export default createContentLoader('**/*.md', {
  transform: pages => pages.filter(p => p.frontmatter.tags).map(p => ({
    title: p.url, url: p.url, tags: p.frontmatter.tags,
    date: '2026-01-01', dateTime: Date.UTC(2026, 0, 1),
  })),
})
`)
    writeFileSync(join(site, '.vitepress/theme/index.ts'), `
      import Penx from 'vitepress-theme-penx'
      import 'vitepress-theme-penx/style.css'
      import { h } from 'vue'
      export default {
        extends: Penx,
        Layout: () => h(Penx.Layout, null, {
          'doc-before': () => h('div', 'CUSTOM_BEFORE'),
          'doc-after': () => h('div', 'CUSTOM_AFTER'),
        }),
      }
    `)
    writeFileSync(join(site, '.vitepress/config.ts'), `
      import { definePenxConfig } from 'vitepress-theme-penx/config'
      export default definePenxConfig({
        penxHostname: 'https://docs.example.org',
        srcDir: 'docs', base: '${base}', cleanUrls: ${cleanUrls},
        markdown: {
          lineNumbers: false,
          config(md) { md.renderer.rules.strong_open = () => '<strong class="custom">' },
        },
        themeConfig: {
          penx: { customScrollbar: ${customScrollbar} },
          penxFooter: { startDate: '2026-01-01', links: [{ text: '测试', link: '/article' }] },
          ${base === '/' ? '' : "sidebar: { '/': [{ text: '文章', link: '/article' }] },"}
        },
      })
    `)
    writeFileSync(join(site, 'docs/index.md'), `---
layout: home
---
<script setup>
import { data } from './.data/archive.data'
</script>

<PenxArchive :items="data" />
<PenxTaxonomy :items="data" />
`)
    writeFileSync(join(site, 'docs/article.md'), [
      '---', 'date: 2026-01-01', 'tags: [测试]', '---', '# 文章', '', '正文摘要。', '',
      '- [ ] A', '- [x] B', '- [ ] C', '- [ ] D', '',
      '::: timeline 2026', '==高亮== **自定义**', ':::', '',
    ].join('\n'))
    writeFileSync(join(site, 'docs/other.md'), [
      '---', 'tags: [测试]', 'description: 自定义简介', '---', '# 推荐内容', '', '自动摘要不应覆盖手写简介。',
    ].join('\n'))
    writeFileSync(join(site, 'docs/count.md'), [
      '---', 'archive: false', '---', 'hello world '.repeat(350), '',
      '```txt', 'ignored code block', '```',
    ].join('\n'))
    writeFileSync(join(site, 'docs/many.md'), `---
layout: page
archive: false
pageClass: penx-archive-page
---
<script setup>
const items = Array.from({ length: 25 }, (_, index) => ({
  title: '文档 ' + (index + 1),
  date: '2026-01-01',
  dateTime: Date.UTC(2026, 0, 1),
  url: '/article${suffix}#' + index,
  tags: [index === 24 ? '最后一篇' : '前 24 篇'],
}))
</script>

<PenxTaxonomy :items="items" />
`)

    // SSR 遗留的计时器会让 CLI 在打印 build complete 后仍然挂起。
    const result = spawnSync(process.execPath, ['node_modules/vitepress/bin/vitepress.js', 'build', site],
      { encoding: 'utf8', timeout: 60000 })
    assert.equal(result.status, 0, [result.error, result.stderr, result.stdout].join('\n'))
    const read = name => readFileSync(join(dist, name), 'utf8')
    const home = read('index.html')
    const article = read('article.html')
    assert.match(home, /penx-site-footer__runtime/)
    assert.doesNotMatch(home, /本站已运行/)
    assert.equal(home.includes('penx-scrollbars'), customScrollbar)
    assert.equal(home.match(/class="penx-archive__card"/g)?.length, 4)
    const path = base + 'article' + suffix
    const cards = [...home.matchAll(/<a [^>]*class="penx-archive__card"[^>]*>/g)]
    for (const name of ['article', 'other'])
      assert.equal(cards.filter(([tag]) => tag.includes('href="' + base + name + suffix + '"')).length, 2)
    assert.ok(home.split('penx-site-footer__message')[1].includes(`href="${path}"`))
    assert.ok(article.includes('name="description" content="正文摘要。"'))
    assert.ok(article.includes('property="og:title" content="文章"'))
    assert.ok(article.includes('rel="canonical" href="https://docs.example.org' + path + '"'))
    assert.ok(read('sitemap.xml').includes('docs.example.org'))
    assert.ok(read('other.html').includes('name="description" content="自定义简介"'))
    assert.ok(article.includes('class="penx-related"'))
    assert.ok(article.includes('href="' + base + 'other' + suffix + '"'))
    assert.match(article, /VPSidebarItem/)
    assert.match(article, /CUSTOM_BEFORE/)
    assert.match(article, /CUSTOM_AFTER/)
    assert.match(article, /penx-article-meta/)
    assert.match(read('count.html'), />700 字</)
    assert.match(read('count.html'), />3 分钟</)
    const many = read('many.html')
    assert.equal(many.match(/class="penx-archive__card"/g)?.length, 24)
    assert.match(many, /penx-archive__pager/)
    assert.match(many, /penx-archive__search/)
    assert.doesNotMatch(home, /penx-archive__pager|penx-archive__search/)
    assert.equal(article.match(/<input type="checkbox"/g)?.length, 4)
    assert.match(article, /<mark>高亮<\/mark>/)
    assert.match(article, /<strong class="custom">自定义<\/strong>/)
    assert.match(article, /timeline-dot-title/)

    const scripts = [...home.split('</head>')[0].matchAll(/(?:src|href)="([^"]+\.js)"/g)]
    assert.ok(scripts.length)
    const bytes = scripts.reduce((sum, [, url]) =>
      sum + gzipSync(readFileSync(join(dist, url.slice(base.length)))).length, 0)
    assert.ok(bytes < 100000, `首页 JS gzip 体积 ${bytes} 字节，检查是否引入了大依赖`)
  })
}
