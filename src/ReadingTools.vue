<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { PenxThemeConfig } from './breadcrumb/types'

const { page, theme } = useData<PenxThemeConfig>()
const root = ref<HTMLElement>()
const resume = ref(0)
const key = 'penx-position:' + page.value.relativePath
let timer: ReturnType<typeof setTimeout> | undefined
let dirty = false
let heading = ''
let article: HTMLElement | null = null

function distance() {
  return article ? article.getBoundingClientRect().bottom + scrollY - innerHeight : 0
}

function save() {
  if (!dirty || !article) return
  dirty = false
  const max = distance()
  if (max < innerHeight) return
  const ratio = scrollY / max
  try {
    if (ratio >= 0.98) localStorage.removeItem(key)
    else if (ratio > 0.05) {
      const id = Array.from(article.querySelectorAll('h2[id],h3[id]'))
        .reverse().find(el => el.getBoundingClientRect().top <= 100)?.id
      localStorage.setItem(key, JSON.stringify({ ratio, id, time: Date.now() }))
    }
  }
  catch { /* 存储不可用 */ }
}

function onScroll() {
  dirty = true
  if (scrollY > 100) resume.value = 0
  if (!timer) timer = setTimeout(() => { timer = undefined; save() }, 600)
}

function restore() {
  const target = heading && document.getElementById(heading)
  if (target) target.scrollIntoView()
  else window.scrollTo(0, distance() * resume.value)
  resume.value = 0
}

onMounted(() => {
  article = root.value?.closest('.VPDoc')?.querySelector('.vp-doc') ?? null
  if (!article) return
  const features = theme.value.penx
  if (features?.readingMemory === false || page.value.frontmatter.readingMemory === false) return
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null')
    if (saved && Date.now() - saved.time > 30 * 86400000) localStorage.removeItem(key)
    else if (saved && !location.hash && scrollY < 100 && saved.ratio > 0 && saved.ratio < 1 && distance() >= innerHeight) {
      heading = saved.id
      resume.value = saved.ratio
    }
  }
  catch { /* 忽略过期或损坏的数据 */ }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('pagehide', save)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  save()
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('pagehide', save)
})
</script>

<template>
  <div ref="root">
    <div v-if="resume" class="penx-resume">
      上次读到 {{ Math.round(resume * 100) }}%
      <button @click="restore">继续阅读</button>
      <button aria-label="关闭阅读提示" @click="resume = 0">×</button>
    </div>
    <nav v-if="page.frontmatter.penxRelated?.length" class="penx-related" aria-label="相关文章">
      <strong>相关文章</strong>
      <a v-for="post in page.frontmatter.penxRelated" :key="post.url" :href="withBase(post.url)">
        {{ post.title }} <span aria-hidden="true">→</span>
      </a>
    </nav>
  </div>
</template>
