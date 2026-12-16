/**
 * 全局禁用浏览器原生 title 悬停提示（常被称作 alt 文字）。
 * 保留 aria-label 等无障碍属性。
 */
let observer: MutationObserver | undefined

function stripTitles(root: ParentNode = document) {
  root.querySelectorAll?.('[title]').forEach((el) => {
    el.removeAttribute('title')
  })

  if (root instanceof Element && root.hasAttribute('title'))
    root.removeAttribute('title')
}

export function setupDisableTitleTooltips() {
  if (typeof window === 'undefined')
    return

  stripTitles()

  observer?.disconnect()
  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'attributes' && mutation.attributeName === 'title') {
        const el = mutation.target as Element
        if (el.hasAttribute('title'))
          el.removeAttribute('title')
        continue
      }

      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE)
          stripTitles(node as Element)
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
