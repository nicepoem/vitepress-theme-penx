<script setup lang="ts">
import { VPLink } from 'vitepress/theme'
import type { ArticleMetaItem } from './useArticleMeta'
import PenxIcon from './PenxIcon.vue'

defineProps<{
  items: ArticleMetaItem[]
  showIcon: boolean
}>()
</script>

<template>
  <ul
    v-if="items.length"
    class="penx-article-meta"
    :class="{ 'penx-article-meta--icon': showIcon }"
  >
    <li
      v-for="item in items"
      :key="item.key"
      class="penx-article-meta__item"
    >
      <PenxIcon
        v-if="showIcon"
        class="penx-article-meta__icon"
        :name="item.icon"
        :size="14"
      />

      <VPLink
        v-if="item.href"
        class="penx-article-meta__link"
        :href="item.href"
        target="_blank"
        rel="noreferrer"
        no-icon
      >{{ item.label }}</VPLink>
      <span v-else>{{ item.label }}</span>
    </li>
  </ul>
</template>
