<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { useBreadcrumb } from './useBreadcrumb'
import PenxIcon from './PenxIcon.vue'
import type { PenxThemeConfig } from './types'

const { page, frontmatter, theme } = useData<PenxThemeConfig>()
const { options, items } = useBreadcrumb(page, frontmatter, theme)

const homeHref = computed(() => withBase('/'))
</script>

<template>
  <nav
    v-if="options.enabled && items.length"
    class="penx-breadcrumb"
    aria-label="面包屑"
  >
    <ol class="penx-breadcrumb__list">
      <li class="penx-breadcrumb__item">
        <a
          class="penx-breadcrumb__link penx-breadcrumb__home"
          :href="homeHref"
          :title="options.homeLabel"
          :aria-label="options.homeLabel"
        >
          <PenxIcon
            class="penx-breadcrumb__home-icon"
            name="home"
            :size="15"
          />
        </a>
        <span class="penx-breadcrumb__sep" aria-hidden="true">{{ options.separator }}</span>
      </li>

      <li
        v-for="(item, index) in items"
        :key="`${item.text}-${index}`"
        class="penx-breadcrumb__item"
      >
        <a
          v-if="item.link && index < items.length - 1"
          class="penx-breadcrumb__link"
          :href="item.link"
        >{{ item.text }}</a>
        <span
          v-else
          class="penx-breadcrumb__current"
          :aria-current="index === items.length - 1 ? 'page' : undefined"
        >{{ item.text }}</span>
        <span
          v-if="index < items.length - 1"
          class="penx-breadcrumb__sep"
          aria-hidden="true"
        >{{ options.separator }}</span>
      </li>
    </ol>
  </nav>
</template>
