/** 登录凭证 */
export interface PenxLoginInfo {
  username: string
  password: string
  /** 过期：`1d` / `1h` / 秒数；默认跟全局 */
  expire?: string | number
  /** 关闭页签后清除登录态 @default false */
  session?: boolean
  /** once=登录一次；always=每次访问都要登录 @default once */
  strategy?: 'once' | 'always'
}

/** themeConfig.penxPrivate */
export interface PenxPrivateOptions {
  /** 是否启用私密文章 @default false */
  enabled?: boolean
  /** 默认过期时间 @default '1d' */
  expire?: string | number
  /** 默认是否 session 存储 @default false */
  session?: boolean
  /**
   * 全局文章级凭证：未单独配置 username/password/realm 的私密文可用
   */
  pages?: PenxLoginInfo[]
  /**
   * 领域级凭证：frontmatter.realm / privateRealm 对应 key
   */
  realm?: Record<string, PenxLoginInfo[]>
  /** 门禁标题 @default '私密文章' */
  loginTitle?: string
  /** 门禁副标题（默认空） */
  loginSubtitle?: string
  /**
   * 私密页未显式写 `search` 时自动设为 `false`
   * @default true
   */
  autoExcludeSearch?: boolean
  /**
   * 禁用 JS 时跳转的站外 URL。
   * 由 `definePenxConfig` 注入 noscript；请用站外地址，避免循环跳转。
   */
  noscriptRedirect?: string
  /**
   * 登录成功后是否显示「退出登录」
   * @default true
   */
  showLogout?: boolean
}

export type PenxAuthScope =
  | { type: 'page'; key: string }
  | { type: 'realm'; key: string }
  | { type: 'pages'; key: 'pages' }

export interface PenxAuthRecord {
  username: string
  expireAt: number
  scope: PenxAuthScope['type']
  key: string
}

export interface PenxAuthTarget {
  scope: PenxAuthScope
  credentials: PenxLoginInfo[]
}
