import type { UserConfig } from 'vite'
import { groupIconVitePlugin } from 'vitepress-plugin-group-icons'
import Sidebar from 'vitepress-plugin-sidebar-resolve'
import type { SidebarOption } from 'vitepress-plugin-sidebar-resolve'
import { sidebarOption as defaultSidebarOption } from './sidebar.ts'

/**
 * Vite 构建配置
 * - 按目录自动生成侧边栏
 * - 代码组图标（vitepress-plugin-group-icons）
 */
export function createViteConfig(sidebarOption: SidebarOption = defaultSidebarOption): UserConfig {
  return {
    plugins: [Sidebar(sidebarOption), groupIconVitePlugin()],
  }
}

/** 默认 vite 配置（使用内置 sidebarOption） */
export const vite = createViteConfig()
