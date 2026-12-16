/**
 * 去掉侧栏 / 顶栏里 VitePress 塞的原生 title 悬停提示（长路径常被截断）。
 * 保留 aria-label；不扫全页，避免误伤业务元素与多余 MutationObserver 开销。
 */
const ROOT_SELECTORS = ['.VPSidebar', '.VPNavBar', '.VPLocalNav'] as const

let observer: MutationObserver | undefined

function stripTitlesIn(root: ParentNode) {
  root.querySelectorAll?.('[title]').forEach((el) => {
    el.removeAttribute('title')
  })

  if (root instanceof Element && root.hasAttribute('title'))
    root.removeAttribute('title')
}

function stripScoped() {
  for (const sel of ROOT_SELECTORS) {
    document.querySelectorAll(sel).forEach(el => stripTitlesIn(el))
  }
}

function isInScope(node: Node): boolean {
  const el = node instanceof Element ? node : node.parentElement
  if (!el)
    return false
  return ROOT_SELECTORS.some(sel => el.closest(sel))
}

export function setupDisableTitleTooltips() {
  if (typeof window === 'undefined')
    return

  stripScoped()

  observer?.disconnect()
  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'attributes' && mutation.attributeName === 'title') {
        const el = mutation.target as Element
        if (isInScope(el) && el.hasAttribute('title'))
          el.removeAttribute('title')
        continue
      }

      mutation.addedNodes.forEach((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE)
          return
        if (isInScope(node))
          stripTitlesIn(node as Element)
      })
    }
  })

  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['title'],
  })
}
