<script setup lang="ts">
import { computed } from 'vue'
import PenxPostList from './PenxPostList.vue'
import type { PenxArchiveItem } from './types'
import { useArchiveFilter } from './useArchiveFilter'

const props = withDefaults(
  defineProps<{
    items?: PenxArchiveItem[]
    title?: string
    emptyText?: string
  }>(),
  {
    items: () => [],
    title: '归档',
    emptyText: '暂无文章',
  },
)

// 直接使用归档数据的展示日期，避免浏览器时区改变文章所属年份。
const byYear = computed(() => {
  const map = new Map<string, PenxArchiveItem[]>()
  for (const item of props.items) {
    const year = item.dateTime > 0
      ? item.date.slice(0, 4) || String(new Date(item.dateTime).getUTCFullYear())
      : 'other'
    const group = map.get(year)
    if (group)
      group.push(item)
    else
      map.set(year, [item])
  }
  return map
})

const years = computed(() => [...byYear.value.keys()]
  .filter(year => year !== 'other')
  .sort((a, b) => Number(b) - Number(a)))

const { active, select } = useArchiveFilter(() => 'year', value => byYear.value.has(value))
const filtered = computed(() => byYear.value.get(active.value) ?? props.items)
const total = computed(() => props.items.length)
</script>

<template>
  <div class="penx-archive">
    <header class="penx-archive__hero">
      <h1 class="penx-archive__title">
        {{ title }}
        <span class="penx-archive__total">{{ total }}</span>
      </h1>
    </header>

    <nav
      v-if="total"
      class="penx-archive__tabs"
      aria-label="按年份筛选"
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
        v-for="year in years"
        :key="year"
        type="button"
        class="penx-archive__tab"
        :class="{ 'is-active': active === year }"
        :aria-pressed="active === year"
        @click="select(year)"
      >
        {{ year }}
      </button>
      <button
        v-if="byYear.has('other')"
        type="button"
        class="penx-archive__tab"
        :class="{ 'is-active': active === 'other' }"
        :aria-pressed="active === 'other'"
        @click="select('other')"
      >
        其他
      </button>
    </nav>

    <PenxPostList :items="filtered" :empty-text="emptyText" />
  </div>
</template>
