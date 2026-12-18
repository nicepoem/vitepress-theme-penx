# Penx 维护指南

## 开发

主题仓库负责源码、发布包和回归测试。模板仓库只安装已发布的版本，保留真实文章和站点构建测试。请使用 Node.js 22.12+，本地优先使用 24。执行 pnpm install --frozen-lockfile 和 pnpm test。

## 官方更新

每日 UTC 02:17 和手动 Actions 任务读取 npm latest、next。发现候选版本时，使用当前包在独立消费项目中试建。查看 Theme checks 的任务摘要和日志。定时任务没有写仓库或发包权限。

1. 阅读官方变更记录，检查 Node、Vue、Vite 版本要求以及插槽、搜索和侧栏变化。
2. 新建兼容分支，同时更新 package.json 中 vitepress 的 peerDependencies 和 devDependencies。更新锁文件、README 兼容矩阵、安装示例及必要的适配代码。不要放宽到未经测试的 Alpha 版本。
3. 跑 pnpm test。检查自动和手动侧栏、根路径、子路径、主题增强、移动端菜单、搜索、暗色模式。候选试建只测试消费端，不能代替升级后重新类型检查。
4. 修复兼容问题后再合并。新增兼容版本且原 API 不变可发 patch，移除已有支持或改变配置时在 0.x 阶段升 minor，并给出迁移示例。官方大版本不决定 Penx 版本号。

## 发布

1. 检查 npm 上的现有版本和 Git 标签。更新版本、CHANGELOG、README 和 dist/config，执行 pnpm test 并核对 git diff。
2. 合并通过检查的提交，创建与 package.json 一致的 vX.Y.Z 标签。标签工作流会验证 Node 22、24，上传经 Node 24 测试的 tgz。
3. 下载该制品，核对 npm whoami、包名、版本和文件清单。使用 npm publish ./文件名.tgz --dry-run --access public 验证。确认后移除 --dry-run 发布，预览版另加 --tag next。不要将凭据提交到仓库。
4. 核对 npm view vitepress-theme-penx@版本 dist.shasum 与制品 SHA-1。创建 GitHub Release，给模板提交单独的依赖升级变更，验证 pnpm install --frozen-lockfile、pnpm test 和 pnpm docs:build。

## 后续里程碑

- 0.5：先用测试固定目录排序、目录首页、手动配置优先级和子路径链接行为，再替换仅声明支持 1.x 的侧栏插件。保留 penxSidebar 接口。
- 0.5：统一文章元数据和草稿排除规则。验收时同时检查 HTML 文件、归档、搜索、推荐与站点地图。
- 0.6：复用文章数据实现可选博客和知识库首页。默认文档布局及现有插槽保持兼容。
