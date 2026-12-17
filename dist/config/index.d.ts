import { MarkdownOptions, DefaultTheme, UserConfig as UserConfig$1 } from 'vitepress';
import { SidebarOption } from 'vitepress-plugin-sidebar-resolve';
import { UserConfig } from 'vite';

/** Markdown 能力：行号、公式、Infographic、时间轴、代码组图标、高亮/下划线/上下标、任务列表 */
declare const markdown: MarkdownOptions;

/** VitePress 内置本地搜索（minisearch）默认配置，中文 UI */
declare const search: DefaultTheme.Config['search'];

/** 侧边栏自动生成策略（vitepress-plugin-sidebar-resolve）默认值 */
declare const sidebarOption: SidebarOption;

/**
 * Vite 构建配置
 * - 按目录自动生成侧边栏
 * - 代码组图标（vitepress-plugin-group-icons）
 */
declare function createViteConfig(sidebarOption?: SidebarOption): UserConfig;
/** 默认 vite 配置（使用内置 sidebarOption） */
declare const vite: UserConfig;

type PenxConfig = UserConfig$1 & {
    /** 覆盖自动侧栏策略（传入 vitepress-plugin-sidebar-resolve） */
    penxSidebar?: SidebarOption;
};
/**
 * Penx 站点配置封装
 * - 内置 markdown / vite（侧栏、group-icons）
 * - 默认启用 VitePress 本地搜索（中文文案）；可用 themeConfig.search 覆盖
 * - 站点可覆盖任意 UserConfig 字段
 */
declare function definePenxConfig(config?: PenxConfig): UserConfig$1;

export { createViteConfig, definePenxConfig, markdown, search, sidebarOption, vite };
export type { PenxConfig };
