# vitepress-theme-penx

Penx — VitePress **2.0.0-alpha.21** 默认主题扩展：布局模式、侧栏折叠、主题色、Infographic、自动侧栏等。

仓库：[github.com/nicepoem/vitepress-theme-penx](https://github.com/nicepoem/vitepress-theme-penx)

> 不发布到 npmjs。请用 GitHub git 依赖安装。

## 安装

请钉 **GitHub tag**（不要用相对路径 `link:` / `file:`，也不要长期跟 `main`）。**Penx tag 与 VitePress 必须成对安装。**

```bash
pnpm add -D vitepress@2.0.0-alpha.21 vue@3.5.47
pnpm add -D github:nicepoem/vitepress-theme-penx#v0.2.3
```

### 兼容矩阵

| Penx | VitePress（peer） | 安装 |
| --- | --- | --- |
| 0.2.3 | 2.0.0-alpha.21 | `github:nicepoem/vitepress-theme-penx#v0.2.3` |
| 0.2.2 | 2.0.0-alpha.21 | `github:nicepoem/vitepress-theme-penx#v0.2.2` |
| 0.2.1 | 2.0.0-alpha.21 | `github:nicepoem/vitepress-theme-penx#v0.2.1` |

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

可用 `penxSidebar` 覆盖自动侧栏策略（见 `vitepress-plugin-sidebar-resolve`）。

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

### 私密文章 / 登录页

参考 Teek：静态站前端门禁（**防君子不防小人**）。开启后，`private: true` 的文章在未登录时显示登录页并隐藏正文。

```ts
export default definePenxConfig({
  themeConfig: {
    penxPrivate: {
      enabled: true,
      expire: '1d',
      autoExcludeSearch: true,
      showLogout: true,
      noscriptRedirect: 'https://example.com/',
      pages: [{ username: 'penx', password: 'penx' }],
      realm: {
        guide: [{ username: 'guide', password: 'guide' }],
      },
    },
  },
})
```

`definePenxConfig` 会为私密页自动处理：`search: false`（可 frontmatter 覆盖）以及 `noscriptRedirect` 注入。

文章 frontmatter：

```md
---
private: true
username: penx
password: penx
# 或 realm: guide / privateRealm: guide
# 或 loginInfo: [{ username: 'a', password: 'b' }]
---
```

独立登录页预览可挂载全局组件：

```md
<PenxLoginPage />
```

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
      copyright: 'Copyright © 2026',
      icp: { text: '京ICP备xxxxxxxx号', link: 'https://beian.miit.gov.cn/' },
      police: { text: '京公网安备xxxxxxxx号', link: 'https://beian.mps.gov.cn/' },
      startDate: '2026-03-15',
      badges: [/* shields.io 徽章 */],
    },
  },
})
```

单页关闭：`footer: false`。

## 本仓库开发（monorepo）

主题在 `packages/vitepress-theme-penx`，根 `package.json` 通过 `workspace:*` 引用；内容在 `docs/`（`srcDir`）：

```bash
pnpm install
pnpm --filter vitepress-theme-penx build   # 生成 dist/config
pnpm docs:dev
```

本地临时联调可用 `pnpm link`，不要写进消费项目的长期 `package.json`。

## 版本对齐与发版（维护者）

| 情况 | Penx 版本 |
| --- | --- |
| 只跟进 VP alpha，主题 API 不变 | **patch**（改 peer + 回归） |
| 主题功能 / 破坏性改动 | **minor**（`0.y` 阶段） |
| VP 正式 `2.0.0` | Penx `2.0.0`，peer 改为 `^2.0.0` |

跟进官方时：改精确 peer → 回归（首页 / 侧栏 / 布局 / 主题色 / 搜索 / 私密 / build）→ `pnpm build` → 升版本 → 同步主题仓 → 打 `vX.Y.Z` → 更新兼容矩阵 → 消费方成对升级。

完整清单与「明确不做」见模板仓文档：[版本对齐与发版](https://github.com/nicepoem/vitpress-theme-penx-template/blob/main/docs/theme/13.versioning.md)。

## License

MIT
