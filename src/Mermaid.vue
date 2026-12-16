<template>
  <div
    class="vp-mermaid"
    :class="props.class"
    :style="fixedHeight ? { minHeight: fixedHeight } : undefined"
    v-html="svg"
  />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useData } from 'vitepress'
import mermaid from 'mermaid'

const props = defineProps({
  graph: {
    type: String,
    required: true,
  },
  id: {
    type: String,
    required: true,
  },
  class: {
    type: String,
    required: false,
    default: 'mermaid',
  },
})

const { page } = useData()
const svg = ref('')
const fixedHeight = ref('')
let renderVersion = 0
let observer: MutationObserver | null = null
let lastDark: boolean | null = null

async function ensureInit(theme: string) {
  const settings = await import('virtual:mermaid-config')
  const pluginSettings = (settings as { default?: Record<string, unknown> }).default ?? {}
  const pageTheme = (page.value.frontmatter as { mermaidTheme?: string }).mermaidTheme

  mermaid.initialize({
    securityLevel: 'loose',
    startOnLoad: false,
    ...pluginSettings,
    theme: pageTheme || theme,
  })
}

async function renderChart() {
  const isDark = document.documentElement.classList.contains('dark')
  lastDark = isDark
  const version = ++renderVersion
  // 使用唯一 id，避免 mermaid.render 删掉页面上正在显示的 SVG
  const renderId = `${props.id}-${version}`

  await ensureInit(isDark ? 'dark' : 'default')

  const code = decodeURIComponent(props.graph)
  const { svg: svgCode } = await mermaid.render(renderId, code)

  // 丢弃过期渲染结果，避免快速切换主题时旧结果覆盖新结果
  if (version !== renderVersion)
    return

  svg.value = svgCode

  requestAnimationFrame(() => {
    const el = document.getElementById(renderId)
    if (el?.parentElement) {
      const height = el.parentElement.offsetHeight
      if (height > 0)
        fixedHeight.value = `${height}px`
    }
  })
}

onMounted(async () => {
  await renderChart()

  observer = new MutationObserver(() => {
    const isDark = document.documentElement.classList.contains('dark')
    // 仅在 dark 切换时重绘，忽略其它 html 属性/class 变化
    if (lastDark === isDark)
      return
    void renderChart()
  })

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })
})

onUnmounted(() => {
  observer?.disconnect()
  observer = null
})
</script>

<style scoped>
.vp-mermaid {
  display: flex;
  justify-content: center;
  margin: 1rem 0;
  overflow-x: auto;
}

.vp-mermaid :deep(svg) {
  max-width: 100%;
  height: auto;
}
</style>
