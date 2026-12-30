import { readSeconds, type ReadEvent } from '~~/shared/reads'

// Counts one view when the article opens and one read once the reader has stayed and got halfway.
export function useReadCount(guideId: () => string | undefined, content: Ref<HTMLElement | null>) {
 let seconds = 0, halfway = false, sent = false, timer: ReturnType<typeof setInterval> | undefined
 // Counting must never get in a reader's way, so failures are ignored.
 const send = (event: ReadEvent) => { const id = guideId(); if (id) $fetch(`/api/guides/${encodeURIComponent(id)}/read`, { method: 'POST', body: { event }, keepalive: true }).catch(() => {}) }
 function stop() { clearInterval(timer); removeEventListener('scroll', checkScroll) }
 function check() { if (sent || !halfway || seconds < readSeconds) return; sent = true; stop(); send('read') }
 function reachedHalfway() { halfway = true; check() }
 function checkScroll() {
  const box = content.value?.getBoundingClientRect()
  if (box?.height && box.top + box.height / 2 <= innerHeight) { removeEventListener('scroll', checkScroll); reachedHalfway() }
 }
 onMounted(() => {
  send('view')
  addEventListener('scroll', checkScroll, { passive: true })
  // Time only runs while the tab is showing. Checking position here covers articles short enough not to scroll.
  timer = setInterval(() => { if (document.visibilityState !== 'visible') return; seconds++; if (!halfway) checkScroll(); check() }, 1000)
 })
 onBeforeUnmount(stop)
 return { reachedHalfway }
}
