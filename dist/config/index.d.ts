import { MarkdownOptions, DefaultTheme, PageData, UserConfig as UserConfig$1 } from 'vitepress';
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

/** 登录凭证 */
interface PenxLoginInfo {
    username: string;
    password: string;
    /** 过期：`1d` / `1h` / 秒数；默认跟全局 */
    expire?: string | number;
    /** 关闭页签后清除登录态 @default false */
    session?: boolean;
    /** once=登录一次；always=每次访问都要登录 @default once */
    strategy?: 'once' | 'always';
}
/** themeConfig.penxPrivate */
interface PenxPrivateOptions {
    /** 是否启用私密文章 @default false */
    enabled?: boolean;
    /** 默认过期时间 @default '1d' */
    expire?: string | number;
    /** 默认是否 session 存储 @default false */
    session?: boolean;
    /**
     * 全局文章级凭证：未单独配置 username/password/realm 的私密文可用
     */
    pages?: PenxLoginInfo[];
    /**
     * 领域级凭证：frontmatter.realm / privateRealm 对应 key
     */
    realm?: Record<string, PenxLoginInfo[]>;
    /** 门禁标题 @default '私密文章' */
    loginTitle?: string;
    /** 门禁副标题（默认空） */
    loginSubtitle?: string;
    /**
     * 私密页未显式写 `search` 时自动设为 `false`
     * @default true
     */
    autoExcludeSearch?: boolean;
    /**
     * 禁用 JS 时跳转的站外 URL。
     * 由 `definePenxConfig` 注入 noscript；请用站外地址，避免循环跳转。
     */
    noscriptRedirect?: string;
    /**
     * 登录成功后是否显示「退出登录」
     * @default true
     */
    showLogout?: boolean;
}

/**
 * 私密页构建期增强：自动 search:false + noscript 跳转。
 * 由 definePenxConfig 调用；也可单独在站点 transformPageData 中使用。
 */
declare function applyPenxPrivatePageData(pageData: PageData, penxPrivate: PenxPrivateOptions | false | undefined): void;

type PenxConfig = UserConfig$1 & {
    /** 覆盖自动侧栏策略（传入 vitepress-plugin-sidebar-resolve） */
    penxSidebar?: SidebarOption;
};
/**
 * Penx 站点配置封装
 * - 内置 markdown / vite（侧栏、group-icons）
 * - 默认启用 VitePress 本地搜索（中文文案）；可用 themeConfig.search 覆盖
 * - 私密页自动 search:false / noscript（见 penxPrivate）
 * - 站点可覆盖任意 UserConfig 字段
 */
declare function definePenxConfig(config?: PenxConfig): UserConfig$1;

export { applyPenxPrivatePageData, createViteConfig, definePenxConfig, markdown, search, sidebarOption, vite };
export type { PenxConfig };
