<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { VPLink } from 'vitepress/theme'
import type { PenxThemeConfig } from '../breadcrumb/types'
import type { PenxFriendLink } from './types'

const props = withDefaults(
  defineProps<{
    items?: PenxFriendLink[]
    title?: string
    emptyText?: string
  }>(),
  {
    title: '友情链接',
    emptyText: '暂无友链',
  },
)

const { theme } = useData<PenxThemeConfig>()

const list = computed(() => {
  if (props.items?.length)
    return props.items
  return theme.value.penxFriends ?? []
})

function initial(name: string) {
  return (name.trim().slice(0, 1) || '?').toUpperCase()
}
</script>

<template>
  <div class="penx-friends">
    <header class="penx-friends__hero">
      <h1 class="penx-friends__title">
        {{ title }}
        <span class="penx-friends__total">{{ list.length }}</span>
      </h1>
    </header>

    <p
      v-if="!list.length"
      class="penx-friends__empty"
    >
      {{ emptyText }}
    </p>

    <ul
      v-else
      class="penx-friends__grid"
    >
      <li
        v-for="item in list"
        :key="item.link"
      >
        <VPLink
          class="penx-friends__card"
          :href="item.link"
          target="_blank"
          rel="noopener noreferrer"
          no-icon
        >
          <span class="penx-friends__avatar">
            <img
              v-if="item.avatar"
              :src="withBase(item.avatar)"
              :alt="item.name"
              loading="lazy"
            >
            <span
              v-else
              class="penx-friends__avatar-fallback"
              aria-hidden="true"
            >{{ initial(item.name) }}</span>
          </span>
          <span class="penx-friends__body">
            <span class="penx-friends__name">{{ item.name }}</span>
            <span
              v-if="item.desc"
              class="penx-friends__desc"
            >{{ item.desc }}</span>
          </span>
        </VPLink>
      </li>
    </ul>
  </div>
</template>
