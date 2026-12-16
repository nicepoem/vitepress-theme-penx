import type { DefaultTheme } from 'vitepress'
import type { PenxFriendLink } from '../friends/types'
import type { PenxFooterOptions } from '../footer/types'
import type { PenxPrivateOptions } from '../private/types'

export type { PenxFooterOptions, PenxFooterBadge, PenxFooterLink } from '../footer/types'
export type { PenxFriendLink } from '../friends/types'
export type { PenxPrivateOptions, PenxLoginInfo } from '../private/types'

/** Penx 面包屑配置 */
export interface PenxBreadcrumbOptions {
  /** 是否启用面包屑 @default true */
  enabled?: boolean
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
  /** 阅读速度（字/分钟），用于估算时长 @default 300 */
  wordsPerMinute?: number
}

/** Penx 扩展的 themeConfig */
export type PenxThemeConfig = DefaultTheme.Config & {
  breadcrumb?: PenxBreadcrumbOptions | false
  /** 全局默认作者；可被页面 frontmatter.author 覆盖 */
  author?: PenxAuthor | string
  /** 文章顶栏元信息 */
  articleMeta?: PenxArticleMetaOptions | false
  /** 增强页脚（备案、运行时长、徽章等） */
  penxFooter?: PenxFooterOptions | false
  /** 友情链接列表（友链页 PenxFriends 读取） */
  penxFriends?: PenxFriendLink[]
  /** 私密文章（登录门禁；静态站仅防君子） */
  penxPrivate?: PenxPrivateOptions | false
}

export const defaultBreadcrumbOptions: Required<PenxBreadcrumbOptions> = {
  enabled: true,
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
  wordsPerMinute: 300,
}
