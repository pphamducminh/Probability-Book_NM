import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Frame,
  Link2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Square,
  X,
} from 'lucide-react'
import catalog from '../content/animations/catalog.json'
import casesMetaJson from './animationCasesMeta.json'
import { categoryRules, problemNotes } from './problemSummaries'
import type { Language } from './publication'
import './Illustrations.css'

const categories = [
  { vi: 'Bảng 2×2 cho phép đi chéo', en: '2×2 board with diagonal moves' },
  { vi: 'Bốn cạnh hình vuông', en: 'Four sides of a square' },
  { vi: 'Bàn cờ 3×3', en: '3×3 chessboard' },
  { vi: 'Các đỉnh tam giác đều', en: 'Vertices of an equilateral triangle' },
  { vi: 'Lưới đánh số 3×3', en: 'Numbered 3×3 grid' },
  { vi: 'Tổ ong bảy ô', en: 'Seven-cell honeycomb' },
  { vi: 'Đi theo cạnh lưới ô vuông', en: 'Moving along square-grid edges' },
]

interface CaseMeta {
  vb: number[]
  dur: number
  pts: number[][]
  vi: string[]
  en: string[]
}

const casesMeta = casesMetaJson as Record<string, CaseMeta>

interface Problem {
  code: string
  category: number
  cases: typeof catalog
}

const naturalCollator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })
const catalogByProblem = new Map<string, Problem>()
for (const entry of catalog) {
  let problem = catalogByProblem.get(entry.problem)
  if (!problem) {
    problem = { code: entry.problem, category: entry.category, cases: [] }
    catalogByProblem.set(entry.problem, problem)
  }
  problem.cases.push(entry)
}

const problems = [...catalogByProblem.values()].sort(
  (a, b) => a.category - b.category || naturalCollator.compare(a.code, b.code),
)
const filesBase = `${import.meta.env.BASE_URL}content/animations/`

// Cache cleaned static-board images (SMIL moving dot removed, zero DOM SVG injection)
const staticBoardCache = new Map<string, Promise<HTMLImageElement>>()

function loadStaticBoardImage(url: string): Promise<HTMLImageElement> {
  const existing = staticBoardCache.get(url)
  if (existing) return existing

  const promise = (async () => {
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to load SVG')
    const rawSvg = await response.text()
    const doc = new DOMParser().parseFromString(rawSvg, 'image/svg+xml')
    doc.querySelectorAll('animateMotion').forEach((anim) => {
      const parent = anim.parentElement
      if (parent && parent.tagName.toLowerCase() === 'circle') parent.remove()
      else anim.remove()
    })
    const serialized = new XMLSerializer().serializeToString(doc)
    const blobUrl = URL.createObjectURL(new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' }))
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => {
        URL.revokeObjectURL(blobUrl)
        reject(new Error('Failed to decode static board'))
      }
      img.src = blobUrl
    })
  })()

  promise.catch(() => staticBoardCache.delete(url))
  staticBoardCache.set(url, promise)
  return promise
}

function readUrlSelection() {
  const hashQuery = window.location.hash.includes('?')
    ? window.location.hash.slice(window.location.hash.indexOf('?') + 1)
    : ''
  const params = new URLSearchParams(hashQuery || window.location.search)
  const rawProblem = (params.get('problem') ?? '').trim().toLowerCase()
  const rawCategory = (params.get('category') ?? '').trim()
  const rawCase = (params.get('case') ?? '').trim().toUpperCase()

  const matchedProblem = problems.find((item) => item.code === rawProblem)
  const validCategory = /^[1-7]$/.test(rawCategory) ? rawCategory : ''
  const validCase = matchedProblem?.cases.some((c) => c.case === rawCase) ? rawCase : ''

  return {
    category: validCategory,
    problemCode: matchedProblem ? matchedProblem.code : '',
    caseName: validCase,
  }
}

