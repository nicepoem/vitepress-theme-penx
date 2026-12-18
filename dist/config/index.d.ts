import { DefaultTheme, MarkdownOptions, UserConfig } from 'vitepress';
import { SidebarOption } from 'vitepress-plugin-sidebar-resolve';

/** 友链单项 */
interface PenxFriendLink {
    /** 站点名称 */
    name: string;
    /** 跳转链接 */
    link: string;
    /** 头像 / 图标 URL */
    avatar?: string;
    /** 一句话简介 */
    desc?: string;
}

/** 页脚导航或备案链接 */
interface PenxFooterLink {
    /** 展示文案，如「粤ICP备xxxxxxxx号」 */
    text: string;
    /** 跳转链接，站内页面支持以 / 开头的路径 */
    link?: string;
}
/** shields 风格徽章 */
interface PenxFooterBadge {
    alt: string;
    src: string;
    href?: string;
}
/**
 * Penx 增强页脚（替代默认仅 message/copyright 的 VPFooter）
 * 配置写在 themeConfig.penxFooter
 */
interface PenxFooterOptions {
    /** 总开关 @default true（有配置对象即启用） */
    enabled?: boolean;
    /** 是否仅首页显示增强页脚 @default true */
    homeOnly?: boolean;
    /** 说明文案，支持简易 HTML 字符串 */
    message?: string;
    /** 说明文案后的链接，站内路径无需添加 base */
    links?: PenxFooterLink[];
    /** 版权文案 */
    copyright?: string;
    /** ICP 备案 */
    icp?: PenxFooterLink;
    /** 公安备案 */
    police?: PenxFooterLink;
    /**
     * 站点上线时间，用于计算运行时长
     * 支持 `YYYY-MM-DD` 或可被 Date 解析的字符串
     */
    startDate?: string;
    /** 是否显示运行时长 @default true（有 startDate 时） */
    showRuntime?: boolean;
    /** 底部技术栈等徽章 */
    badges?: PenxFooterBadge[];
}

/** Penx 面包屑配置 */
interface PenxBreadcrumbOptions {
    /** 是否启用面包屑 @default true */
    enabled?: boolean;
    /** 相对目录路径到显示名的映射 */
    labels?: Record<string, string>;
    /** 最后一列是否显示当前文章名 @default false */
    showCurrentName?: boolean;
    /** 分隔符 @default '/' */
    separator?: string;
    /** 首页图标悬停文案 @default '首页' */
    homeLabel?: string;
}
/** 默认作者 */
interface PenxAuthor {
    name: string;
    link?: string;
}
/** 文章页顶栏右侧元信息（作者、日期、字数等） */
interface PenxArticleMetaOptions {
    /** 总开关 @default true */
    showInfo?: boolean;
    /** 是否显示图标 @default true */
    showIcon?: boolean;
    /** 是否显示作者 @default true */
    showAuthor?: boolean;
    /** 是否显示创建日期 @default true */
    showCreateDate?: boolean;
    /** 是否显示更新日期 @default false */
    showUpdateDate?: boolean;
    /** 是否显示字数 @default true */
    showWordCount?: boolean;
    /** 是否显示阅读时长 @default true */
    showReadingTime?: boolean;
    /** 日期格式 @default 'yyyy-MM-dd' */
    dateFormat?: 'yyyy-MM-dd' | 'yyyy-MM-dd hh:mm:ss';
    /** 带时间的日期统一使用站点时区，避免服务端与客户端跨日。 */
    timeZone?: string;
    /** 阅读速度（字/分钟），用于估算时长 @default 300 */
    wordsPerMinute?: number;
}
/** 主题功能默认开启。面包屑和文章信息使用已有的独立配置。 */
interface PenxFeatures {
    related?: boolean;
    readingMemory?: boolean;
    mediumZoom?: boolean;
    customScrollbar?: boolean;
    backToTop?: boolean;
    sidebarCollapse?: boolean;
    themeEnhance?: boolean;
}
/** Penx 扩展的 themeConfig */
type PenxThemeConfig = DefaultTheme.Config & {
    penx?: PenxFeatures;
    breadcrumb?: PenxBreadcrumbOptions | false;
    /** 全局默认作者；可被页面 frontmatter.author 覆盖 */
    author?: PenxAuthor | string;
    /** 文章顶栏元信息 */
    articleMeta?: PenxArticleMetaOptions | false;
    /** 增强页脚（备案、运行时长、徽章等） */
    penxFooter?: PenxFooterOptions | false;
    /** 友情链接列表（友链页 PenxFriends 读取） */
    penxFriends?: PenxFriendLink[];
};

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
declare function createViteConfig(sidebarOption?: SidebarOption | false): NonNullable<UserConfig['vite']>;
/** 默认 vite 配置（使用内置 sidebarOption） */
declare const vite: NonNullable<UserConfig['vite']>;

type SiteConfig = UserConfig<PenxThemeConfig & Record<string, unknown>>;
type PenxConfig = SiteConfig & {
    /** 覆盖自动侧栏默认选项。设为 false 或手写 themeConfig.sidebar 时停用自动生成。 */
    penxHostname?: string;
    penxSidebar?: SidebarOption | false;
};
/**
 * Penx 站点配置封装
 * - 内置 markdown / vite（侧栏、group-icons）
 * - 默认启用 VitePress 本地搜索（中文文案）；可用 themeConfig.search 覆盖
 * - 站点可覆盖任意 UserConfig 字段
 */
declare function definePenxConfig(config?: PenxConfig): SiteConfig;

export { createViteConfig, definePenxConfig, markdown, search, sidebarOption, vite };
export type { PenxConfig, PenxFeatures, PenxThemeConfig };
