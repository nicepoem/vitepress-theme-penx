<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { useData, useRoute } from 'vitepress'
import LoginPage from './LoginPage.vue'
import type { PenxThemeConfig } from '../breadcrumb/types'
import { clearAuthTargets, isAuthenticated, resolveAuthTargets } from './auth'

const { theme, frontmatter, page } = useData<PenxThemeConfig>()
const route = useRoute()
const unlocked = ref(false)

const privateOpts = computed(() => {
  const raw = theme.value.penxPrivate
  if (!raw || raw === false)
    return { enabled: false as const }
  return { enabled: true as const, ...raw }
})

const isPrivatePage = computed(() => {
  if (!privateOpts.value.enabled)
    return false
  return frontmatter.value.private === true
})

const targets = computed(() => {
  if (!isPrivatePage.value)
    return []
  return resolveAuthTargets(
    frontmatter.value as Record<string, unknown>,
    page.value.relativePath,
    privateOpts.value,
  )
})

const locked = computed(() => {
  if (!isPrivatePage.value)
    return false
  if (unlocked.value)
    return false
  if (!targets.value.length)
    return true
  return !isAuthenticated(targets.value)
})

const showLogout = computed(() => {
  if (!isPrivatePage.value || locked.value)
    return false
  if (privateOpts.value.enabled === false)
    return false
  return privateOpts.value.showLogout !== false
})

const loginTitle = computed(() => {
  if (!privateOpts.value.enabled)
    return '私密文章'
  return privateOpts.value.loginTitle || '私密文章'
})

const loginSubtitle = computed(() => {
  if (!privateOpts.value.enabled)
    return ''
  return privateOpts.value.loginSubtitle || ''
})

function syncDom(lockedNow: boolean) {
  if (typeof document === 'undefined')
    return
  document.documentElement.classList.toggle('penx-private-locked', lockedNow)
}

watch(
  () => [route.path, isPrivatePage.value, targets.value] as const,
  () => {
    unlocked.value = false
    syncDom(locked.value)
  },
  { immediate: true },
)

watch(locked, (v) => syncDom(v), { immediate: true })

onUnmounted(() => syncDom(false))

function onSuccess() {
  unlocked.value = true
  syncDom(false)
}

function onLogout() {
  clearAuthTargets(targets.value)
  unlocked.value = false
  syncDom(true)
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="locked"
      class="penx-private-gate"
      role="dialog"
      aria-modal="true"
      aria-label="私密文章登录"
    >
      <LoginPage
        mode="gate"
        :title="loginTitle"
        :subtitle="loginSubtitle"
        @success="onSuccess"
      />
    </div>

    <button
      v-if="showLogout"
      type="button"
      class="penx-private-logout"
      aria-label="退出登录"
      @click="onLogout"
    >
      退出登录
    </button>
  </Teleport>
</template>
