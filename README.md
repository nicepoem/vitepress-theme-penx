# vitepress-theme-penx

Penx 基于 VitePress **2.0.0-alpha.21** 默认主题，支持布局切换、侧栏折叠、主题色和自动侧栏等功能。

仓库：[github.com/nicepoem/vitepress-theme-penx](https://github.com/nicepoem/vitepress-theme-penx)

> 不发布到 npmjs。请用 GitHub git 依赖安装。

## 安装

请钉 **GitHub tag**（不要用相对路径 `link:` / `file:`，也不要长期跟 `main`）。**Penx tag 与 VitePress 必须成对安装。**

```bash
pnpm add -D vitepress@2.0.0-alpha.21 vue@3.5.47
pnpm add -D github:nicepoem/vitepress-theme-penx#v0.3.1
```

### 兼容矩阵

| Penx | VitePress（peer） | 安装 |
| --- | --- | --- |
| 0.3.1 | 2.0.0-alpha.21 | `github:nicepoem/vitepress-theme-penx#v0.3.1` |
| 0.3.0 | 2.0.0-alpha.21 | `github:nicepoem/vitepress-theme-penx#v0.3.0` |
| 0.2.3 | 2.0.0-alpha.21 | `github:nicepoem/vitepress-theme-penx#v0.2.3` |

Penx 走独立 semver；`peerDependencies.vitepress` **精确钉死**当前验证过的官方版本（alpha 期间不用 `^`）。升级时两边一起改，不要只升一边。

`vitepress-theme-penx/config` 发布为 **JS**（`dist/config`），避免 Node 在 `node_modules` 内剥 TypeScript 类型失败。主题客户端仍由 Vite 加载 `src`。

公式（`math: true`）依赖 VitePress 对 `markdown-it-mathjax3` 的解析；本包已将其列入依赖，一般无需再装。

## 使用

### 主题

```ts
// .vitepress/theme/index.ts
import Theme from 'vitepress-theme-penx'
import 'vitepress-theme-penx/style.css'

export default {
  extends: Theme,
}
```

### 配置

```ts
// .vitepress/config.ts
import { definePenxConfig } from 'vitepress-theme-penx/config'

export default definePenxConfig({
  title: 'My Docs',
  themeConfig: {
    nav: [/* … */],
    // sidebar 由插件按目录自动注入，一般无需手写
  },
})
```

### 当前源码的功能开关

以下配置适用于模板内嵌的主题源码。已发布的历史标签可能不包含这些选项。所有功能默认开启，可按需关闭。

```ts
export default definePenxConfig({
  penxSidebar: { collapsed: false },
  markdown: { lineNumbers: false },
  themeConfig: {
    penx: {
      mediumZoom: true,
      customScrollbar: true,
      backToTop: true,
      sidebarCollapse: true,
      themeEnhance: true,
    },
  },
})
```

- `mediumZoom` 只在正文含可预览图片时加载。自定义滚动条使用原生滚动和 CSS，外观会随平台变化。
- `penxSidebar` 允许部分覆盖默认策略。设置 `penxSidebar: false` 或手写 `themeConfig.sidebar` 会停用自动生成。示例站通过 `sidebarResolved` 将 examples 目录显示为“示例”。
- `markdown` 只覆盖传入的选项。主题插件运行后再执行站点的 `markdown.config(md)`。任务列表使用 VitePress 内置功能，设置 `markdown.tasklist: false` 即可关闭。
- 自定义布局可向 `Theme.Layout` 传递 VitePress 插槽。对于 `layout-top`、`nav-bar-content-after`、`doc-before` 和 `layout-bottom`，先显示 Penx 自带内容，再显示同名站点插槽。

### 本地搜索

`definePenxConfig` 默认启用 VitePress 内置本地搜索（minisearch），并带中文按钮/弹层文案。无需额外 npm 包。

```ts
export default definePenxConfig({
  themeConfig: {
    // 覆盖默认；改用 Algolia 时：
    // search: { provider: 'algolia', options: { /* DocSearch */ } },
  },
})
```

单页不参与索引：frontmatter 加 `search: false`。

### 面包屑与文章信息

文章页 `doc-before` 顶栏：左侧面包屑（按目录层级，去掉 `01.` / `60.` 序号前缀），右侧作者 / 日期 / 字数 / 阅读时长等。

```ts
export default definePenxConfig({
  lastUpdated: true, // 启用后可显示更新日期
  themeConfig: {
    author: { name: 'nicepoem', link: 'https://github.com/nicepoem' },
    breadcrumb: {
      enabled: true,
      showCurrentName: false,
      separator: '/',
      homeLabel: '首页',
    },
    articleMeta: {
      showAuthor: true,
      showCreateDate: true,
      showUpdateDate: true,
      showWordCount: true,
      showReadingTime: true,
      dateFormat: 'yyyy-MM-dd',
      timeZone: 'Asia/Shanghai',
    },
  },
})
```

页面 frontmatter 示例：

```md
---
author: nicepoem
date: 2026-03-15
---
```

单页关闭面包屑：`breadcrumb: false`；关闭整块文章信息：`articleMeta: false` 或 `article: false`。

主题通过 Markdown 插件在构建时统计标题、正文、链接文字及行内代码。汉字按字计，英文按词计，代码块和行号不计入阅读时长。默认每分钟 300 字，可通过 `articleMeta.wordsPerMinute` 修改。带时区的时间戳按 `articleMeta.timeZone` 显示。

### 归档、标签和分类

卡片链接使用 VitePress 内容加载器生成的 URL。部署到子目录时，传入的站内路径无需手动拼接 `base`。年份、标签和分类分别通过 `?year=2026`、`?tag=Markdown`、`?category=示例` 保存当前筛选，可复制网址或通过浏览器后退恢复。当前分组超过 24 篇时启用分页和本地搜索，支持搜索标题、摘要、标签和分类。切换分组会清空关键词并返回第一页。

### 图片预览

正文（`.vp-doc`）内非链接包裹的图片支持点击放大（[medium-zoom](https://github.com/francoischalifour/medium-zoom)），无需额外配置。

### 时间轴

Markdown 语法（主题内置容器 + 样式）：

```md
::: timeline 2026-03-16
- 事件说明
:::
```

演示页见站点「页面 → 时间轴」。

### 增强页脚

在 `themeConfig.penxFooter` 配置说明、技术徽章、ICP/公安备案与站点运行时长（`startDate`）：

```ts
export default definePenxConfig({
  themeConfig: {
    penxFooter: {
      message: '基于 VitePress',
      links: [{ text: '关于', link: '/page/about' }],
      copyright: 'Copyright © 2026',
      icp: { text: '京ICP备xxxxxxxx号', link: 'https://beian.miit.gov.cn/' },
      police: { text: '京公网安备xxxxxxxx号', link: 'https://beian.mps.gov.cn/' },
      startDate: '2026-03-15',
      badges: [/* shields.io 徽章 */],
    },
  },
})
```

单页可用 `footer: false` 关闭页脚。站内链接请使用 `links`，以便适配子目录和 `cleanUrls`。站点计时在浏览器挂载后开始。

## 本仓库开发（monorepo）

主题在 `packages/vitepress-theme-penx`，根 `package.json` 通过 `workspace:*` 引用；内容在 `docs/`（`srcDir`）：

```bash
pnpm install
pnpm --filter vitepress-theme-penx build   # 生成 dist/config
pnpm test
pnpm docs:dev
```

本地临时联调可用 `pnpm link`，不要写进消费项目的长期 `package.json`。

## 版本对齐与发版（维护者）

| 情况 | Penx 版本 |
| --- | --- |
| 只跟进 VP alpha，主题 API 不变 | **patch**（改 peer + 回归） |
| 主题功能 / 破坏性改动 | **minor**（`0.y` 阶段） |
| VP 正式 `2.0.0` | Penx `2.0.0`，peer 改为 `^2.0.0` |

跟进官方时：改精确 peer → 回归（首页 / 侧栏 / 布局 / 主题色 / 搜索 / build）→ `pnpm build` → 升版本 → 同步主题仓 → 打 `vX.Y.Z` → 更新兼容矩阵 → 消费方成对升级。

发布前在模板根目录运行 `pnpm test` 和 `pnpm docs:build`，确认配置构建产物已同步。

## License

MIT

## 阅读与内容发现

长文章阅读进度保存在当前浏览器。带章节锚点的链接优先定位章节。

在 definePenxConfig 中可按需配置以下选项，合并到已有配置即可。

```ts
{
  // 填写正式站点源地址，子路径由 base 设置
  penxHostname: 'https://docs.example.org',
  themeConfig: {
    breadcrumb: { labels: { examples: '示例' }, showCurrentName: true },
    penx: {
      readingMemory: true,
      related: true,
    },
  },
}
```

配置域名后会生成 sitemap、canonical 和 og:url。文章可用 cover 指定分享图片。手写 description 优先，缺省时自动提取首段正文，最多 140 个字符。

在 Markdown 顶部可设置 breadcrumbTitle 覆盖面包屑末项，或用 readingMemory: false、related: false 分别关闭本页进度记录和文末推荐。推荐按共同标签和分类排序，最多显示三篇。默认本地搜索会索引 tags、categories 和 keywords，可用 keywords 添加同义词。
