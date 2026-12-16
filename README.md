# vitepress-theme-penx

Penx — VitePress 默认主题扩展：布局模式、侧栏折叠、主题色、Mermaid、Infographic、自动侧栏等。

仓库：[github.com/nicepoem/vitepress-theme-penx](https://github.com/nicepoem/vitepress-theme-penx)

> 不发布到 npmjs。请用 GitHub git 依赖安装。

## 安装

```bash
pnpm add -D vitepress
pnpm add -D github:nicepoem/vitepress-theme-penx#v0.1.0
```

钉具体 tag（如 `v0.1.0`），避免跟随默认分支漂移。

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

## 本仓库开发（monorepo）

主题在 VitPress 单仓的 `packages/vitepress-theme-penx`，演示站 `docs` 通过 `workspace:*` 引用：

```bash
pnpm install
pnpm docs:dev
```

发版：将本包目录同步到本 GitHub 仓根目录并打 tag。

## License

MIT
