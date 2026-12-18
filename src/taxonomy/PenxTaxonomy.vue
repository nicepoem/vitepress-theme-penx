<script setup lang="ts">
import { computed } from 'vue'
import PenxPostList from '../archive/PenxPostList.vue'
import type { PenxArchiveItem } from '../archive/types'
import { useArchiveFilter } from '../archive/useArchiveFilter'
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

const field = computed(() => (props.mode === 'categories' ? 'categories' : 'tags'))

const resolvedTitle = computed(() => {
  if (props.title)
    return props.title
  return props.mode === 'categories' ? '分类' : '标签'
})

const byTerm = computed(() => {
  const map = new Map<string, PenxArchiveItem[]>()
  for (const item of props.items) {
    for (const name of new Set(item[field.value])) {
      if (!name)
        continue
      const group = map.get(name)
      if (group)
        group.push(item)
      else
        map.set(name, [item])
    }
  }
  return map
})

const groups = computed(() => [...byTerm.value]
  .map(([name, items]) => ({ name, count: items.length }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN')))
const termCount = computed(() => groups.value.length)
const { active, select } = useArchiveFilter(
  () => props.mode === 'categories' ? 'category' : 'tag',
  value => byTerm.value.has(value),
)
const filtered = computed(() => byTerm.value.get(active.value) ?? props.items)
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
        :class="{ 'is-active': !active }"
        :aria-pressed="!active"
        @click="select()"
      >
        全部
      </button>
      <button
        v-for="group in groups"
        :key="group.name"
        type="button"
        class="penx-archive__tab"
        :class="{ 'is-active': active === group.name }"
        :aria-pressed="active === group.name"
        @click="select(group.name)"
      >
        {{ group.name }}
        <span class="penx-archive__tab-count">{{ group.count }}</span>
      </button>
    </nav>

    <PenxPostList :items="filtered" :empty-text="emptyText" />
  </div>
</template>
