<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { Icon } from '@iconify/vue'
import type { PenxArchiveItem } from './types'

const props = defineProps<{
  item: PenxArchiveItem
}>()

/** 按标签 / 分类粗匹配常见图标；未命中则用文档图标 */
const ICON_HINTS: Array<{ match: RegExp, icon: string }> = [
  { match: /mac|apple|ios|osx/i, icon: 'simple-icons:apple' },
  { match: /windows|win\b/i, icon: 'simple-icons:windows' },
  { match: /linux|ubuntu|debian/i, icon: 'simple-icons:linux' },
  { match: /android/i, icon: 'simple-icons:android' },
  { match: /vue/i, icon: 'simple-icons:vuedotjs' },
  { match: /react/i, icon: 'simple-icons:react' },
  { match: /vite/i, icon: 'simple-icons:vite' },
  { match: /node/i, icon: 'simple-icons:nodedotjs' },
  { match: /pnpm/i, icon: 'simple-icons:pnpm' },
  { match: /npm/i, icon: 'simple-icons:npm' },
  { match: /git/i, icon: 'simple-icons:git' },
  { match: /markdown|md\b/i, icon: 'simple-icons:markdown' },
  { match: /主题|theme|penx/i, icon: 'solar:palette-bold-duotone' },
  { match: /指南|guide/i, icon: 'solar:book-bold-duotone' },
  { match: /示例|example|demo/i, icon: 'solar:code-bold-duotone' },
]

const DEFAULT_ICON = 'solar:document-text-bold-duotone'

const primaryTag = computed(() => {
  const tags = props.item.tags?.filter(Boolean) ?? []
  if (tags.length)
    return tags[0]
  const cats = props.item.categories?.filter(Boolean) ?? []
  return cats[0] || ''
})

const iconName = computed(() => {
  if (props.item.icon?.trim())
    return props.item.icon.trim()

  const haystack = [
    ...(props.item.tags ?? []),
    ...(props.item.categories ?? []),
    props.item.title,
  ].join(' ')

  for (const hint of ICON_HINTS) {
    if (hint.match.test(haystack))
      return hint.icon
  }
  return DEFAULT_ICON
})
</script>

<template>
  <a
    class="penx-archive__card"
    :href="withBase(item.url)"
  >
    <div class="penx-archive__card-top">
      <div class="penx-archive__meta">
        <time
          v-if="item.date"
          class="penx-archive__date"
          :datetime="item.date"
        >{{ item.date }}</time>
        <span
          v-else
          class="penx-archive__date"
        >未标注日期</span>
        <template v-if="item.badge">
          <span
            class="penx-archive__dot"
            aria-hidden="true"
          >·</span>
          <span class="penx-archive__badge">{{ item.badge }}</span>
        </template>
      </div>
      <span
        class="penx-archive__icon"
        aria-hidden="true"
      >
        <Icon
          :icon="iconName"
          width="22"
          height="22"
        />
      </span>
    </div>

    <h2 class="penx-archive__card-title">
      {{ item.title }}
    </h2>

    <p
      v-if="item.excerpt"
      class="penx-archive__excerpt"
    >
      {{ item.excerpt }}
    </p>

    <div class="penx-archive__card-foot">
      <span
        v-if="primaryTag"
        class="penx-archive__tag"
      ># {{ primaryTag }}</span>
    </div>
  </a>
</template>
