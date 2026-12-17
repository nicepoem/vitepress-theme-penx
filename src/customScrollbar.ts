type ScrollAxis = 'x' | 'y'
type Disposer = () => void

const MIN_THUMB_SIZE = 32

interface ScrollMetrics {
  scrollSize: number
  clientSize: number
  scrollPos: number
}

interface MountScrollbarOptions {
  container: HTMLElement
  mountTarget: HTMLElement
  axis: ScrollAxis
  trackExtraClass?: string
  getMetrics: () => ScrollMetrics
  setScroll: (pos: number) => void
  bindScroll: (handler: () => void) => Disposer
  observeTargets: Element[]
}

let globalMounted = false

function mountScrollbar(options: MountScrollbarOptions): Disposer | undefined {
  const {
    container,
    mountTarget,
    axis,
    trackExtraClass = '',
    getMetrics,
    setScroll,
    bindScroll,
    observeTargets,
  } = options

  if (container.dataset.customScrollbarInit === 'true')
    return

  container.dataset.customScrollbarInit = 'true'
  container.classList.add('has-custom-scrollbar')

  const track = document.createElement('div')
  track.className = `vp-custom-scrollbar is-${axis === 'x' ? 'horizontal' : 'vertical'} ${trackExtraClass}`.trim()
  track.setAttribute('aria-hidden', 'true')

  const thumb = document.createElement('div')
  thumb.className = 'vp-custom-scrollbar-thumb'
  track.appendChild(thumb)
  mountTarget.appendChild(track)

  let hideTimer: ReturnType<typeof setTimeout> | undefined
  let dragging = false
  let dragStart = 0
  let dragStartScroll = 0
  let disposed = false

  const showBar = () => {
    container.classList.add('is-scrollbar-active')
    if (hideTimer)
      clearTimeout(hideTimer)
    hideTimer = setTimeout(() => {
      if (!dragging)
        container.classList.remove('is-scrollbar-active')
    }, 1000)
  }

  const update = () => {
    if (disposed)
      return

    const { scrollSize, clientSize, scrollPos } = getMetrics()

    if (scrollSize <= clientSize + 1) {
      track.hidden = true
      return
    }

    track.hidden = false

    if (axis === 'x') {
      const trackSize = track.clientWidth
      const thumbSize = Math.max(MIN_THUMB_SIZE, (clientSize / scrollSize) * trackSize)
      const maxScroll = scrollSize - clientSize
      const maxTravel = trackSize - thumbSize
      const offset = maxScroll > 0 ? (scrollPos / maxScroll) * maxTravel : 0

      thumb.style.width = `${thumbSize}px`
      thumb.style.height = ''
      thumb.style.transform = `translateX(${offset}px)`
    }
    else {
      const trackSize = track.clientHeight
      const thumbSize = Math.max(MIN_THUMB_SIZE, (clientSize / scrollSize) * trackSize)
      const maxScroll = scrollSize - clientSize
      const maxTravel = trackSize - thumbSize
      const offset = maxScroll > 0 ? (scrollPos / maxScroll) * maxTravel : 0

      thumb.style.height = `${thumbSize}px`
      thumb.style.width = ''
      thumb.style.transform = `translateY(${offset}px)`
    }
  }

  const onScroll = () => {
    update()
    showBar()
  }

  const unbindScroll = bindScroll(onScroll)

  container.addEventListener('mouseenter', showBar)

  const onTrackMouseDown = (event: MouseEvent) => {
    if (event.target === thumb)
      return

    const rect = track.getBoundingClientRect()
    const metrics = getMetrics()

    if (axis === 'x') {
      const clickPos = event.clientX - rect.left
      const thumbSize = thumb.clientWidth
      const trackSize = track.clientWidth
      const maxScroll = metrics.scrollSize - metrics.clientSize
      const maxTravel = trackSize - thumbSize
      const target = clickPos - thumbSize / 2
      const ratio = maxTravel > 0 ? Math.max(0, Math.min(1, target / maxTravel)) : 0
      setScroll(ratio * maxScroll)
    }
    else {
      const clickPos = event.clientY - rect.top
      const thumbSize = thumb.clientHeight
      const trackSize = track.clientHeight
      const maxScroll = metrics.scrollSize - metrics.clientSize
      const maxTravel = trackSize - thumbSize
      const target = clickPos - thumbSize / 2
      const ratio = maxTravel > 0 ? Math.max(0, Math.min(1, target / maxTravel)) : 0
      setScroll(ratio * maxScroll)
    }

    showBar()
  }

  track.addEventListener('mousedown', onTrackMouseDown)

  const onThumbMouseDown = (event: MouseEvent) => {
    dragging = true
    dragStart = axis === 'x' ? event.clientX : event.clientY
    dragStartScroll = getMetrics().scrollPos
    document.body.classList.add('vp-custom-scrollbar-dragging')
    event.preventDefault()
  }

  thumb.addEventListener('mousedown', onThumbMouseDown)

  const onMouseMove = (event: MouseEvent) => {
    if (!dragging)
      return

    const metrics = getMetrics()

    if (axis === 'x') {
      const trackSize = track.clientWidth
      const thumbSize = thumb.clientWidth
      const maxScroll = metrics.scrollSize - metrics.clientSize
      const maxTravel = trackSize - thumbSize
      if (maxTravel <= 0)
        return

      const delta = event.clientX - dragStart
      setScroll(dragStartScroll + (delta / maxTravel) * maxScroll)
    }
    else {
      const trackSize = track.clientHeight
      const thumbSize = thumb.clientHeight
      const maxScroll = metrics.scrollSize - metrics.clientSize
      const maxTravel = trackSize - thumbSize
      if (maxTravel <= 0)
        return

      const delta = event.clientY - dragStart
      setScroll(dragStartScroll + (delta / maxTravel) * maxScroll)
    }
  }

  const onMouseUp = () => {
    if (!dragging)
      return

    dragging = false
    document.body.classList.remove('vp-custom-scrollbar-dragging')
    showBar()
  }

  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)

  const resizeObserver = new ResizeObserver(() => update())
  observeTargets.forEach(target => resizeObserver.observe(target))

  const mutationObserver = new MutationObserver(() => update())
  observeTargets.forEach((target) => {
    if (target instanceof HTMLElement)
      mutationObserver.observe(target, { childList: true, subtree: true, characterData: true })
  })

  window.addEventListener('resize', update, { passive: true })

  requestAnimationFrame(update)

  return () => {
    if (disposed)
      return
    disposed = true

    if (hideTimer)
      clearTimeout(hideTimer)

    unbindScroll()
    container.removeEventListener('mouseenter', showBar)
    track.removeEventListener('mousedown', onTrackMouseDown)
    thumb.removeEventListener('mousedown', onThumbMouseDown)
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
    window.removeEventListener('resize', update)
    resizeObserver.disconnect()
    mutationObserver.disconnect()
    track.remove()
    container.classList.remove('has-custom-scrollbar', 'is-scrollbar-active')
    delete container.dataset.customScrollbarInit
    document.body.classList.remove('vp-custom-scrollbar-dragging')
  }
}

