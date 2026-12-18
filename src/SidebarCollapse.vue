<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'
import { useLayout } from 'vitepress/theme'

const STORAGE_KEY = 'vp-sidebar-collapsed'
const OFFSET = 10
/** 与 VitePress 2 默认主题侧栏断点对齐（layout.js: min-width 60rem） */
const VP_SIDEBAR_MQ = '(min-width: 60rem)'
const { hasSidebar } = useLayout()
const route = useRoute()

const collapsed = ref(false)
const isDesktop = ref(false)
const buttonEl = ref<HTMLButtonElement | null>(null)

let media: MediaQueryList | undefined
let raf = 0
let syncTimer = 0
let mo: MutationObserver | undefined

function syncDom() {
  document.documentElement.classList.toggle('vp-sidebar-collapsed', collapsed.value && isDesktop.value && hasSidebar.value)
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, collapsed.value ? '1' : '0')
  }
  catch {
    // ignore
  }
}

/** 按侧栏实际右边缘定位，避免切换布局后错位 */
function syncButtonLeft() {
  const btn = buttonEl.value
  if (!btn || !isDesktop.value)
    return

  if (collapsed.value) {
    btn.style.left = `${OFFSET}px`
    return
  }

  const sidebar = document.querySelector('.VPSidebar') as HTMLElement | null
  if (!sidebar || sidebar.getClientRects().length === 0) {
    btn.style.left = `calc(var(--vp-sidebar-width) + ${OFFSET}px)`
    return
  }

  const right = sidebar.getBoundingClientRect().right
  btn.style.left = `${Math.max(OFFSET, right + OFFSET)}px`
}

function scheduleSync() {
  clearTimeout(syncTimer)
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(() => {
    syncButtonLeft()
    syncTimer = window.setTimeout(syncButtonLeft, 360)
  })
}

function toggle() {
  collapsed.value = !collapsed.value
  syncDom()
  persist()
  scheduleSync()
}

function onMediaChange() {
  isDesktop.value = media?.matches ?? false
  if (!isDesktop.value) {
    document.documentElement.classList.remove('vp-sidebar-collapsed')
  }
  else {
    syncDom()
    scheduleSync()
  }
}

onMounted(() => {
  try {
    collapsed.value = localStorage.getItem(STORAGE_KEY) === '1'
  }
  catch {
    collapsed.value = false
  }

  media = window.matchMedia(VP_SIDEBAR_MQ)
  isDesktop.value = media.matches
  media.addEventListener('change', onMediaChange)
  syncDom()
  nextTick(scheduleSync)

  window.addEventListener('resize', scheduleSync, { passive: true })

  mo = new MutationObserver(scheduleSync)
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['layout-mode', 'class'],
  })
})

onUnmounted(() => {
  media?.removeEventListener('change', onMediaChange)
  window.removeEventListener('resize', scheduleSync)
  mo?.disconnect()
  cancelAnimationFrame(raf)
  clearTimeout(syncTimer)
  document.documentElement.classList.remove('vp-sidebar-collapsed')
})

watch(hasSidebar, (value) => {
  if (!value)
    document.documentElement.classList.remove('vp-sidebar-collapsed')
  else if (isDesktop.value)
    syncDom()
  scheduleSync()
})

watch(
  () => route.path,
  () => {
    nextTick(scheduleSync)
  },
)
</script>

<template>
  <button
    v-if="hasSidebar && isDesktop"
    ref="buttonEl"
    type="button"
    class="vp-sidebar-collapse"
    :class="{ collapsed }"
    :aria-label="collapsed ? '展开侧边栏' : '折叠侧边栏'"
    :aria-expanded="!collapsed"
    @click="toggle"
  >
    <svg
      class="vp-sidebar-collapse-icon"
      viewBox="0 0 48 48"
      width="22"
      height="22"
      aria-hidden="true"
    >
      <g
        fill="none"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-width="4"
      >
        <path d="M6 7h36M8 24h32" />
        <path
          stroke-linejoin="round"
          d="M13.99 30L8 24.005L14 18m20.01 0L40 23.995L34 30"
        />
        <path d="M6 41h36" />
      </g>
    </svg>
  </button>
</template>
