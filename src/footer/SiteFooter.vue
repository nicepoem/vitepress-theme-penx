<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'
import { VPLink } from 'vitepress/theme'
import type { PenxThemeConfig } from '../breadcrumb/types'
import type { PenxFooterOptions } from './types'

const { theme, frontmatter, page } = useData<PenxThemeConfig>()

const isHome = computed(() => {
  return frontmatter.value.layout === 'home' || page.value.relativePath === 'index.md'
})

const options = computed((): PenxFooterOptions | null => {
  if (frontmatter.value.footer === false)
    return null
  const raw = theme.value.penxFooter
  if (!raw || raw.enabled === false)
    return null
  // 默认仅首页显示；设 homeOnly: false 可全站显示
  if (raw.homeOnly !== false && !isHome.value)
    return null
  return raw
})

const runtimeText = ref('')
const runtimeStart = computed(() => {
  const o = options.value
  if (!o?.startDate || o.showRuntime === false)
    return null
  const date = new Date(o.startDate)
  return Number.isNaN(date.getTime()) ? null : date
})

function pad(n: number) {
  return n < 10 ? `0${n}` : String(n)
}

function formatRuntime(start: Date, now: Date): string {
  let ms = Math.max(0, now.getTime() - start.getTime())
  const days = Math.floor(ms / 86_400_000)
  ms -= days * 86_400_000
  const hours = Math.floor(ms / 3_600_000)
  ms -= hours * 3_600_000
  const minutes = Math.floor(ms / 60_000)
  ms -= minutes * 60_000
  const seconds = Math.floor(ms / 1000)
  return `本站已运行 ${days} 天 ${pad(hours)} 时 ${pad(minutes)} 分 ${pad(seconds)} 秒`
}

// 只在浏览器计时，切页或组件卸载时由 watcher 统一清理。
onMounted(() => {
  watch(runtimeStart, (start, _, onCleanup) => {
    if (!start)
      return
    const refresh = () => {
      runtimeText.value = formatRuntime(start, new Date())
    }
    refresh()
    const timer = setInterval(refresh, 1000)
    onCleanup(() => clearInterval(timer))
  }, { immediate: true })
})

const visible = computed(() => {
  const o = options.value
  if (!o)
    return false
  return !!(
    o.message
    || o.links?.length
    || o.copyright
    || o.icp
    || o.police
    || runtimeStart.value
    || (o.badges && o.badges.length)
  )
})
</script>

<template>
  <footer
    v-if="visible && options"
    class="penx-site-footer"
  >
    <div class="penx-site-footer__inner">
      <p
        v-if="options.message || options.links?.length"
        class="penx-site-footer__message"
      >
        <span v-if="options.message" v-html="options.message" />
        <template v-for="(item, i) in options.links" :key="item.link || item.text">
          <span v-if="options.message || i" class="penx-site-footer__sep" aria-hidden="true">·</span>
          <VPLink :href="item.link" no-icon>{{ item.text }}</VPLink>
        </template>
      </p>

      <p
        v-if="options.badges?.length"
        class="penx-badges penx-site-footer__badges"
      >
        <a
          v-for="(badge, i) in options.badges"
          :key="i"
          :href="badge.href ? withBase(badge.href) : undefined"
          :target="badge.href ? '_blank' : undefined"
          :rel="badge.href ? 'noreferrer' : undefined"
        >
          <img
            :src="withBase(badge.src)"
            :alt="badge.alt"
          >
        </a>
      </p>

      <p
        v-if="options.icp || options.police"
        class="penx-site-footer__beian"
      >
        <a
          v-if="options.icp"
          class="penx-site-footer__beian-link"
          :href="options.icp.link || 'https://beian.miit.gov.cn/'"
          target="_blank"
          rel="noreferrer"
        >{{ options.icp.text }}</a>
        <span
          v-if="options.icp && options.police"
          class="penx-site-footer__sep"
          aria-hidden="true"
        >·</span>
        <a
          v-if="options.police"
          class="penx-site-footer__beian-link"
          :href="options.police.link || 'https://beian.mps.gov.cn/'"
          target="_blank"
          rel="noreferrer"
        >{{ options.police.text }}</a>
      </p>

      <p
        v-if="runtimeStart"
        class="penx-site-footer__runtime"
      >
        {{ runtimeText }}
      </p>

      <p
        v-if="options.copyright"
        class="penx-site-footer__copyright"
        v-html="options.copyright"
      />
    </div>
  </footer>
</template>