const copy = {
  vi: {
    title: 'Tra cứu ảnh động',
    intro: 'Nhập mã bài hoặc lọc theo dạng bài để tìm các trường hợp minh họa trong bộ ảnh động của sách.',
    code: 'Mã bài',
    placeholder: 'Ví dụ 1.1 hoặc 3.9a',
    clear: 'Xóa mã bài',
    category: 'Dạng bài',
    allCategories: 'Tất cả dạng bài',
    problem: 'Bài toán',
    chooseProblem: 'Chọn bài toán',
    cases: 'Trường hợp',
    chooseCase: 'Chọn một trường hợp để xem ảnh động.',
    preview: 'Ảnh động',
    noSelection: 'Chưa chọn bài toán',
    noSelectionHint: 'Chọn bài toán và trường hợp để xem ảnh động tại đây.',
    noResults: 'Không tìm thấy bài toán phù hợp.',
    noResultsHint: 'Kiểm tra mã bài hoặc chọn một dạng bài khác.',
    suggestions: 'Gợi ý mã gần đúng:',
    prevProblem: (code: string) => `Bài ${code}`,
    nextProblem: (code: string) => `Bài ${code}`,
    prevProblemAria: (code: string) => `Bài trước: ${code}`,
    nextProblemAria: (code: string) => `Bài tiếp theo: ${code}`,
    typeBadge: (cat: number, name: string) => `Dạng ${cat} · ${name}`,
    shareLink: 'Sao chép liên kết',
    linkCopied: 'Đã chép liên kết',
    awaitingPlay: 'Sẵn sàng phát',
    awaitingPlayHint: 'Bấm “Phát ảnh động” để chạy liên tục, hoặc kéo thanh bước bên dưới để xem từng bước.',
    play: 'Phát ảnh động',
    replay: 'Phát lại',
    pause: 'Tạm dừng',
    resume: 'Tiếp tục',
    stop: 'Dừng',
    speed: 'Tốc độ',
    stepLabel: (cur: number, total: number) => `Bước ${cur} / ${total}`,
    stepTransition: (from: string, to: string) => `${from} → ${to}`,
    stepStart: (at: string) => `Xuất phát tại ${at}`,
    prevStep: 'Bước trước',
    nextStep: 'Bước tiếp',
    scrubberAria: 'Thanh trượt từng bước di chuyển',
    routeLabel: (total: number) => `Hành trình (${total} bước):`,
    loading: 'Đang tải ảnh động…',
    loadError: 'Không tải được ảnh động.',
    loadErrorHint: 'Bạn có thể thử lại hoặc chọn trường hợp khác.',
    retry: 'Thử lại',
    note: 'Ảnh động gốc dùng để xem nội bộ. Một số chuyển động có thể thiếu đoạn đầu. Các ảnh chưa được kiểm định như kết quả xác suất.',
    resultCount: (count: number) => `${count} bài toán`,
    imageAlt: (problem: string, caseName: string) => `Ảnh động bài ${problem}, trường hợp ${caseName}`,
  },
  en: {
    title: 'Animation library',
    intro: 'Enter a problem code or filter by problem type to explore the cases illustrated in the book’s animation collection.',
    code: 'Problem code',
    placeholder: 'e.g. 1.1 or 3.9a',
    clear: 'Clear problem code',
    category: 'Problem type',
    allCategories: 'All problem types',
    problem: 'Problem',
    chooseProblem: 'Choose a problem',
    cases: 'Cases',
    chooseCase: 'Choose a case to view its animation.',
    preview: 'Animation',
    noSelection: 'No problem selected',
    noSelectionHint: 'Choose a problem and a case to view its animation here.',
    noResults: 'No matching problems.',
    noResultsHint: 'Check the problem code or select a different problem type.',
    suggestions: 'Closest problem codes:',
    prevProblem: (code: string) => `Problem ${code}`,
    nextProblem: (code: string) => `Problem ${code}`,
    prevProblemAria: (code: string) => `Previous problem: ${code}`,
    nextProblemAria: (code: string) => `Next problem: ${code}`,
    typeBadge: (cat: number, name: string) => `Type ${cat} · ${name}`,
    shareLink: 'Copy link',
    linkCopied: 'Link copied',
    awaitingPlay: 'Ready to play',
    awaitingPlayHint: 'Select “Play animation” for continuous motion, or scrub the step bar below to inspect step by step.',
    play: 'Play animation',
    replay: 'Replay',
    pause: 'Pause',
    resume: 'Resume',
    stop: 'Stop',
    speed: 'Speed',
    stepLabel: (cur: number, total: number) => `Step ${cur} / ${total}`,
    stepTransition: (from: string, to: string) => `${from} → ${to}`,
    stepStart: (at: string) => `Start at ${at}`,
    prevStep: 'Previous step',
    nextStep: 'Next step',
    scrubberAria: 'Step-by-step path scrubber',
    routeLabel: (total: number) => `Route (${total} steps):`,
    loading: 'Loading animation…',
    loadError: 'Could not load the animation.',
    loadErrorHint: 'Try again or choose another case.',
    retry: 'Try again',
    note: 'These original animations are for internal viewing. Some animations may be missing the first segment. They have yet to be verified as probability results.',
    resultCount: (count: number) => `${count} ${count === 1 ? 'problem' : 'problems'}`,
    imageAlt: (problem: string, caseName: string) => `Animation for problem ${problem}, case ${caseName}`,
  },
}

