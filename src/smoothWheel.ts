// Smooth discrete wheel notches while leaving fine-grained trackpad input native.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let targetY = 0
let lastWheel = -Infinity

function scrollWheel(event: WheelEvent) {
  if (event.defaultPrevented || !event.cancelable || reducedMotion.matches ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.deltaX || !event.deltaY) return

  const delta = event.deltaY
  const discretePixels = Number.isInteger(delta) && (delta % 100 === 0 || delta % 120 === 0)
  if (event.deltaMode === WheelEvent.DOM_DELTA_PIXEL && !discretePixels) return

  for (const element of event.composedPath()) {
    if (!(element instanceof Element) || element === document.body) break
    if (element.matches('model-viewer, select, input, textarea, [contenteditable="true"]')) return
    if (element.scrollHeight > element.clientHeight && /auto|scroll/.test(getComputedStyle(element).overflowY)) return
  }

  const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 :
    event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? innerHeight : 1
  const now = performance.now()
  const start = now - lastWheel < 180 ? targetY : scrollY
  targetY = Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0, start + delta * unit))
  lastWheel = now
  event.preventDefault()
  window.scrollTo({ top: targetY, behavior: 'smooth' })
}

window.addEventListener('wheel', scrollWheel, { passive: false })
if (import.meta.hot) import.meta.hot.dispose(() => window.removeEventListener('wheel', scrollWheel))
