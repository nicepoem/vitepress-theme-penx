import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vitepress'

/** 初始 HTML 展示全部文章。挂载后读取 URL，浏览器前进后退也可恢复筛选。 */
export function useArchiveFilter(key: () => string, has: (value: string) => boolean) {
  const router = useRouter()
  const mounted = ref(false)
  onMounted(() => { mounted.value = true })

  const active = computed(() => {
    if (!mounted.value)
      return ''
    const value = new URLSearchParams(router.route.query).get(key())
    return value && has(value) ? value : ''
  })

  function select(value = '') {
    const url = new URL(window.location.href)
    if (value)
      url.searchParams.set(key(), value)
    else
      url.searchParams.delete(key())
    if (url.href !== window.location.href)
      return router.go(url.href)
  }

  return { active, select }
}
