<script setup lang="ts">
import { useData } from 'vitepress'
import { useArticleMeta } from './useArticleMeta'
import PenxIcon from './PenxIcon.vue'
import type { PenxThemeConfig } from './types'

const { page, frontmatter, theme } = useData<PenxThemeConfig>()
const { options, items } = useArticleMeta(page, frontmatter, theme)
</script>

<template>
  <ul
    v-if="options.enabled && items.length"
    class="penx-article-meta"
    :class="{ 'penx-article-meta--icon': options.showIcon }"
  >
    <li
      v-for="item in items"
      :key="item.key"
      class="penx-article-meta__item"
    >
      <PenxIcon
        v-if="options.showIcon"
        class="penx-article-meta__icon"
        :name="item.icon"
        :size="14"
      />

      <a
        v-if="item.href"
        class="penx-article-meta__link"
        :href="item.href"
        target="_blank"
        rel="noreferrer"
      >{{ item.label }}</a>
      <span v-else>{{ item.label }}</span>
    </li>
  </ul>
</template>
