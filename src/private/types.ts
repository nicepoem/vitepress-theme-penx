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
   * 领域级凭证：frontmatter.realm 对应 key
   */
  realm?: Record<string, PenxLoginInfo[]>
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
