import { nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import mediumZoom, { type Zoom } from 'medium-zoom'

/** 正文图片：排除链接内图片、徽章图（避免误放大） */
const SELECTOR =
  '.vp-doc :not(a) > img:not([src*="img.shields.io"]):not(.penx-no-zoom)'

let zoom: Zoom | undefined

function refreshZoom() {
  zoom ??= mediumZoom({
    background: 'var(--vp-c-bg)',
  })
  zoom.detach()
  zoom.attach(SELECTOR)
}

/** 在主题 setup 中调用：点击正文图片放大预览 */
export function setupMediumZoom() {
  if (import.meta.env.SSR)
    return

  const route = useRoute()

  onMounted(() => {
    nextTick(refreshZoom)
  })

  watch(
    () => route.path,
    () => {
      nextTick(refreshZoom)
    },
  )
}
