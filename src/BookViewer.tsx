import { Maximize2, MoveHorizontal, RefreshCw, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ModelViewerElement } from '@google/model-viewer'
import './BookViewer.css'

type Language = 'vi' | 'en'
type ViewerState = 'loading' | 'ready' | 'fallback'
type PresetKey = 'isometric' | 'front' | 'spine' | 'back'

const assetBase = `${import.meta.env.BASE_URL}content/book-3d/`
const initialOrbit = '-26deg 87deg 103%'
const initialFieldOfView = 'auto'

const PRESET_ORBITS: Record<PresetKey, string> = {
  front: '-8deg 88deg 90%',
  isometric: '-32deg 77deg 95%',
  spine: '-88deg 90deg 100%',
  back: '172deg 88deg 90%',
}

const copy = {
  vi: {
    alt: 'Bìa sách Các bài toán xác suất nâng cao về đường đi ngẫu nhiên',
    model: 'Mô hình 3D của cuốn sách. Dùng Page Up và Page Down để thu phóng.',
    controls: 'Điều khiển sách 3D',
    drag: 'Kéo để xoay',
    dragStudio: 'Kéo 360° để xoay · Lăn chuột để thu phóng',
    zoomIn: 'Phóng to',
    zoomOut: 'Thu nhỏ',
    reset: 'Đặt lại góc nhìn',
    expand: 'Mở rộng mô hình sách',
    expandBadge: 'Mở to 3D',
    closeStudio: 'Đóng chế độ xem lớn',
    studioLabel: 'Không gian tương tác sách 3D',
    studioMeta: 'Phiên bản thứ 2 · 425 trang · Song ngữ Việt–Anh · ISBN 978-632-6263-01-5',
    studioTitle: 'Các bài toán xác suất nâng cao về đường đi ngẫu nhiên',
    autoRotate: 'Tự xoay',
    presetsLabel: 'Góc nhìn nhanh',
    presets: {
      front: 'Bìa trước',
      isometric: 'Nghiêng 3D',
      spine: 'Gáy sách',
      back: 'Bìa sau',
    },
    loading: 'Đang tải mô hình 3D…',
    fallback: 'Không thể tải mô hình 3D. Đang hiển thị ảnh bìa.',
  },
  en: {
    alt: 'Cover of Advanced Probability Problems on Random Paths',
    model: '3D model of the book. Use Page Up and Page Down to zoom.',
    controls: '3D book controls',
    drag: 'Drag to rotate',
    dragStudio: 'Drag 360° to rotate · Scroll to zoom',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    reset: 'Reset view',
    expand: 'Expand 3D book view',
    expandBadge: 'Expand 3D',
    closeStudio: 'Close expanded view',
    studioLabel: 'Interactive 3D book studio',
    studioMeta: 'Second edition · 425 pages · Bilingual VI–EN · ISBN 978-632-6263-01-5',
    studioTitle: 'Advanced Probability Problems on Random Paths',
    autoRotate: 'Auto-rotate',
    presetsLabel: 'Quick angles',
    presets: {
      front: 'Front cover',
      isometric: '3D angle',
      spine: 'Spine',
      back: 'Back cover',
    },
    loading: 'Loading the 3D model…',
    fallback: 'Showing the cover image. The 3D model could not load.',
  },
}

const vietnameseViews = {
  left: 'Mặt bên trái của sách',
  right: 'Mặt bên phải của sách',
  front: 'Mặt trước của sách',
  back: 'Mặt sau của sách',
  'upper-left': 'Phía trên bên trái của sách',
  'upper-right': 'Phía trên bên phải của sách',
  'upper-front': 'Phía trên mặt trước của sách',
  'upper-back': 'Phía trên mặt sau của sách',
  'lower-left': 'Phía dưới bên trái của sách',
  'lower-right': 'Phía dưới bên phải của sách',
  'lower-front': 'Phía dưới mặt trước của sách',
  'lower-back': 'Phía dưới mặt sau của sách',
  'interaction-prompt': 'Kéo hoặc dùng các phím mũi tên để xoay.',
}

function localizeViewer(viewer: ModelViewerElement, language: Language) {
  viewer.alt = copy[language].model
  viewer.a11y = language === 'vi' ? vietnameseViews : null
}

function supportsWebGL() {
  const context = document.createElement('canvas').getContext('webgl2')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return context !== null
}

interface BookViewerProps {
  language: Language
  expanded?: boolean
  onExpandedChange?: (next: boolean) => void
}

