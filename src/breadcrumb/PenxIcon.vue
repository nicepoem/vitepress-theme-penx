<script setup lang="ts">
withDefaults(defineProps<{
  name: 'home' | 'author' | 'date' | 'update' | 'words' | 'time'
  size?: number
}>(), {
  size: 14,
})
</script>

<template>
  <!-- 统一线框图标（stroke 风格） -->
  <svg
    class="penx-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="name === 'home'">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </template>

    <template v-else-if="name === 'author'">
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5 19.5c1.6-3.2 4-4.75 7-4.75s5.4 1.55 7 4.75" />
    </template>

    <template v-else-if="name === 'date'">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
    </template>

    <template v-else-if="name === 'update'">
      <path d="M4.5 12a7.5 7.5 0 0 1 12.7-5.4L19 9" />
      <path d="M19.5 4v5h-5" />
      <path d="M19.5 12a7.5 7.5 0 0 1-12.7 5.4L5 15" />
      <path d="M4.5 20v-5h5" />
    </template>

    <template v-else-if="name === 'words'">
      <path d="M8 5h11a1.5 1.5 0 0 1 1.5 1.5V19L16 16.5H8A1.5 1.5 0 0 1 6.5 15V6.5A1.5 1.5 0 0 1 8 5Z" />
      <path d="M10 9h6M10 12.5h4" />
    </template>

    <template v-else>
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 7.5v5l3.25 2" />
    </template>
  </svg>
</template>
