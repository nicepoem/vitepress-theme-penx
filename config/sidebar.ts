import type { SidebarOption } from 'vitepress-plugin-sidebar-resolve'

/** 侧边栏自动生成策略（vitepress-plugin-sidebar-resolve）默认值 */
export const sidebarOption: SidebarOption = {
  type: 'array', // 侧栏数据类型：array=全部目录合成一个侧栏；object=按目录多侧栏
  collapsed: true, // 分组默认折叠（手风琴）；也可传函数按路径/标题控制
  scannerRootMd: true, // 扫描 docs 根目录下的 md 作为侧栏项（忽略根 index.md）
  rootTitle: '文档', // type=array 且扫描根 md 时，根分组标题
  ignoreIndexMd: true, // 忽略各目录下的 index.md，不进入侧栏
  ignoreList: ['snippets', '.data', 'page', 'archive.data.ts'], // 忽略站点页、数据目录与非文档文件
  titleFormMd: true, // 侧栏文案优先取 frontmatter.title，其次文内一级标题，再文件名
  sort: true, // 开启排序（可读 frontmatter.sidebarSort）
  sortNumFromFileName: true, // 用文件名前缀序号作为排序值（如 01.xxx.md）
  fileIndexPrefix: false, // false=不强制要求文件名必须带「序号.」前缀
}