export default function BookViewer({
  language,
  expanded = false,
  onExpandedChange,
}: BookViewerProps) {
  const mount = useRef<HTMLDivElement>(null)
  const viewer = useRef<ModelViewerElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const lastFocusedRef = useRef<HTMLElement | null>(null)
  const locale = useRef(language)
  const startLoading = useRef<(() => void) | null>(null)
  const [state, setState] = useState<ViewerState>('loading')
  const [activePreset, setActivePreset] = useState<PresetKey | null>(null)
  const [autoRotate, setAutoRotate] = useState(false)
  const text = copy[language]

  useEffect(() => {
    locale.current = language
    if (viewer.current) localizeViewer(viewer.current, language)
  }, [language])

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const events = new AbortController()
    let firstFrame = 0
    let secondFrame = 0
    let readyFrame = 0
    let started = false

    const matchMotion = () => {
      if (viewer.current) viewer.current.interpolationDecay = motion.matches ? 0 : 50
    }

    const showPoster = () => {
      cancelAnimationFrame(readyFrame)
      viewer.current?.remove()
      viewer.current = null
      setState('fallback')
    }

    const load = async () => {
      if (started) return
      started = true

      try {
        if (!supportsWebGL()) {
          showPoster()
          return
        }

        await import('@google/model-viewer')
        if (events.signal.aborted || !mount.current) return

        const element = document.createElement('model-viewer')
        viewer.current = element
        localizeViewer(element, locale.current)
        element.setAttribute('camera-controls', '')
        element.setAttribute('camera-orbit', initialOrbit)
        element.setAttribute('field-of-view', initialFieldOfView)
        element.setAttribute('max-camera-orbit', 'auto auto 165%')
        element.setAttribute('min-camera-orbit', 'auto auto 70%')
        element.setAttribute('interaction-prompt', 'none')
        element.setAttribute('touch-action', 'pan-y')
        element.setAttribute('disable-pan', '')
        element.setAttribute('disable-tap', '')
        element.setAttribute('loading', 'eager')
        element.setAttribute('environment-image', 'neutral')
        element.setAttribute('shadow-intensity', '0.55')
        element.setAttribute('shadow-softness', '0.85')
        element.setAttribute('tone-mapping', 'none')
        element.setAttribute('exposure', '0.94')
        element.addEventListener('error', showPoster, { signal: events.signal })
        element.addEventListener(
          'poster-dismissed',
          () => {
            readyFrame = requestAnimationFrame(() => setState('ready'))
          },
          { once: true, signal: events.signal },
        )
        motion.addEventListener('change', matchMotion, { signal: events.signal })
        matchMotion()
        element.src = `${assetBase}random-paths.glb`
        mount.current.append(element)
      } catch {
        if (!events.signal.aborted) showPoster()
      }
    }

    startLoading.current = () => void load()
    firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => void load())
    })

    return () => {
      events.abort()
      cancelAnimationFrame(firstFrame)
      cancelAnimationFrame(secondFrame)
      cancelAnimationFrame(readyFrame)
      viewer.current?.remove()
      viewer.current = null
      startLoading.current = null
    }
  }, [])

  // Manage expanded studio lifecycle, deep zoom range, Escape shortcut & focus restoration
  useEffect(() => {
    const model = viewer.current
    if (expanded) {
      startLoading.current?.()
      if (document.activeElement instanceof HTMLElement) {
        lastFocusedRef.current = document.activeElement
      }
      const prevOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'

      if (model) {
        model.setAttribute('min-camera-orbit', 'auto auto 44%')
        model.setAttribute('max-camera-orbit', 'auto auto 185%')
        model.setAttribute('touch-action', 'none')
      }

      const focusTimer = requestAnimationFrame(() => {
        closeButtonRef.current?.focus({ preventScroll: true })
      })

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onExpandedChange?.(false)
        }
      }
      window.addEventListener('keydown', handleKeyDown)

      return () => {
        cancelAnimationFrame(focusTimer)
        window.removeEventListener('keydown', handleKeyDown)
        document.body.style.overflow = prevOverflow
        if (model) {
          model.setAttribute('min-camera-orbit', 'auto auto 70%')
          model.setAttribute('max-camera-orbit', 'auto auto 165%')
          model.setAttribute('touch-action', 'pan-y')
          model.removeAttribute('auto-rotate')
        }
        setAutoRotate(false)
        setActivePreset(null)
        requestAnimationFrame(() => {
          lastFocusedRef.current?.focus({ preventScroll: true })
        })
      }
    }
  }, [expanded, onExpandedChange])

  useEffect(() => {
    const model = viewer.current
    if (!model) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (expanded && autoRotate && !reduced) {
      model.setAttribute('auto-rotate', '')
      model.setAttribute('rotation-per-second', '18deg')
    } else {
      model.removeAttribute('auto-rotate')
    }
  }, [autoRotate, expanded, state])

  function resetView() {
    const model = viewer.current
    if (!model) return
    setActivePreset(null)
    model.cameraOrbit = initialOrbit
    model.fieldOfView = initialFieldOfView
    model.requestUpdate('cameraOrbit')
    model.requestUpdate('fieldOfView')
    model.jumpCameraToGoal()
  }

  function applyPreset(preset: PresetKey) {
    const model = viewer.current
    if (!model) return
    setActivePreset(preset)
    model.cameraOrbit = PRESET_ORBITS[preset]
    model.requestUpdate('cameraOrbit')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      model.jumpCameraToGoal()
    }
  }

  function zoom(steps: number) {
    viewer.current?.zoom(steps)
  }

  function openStudio() {
    onExpandedChange?.(true)
  }

  function closeStudio() {
    onExpandedChange?.(false)
  }

  return (
    <div className="book-viewer-slot">
      {expanded ? (
        <div
          className="book-viewer-backdrop"
          aria-hidden="true"
          onClick={closeStudio}
        />
      ) : null}

      <figure
        className="book-viewer"
        data-state={state}
        data-expanded={expanded ? 'true' : undefined}
        role={expanded ? 'dialog' : undefined}
        aria-modal={expanded ? 'true' : undefined}
        aria-label={expanded ? text.studioLabel : undefined}
      >
        {expanded ? (
          <header className="book-viewer__studio-head">
            <div className="book-viewer__studio-titles">
              <span className="book-viewer__studio-meta">{text.studioMeta}</span>
              <strong className="book-viewer__studio-title">{text.studioTitle}</strong>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              className="book-viewer__studio-close"
              aria-label={text.closeStudio}
              onClick={closeStudio}
            >
              <span>Esc</span>
              <X size={18} aria-hidden="true" />
            </button>
          </header>
        ) : null}

        <div className="book-viewer__stage" onPointerDown={() => startLoading.current?.()}>
          <img
            className="book-viewer__poster"
            src={`${assetBase}poster.webp`}
            alt={text.alt}
            width="990"
            height="990"
            fetchPriority="high"
            draggable={false}
            hidden={state === 'ready'}
          />
          <div className="book-viewer__mount" ref={mount} inert={state !== 'ready'} />

          {!expanded && state === 'ready' && onExpandedChange ? (
            <button
              type="button"
              className="book-viewer__floating-expand"
              aria-label={text.expand}
              onClick={openStudio}
            >
              <Maximize2 size={13} aria-hidden="true" />
              <span>{text.expandBadge}</span>
            </button>
          ) : null}
        </div>

        <figcaption className="book-viewer__caption">
          {state === 'ready' ? (
            expanded ? (
              <div className="book-viewer__studio-dock">
                <div
                  className="book-viewer__presets"
                  role="group"
                  aria-label={text.presetsLabel}
                >
                  {(Object.keys(PRESET_ORBITS) as PresetKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className="book-viewer__preset"
                      aria-pressed={activePreset === key}
                      onClick={() => applyPreset(key)}
                    >
                      {text.presets[key]}
                    </button>
                  ))}
                </div>

                <span className="book-viewer__hint book-viewer__hint--studio">
                  <MoveHorizontal size={15} aria-hidden="true" />
                  {text.dragStudio}
                </span>

                <div className="book-viewer__controls" role="group" aria-label={text.controls}>
                  <button
                    type="button"
                    className="book-viewer__autorotate"
                    aria-pressed={autoRotate}
                    onClick={() => setAutoRotate((prev) => !prev)}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    <span>{text.autoRotate}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={text.zoomOut}
                    title={text.zoomOut}
                    onClick={() => zoom(-2)}
                  >
                    <ZoomOut size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={text.zoomIn}
                    title={text.zoomIn}
                    onClick={() => zoom(2)}
                  >
                    <ZoomIn size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={text.reset}
                    title={text.reset}
                    onClick={resetView}
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <span className="book-viewer__hint">
                  <MoveHorizontal size={15} aria-hidden="true" />
                  {text.drag}
                </span>
                <div className="book-viewer__controls" role="group" aria-label={text.controls}>
                  <button
                    type="button"
                    aria-label={text.zoomOut}
                    title={text.zoomOut}
                    onClick={() => zoom(-2)}
                  >
                    <ZoomOut size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={text.zoomIn}
                    title={text.zoomIn}
                    onClick={() => zoom(2)}
                  >
                    <ZoomIn size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={text.reset}
                    title={text.reset}
                    onClick={resetView}
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                  </button>
                  {onExpandedChange ? (
                    <button
                      type="button"
                      className="book-viewer__expand-icon"
                      aria-label={text.expand}
                      title={text.expand}
                      onClick={openStudio}
                    >
                      <Maximize2 size={15} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </>
            )
          ) : (
            <span className="book-viewer__status" role="status">
              {state === 'loading' ? text.loading : text.fallback}
            </span>
          )}
        </figcaption>
      </figure>
    </div>
  )
}