type Playback = { id: number; status: 'loading' | 'playing' | 'error' }
type Speed = 0.5 | 1 | 2
const SPEEDS: Speed[] = [0.5, 1, 2]

export default function Illustrations({ language }: { language: Language }) {
  const labels = copy[language]
  const initial = useRef(readUrlSelection())
  const [code, setCode] = useState('')
  const [category, setCategory] = useState(initial.current.category)
  const [problemCode, setProblemCode] = useState(initial.current.problemCode)
  const [caseName, setCaseName] = useState(initial.current.caseName)
  const [playback, setPlayback] = useState<Playback | null>(null)
  const [speed, setSpeed] = useState<Speed>(1)
  const [paused, setPaused] = useState(false)
  const [customMode, setCustomMode] = useState(false)
  const [stepProgress, setStepProgress] = useState(0)
  const [boardImg, setBoardImg] = useState<HTMLImageElement | null>(null)
  const [boardStatus, setBoardStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [copiedLinkKey, setCopiedLinkKey] = useState('')

  const codeInput = useRef<HTMLInputElement>(null)
  const playButton = useRef<HTMLButtonElement>(null)
  const casesFieldset = useRef<HTMLFieldSetElement>(null)
  const viewerFigure = useRef<HTMLElement>(null)
  const stepCanvas = useRef<HTMLCanvasElement>(null)
  const nextPlaybackId = useRef(0)
  const playStartedAt = useRef(0)
  const stepProgressRef = useRef(0)

  const exactCode = code.trim().toLowerCase()
  const matchingProblems = problems.filter(
    (item) =>
      (!exactCode || item.code === exactCode) &&
      (!category || item.category === Number(category)),
  )
  const suggestions =
    exactCode && matchingProblems.length === 0
      ? problems
          .filter(
            (item) =>
              item.code.startsWith(exactCode) &&
              (!category || item.category === Number(category)),
          )
          .slice(0, 6)
      : []

  const problem =
    matchingProblems.find(({ code: match }) => match === problemCode) ??
    (matchingProblems.length === 1 ? matchingProblems[0] : undefined)
  const selected = problem?.cases.find((entry) => entry.case === caseName)
  const meta = selected ? casesMeta[selected.file] : undefined
  const totalSteps = meta ? Math.max(1, meta.pts.length - 1) : 0
  const nodeNames = meta ? meta[language] : []
  const noResults = matchingProblems.length === 0

  // Adjacent problems for Prev / Next navigation (scoped to category filter if set, else full book order)
  const navPool = category ? problems.filter((p) => p.category === Number(category)) : problems
  const activeIdx = problem ? navPool.findIndex((p) => p.code === problem.code) : -1
  const prevProblem = activeIdx > 0 ? navPool[activeIdx - 1] : undefined
  const nextProblem = activeIdx >= 0 && activeIdx < navPool.length - 1 ? navPool[activeIdx + 1] : undefined

  const currentLinkKey = `${problem?.code ?? ''}:${selected?.case ?? ''}:${language}`
  const linkCopied = copiedLinkKey === currentLinkKey && Boolean(problem)

  // Listen to browser Back/Forward or external #animations?problem=... hash paste
  useEffect(() => {
    function syncFromLocation() {
      const next = readUrlSelection()
      if (!next.problemCode && !next.category) return
      setCode('')
      setCategory(next.category)
      setProblemCode(next.problemCode)
      setCaseName(next.caseName)
      resetViewerState()
    }
    window.addEventListener('popstate', syncFromLocation)
    window.addEventListener('hashchange', syncFromLocation)
    return () => {
      window.removeEventListener('popstate', syncFromLocation)
      window.removeEventListener('hashchange', syncFromLocation)
    }
  }, [])

  // Sync current selection into URL query (?problem=...&case=...#animations) so reload & Back/Forward preserve state
  // while keeping location.hash === '#animations' when navigated from menu.
  useEffect(() => {
    const baseHash = window.location.hash.split('?')[0]
    if (baseHash !== '#animations') return
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (problem?.code) params.set('problem', problem.code)
    if (selected?.case) params.set('case', selected.case)
    const search = params.toString()
    const targetUrl = `${window.location.pathname}${search ? `?${search}` : ''}#animations`
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`
    if (window.location.hash === '#animations' && currentUrl !== targetUrl) {
      window.history.replaceState(null, '', targetUrl)
    }
  }, [category, problem?.code, selected?.case])

  function resetViewerState() {
    setPlayback(null)
    setPaused(false)
    setCustomMode(false)
    setStepProgress(0)
    stepProgressRef.current = 0
    setBoardImg(null)
    setBoardStatus('idle')
  }

  function selectProblem(nextCode: string, pushHistory = false) {
    setProblemCode(nextCode)
    setCaseName('')
    resetViewerState()
    if (pushHistory && nextCode) {
      const params = new URLSearchParams()
      if (category) params.set('category', category)
      params.set('problem', nextCode)
      window.history.pushState(null, '', `${window.location.pathname}?${params.toString()}#animations`)
    }
  }

  function jumpToNeighborProblem(targetCode: string) {
    const targetProblem = problems.find((item) => item.code === targetCode)
    if (!targetProblem) return
    if (exactCode) setCode('')
    setProblemCode(targetProblem.code)
    // Auto-select TH1 if the current case also existed, or first case if user was already viewing a case
    const keepCase = caseName
      ? (targetProblem.cases.find((c) => c.case === caseName)?.case ?? targetProblem.cases[0]?.case ?? '')
      : ''
    setCaseName(keepCase)
    resetViewerState()
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    params.set('problem', targetProblem.code)
    if (keepCase) params.set('case', keepCase)
    window.history.pushState(null, '', `${window.location.pathname}?${params.toString()}#animations`)
  }

  function changeCode(nextCode: string) {
    setCode(nextCode)
    selectProblem('')
  }

  async function ensureStaticBoard() {
    if (!selected) return null
    if (boardImg && boardStatus === 'ready') return boardImg
    setBoardStatus('loading')
    try {
      const img = await loadStaticBoardImage(`${filesBase}${selected.file}`)
      setBoardImg(img)
      setBoardStatus('ready')
      return img
    } catch {
      setBoardStatus('error')
      return null
    }
  }

  function play() {
    if (playback?.status === 'loading') return
    setPaused(false)
    stepProgressRef.current = 0
    setStepProgress(0)
    playStartedAt.current = performance.now()

    if (speed !== 1) {
      setCustomMode(true)
      nextPlaybackId.current += 1
      const id = nextPlaybackId.current
      setPlayback({ id, status: 'loading' })
      void ensureStaticBoard().then((img) => {
        finishPlayback(id, img ? 'playing' : 'error')
      })
      return
    }

    setCustomMode(false)
    nextPlaybackId.current += 1
    setPlayback({ id: nextPlaybackId.current, status: 'loading' })
  }

  function finishPlayback(id: number, status: 'playing' | 'error') {
    if (status === 'playing') playStartedAt.current = performance.now()
    setPlayback((current) => (current?.id === id ? { id, status } : current))
  }

  function togglePause() {
    if (!selected || !meta) return
    if (!customMode) {
      // Transition seamlessly from native 1x SVG playback into exact current step on Canvas!
      const elapsed = (performance.now() - playStartedAt.current) / 1000
      const ratio = ((elapsed % meta.dur) + meta.dur) % meta.dur / meta.dur
      const snapped = ratio * totalSteps
      stepProgressRef.current = snapped
      setStepProgress(snapped)
      setCustomMode(true)
      setPaused(true)
      void ensureStaticBoard()
      return
    }
    setPaused((prev) => !prev)
  }

  function scrubToStep(targetStep: number) {
    if (!selected || !meta) return
    const clamped = Math.max(0, Math.min(totalSteps, targetStep))
    stepProgressRef.current = clamped
    setStepProgress(clamped)
    setPaused(true)
    setCustomMode(true)
    if (!playback) {
      nextPlaybackId.current += 1
      const id = nextPlaybackId.current
      setPlayback({ id, status: 'loading' })
      void ensureStaticBoard().then((img) => {
        finishPlayback(id, img ? 'playing' : 'error')
      })
    } else {
      void ensureStaticBoard()
    }
  }

  function changeSpeed(nextSpeed: Speed) {
    setSpeed(nextSpeed)
    if (!selected || !playback || playback.status !== 'playing' || !meta) return
    if (!customMode) {
      const elapsed = (performance.now() - playStartedAt.current) / 1000
      const ratio = ((elapsed % meta.dur) + meta.dur) % meta.dur / meta.dur
      stepProgressRef.current = ratio * totalSteps
      setStepProgress(stepProgressRef.current)
    }
    setCustomMode(true)
    void ensureStaticBoard()
  }

  async function copyDeepLink() {
    if (!problem) return
    const params = new URLSearchParams()
    params.set('problem', problem.code)
    if (selected?.case) params.set('case', selected.case)
    const shareUrl = `${window.location.origin}${window.location.pathname}#animations?${params.toString()}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopiedLinkKey(currentLinkKey)
    } catch {
      window.location.hash = `animations?${params.toString()}`
      setCopiedLinkKey(currentLinkKey)
    }
  }

  // Track live progress readout during native 1x SVG playback, and drive custom speed / paused Canvas animation
  useEffect(() => {
    if (!selected || !meta || playback?.status !== 'playing') return
    let raf = 0
    let last = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.06, (now - last) / 1000)
      last = now

      if (!customMode) {
        const elapsed = (now - playStartedAt.current) / 1000
        const ratio = ((elapsed % meta.dur) + meta.dur) % meta.dur / meta.dur
        const prog = ratio * totalSteps
        stepProgressRef.current = prog
        setStepProgress(prog)
      } else if (!paused && boardStatus === 'ready') {
        const next = (stepProgressRef.current + (dt / meta.dur) * speed * totalSteps) % totalSteps
        stepProgressRef.current = next
        setStepProgress(next)
      }

      if (!customMode || !paused) {
        raf = requestAnimationFrame(tick)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [boardStatus, customMode, meta, paused, playback?.status, selected, speed, totalSteps])

  // Render crisp high-DPI Step-by-step Board + Cumulative Trail + Active Step Vector on Canvas
  useEffect(() => {
    if (!customMode || !boardImg || !meta || !stepCanvas.current) return
    const canvas = stepCanvas.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const cssW = Math.max(220, rect.width || 320)
    const cssH = Math.max(220, rect.height || 320)
    const dpr = window.devicePixelRatio || 1
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr)
      canvas.height = Math.round(cssH * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, cssW, cssH)

    const [vbX, vbY, vbW, vbH] = meta.vb
    const scale = Math.min(cssW / vbW, cssH / vbH)
    const drawW = vbW * scale
    const drawH = vbH * scale
    const offX = (cssW - drawW) * 0.5
    const offY = (cssH - drawH) * 0.5

    // 1. Draw static original SVG board (100% faithful board lines, labels, forbidden nodes)
    ctx.drawImage(boardImg, offX, offY, drawW, drawH)

    const toScreen = (pt: number[]) => [
      offX + (pt[0] - vbX) * scale,
      offY + (pt[1] - vbY) * scale,
    ]

    const prog = Math.max(0, Math.min(totalSteps, stepProgress))
    const segIdx = Math.min(totalSteps - 1, Math.floor(prog))
    const segFrac = prog - segIdx

    // 2. Highlight traversed path up to current stepProgress in editorial crimson (#963e30)
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#963e30'
    ctx.lineWidth = Math.max(3.2, 4 * scale * (260 / vbW))
    ctx.beginPath()
    for (let i = 0; i <= segIdx; i++) {
      const [sx, sy] = toScreen(meta.pts[i])
      if (i === 0) ctx.moveTo(sx, sy)
      else ctx.lineTo(sx, sy)
    }
    const p0 = toScreen(meta.pts[segIdx])
    const p1 = toScreen(meta.pts[Math.min(meta.pts.length - 1, segIdx + 1)])
    const curX = p0[0] + (p1[0] - p0[0]) * segFrac
    const curY = p0[1] + (p1[1] - p0[1]) * segFrac
    ctx.lineTo(curX, curY)
    ctx.stroke()

    // Directional arrowhead on active segment when between vertices or landed on step >= 1
    const arrowFrom = prog >= 1 && segFrac < 0.02 ? toScreen(meta.pts[Math.max(0, segIdx - 1)]) : p0
    const arrowTo = [curX, curY]
    const dx = arrowTo[0] - arrowFrom[0]
    const dy = arrowTo[1] - arrowFrom[1]
    const segLen = Math.hypot(dx, dy)
    if (segLen > 14) {
      const ang = Math.atan2(dy, dx)
      const mx = arrowFrom[0] + dx * 0.58
      const my = arrowFrom[1] + dy * 0.58
      const ah = 7.5
      ctx.fillStyle = '#963e30'
      ctx.beginPath()
      ctx.moveTo(mx + Math.cos(ang) * ah, my + Math.sin(ang) * ah)
      ctx.lineTo(mx + Math.cos(ang + 2.45) * ah, my + Math.sin(ang + 2.45) * ah)
      ctx.lineTo(mx + Math.cos(ang - 2.45) * ah, my + Math.sin(ang - 2.45) * ah)
      ctx.closePath()
      ctx.fill()
    }

    // 3. Soft halo + crisp walker marker at exact position
    ctx.fillStyle = 'rgba(150, 62, 48, 0.22)'
    ctx.beginPath()
    ctx.arc(curX, curY, 14, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#ef4444'
    ctx.strokeStyle = '#773023'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(curX, curY, 7.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#fff9ee'
    ctx.beginPath()
    ctx.arc(curX, curY, 2.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }, [boardImg, customMode, meta, stepProgress, totalSteps])

  const roundedStep = Math.min(totalSteps, Math.round(stepProgress))
  const activeStepFloor = Math.min(totalSteps - 1, Math.floor(stepProgress + 0.001))
  const stepDetailText =
    meta && nodeNames.length >= 2
      ? stepProgress < 0.04
        ? labels.stepStart(nodeNames[0])
        : labels.stepTransition(
            nodeNames[paused ? Math.max(0, roundedStep - 1) : activeStepFloor],
            nodeNames[paused ? Math.max(1, roundedStep) : Math.min(totalSteps, activeStepFloor + 1)],
          )
      : ''

  const showCustomCanvas = customMode && boardStatus === 'ready' && playback?.status === 'playing'

  return (
    <section className="animation-library" aria-labelledby="animation-library-title">
      <div className="animation-library__intro">
        <h1 id="animation-library-title" className="section-title">{labels.title}</h1>
        <p>{labels.intro}</p>
      </div>

      <form
        className="animation-library__filters"
        role="search"
        aria-label={labels.title}
        onSubmit={(event) => {
          event.preventDefault()
          codeInput.current?.blur()
        }}
      >
        <div className="animation-field">
          <label htmlFor="animation-code">{labels.code}</label>
          <div className="animation-field__control animation-search">
            <input
              ref={codeInput}
              id="animation-code"
              type="search"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              placeholder={labels.placeholder}
              value={code}
              onChange={(event) => changeCode(event.target.value)}
            />
            {code ? (
              <button
                type="button"
                className="animation-search__action"
                aria-label={labels.clear}
                onClick={() => {
                  changeCode('')
                  codeInput.current?.focus()
                }}
              >
                <X size={19} aria-hidden="true" />
              </button>
            ) : <Search className="animation-field__chevron" size={18} aria-hidden="true" />}
          </div>
        </div>

        <div className="animation-field">
          <label htmlFor="animation-category">{labels.category}</label>
          <div className="animation-field__control">
            <select
              id="animation-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                selectProblem('')
              }}
            >
              <option value="">{labels.allCategories}</option>
              {categories.map((name, index) => (
                <option key={name.en} value={index + 1}>{name[language]}</option>
              ))}
            </select>
            <ChevronDown className="animation-field__chevron" size={17} aria-hidden="true" />
          </div>
        </div>
      </form>

      <div className="animation-library__results">
        <div className="animation-library__selection">
          <p className="animation-library__count" role="status">
            {noResults ? labels.noResults : labels.resultCount(matchingProblems.length)}
          </p>
          {noResults ? (
            <>
              <p className="animation-library__hint">{labels.noResultsHint}</p>
              {suggestions.length > 0 && (
                <div className="animation-suggestions">
                  <span>{labels.suggestions}</span>
                  <div className="animation-suggestions__chips">
                    {suggestions.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        className="animation-suggestion-chip"
                        onClick={() => {
                          setCode(item.code)
                          selectProblem(item.code, true)
                        }}
                      >
                        {item.code}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {!exactCode && (
                <div className="animation-field">
                  <label htmlFor="animation-problem">{labels.problem}</label>
                  <div className="animation-field__control">
                    <select
                      id="animation-problem"
                      value={problem?.code ?? ''}
                      onChange={(event) => selectProblem(event.target.value, true)}
                    >
                      <option value="" disabled>{labels.chooseProblem}</option>
                      {matchingProblems.map(({ code: itemCode }) => (
                        <option key={itemCode} value={itemCode}>{itemCode}</option>
                      ))}
                    </select>
                    <ChevronDown className="animation-field__chevron" size={17} aria-hidden="true" />
                  </div>
                </div>
              )}

              {problem && (
                <>
                  <div className="animation-problem-nav" role="group">
                    <button
                      type="button"
                      className="animation-nav-btn"
                      disabled={!prevProblem}
                      aria-label={prevProblem ? labels.prevProblemAria(prevProblem.code) : undefined}
                      onClick={() => prevProblem && jumpToNeighborProblem(prevProblem.code)}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>{prevProblem ? labels.prevProblem(prevProblem.code) : '—'}</span>
                    </button>
                    <button
                      type="button"
                      className="animation-nav-btn"
                      disabled={!nextProblem}
                      aria-label={nextProblem ? labels.nextProblemAria(nextProblem.code) : undefined}
                      onClick={() => nextProblem && jumpToNeighborProblem(nextProblem.code)}
                    >
                      <span>{nextProblem ? labels.nextProblem(nextProblem.code) : '—'}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="animation-problem-summary">
                    <div className="animation-problem-summary__head">
                      <span className="animation-problem-summary__badge">
                        {labels.typeBadge(problem.category, categories[problem.category - 1][language])}
                      </span>
                      <button
                        type="button"
                        className="animation-share-btn"
                        onClick={copyDeepLink}
                      >
                        {linkCopied ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
                        <span>{linkCopied ? labels.linkCopied : labels.shareLink}</span>
                      </button>
                    </div>
                    {problemNotes[problem.code] && (
                      <p className="animation-problem-summary__goal">
                        {problemNotes[problem.code][language]}
                      </p>
                    )}
                    {categoryRules[problem.category] && (
                      <p className="animation-problem-summary__rule">
                        {categoryRules[problem.category][language]}
                      </p>
                    )}
                  </div>

                  <fieldset ref={casesFieldset} className="animation-cases">
                    <legend>{labels.cases}</legend>
                    <div className="animation-cases__buttons">
                      {problem.cases.map((entry) => (
                        <button
                          className="animation-case"
                          type="button"
                          key={entry.file}
                          aria-pressed={caseName === entry.case}
                          onClick={(event) => {
                            setCaseName(entry.case)
                            resetViewerState()
                            const btn = event.currentTarget
                            requestAnimationFrame(() => {
                              btn.scrollIntoView({
                                block: 'nearest',
                                inline: 'center',
                                behavior: 'auto',
                              })
                              if (window.innerWidth <= 700 && casesFieldset.current && viewerFigure.current) {
                                const viewerRect = viewerFigure.current.getBoundingClientRect()
                                const casesRect = casesFieldset.current.getBoundingClientRect()
                                if (viewerRect.bottom > window.innerHeight - 12 && casesRect.top > 84) {
                                  window.scrollBy({ top: casesRect.top - 74, behavior: 'auto' })
                                }
                              }
                            })
                          }}
                        >
                          {entry.case}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}
            </>
          )}
        </div>

        <figure ref={viewerFigure} className="animation-viewer">
          <figcaption className="animation-viewer__title">
            <h2>{labels.preview}</h2>
            {problem && <span>{problem.code}{selected && ` · ${selected.case}`}</span>}
          </figcaption>

          {selected && (
            <div className="animation-viewer__toolbar">
              <div className="animation-viewer__controls">
                <button
                  ref={playButton}
                  className="button button--primary"
                  type="button"
                  onClick={play}
                  aria-disabled={playback?.status === 'loading'}
                >
                  {playback ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                  {playback?.status === 'error' ? labels.retry : playback ? labels.replay : labels.play}
                </button>
                {playback?.status === 'playing' && (
                  <button
                    className="button button--outline"
                    type="button"
                    onClick={togglePause}
                  >
                    {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
                    {paused ? labels.resume : labels.pause}
                  </button>
                )}
                {playback && playback.status !== 'error' && (
                  <button
                    className="button button--outline"
                    type="button"
                    onClick={() => {
                      resetViewerState()
                      playButton.current?.focus()
                    }}
                  >
                    <Square size={14} aria-hidden="true" />{labels.stop}
                  </button>
                )}
              </div>

              <div className="animation-speed" role="group" aria-label={labels.speed}>
                <span className="animation-speed__label">{labels.speed}</span>
                {SPEEDS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className="animation-speed__btn"
                    aria-pressed={speed === option}
                    onClick={() => changeSpeed(option)}
                  >
                    {option}×
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="animation-viewer__stage" aria-busy={playback?.status === 'loading'}>
            {selected && playback && playback.status !== 'error' && !customMode && (
              <img
                key={playback.id}
                className="animation-viewer__image"
                src={`${filesBase}${selected.file}?play=${playback.id}`}
                alt={labels.imageAlt(selected.problem, selected.case)}
                decoding="async"
                width="320"
                height="320"
                onLoad={() => finishPlayback(playback.id, 'playing')}
                onError={() => finishPlayback(playback.id, 'error')}
              />
            )}
            {selected && playback && playback.status !== 'error' && customMode && (
              <img
                key={`ref-${playback.id}`}
                className="animation-viewer__image animation-viewer__image--backing"
                src={`${filesBase}${selected.file}?play=${playback.id}`}
                alt={labels.imageAlt(selected.problem, selected.case)}
                decoding="async"
                width="320"
                height="320"
                onLoad={() => {
                  if (boardStatus === 'ready') finishPlayback(playback.id, 'playing')
                }}
                onError={() => finishPlayback(playback.id, 'error')}
              />
            )}
            {selected && showCustomCanvas && (
              <canvas
                ref={stepCanvas}
                className="animation-viewer__step-canvas"
                aria-label={labels.imageAlt(selected.problem, selected.case)}
              />
            )}
            {(playback?.status !== 'playing' || (customMode && boardStatus === 'loading')) && (
              <div className="animation-viewer__status" role="status">
                <Frame size={21} strokeWidth={1.55} aria-hidden="true" />
                {playback?.status === 'loading' || (customMode && boardStatus === 'loading') ? (
                  <p>{labels.loading}</p>
                ) : playback?.status === 'error' || boardStatus === 'error' ? (
                  <>
                    <p>{labels.loadError}</p>
                    <span>{labels.loadErrorHint}</span>
                  </>
                ) : selected ? (
                  <>
                    <p>{labels.awaitingPlay}</p>
                    <span>{labels.awaitingPlayHint}</span>
                  </>
                ) : problem ? (
                  <p>{labels.chooseCase}</p>
                ) : (
                  <>
                    <p>{labels.noSelection}</p>
                    <span>{labels.noSelectionHint}</span>
                  </>
                )}
              </div>
            )}
          </div>

          {selected && meta && (
            <div className="animation-stepper">
              <div className="animation-stepper__header">
                <span className="animation-stepper__badge">
                  {labels.stepLabel(paused ? roundedStep : Math.min(totalSteps, Math.floor(stepProgress + 0.05)), totalSteps)}
                </span>
                <span className="animation-stepper__move">{stepDetailText}</span>
              </div>

              <div className="animation-stepper__bar">
                <button
                  type="button"
                  className="animation-stepper__arrow"
                  aria-label={labels.prevStep}
                  disabled={paused && roundedStep <= 0 && customMode}
                  onClick={() => scrubToStep((paused && customMode ? roundedStep : Math.floor(stepProgress)) - 1)}
                >
                  <ChevronLeft size={17} aria-hidden="true" />
                </button>
                <input
                  type="range"
                  className="animation-stepper__range"
                  aria-label={labels.scrubberAria}
                  min={0}
                  max={totalSteps}
                  step={0.02}
                  value={stepProgress}
                  onChange={(event) => scrubToStep(Number(event.target.value))}
                />
                <button
                  type="button"
                  className="animation-stepper__arrow"
                  aria-label={labels.nextStep}
                  disabled={paused && roundedStep >= totalSteps && customMode}
                  onClick={() => scrubToStep((paused && customMode ? roundedStep : Math.floor(stepProgress)) + 1)}
                >
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </div>

              <div className="animation-route">
                <span className="animation-route__title">{labels.routeLabel(totalSteps)}</span>
                <div className="animation-route__steps">
                  {nodeNames.map((node, index) => {
                    const activeNode = paused && customMode
                      ? roundedStep === index
                      : playback?.status === 'playing' && Math.round(stepProgress) === index
                    return (
                      <span key={`${index}-${node}`} className="animation-route__item">
                        {index > 0 && <span className="animation-route__sep" aria-hidden="true">→</span>}
                        <button
                          type="button"
                          className="animation-route__chip"
                          data-active={activeNode ? 'true' : undefined}
                          onClick={() => scrubToStep(index)}
                        >
                          <small>{index}</small>
                          <span>{node}</span>
                        </button>
                      </span>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          <p className="animation-viewer__note">{labels.note}</p>
        </figure>
      </div>
    </section>
  )
}
