<script setup lang="ts">
import { computed, ref } from 'vue'
import PenxPostCard from './PenxPostCard.vue'
import type { PenxArchiveItem } from './types'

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

const activeYear = ref<'all' | string>('all')

const yearGroups = computed(() => {
  const map = new Map<string, number>()
  for (const item of props.items) {
    if (item.dateTime <= 0)
      continue
    const year = String(new Date(item.dateTime).getFullYear())
    map.set(year, (map.get(year) ?? 0) + 1)
  }
  return [...map.entries()]
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, count]) => ({ year, count }))
})

const undatedCount = computed(() => props.items.filter(item => item.dateTime <= 0).length)

const filtered = computed(() => {
  const list = props.items.slice()
  if (activeYear.value === 'all')
    return list
  if (activeYear.value === 'other')
    return list.filter(item => item.dateTime <= 0)
  return list.filter((item) => {
    if (item.dateTime <= 0)
      return false
    return String(new Date(item.dateTime).getFullYear()) === activeYear.value
  })
})

const total = computed(() => props.items.length)
const visibleCount = computed(() => filtered.value.length)

function selectYear(year: 'all' | string) {
  activeYear.value = year
}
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
        :class="{ 'is-active': activeYear === 'all' }"
        @click="selectYear('all')"
      >
        全部
      </button>
      <button
        v-for="group in yearGroups"
        :key="group.year"
        type="button"
        class="penx-archive__tab"
        :class="{ 'is-active': activeYear === group.year }"
        @click="selectYear(group.year)"
      >
        {{ group.year }}
      </button>
      <button
        v-if="undatedCount"
        type="button"
        class="penx-archive__tab"
        :class="{ 'is-active': activeYear === 'other' }"
        @click="selectYear('other')"
      >
        其他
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
