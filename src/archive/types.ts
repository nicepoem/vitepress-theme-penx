/** 归档列表项 */
export interface PenxArchiveItem {
  /** 标题 */
  title: string
  /** 页面路径 */
  url: string
  /** 展示用日期 yyyy-MM-dd，可为空 */
  date: string
  /** 排序用时间戳 */
  dateTime: number
  /** 摘要 */
  excerpt?: string
  /** 分类 */
  categories?: string[]
  /** 标签 */
  tags?: string[]
  /**
   * 卡片右上角图标（YesIcon / Iconify 名称）
   * 例：`simple-icons:apple`、`logos:vue`、`mdi:file-document-outline`
   * 可在 https://yesicon.app 搜索复制
   */
  icon?: string
  /** 角标，如「今日更新」 */
  badge?: string
}
