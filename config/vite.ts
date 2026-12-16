import { fileURLToPath, URL } from 'node:url'
import type { UserConfig } from 'vite'
import { groupIconVitePlugin } from 'vitepress-plugin-group-icons'
import Sidebar from 'vitepress-plugin-sidebar-resolve'
import type { SidebarOption } from 'vitepress-plugin-sidebar-resolve'
import { sidebarOption as defaultSidebarOption } from './sidebar.ts'

/**
 * Vite 构建配置（官方升级敏感）
 * - Mermaid 自定义组件别名（修复重绘闪烁；上游 #98 未修前勿删）
 * - fastdom 预构建（绕过 mermaid@11 UMD 缺 default export 白屏）
 * - 按目录自动生成侧边栏
 * - 代码组图标（vitepress-plugin-group-icons）
 * https://github.com/emersonbottero/vitepress-plugin-mermaid/issues/98
 */
export function createViteConfig(sidebarOption: SidebarOption = defaultSidebarOption): UserConfig {
  return {
    resolve: {
      alias: {
        'vitepress-plugin-mermaid/Mermaid.vue': fileURLToPath(
          new URL('../src/Mermaid.vue', import.meta.url),
        ),
      },
    },
    optimizeDeps: {
      include: ['fastdom', 'fastdom/extensions/fastdom-promised.js'],
    },
    plugins: [Sidebar(sidebarOption), groupIconVitePlugin()],
  }
}

/** 默认 vite 配置（使用内置 sidebarOption） */
export const vite = createViteConfig()
