<script setup lang="ts">
import { useData } from 'vitepress'
import { watch, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { createThemeEnhanceStore } from './useThemeEnhance'
import { LAYOUT_MODES, THEME_COLOR_OPTIONS } from './types'

const { page } = useData()
const store = createThemeEnhanceStore()
const { state } = store

const open = ref(false)
watch(page, () => { open.value = false })
const rootEl = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement>()

function togglePanel() {
  open.value = !open.value
  if (open.value)
    nextTick(() => rootEl.value?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus())
}

function onDocClick(event: MouseEvent) {
  if (!open.value || !rootEl.value)
    return
  if (!rootEl.value.contains(event.target as Node))
    open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (open.value && event.key === 'Escape') {
    open.value = false
    trigger.value?.focus()
  }
}

function moveLayout(event: KeyboardEvent) {
  if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(event.key))
    return
  event.preventDefault()
  const offset = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1
  const current = LAYOUT_MODES.findIndex(mode => mode.id === state.layoutMode)
  store.setLayoutMode(LAYOUT_MODES[(current + offset + LAYOUT_MODES.length) % LAYOUT_MODES.length].id)
  nextTick(() => rootEl.value?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')?.focus())
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="rootEl" class="vp-theme-enhance">
    <button
      ref="trigger"
      type="button"
      class="vp-theme-enhance__fab"
      :class="{ 'is-open': open }"
      :aria-expanded="open"
      aria-haspopup="dialog"
      aria-label="主题增强"
      @click.stop="togglePanel"
    >
      <!-- 简洁布局框图标（白底选中风格配套） -->
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3"
        />
        <rect
          x="8"
          y="8"
          width="8"
          height="8"
          rx="1"
          fill="currentColor"
        />
      </svg>
    </button>

    <div v-if="open" class="vp-theme-enhance__panel" role="dialog" aria-label="主题增强设置">
      <!-- 布局切换 -->
      <section class="vp-theme-enhance__section">
        <div class="vp-theme-enhance__header">
          <span class="vp-theme-enhance__title">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M4 5h16a1 1 0 0 1 1 1v3H3V6a1 1 0 0 1 1-1Zm-1 6h8v8H4a1 1 0 0 1-1-1v-7Zm10 0h8v7a1 1 0 0 1-1 1h-7v-8Z"
              />
            </svg>
            布局切换
          </span>
        </div>

        <div class="vp-theme-enhance__segmented" role="radiogroup" aria-label="布局模式" @keydown="moveLayout">
          <button
            v-for="mode in LAYOUT_MODES"
            :key="mode.id"
            type="button"
            class="vp-theme-enhance__seg-item"
            :class="{ 'is-active': state.layoutMode === mode.id }"
            role="radio"
            :tabindex="state.layoutMode === mode.id ? 0 : -1"
            :title="mode.tip"
            :aria-checked="state.layoutMode === mode.id"
            :aria-label="mode.title"
            @click="store.setLayoutMode(mode.id)"
          >
            <!-- fullWidth -->
            <svg v-if="mode.id === 'fullWidth'" viewBox="0 0 28 20" width="28" height="20" aria-hidden="true">
              <rect x="1" y="1" width="26" height="4" rx="1" fill="currentColor" opacity=".85" />
              <rect x="1" y="7" width="6" height="12" rx="1" fill="currentColor" opacity=".45" />
              <rect x="9" y="7" width="18" height="12" rx="1" fill="currentColor" opacity=".7" />
            </svg>
            <!-- sidebar adjustable -->
            <svg
              v-else-if="mode.id === 'sidebarWidthAdjustableOnly'"
              viewBox="0 0 28 20"
              width="28"
              height="20"
              aria-hidden="true"
            >
              <rect x="1" y="1" width="26" height="4" rx="1" fill="currentColor" opacity=".85" />
              <rect x="1" y="7" width="9" height="12" rx="1" fill="currentColor" opacity=".45" />
              <rect x="12" y="7" width="15" height="12" rx="1" fill="currentColor" opacity=".7" />
            </svg>
            <!-- both adjustable -->
            <svg
              v-else-if="mode.id === 'bothWidthAdjustable'"
              viewBox="0 0 28 20"
              width="28"
              height="20"
              aria-hidden="true"
            >
              <rect x="1" y="1" width="26" height="4" rx="1" fill="currentColor" opacity=".85" />
              <rect x="1" y="7" width="8" height="12" rx="1" fill="currentColor" opacity=".45" />
              <rect x="11" y="7" width="16" height="12" rx="1" fill="currentColor" opacity=".7" />
            </svg>
            <!-- original -->
            <svg v-else viewBox="0 0 28 20" width="28" height="20" aria-hidden="true">
              <rect x="4" y="1" width="20" height="4" rx="1" fill="currentColor" opacity=".85" />
              <rect x="4" y="7" width="5" height="12" rx="1" fill="currentColor" opacity=".45" />
              <rect x="11" y="7" width="13" height="12" rx="1" fill="currentColor" opacity=".7" />
            </svg>
          </button>
        </div>
      </section>

      <!-- 主题色 -->
      <section class="vp-theme-enhance__section">
        <div class="vp-theme-enhance__header">
          <span class="vp-theme-enhance__title">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 2c-4.4 3.2-7 6.9-7 10.5A7 7 0 0 0 12 20a7 7 0 0 0 7-7.5C19 8.9 16.4 5.2 12 2Zm0 15a2.5 2.5 0 1 1 0-5a2.5 2.5 0 0 1 0 5Z"
              />
            </svg>
            主题色
          </span>
          <label class="vp-theme-enhance__spread">
            扩散
            <button
              type="button"
              class="vp-theme-enhance__switch"
              :class="{ 'is-checked': state.themeSpread }"
              role="switch"
              aria-label="主题色扩散"
              :aria-checked="state.themeSpread"
              @click="store.setThemeSpread(!state.themeSpread)"
            >
              <span class="action" />
            </button>
          </label>
        </div>

        <div class="vp-theme-enhance__color-list">
          <button
            v-for="opt in THEME_COLOR_OPTIONS"
            :key="opt.id"
            type="button"
            class="vp-theme-enhance__color"
            :class="{ 'is-active': state.themeColor === opt.id }"
            :aria-label="opt.label"
            :aria-pressed="state.themeColor === opt.id"
            @click="store.setThemeColor(opt.id)"
          >
            <span class="swatch" :style="{ backgroundColor: opt.color }" />
            <span class="label">{{ opt.label }}</span>
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
