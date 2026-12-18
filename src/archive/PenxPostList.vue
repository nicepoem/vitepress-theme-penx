<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import PenxPostCard from './PenxPostCard.vue'
import type { PenxArchiveItem } from './types'

const props = defineProps<{ items: PenxArchiveItem[], emptyText: string }>()
const pageSize = 24
const page = ref(1)
const keyword = ref('')
const input = ref<HTMLInputElement>()
const grid = ref<HTMLUListElement>()

// 搜索框是否可用取决于分组大小，不能随搜索结果消失。
const searchable = computed(() => props.items.length > pageSize)
const query = computed(() => searchable.value ? keyword.value.trim().toLowerCase() : '')
const searchText = computed(() => props.items.map(item =>
  [item.title, item.excerpt, ...(item.tags ?? []), ...(item.categories ?? [])].join(' ').toLowerCase(),
))
const matches = computed(() => query.value
  ? props.items.filter((_, i) => searchText.value[i].includes(query.value))
  : props.items)
const pages = computed(() => Math.ceil(matches.value.length / pageSize))
const visible = computed(() => matches.value.slice((page.value - 1) * pageSize, page.value * pageSize))

// 切换年份、标签、分类或通过历史记录返回时，清除上个分组的临时筛选。
watch([() => props.items, searchable], () => { keyword.value = '' })
watch([() => props.items, query, pages], () => { page.value = 1 })

function clearSearch() {
  keyword.value = ''
  input.value?.focus()
}

async function changePage(number: number) {
  page.value = number
  await nextTick()
  grid.value?.focus({ preventScroll: true })
  grid.value?.scrollIntoView({ block: 'start' })
}
</script>

<template>
  <div v-if="searchable" class="penx-archive__search">
    <input
      ref="input"
      v-model="keyword"
      type="search"
      aria-label="在当前分组中搜索文章"
      placeholder="搜索标题、标签、分类或摘要"
      @keydown.esc="clearSearch"
    >
    <button v-if="keyword" type="button" @click="clearSearch">清空</button>
    <span role="status">共 {{ matches.length }} 篇</span>
  </div>

  <p v-if="!matches.length" class="penx-archive__empty">
    {{ query ? '没有匹配的文章，请尝试其他关键词。' : emptyText }}
  </p>
  <ul
    v-else
    ref="grid"
    class="penx-archive__grid"
    :tabindex="pages > 1 ? -1 : undefined"
    :aria-label="pages > 1 ? `文章列表，第 ${page} 页，共 ${pages} 页` : undefined"
  >
    <li v-for="item in visible" :key="item.url">
      <PenxPostCard :item="item" />
    </li>
  </ul>

  <nav v-if="pages > 1" class="penx-archive__pager" aria-label="文章分页">
    <button type="button" :disabled="page === 1" @click="changePage(page - 1)">上一页</button>
    <span>{{ page }} / {{ pages }}</span>
    <button type="button" :disabled="page === pages" @click="changePage(page + 1)">下一页</button>
  </nav>
</template>
