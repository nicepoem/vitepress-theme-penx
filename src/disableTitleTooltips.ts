/** 只移除导航链接的重复提示，保留辅助按钮和站点自定义内容的 title。 */
export function disableTitleTooltips() {
  document.querySelectorAll(
    '.VPNavBarTitle > a.title[title], :is(.VPNavBar, .VPSidebar, .VPLocalNav) .VPLink[title]',
  ).forEach(link => link.removeAttribute('title'))
}
