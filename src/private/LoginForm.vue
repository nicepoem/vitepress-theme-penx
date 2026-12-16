<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'

const props = withDefaults(defineProps<{
  title?: string
  subtitle?: string
  loading?: boolean
}>(), {
  title: '私密内容',
  subtitle: '',
  loading: false,
})

const emit = defineEmits<{
  submit: [payload: { username: string, password: string }]
  reset: []
}>()

const username = ref('')
const password = ref('')
const error = ref('')
const usernameInput = ref<HTMLInputElement | null>(null)

onMounted(() => {
  nextTick(() => usernameInput.value?.focus())
})

function onSubmit() {
  error.value = ''
  if (!username.value.trim() || !password.value) {
    error.value = '请填写用户名和密码'
    return
  }
  emit('submit', {
    username: username.value,
    password: password.value,
  })
}

function onReset() {
  username.value = ''
  password.value = ''
  error.value = ''
  emit('reset')
  nextTick(() => usernameInput.value?.focus())
}

function setError(message: string) {
  error.value = message
}

defineExpose({ setError, onReset })
</script>

<template>
  <form class="penx-login-form" @submit.prevent="onSubmit">
    <h2 class="penx-login-form__title">{{ props.title }}</h2>
    <p v-if="props.subtitle" class="penx-login-form__subtitle">{{ props.subtitle }}</p>

    <label class="penx-login-form__field">
      <span class="penx-login-form__label">用户名</span>
      <input
        ref="usernameInput"
        v-model="username"
        class="penx-login-form__input"
        type="text"
        name="username"
        autocomplete="username"
        placeholder="请输入用户名"
        :disabled="props.loading"
      >
    </label>

    <label class="penx-login-form__field">
      <span class="penx-login-form__label">密码</span>
      <input
        v-model="password"
        class="penx-login-form__input"
        type="password"
        name="password"
        autocomplete="current-password"
        placeholder="请输入密码"
        :disabled="props.loading"
      >
    </label>

    <p v-if="error" class="penx-login-form__error" role="alert">{{ error }}</p>

    <div class="penx-login-form__actions">
      <button
        type="button"
        class="penx-login-form__btn penx-login-form__btn--ghost"
        :disabled="props.loading"
        @click="onReset"
      >
        重置
      </button>
      <button
        type="submit"
        class="penx-login-form__btn penx-login-form__btn--primary"
        :disabled="props.loading"
      >
        {{ props.loading ? '验证中…' : '登录' }}
      </button>
    </div>
  </form>
</template>
