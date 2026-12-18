/** 页脚导航或备案链接 */
export interface PenxFooterLink {
  /** 展示文案，如「粤ICP备xxxxxxxx号」 */
  text: string
  /** 跳转链接，站内页面支持以 / 开头的路径 */
  link?: string
}

/** shields 风格徽章 */
export interface PenxFooterBadge {
  alt: string
  src: string
  href?: string
}

/**
 * Penx 增强页脚（替代默认仅 message/copyright 的 VPFooter）
 * 配置写在 themeConfig.penxFooter
 */
export interface PenxFooterOptions {
  /** 总开关 @default true（有配置对象即启用） */
  enabled?: boolean
  /** 是否仅首页显示增强页脚 @default true */
  homeOnly?: boolean
  /** 说明文案，支持简易 HTML 字符串 */
  message?: string
  /** 说明文案后的链接，站内路径无需添加 base */
  links?: PenxFooterLink[]
  /** 版权文案 */
  copyright?: string
  /** ICP 备案 */
  icp?: PenxFooterLink
  /** 公安备案 */
  police?: PenxFooterLink
  /**
   * 站点上线时间，用于计算运行时长
   * 支持 `YYYY-MM-DD` 或可被 Date 解析的字符串
   */
  startDate?: string
  /** 是否显示运行时长 @default true（有 startDate 时） */
  showRuntime?: boolean
  /** 底部技术栈等徽章 */
  badges?: PenxFooterBadge[]
}
