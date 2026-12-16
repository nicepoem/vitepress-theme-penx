<script setup lang="ts">
import { computed, ref } from 'vue'
import PenxPostCard from '../archive/PenxPostCard.vue'
import type { PenxArchiveItem } from '../archive/types'
import type { PenxTaxonomyMode } from './types'

const props = withDefaults(
  defineProps<{
    items?: PenxArchiveItem[]
    mode?: PenxTaxonomyMode
    title?: string
    emptyText?: string
  }>(),
  {
    items: () => [],
    mode: 'tags',
    title: '',
    emptyText: '暂无内容',
  },
)

const active = ref<'all' | string>('all')

const field = computed(() => (props.mode === 'categories' ? 'categories' : 'tags'))

const resolvedTitle = computed(() => {
  if (props.title)
    return props.title
  return props.mode === 'categories' ? '分类' : '标签'
})

const groups = computed(() => {
  const map = new Map<string, number>()
  for (const item of props.items) {
    const list = item[field.value] ?? []
    for (const name of list) {
      if (!name)
        continue
      map.set(name, (map.get(name) ?? 0) + 1)
    }
  }
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
    .map(([name, count]) => ({ name, count }))
})

const termCount = computed(() => groups.value.length)

const filtered = computed(() => {
  // 「全部」与归档一致：展示全部条目（含无标签 / 无分类）
  if (active.value === 'all')
    return props.items.slice()
  return props.items.filter(item => (item[field.value] ?? []).includes(active.value))
})

const visibleCount = computed(() => filtered.value.length)

function select(name: 'all' | string) {
  active.value = name
}
</script>

<template>
  <div class="penx-archive">
    <header class="penx-archive__hero">
      <h1 class="penx-archive__title">
        {{ resolvedTitle }}
        <span class="penx-archive__total">{{ termCount }}</span>
      </h1>
    </header>

    <nav
      v-if="termCount"
      class="penx-archive__tabs"
      :aria-label="mode === 'categories' ? '按分类筛选' : '按标签筛选'"
    >
      <button
        type="button"
        class="penx-archive__tab"
        :class="{ 'is-active': active === 'all' }"
        @click="select('all')"
      >
        全部
      </button>
      <button
        v-for="group in groups"
        :key="group.name"
        type="button"
        class="penx-archive__tab"
        :class="{ 'is-active': active === group.name }"
        @click="select(group.name)"
      >
        {{ group.name }}
        <span class="penx-archive__tab-count">{{ group.count }}</span>
      </button>
    </nav>

    <p
      v-if="!visibleCount"
      class="penx-archive__empty"
    >
      {{ emptyText }}
    </p>

    <ul
      v-else
      class="penx-archive__grid"
    >
      <li
        v-for="item in filtered"
        :key="item.url"
      >
        <PenxPostCard :item="item" />
      </li>
    </ul>
  </div>
</template>
