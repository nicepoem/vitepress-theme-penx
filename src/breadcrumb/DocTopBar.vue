<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { useBreadcrumb } from './useBreadcrumb'
import { useArticleMeta } from './useArticleMeta'
import ArticleBreadcrumb from './ArticleBreadcrumb.vue'
import ArticleMeta from './ArticleMeta.vue'
import type { PenxThemeConfig } from './types'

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
</script>

<template>
  <div v-if="visible" class="penx-doc-top">
    <ArticleBreadcrumb class="penx-doc-top__breadcrumb" />
    <ArticleMeta class="penx-doc-top__meta" />
  </div>
</template>