/** 右侧全局页面滚动条（plume 风格，无原生上下箭头） */
export function setupGlobalScrollbar() {
  if (typeof window === 'undefined' || globalMounted)
    return

  const root = document.documentElement
  // 状态 class 挂在 body，避免频繁改动 html class
  const dispose = mountScrollbar({
    container: document.body,
    mountTarget: document.body,
    axis: 'y',
    trackExtraClass: 'is-global',
    getMetrics: () => ({
      scrollSize: root.scrollHeight,
      clientSize: window.innerHeight,
      scrollPos: window.scrollY,
    }),
    setScroll: pos => window.scrollTo({ top: pos, behavior: 'auto' }),
    bindScroll: (handler) => {
      window.addEventListener('scroll', handler, { passive: true })
      return () => window.removeEventListener('scroll', handler)
    },
    observeTargets: [root, document.body],
  })

  if (dispose)
    globalMounted = true
}

let sidebarDispose: Disposer | undefined
let sidebarEl: HTMLElement | undefined

/** 侧边栏滚动条：与全局同一套自定义样式 */
export function setupSidebarScrollbar() {
  if (typeof window === 'undefined')
    return

  const el = document.querySelector('.VPSidebar') as HTMLElement | null

  if (!el) {
    sidebarDispose?.()
    sidebarDispose = undefined
    sidebarEl = undefined
    return
  }

  if (el === sidebarEl && el.dataset.customScrollbarInit === 'true')
    return

  sidebarDispose?.()
  sidebarDispose = undefined
  sidebarEl = el

  sidebarDispose = mountScrollbar({
    container: el,
    mountTarget: el,
    axis: 'y',
    trackExtraClass: 'is-sidebar',
    getMetrics: () => ({
      scrollSize: el.scrollHeight,
      clientSize: el.clientHeight,
      scrollPos: el.scrollTop,
    }),
    setScroll: (pos) => {
      el.scrollTop = pos
    },
    bindScroll: (handler) => {
      el.addEventListener('scroll', handler, { passive: true })
      return () => el.removeEventListener('scroll', handler)
    },
    observeTargets: [el],
  })
}

let codeBlockDisposers: Disposer[] = []

/** 代码块横向滚动条：与全局 / 侧栏同一套自定义样式 */
export function setupCodeBlockScrollbars() {
  if (typeof window === 'undefined')
    return

  codeBlockDisposers.forEach(dispose => dispose())
  codeBlockDisposers = []

  const blocks = document.querySelectorAll<HTMLElement>('.vp-doc div[class*="language-"]')

  blocks.forEach((wrap) => {
    const pre = wrap.querySelector(':scope > pre') as HTMLElement | null
    if (!pre)
      return

    const dispose = mountScrollbar({
      container: wrap,
      mountTarget: wrap,
      axis: 'x',
      trackExtraClass: 'is-code',
      getMetrics: () => ({
        scrollSize: pre.scrollWidth,
        clientSize: pre.clientWidth,
        scrollPos: pre.scrollLeft,
      }),
      setScroll: (pos) => {
        pre.scrollLeft = pos
      },
      bindScroll: (handler) => {
        pre.addEventListener('scroll', handler, { passive: true })
        return () => pre.removeEventListener('scroll', handler)
      },
      observeTargets: [pre, wrap],
    })

    if (dispose)
      codeBlockDisposers.push(dispose)
  })
}
