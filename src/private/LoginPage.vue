<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import LoginForm from './LoginForm.vue'
import type { PenxThemeConfig } from '../breadcrumb/types'
import { tryLogin, resolveAuthTargets } from './auth'

const props = withDefaults(defineProps<{
  /** preview：独立演示页，只展示 UI，不真正鉴权解锁 */
  mode?: 'gate' | 'preview'
  title?: string
  subtitle?: string
}>(), {
  mode: 'preview',
  title: '登录',
  subtitle: 'Penx 私密文章登录页预览（静态站点仅防君子）',
})

const emit = defineEmits<{
  success: []
}>()

const { theme, frontmatter, page } = useData<PenxThemeConfig>()
const formRef = ref<InstanceType<typeof LoginForm> | null>(null)
const loading = ref(false)

const privateOpts = computed(() => {
  const raw = theme.value.penxPrivate
  if (!raw || raw === false)
    return { enabled: false }
  return raw
})

function onSubmit(payload: { username: string, password: string }) {
  if (props.mode === 'preview') {
    formRef.value?.setError('演示页：请到「私密文章示例」页验证真实登录')
    return
  }

  loading.value = true
  try {
    const opts = privateOpts.value
    if (!opts.enabled) {
      formRef.value?.setError('未开启 penxPrivate.enabled')
      return
    }

    const targets = resolveAuthTargets(
      frontmatter.value as Record<string, unknown>,
      page.value.relativePath,
      opts,
    )
    if (!targets.length) {
      formRef.value?.setError('未配置可用凭证（username/password、realm 或 pages）')
      return
    }

    const ok = tryLogin(payload.username, payload.password, targets, {
      expire: opts.expire,
      session: opts.session,
    })
    if (!ok) {
      formRef.value?.setError('用户名或密码错误')
      return
    }
    emit('success')
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="penx-login-page">
    <div class="penx-login-page__card">
      <LoginForm
        ref="formRef"
        :title="props.title"
        :subtitle="props.subtitle"
        :loading="loading"
        @submit="onSubmit"
      />
    </div>
  </div>
</template>
