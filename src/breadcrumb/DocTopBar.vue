<script setup lang="ts">
import { computed, onBeforeUnmount, watchEffect } from 'vue'
import { useData } from 'vitepress'
import { useBreadcrumb } from './useBreadcrumb'
import { useArticleMeta } from './useArticleMeta'
import ArticleBreadcrumb from './ArticleBreadcrumb.vue'
import ArticleMeta from './ArticleMeta.vue'
import type { PenxThemeConfig } from './types'

const HIDE_FOOTER_LAST_UPDATED = 'penx-hide-doc-last-updated'

const { page, frontmatter, theme } = useData<PenxThemeConfig>()
const breadcrumb = useBreadcrumb(page, frontmatter, theme)
const meta = useArticleMeta(page, frontmatter, theme)

const visible = computed(() => {
  if (frontmatter.value.layout === 'home' || page.value.relativePath === 'index.md')
    return false
  if (frontmatter.value.article === false)
    return false
  return breadcrumb.items.value.length > 0 || meta.items.value.length > 0
})

/** 顶栏已展示更新日期时，隐藏页脚 Last updated，避免同一信息出现两次 */
watchEffect(() => {
  if (typeof document === 'undefined')
    return
  const hide = Boolean(
    meta.options.value.enabled
    && meta.options.value.showInfo
    && meta.options.value.showUpdateDate
    && page.value.lastUpdated
    && frontmatter.value.article !== false
    && frontmatter.value.articleMeta !== false,
  )
  document.documentElement.classList.toggle(HIDE_FOOTER_LAST_UPDATED, hide)
})

onBeforeUnmount(() => {
  document.documentElement.classList.remove(HIDE_FOOTER_LAST_UPDATED)
})
</script>

<template>
  <div v-if="visible" class="penx-doc-top">
    <ArticleBreadcrumb
      class="penx-doc-top__breadcrumb"
      :items="breadcrumb.items.value"
      :options="breadcrumb.options.value"
    />
    <ArticleMeta
      class="penx-doc-top__meta"
      :items="meta.items.value"
      :show-icon="meta.options.value.showIcon"
    />
  </div>
</template>
