import type { DefaultTheme } from 'vitepress'
import type { PenxFriendLink } from '../friends/types'
import type { PenxFooterOptions } from '../footer/types'

export type { PenxFooterOptions, PenxFooterBadge, PenxFooterLink } from '../footer/types'
export type { PenxFriendLink } from '../friends/types'

/** Penx 面包屑配置 */
export interface PenxBreadcrumbOptions {
  /** 是否启用面包屑 @default true */
  enabled?: boolean
  /** 相对目录路径到显示名的映射 */
  labels?: Record<string, string>
  /** 最后一列是否显示当前文章名 @default false */
  showCurrentName?: boolean
  /** 分隔符 @default '/' */
  separator?: string
  /** 首页图标悬停文案 @default '首页' */
  homeLabel?: string
}

/** 默认作者 */
export interface PenxAuthor {
  name: string
  link?: string
}

/** 文章页顶栏右侧元信息（作者、日期、字数等） */
export interface PenxArticleMetaOptions {
  /** 总开关 @default true */
  showInfo?: boolean
  /** 是否显示图标 @default true */
  showIcon?: boolean
  /** 是否显示作者 @default true */
  showAuthor?: boolean
  /** 是否显示创建日期 @default true */
  showCreateDate?: boolean
  /** 是否显示更新日期 @default false */
  showUpdateDate?: boolean
  /** 是否显示字数 @default true */
  showWordCount?: boolean
  /** 是否显示阅读时长 @default true */
  showReadingTime?: boolean
  /** 日期格式 @default 'yyyy-MM-dd' */
  dateFormat?: 'yyyy-MM-dd' | 'yyyy-MM-dd hh:mm:ss'
  /** 带时间的日期统一使用站点时区，避免服务端与客户端跨日。 */
  timeZone?: string
  /** 阅读速度（字/分钟），用于估算时长 @default 300 */
  wordsPerMinute?: number
}

/** 主题功能默认开启。面包屑和文章信息使用已有的独立配置。 */
export interface PenxFeatures {
  related?: boolean
  readingMemory?: boolean
  mediumZoom?: boolean
  customScrollbar?: boolean
  backToTop?: boolean
  sidebarCollapse?: boolean
  themeEnhance?: boolean
}

/** Penx 扩展的 themeConfig */
export type PenxThemeConfig = DefaultTheme.Config & {
  penx?: PenxFeatures
  breadcrumb?: PenxBreadcrumbOptions | false
  /** 全局默认作者；可被页面 frontmatter.author 覆盖 */
  author?: PenxAuthor | string
  /** 文章顶栏元信息 */
  articleMeta?: PenxArticleMetaOptions | false
  /** 增强页脚（备案、运行时长、徽章等） */
  penxFooter?: PenxFooterOptions | false
  /** 友情链接列表（友链页 PenxFriends 读取） */
  penxFriends?: PenxFriendLink[]
}

export const defaultBreadcrumbOptions: Required<PenxBreadcrumbOptions> = {
  enabled: true,
  labels: {},
  showCurrentName: false,
  separator: '/',
  homeLabel: '首页',
}

export const defaultArticleMetaOptions: Required<PenxArticleMetaOptions> = {
  showInfo: true,
  showIcon: true,
  showAuthor: true,
  showCreateDate: true,
  showUpdateDate: false,
  showWordCount: true,
  showReadingTime: true,
  dateFormat: 'yyyy-MM-dd',
  timeZone: 'Asia/Shanghai',
  wordsPerMinute: 300,
}
