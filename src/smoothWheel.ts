// Wheel deltas vary with device, driver, browser zoom and OS settings.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const listeners = new AbortController()
let frame = 0
let target = 0
let position = 0
let lastApplied = 0
let lastFrame = 0
let dampingMs = 100

function stop() {
  cancelAnimationFrame(frame)
  frame = 0
}

function advance(now: number) {
  if (Math.abs(scrollY - lastApplied) > 1 || reducedMotion.matches) return stop()
  const elapsed = Math.max(1, Math.min(now - lastFrame, 64))
  lastFrame = now
  const fraction = 1 - Math.exp(-elapsed / dampingMs)
  position += (target - position) * fraction
  if (Math.abs(target - position) < 0.6) position = target
  window.scrollTo({ top: position, behavior: 'instant' })
  lastApplied = scrollY
  frame = position === target ? 0 : requestAnimationFrame(advance)
}

function onWheel(event: WheelEvent) {
  if (event.defaultPrevented || !event.cancelable || reducedMotion.matches ||
      document.body.style.overflow === 'hidden' ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return stop()

  for (const element of event.composedPath()) {
    if (!(element instanceof Element) || element === document.body) break
    if (element.matches('model-viewer, select, input, textarea, [contenteditable="true"], [role="dialog"]')) return stop()
    if (element.scrollHeight > element.clientHeight && /auto|scroll/.test(getComputedStyle(element).overflowY)) return stop()
  }

  const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 :
    event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? innerHeight : 1
  const delta = event.deltaY * unit
  const maxY = Math.max(0, document.documentElement.scrollHeight - innerHeight)
  if (!frame || Math.abs(scrollY - lastApplied) > 1 || (target - position) * delta < 0) {
    position = lastApplied = target = scrollY
    lastFrame = performance.now()
  }
  target = Math.min(maxY, Math.max(0, target + delta))
  // Fine trackpad input follows the fingers closely; larger notches coast longer.
  dampingMs = Math.min(125, 22 + Math.abs(delta))
  event.preventDefault()
  if (!frame) frame = requestAnimationFrame(advance)
}

const options = { signal: listeners.signal }
window.addEventListener('wheel', onWheel, { ...options, passive: false })
for (const type of ['pointerdown', 'touchstart', 'keydown', 'hashchange', 'blur']) {
  window.addEventListener(type, stop, { ...options, passive: true, capture: true })
}
reducedMotion.addEventListener('change', stop, options)
if (import.meta.hot) import.meta.hot.dispose(() => { stop(); listeners.abort() })
