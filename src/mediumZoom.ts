import { onMounted, onUnmounted } from 'vue'
import { onContentUpdated, useData } from 'vitepress'
import type { Zoom } from 'medium-zoom'
import type { PenxThemeConfig } from './breadcrumb/types'

/** 正文图片：排除链接内图片、徽章图（避免误放大） */
const SELECTOR =
  '.vp-doc img:not(a img, button img, [src*="img.shields.io"], .penx-no-zoom)'

/** 在主题 setup 中调用：点击正文图片放大预览 */
export function setupMediumZoom() {
  const { theme } = useData<PenxThemeConfig>()
  let zoom: Zoom | undefined
  let revision = 0

  async function refresh() {
    const current = ++revision
    zoom?.detach()
    if (theme.value.penx?.mediumZoom === false || !document.querySelector(SELECTOR))
      return
    if (!zoom) {
      const { default: mediumZoom } = await import('medium-zoom')
      if (current !== revision)
        return
      zoom = mediumZoom({ background: 'var(--vp-c-bg)' })
    }
    zoom.attach(SELECTOR)
  }

  onMounted(() => {
    refresh()
    onContentUpdated(refresh)
  })

  onUnmounted(() => {
    revision++
    zoom?.detach()
  })
}
