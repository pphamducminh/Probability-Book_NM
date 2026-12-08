import { useEffect, useRef } from 'react'

interface FloatingGlyph {
  text: string
  xFrac: number
  yBase: number
  depth: number
  size: number
  accent: boolean
}

interface Polytope3D {
  xFrac: number
  yBase: number
  depth: number
  scale: number
  vertices: [number, number, number][]
  edges: [number, number][]
  walkCycle: number[]
  rotSpeed: [number, number, number]
}

interface TrailNode {
  x: number
  y: number
  born: number
  token?: string
}

interface ClickPulse {
  x: number
  y: number
  born: number
}

const FLOATING_GLYPHS: FloatingGlyph[] = [
  { text: 'Ω', xFrac: 0.048, yBase: 0.14, depth: 0.35, size: 42, accent: true },
  { text: 'P(A) = n(A) / N', xFrac: 0.84, yBase: 0.12, depth: 0.82, size: 14.5, accent: true },
  { text: '7/27', xFrac: 0.915, yBase: 0.28, depth: 1.05, size: 13, accent: true },
  { text: '1/8', xFrac: 0.074, yBase: 0.34, depth: 1.12, size: 13, accent: false },
  { text: '∑ P(THᵢ) = 1', xFrac: 0.855, yBase: 0.46, depth: 0.62, size: 14, accent: false },
  { text: '10/21', xFrac: 0.042, yBase: 0.54, depth: 0.72, size: 13, accent: false },
  { text: '1/3', xFrac: 0.92, yBase: 0.62, depth: 1.2, size: 13.5, accent: true },
  { text: '8ᵏ', xFrac: 0.905, yBase: 0.75, depth: 0.44, size: 30, accent: true },
  { text: '5/54', xFrac: 0.068, yBase: 0.76, depth: 1.15, size: 13, accent: true },
  { text: '21/64', xFrac: 0.865, yBase: 0.89, depth: 0.92, size: 13, accent: false },
  { text: '8/21', xFrac: 0.082, yBase: 0.92, depth: 0.98, size: 12.5, accent: false },
  { text: 'k → k + 1', xFrac: 0.036, yBase: 0.66, depth: 0.58, size: 12.5, accent: true },
]

const POLYTOPES: Polytope3D[] = (() => {
  // 1. 3D Random-Walk Cube Q_3 (8 vertices, 12 edges)
  const cubeVerts: [number, number, number][] = [
    [-1, -1, -1],
    [1, -1, -1],
    [1, 1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
    [1, -1, 1],
    [1, 1, 1],
    [-1, 1, 1],
  ]
  const cubeEdges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ]

  // 2. 3D Honeycomb Hexagonal Prism (12 vertices, 18 edges)
  const hexVerts: [number, number, number][] = []
  for (const z of [-0.62, 0.62]) {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3
      hexVerts.push([Math.cos(a) * 1.08, Math.sin(a) * 1.08, z])
    }
  }
  const hexEdges: [number, number][] = []
  for (let k = 0; k < 6; k++) {
    hexEdges.push([k, (k + 1) % 6])
    hexEdges.push([6 + k, 6 + ((k + 1) % 6)])
    hexEdges.push([k, 6 + k])
  }

  // 3. 3D Octahedron (6-neighbor symmetric state graph: 6 vertices, 12 edges)
  const octVerts: [number, number, number][] = [
    [0, -1.25, 0],
    [1.1, 0, 0],
    [0, 0, 1.1],
    [-1.1, 0, 0],
    [0, 0, -1.1],
    [0, 1.25, 0],
  ]
  const octEdges: [number, number][] = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [5, 1], [5, 2], [5, 3], [5, 4],
    [1, 2], [2, 3], [3, 4], [4, 1],
  ]

  return [
    {
      xFrac: 0.068,
      yBase: 0.25,
      depth: 0.48,
      scale: 34,
      vertices: cubeVerts,
      edges: cubeEdges,
      walkCycle: [0, 1, 2, 6, 7, 4, 5, 1, 0],
      rotSpeed: [0.28, 0.41, 0.15],
    },
    {
      xFrac: 0.922,
      yBase: 0.39,
      depth: 0.64,
      scale: 36,
      vertices: hexVerts,
      edges: hexEdges,
      walkCycle: [0, 1, 2, 8, 9, 10, 4, 5, 0],
      rotSpeed: [0.34, -0.29, 0.18],
    },
    {
      xFrac: 0.915,
      yBase: 0.82,
      depth: 0.52,
      scale: 33,
      vertices: octVerts,
      edges: octEdges,
      walkCycle: [0, 1, 5, 3, 2, 0],
      rotSpeed: [-0.26, 0.37, 0.2],
    },
  ]
})()

const GALTON_ROWS = [
  ['1'],
  ['1/2', '1/2'],
  ['1/4', '2/4', '1/4'],
  ['1/8', '3/8', '3/8', '1/8'],
]

const CURSOR_TOKENS = ['1/3', '1/8', '7/27', '1/6', '5/54', '1/2', 'k+1', 'Ω']

const INTERACTIVE_SELECTOR =
  'a, button, summary, select, input, textarea, [role="button"], model-viewer, [data-chess-cell]'

export default function ReadingAtmosphere({ library }: { library: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cursorCanvasRef = useRef<HTMLCanvasElement>(null)
  const lightRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const cursorCanvas = cursorCanvasRef.current
    if (!canvas || !cursorCanvas) return
    const ctx = canvas.getContext('2d')
    const cursorCtx = cursorCanvas.getContext('2d')
    if (!ctx || !cursorCtx) return

    const root = document.documentElement
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    // Backdrop state
    let rafId = 0
    let lastBackdropTime = performance.now()
    let ambientPhase = 0
    let smoothScroll = window.scrollY
    let scrollVelocity = 0
    let pointerX = -9999
    let pointerY = -9999
    let pointerStrength = 0
    let targetPointerStrength = 0

    // Interactive cursor trail state
    let cursorRaf = 0
    let lastCursorFrame = performance.now()
    let ringX = -9999
    let ringY = -9999
    let cursorVisible = 0
    let cursorTargetVisible = 0
    let hoverMorph = 0
    let hoverTarget = 0
    let lastNodeX = -9999
    let lastNodeY = -9999
    let stepCounter = 0
    const trailNodes: TrailNode[] = []
    const clickPulses: ClickPulse[] = []

    function getMaxScroll() {
      return Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    }

    function updateProgressVars(scrollY: number) {
      const maxScroll = getMaxScroll()
      const pageProgress = Math.max(0, Math.min(1, scrollY / maxScroll))
      root.style.setProperty('--scroll-progress', pageProgress.toFixed(4))

      const book = document.getElementById('book')
      if (book) {
        const rect = book.getBoundingClientRect()
        const progress = Math.max(
          0,
          Math.min(1, (window.innerHeight * 0.68 - rect.top) / Math.max(1, rect.height * 0.82)),
        )
        root.style.setProperty('--book-progress', progress.toFixed(4))
        root.style.setProperty('--walk-remaining', String(1 - progress))
      } else {
        root.style.setProperty('--book-progress', '0')
      }
    }

    function readingMask(x: number, y: number, w: number, h: number) {
      const containerW = Math.min(w - 48, 1248)
      const leftEdge = (w - containerW) * 0.5
      const rightEdge = w - leftEdge

      if (w < 760) {
        // Rich probability aura behind the mobile Hero 3D book stage
        const normY = y / Math.max(1, h)
        if (!library && smoothScroll < h * 0.62 && normY > 0.4 && normY < 0.88) {
          const bookDist = Math.hypot((x - w * 0.5) / (w * 0.48), (normY - 0.63) / 0.24)
          if (bookDist < 1.15) {
            return 0.34 + 0.44 * (1 - Math.min(1, bookDist / 1.15))
          }
        }
        const edgePx = Math.min(x, w - x)
        if (edgePx < 28) {
          return 0.54 - (edgePx / 28) * 0.28
        }
        const edgeDist = edgePx / Math.max(1, w * 0.5)
        return 0.26 - 0.14 * Math.min(1, edgeDist)
      }

      if (x < leftEdge || x > rightEdge) {
        return 1.0
      }

      const normX = (x - leftEdge) / Math.max(1, containerW)
      const normY = y / Math.max(1, h)
      // Behind the 3D book in Hero: rich probability aura!
      if (!library && smoothScroll < h * 0.6 && normX > 0.54 && normY < 0.82) {
        return 0.88
      }
      // Keep reading body paragraphs clear (>13:1 contrast) while letting left editorial margin breathe
      const centerDist = Math.abs(normX - 0.56) * 2
      return 0.14 + 0.44 * Math.pow(Math.min(1, centerDist), 2.05)
    }

    function warp(
      x: number,
      y: number,
      attractors: [number, number, number, number][],
      phase: number,
    ): [number, number, number] {
      let dx = 0
      let dy = 0
      let energy = 0
      for (const [ax, ay, amp, sigma] of attractors) {
        const rx = x - ax
        const ry = y - ay
        const r2 = rx * rx + ry * ry
        const sigma2 = sigma * sigma
        if (r2 > sigma2 * 6.8) continue
        const r = Math.sqrt(r2) + 0.001
        const env = Math.exp(-r2 / (2 * sigma2))
        const wave = Math.sin(r / 52 - phase) * env
        const swirl = Math.cos(r / 78 + phase * 0.7) * env * 0.38
        dx += amp * ((rx / r) * wave - (ry / r) * swirl)
        dy += amp * ((ry / r) * wave + (rx / r) * swirl)
        energy += wave
      }
      return [x + dx, y + dy, energy]
    }

    function project3D(
      pt: [number, number, number],
      rx: number,
      ry: number,
      rz: number,
      scale: number,
    ): { x: number; y: number; z: number } {
      let [x, y, z] = pt
      // Rotate X
      const cx = Math.cos(rx)
      const sx = Math.sin(rx)
      const y1 = y * cx - z * sx
      const z1 = y * sx + z * cx
      y = y1
      z = z1
      // Rotate Y
      const cy = Math.cos(ry)
      const sy = Math.sin(ry)
      const x2 = x * cy + z * sy
      const z2 = -x * sy + z * cy
      x = x2
      z = z2
      // Rotate Z
      const cz = Math.cos(rz)
      const sz = Math.sin(rz)
      const x3 = x * cz - y * sz
      const y3 = x * sz + y * cz
      const persp = 3.4 / (3.4 - z * 0.55)
      return { x: x3 * scale * persp, y: y3 * scale * persp, z }
    }

    function drawFrame(now = performance.now()) {
      rafId = 0
      const dt = Math.min(0.05, Math.max(0.004, (now - lastBackdropTime) / 1000))
      lastBackdropTime = now
      if (!reducedMotion.matches) {
        ambientPhase += dt * 0.75
      }

      const targetScroll = window.scrollY
      const delta = targetScroll - smoothScroll
      smoothScroll += reducedMotion.matches ? delta : delta * 0.18
      scrollVelocity = reducedMotion.matches ? 0 : delta * 0.026
      pointerStrength += (targetPointerStrength - pointerStrength) * 0.14

      updateProgressVars(targetScroll)

      const w = window.innerWidth
      const h = window.innerHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      if (canvas!.width !== Math.round(w * dpr) || canvas!.height !== Math.round(h * dpr)) {
        canvas!.width = Math.round(w * dpr)
        canvas!.height = Math.round(h * dpr)
      }
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.clearRect(0, 0, w, h)

      const maxScroll = getMaxScroll()
      const sNorm = Math.max(0, Math.min(1, smoothScroll / maxScroll))
      const phase = smoothScroll * 0.0068 + ambientPhase

      const attractors: [number, number, number, number][] = reducedMotion.matches
        ? [[w * 0.78, h * 0.36, 6, 220]]
        : w < 760
          ? [
              [
                w * (0.52 + Math.sin(ambientPhase * 0.45) * 0.16),
                h * (library ? 0.28 : 0.61 - Math.min(0.24, sNorm * 0.3)),
                13,
                185,
              ],
              [
                w * (0.14 + 0.72 * sNorm),
                h * (0.24 + 0.52 * Math.sin(sNorm * Math.PI)),
                9.5,
                155,
              ],
            ]
          : [
              [
                w * (library ? 0.86 : 0.77 - sNorm * 0.5 + Math.sin(ambientPhase * 0.45) * 0.03),
                h * (0.34 + 0.24 * Math.sin(sNorm * Math.PI) + Math.cos(ambientPhase * 0.38) * 0.03),
                15.5 + Math.min(10, Math.abs(scrollVelocity) * 1.6),
                245,
              ],
              [
                w * (0.1 + 0.8 * sNorm + Math.cos(ambientPhase * 0.32) * 0.025),
                h * (0.73 - 0.32 * sNorm + Math.sin(ambientPhase * 0.41) * 0.03),
                12,
                210,
              ],
            ]

      if (pointerStrength > 0.02 && !reducedMotion.matches) {
        attractors.push([pointerX, pointerY, 16 * pointerStrength, 180])
      }

      // 1. Multi-hued stochastic probability density aura (brick-red + warm amber-ochre harmonic)
      attractors.forEach(([ax, ay, , sigma], idx) => {
        const mask = readingMask(ax, ay, w, h)
        const radius = sigma * 1.04
        const grad = ctx!.createRadialGradient(ax, ay, 4, ax, ay, radius)
        if (idx === 1) {
          grad.addColorStop(0, `rgba(181, 124, 68, ${(0.088 * mask).toFixed(3)})`)
          grad.addColorStop(0.55, `rgba(150, 62, 48, ${(0.032 * mask).toFixed(3)})`)
          grad.addColorStop(1, 'rgba(150, 62, 48, 0)')
        } else {
          grad.addColorStop(0, `rgba(150, 62, 48, ${(0.095 * mask).toFixed(3)})`)
          grad.addColorStop(0.52, `rgba(181, 124, 68, ${(0.038 * mask).toFixed(3)})`)
          grad.addColorStop(1, 'rgba(150, 62, 48, 0)')
        }
        ctx!.fillStyle = grad
        ctx!.beginPath()
        ctx!.arc(ax, ay, radius, 0, Math.PI * 2)
        ctx!.fill()
      })

      // 2. Warped probability manifold grid + constructive wave-crest shimmer nodes
      const gridStep = w < 760 ? 64 : 52
      const yOffset = -(smoothScroll * 0.22) % gridStep
      ctx!.lineWidth = 0.85

      const crestNodes: { x: number; y: number; strength: number }[] = []

      for (let gx = 0; gx <= w + gridStep; gx += gridStep) {
        const colMask = readingMask(gx, h * 0.5, w, h)
        if (colMask < 0.13) continue
        ctx!.strokeStyle = `rgba(150, 132, 108, ${(0.22 * colMask).toFixed(3)})`
        ctx!.beginPath()
        let started = false
        for (let gy = yOffset - gridStep; gy <= h + gridStep; gy += 26) {
          const [wx, wy, energy] = warp(gx, gy, attractors, phase)
          if (!started) {
            ctx!.moveTo(wx, wy)
            started = true
          } else {
            ctx!.lineTo(wx, wy)
          }
          if (!reducedMotion.matches && energy > 0.36 && Math.abs((gy - yOffset) % gridStep) < 13) {
            const localMask = readingMask(wx, wy, w, h)
            if (localMask > 0.34) {
              crestNodes.push({ x: wx, y: wy, strength: Math.min(1, energy) * localMask })
            }
          }
        }
        ctx!.stroke()
      }

      for (let gy = yOffset - gridStep; gy <= h + gridStep; gy += gridStep) {
        ctx!.beginPath()
        let started = false
        ctx!.strokeStyle = 'rgba(150, 132, 108, 0.145)'
        for (let gx = 0; gx <= w + 32; gx += 28) {
          const [wx, wy] = warp(gx, gy, attractors, phase)
          if (!started) {
            ctx!.moveTo(wx, wy)
            started = true
          } else {
            ctx!.lineTo(wx, wy)
          }
        }
        ctx!.stroke()
      }

      // Shimmering wave-peak nodes at warped lattice intersections
      for (const node of crestNodes) {
        ctx!.fillStyle = `rgba(150, 62, 48, ${(0.42 * node.strength).toFixed(3)})`
        ctx!.beginPath()
        ctx!.arc(node.x, node.y, 1.85, 0, Math.PI * 2)
        ctx!.fill()
      }

      // 3. Interfering iso-probability contour rings + orbiting quantum/Markov state beads
      if (!reducedMotion.matches) {
        attractors.slice(0, 2).forEach(([ax, ay], aIdx) => {
          const baseMask = readingMask(ax, ay, w, h)
          if (baseMask <= 0.22) return
          const rings = aIdx === 0 ? [62, 114, 172, 238] : [74, 142]
          rings.forEach((rad, rIdx) => {
            const alpha = (0.175 - rIdx * 0.032) * baseMask
            if (alpha <= 0.01) return
            ctx!.strokeStyle =
              aIdx === 0
                ? `rgba(150, 62, 48, ${alpha.toFixed(3)})`
                : `rgba(168, 110, 60, ${(alpha * 0.85).toFixed(3)})`
            ctx!.lineWidth = 0.95
            ctx!.setLineDash(rIdx % 2 === 1 ? [4, 6] : [])
            ctx!.beginPath()

            const orbitDeg = ((ambientPhase * (rIdx % 2 === 0 ? 32 : -26) + rIdx * 95) % 360 + 360) % 360
            let beadX = ax
            let beadY = ay

            for (let deg = 0; deg <= 360; deg += 6) {
              const th = (deg * Math.PI) / 180
              const mod =
                1 +
                0.08 * Math.cos((3 + aIdx) * th + phase * 0.9) +
                0.045 * Math.sin(2 * th - phase * 0.7)
              const [wx, wy] = warp(
                ax + Math.cos(th) * rad * mod,
                ay + Math.sin(th) * rad * mod,
                attractors,
                phase * 0.45,
              )
              if (deg === 0) ctx!.moveTo(wx, wy)
              else ctx!.lineTo(wx, wy)
              if (Math.abs(deg - orbitDeg) < 3.5) {
                beadX = wx
                beadY = wy
              }
            }
            ctx!.stroke()
            ctx!.setLineDash([])

            if (rIdx < 3) {
              ctx!.fillStyle = `rgba(150, 62, 48, ${(0.48 * baseMask).toFixed(3)})`
              ctx!.beginPath()
              ctx!.arc(beadX, beadY, 2.2, 0, Math.PI * 2)
              ctx!.fill()
            }
          })
        })
      }

      // 4. 3D Rotating Random-Walk Polytopes + Galton Binomial Cascade in Margins
      if (!reducedMotion.matches && w >= 820) {
        const wrapH = h + 220

        for (const poly of POLYTOPES) {
          const cx = poly.xFrac * w
          const rawY = poly.yBase * wrapH - smoothScroll * poly.depth * 0.36
          const cy = ((rawY % wrapH) + wrapH) % wrapH - 110
          const mask = readingMask(cx, cy, w, h)
          if (mask < 0.45) continue

          const rx = ambientPhase * poly.rotSpeed[0] + smoothScroll * 0.0018
          const ry = ambientPhase * poly.rotSpeed[1] + smoothScroll * 0.0024
          const rz = ambientPhase * poly.rotSpeed[2]

          const projected = poly.vertices.map((v) => project3D(v, rx, ry, rz, poly.scale))

          // Draw 3D wireframe edges with depth shading
          for (const [u, v] of poly.edges) {
            const p0 = projected[u]
            const p1 = projected[v]
            const depthBoost = 0.65 + 0.35 * ((p0.z + p1.z) * 0.25 + 0.5)
            ctx!.strokeStyle = `rgba(150, 62, 48, ${(0.22 * mask * depthBoost).toFixed(3)})`
            ctx!.lineWidth = 0.95
            ctx!.beginPath()
            ctx!.moveTo(cx + p0.x, cy + p0.y)
            ctx!.lineTo(cx + p1.x, cy + p1.y)
            ctx!.stroke()
          }

          // Vertices
          for (const p of projected) {
            ctx!.fillStyle = `rgba(150, 62, 48, ${(0.32 * mask).toFixed(3)})`
            ctx!.beginPath()
            ctx!.arc(cx + p.x, cy + p.y, 1.75, 0, Math.PI * 2)
            ctx!.fill()
          }

          // Glowing walker particle traversing the 3D polytope's edge cycle!
          const cycleLen = poly.walkCycle.length - 1
          const walkT = ((ambientPhase * 0.7 + smoothScroll * 0.004) % cycleLen + cycleLen) % cycleLen
          const segIdx = Math.floor(walkT)
          const segFrac = walkT - segIdx
          const a = projected[poly.walkCycle[segIdx]]
          const b = projected[poly.walkCycle[segIdx + 1]]
          const wx = cx + a.x + (b.x - a.x) * segFrac
          const wy = cy + a.y + (b.y - a.y) * segFrac

          ctx!.strokeStyle = `rgba(150, 62, 48, ${(0.55 * mask).toFixed(3)})`
          ctx!.lineWidth = 1.65
          ctx!.beginPath()
          ctx!.moveTo(cx + a.x, cy + a.y)
          ctx!.lineTo(wx, wy)
          ctx!.stroke()

          ctx!.fillStyle = `rgba(150, 62, 48, ${(0.22 * mask).toFixed(3)})`
          ctx!.beginPath()
          ctx!.arc(wx, wy, 5.8, 0, Math.PI * 2)
          ctx!.fill()

          ctx!.fillStyle = `rgba(150, 62, 48, ${(0.78 * mask).toFixed(3)})`
          ctx!.beginPath()
          ctx!.arc(wx, wy, 2.5, 0, Math.PI * 2)
          ctx!.fill()
        }

        // Galton / Pascal Binomial Branching Cascade in lower-left margin
        const galtonX = w * 0.062
        const galtonRawY = 0.63 * wrapH - smoothScroll * 0.28
        const galtonY = ((galtonRawY % wrapH) + wrapH) % wrapH - 110
        const gMask = readingMask(galtonX, galtonY, w, h)
        if (gMask >= 0.48) {
          const dx = 22
          const dy = 21
          const activeRow = Math.floor(((ambientPhase * 1.1) % 4 + 4) % 4)

          for (let r = 0; r < GALTON_ROWS.length; r++) {
            const cols = GALTON_ROWS[r]
            for (let c = 0; c < cols.length; c++) {
              const nx = galtonX + (c - r * 0.5) * dx
              const ny = galtonY + r * dy

              if (r + 1 < GALTON_ROWS.length) {
                const leftChildX = galtonX + (c - (r + 1) * 0.5) * dx
                const rightChildX = galtonX + (c + 1 - (r + 1) * 0.5) * dx
                const childY = galtonY + (r + 1) * dy
                ctx!.strokeStyle = `rgba(150, 62, 48, ${(0.18 * gMask).toFixed(3)})`
                ctx!.lineWidth = 0.85
                ctx!.beginPath()
                ctx!.moveTo(nx, ny)
                ctx!.lineTo(leftChildX, childY)
                ctx!.moveTo(nx, ny)
                ctx!.lineTo(rightChildX, childY)
                ctx!.stroke()
              }

              const pulse = r === activeRow ? 1 : 0.45
              ctx!.fillStyle = `rgba(150, 62, 48, ${(0.42 * pulse * gMask).toFixed(3)})`
              ctx!.beginPath()
              ctx!.arc(nx, ny, r === activeRow ? 2.4 : 1.7, 0, Math.PI * 2)
              ctx!.fill()

              if (r === GALTON_ROWS.length - 1) {
                ctx!.font = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace'
                ctx!.fillStyle = `rgba(150, 62, 48, ${(0.34 * gMask).toFixed(3)})`
                ctx!.fillText(cols[c], nx - 8, ny + 13)
              }
            }
          }
        }

        // 5. Multi-depth parallax probability formulas & book fractions
        for (const glyph of FLOATING_GLYPHS) {
          const gx = glyph.xFrac * w + Math.sin(ambientPhase * 0.6 + glyph.yBase * 9) * 3.5
          const gWrapH = h + 160
          const rawY = glyph.yBase * gWrapH - smoothScroll * glyph.depth * 0.36
          const gy = ((rawY % gWrapH) + gWrapH) % gWrapH - 60
          const mask = readingMask(gx, gy, w, h)
          if (mask < 0.44) continue

          ctx!.save()
          ctx!.translate(gx, gy)
          const skew = Math.max(-0.16, Math.min(0.16, scrollVelocity * glyph.depth * 0.014))
          ctx!.transform(1, skew, 0, 1, 0, 0)
          const baseAlpha = glyph.size > 24 ? 0.13 : 0.25
          ctx!.fillStyle = glyph.accent
            ? `rgba(150, 62, 48, ${(baseAlpha * mask).toFixed(3)})`
            : `rgba(60, 54, 45, ${(baseAlpha * 0.85 * mask).toFixed(3)})`
          ctx!.font =
            glyph.size >= 14
              ? `italic 600 ${glyph.size}px "Source Serif 4 Variable", Georgia, serif`
              : `600 ${glyph.size}px ui-monospace, SFMono-Regular, Menlo, monospace`
          ctx!.fillText(glyph.text, 0, 0)
          ctx!.restore()
        }
      } else if (!reducedMotion.matches) {
        // Mobile Ambient Lite: 2 subtle 3D rotating polytopes + outer-gutter probability tokens
        const wrapH = h + 180
        const mobilePolys = [
          { poly: POLYTOPES[1], x: w * 0.81, yBase: 0.58, scale: 25 },
          { poly: POLYTOPES[0], x: w * 0.16, yBase: 0.84, scale: 22 },
        ]
        for (const { poly, x: cx, yBase, scale } of mobilePolys) {
          const rawY = yBase * wrapH - smoothScroll * poly.depth * 0.32
          const cy = ((rawY % wrapH) + wrapH) % wrapH - 90
          const mask = readingMask(cx, cy, w, h)
          if (mask < 0.34) continue

          const rx = ambientPhase * poly.rotSpeed[0] + smoothScroll * 0.0016
          const ry = ambientPhase * poly.rotSpeed[1] + smoothScroll * 0.0022
          const rz = ambientPhase * poly.rotSpeed[2]
          const projected = poly.vertices.map((v) => project3D(v, rx, ry, rz, scale))

          for (const [u, v] of poly.edges) {
            const p0 = projected[u]
            const p1 = projected[v]
            ctx!.strokeStyle = `rgba(150, 62, 48, ${(0.2 * mask).toFixed(3)})`
            ctx!.lineWidth = 0.85
            ctx!.beginPath()
            ctx!.moveTo(cx + p0.x, cy + p0.y)
            ctx!.lineTo(cx + p1.x, cy + p1.y)
            ctx!.stroke()
          }

          const cycleLen = poly.walkCycle.length - 1
          const walkT = ((ambientPhase * 0.65 + smoothScroll * 0.004) % cycleLen + cycleLen) % cycleLen
          const segIdx = Math.floor(walkT)
          const segFrac = walkT - segIdx
          const a = projected[poly.walkCycle[segIdx]]
          const b = projected[poly.walkCycle[segIdx + 1]]
          const wx = cx + a.x + (b.x - a.x) * segFrac
          const wy = cy + a.y + (b.y - a.y) * segFrac

          ctx!.fillStyle = `rgba(150, 62, 48, ${(0.68 * mask).toFixed(3)})`
          ctx!.beginPath()
          ctx!.arc(wx, wy, 2.1, 0, Math.PI * 2)
          ctx!.fill()
        }

        const mobileGlyphs = [
          { text: 'Ω', x: 7, yBase: 0.22, size: 20, accent: true },
          { text: '7/27', x: w - 34, yBase: 0.48, size: 10.5, accent: true },
          { text: '1/3', x: 6, yBase: 0.64, size: 10.5, accent: false },
          { text: '5/54', x: w - 34, yBase: 0.78, size: 10.5, accent: true },
          { text: '1/8', x: 6, yBase: 0.91, size: 10.5, accent: false },
        ]
        for (const mg of mobileGlyphs) {
          const rawY = mg.yBase * wrapH - smoothScroll * 0.26
          const gy = ((rawY % wrapH) + wrapH) % wrapH - 60
          const mask = readingMask(mg.x + 8, gy, w, h)
          if (mask < 0.3) continue
          ctx!.font =
            mg.size >= 16
              ? `italic 600 ${mg.size}px "Source Serif 4 Variable", Georgia, serif`
              : `600 ${mg.size}px ui-monospace, SFMono-Regular, Menlo, monospace`
          ctx!.fillStyle = mg.accent
            ? `rgba(150, 62, 48, ${(0.28 * mask).toFixed(3)})`
            : `rgba(60, 54, 45, ${(0.22 * mask).toFixed(3)})`
          ctx!.fillText(mg.text, mg.x, gy)
        }
      }

      if (!reducedMotion.matches && document.visibilityState === 'visible') {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    function drawCursorFrame(now: number) {
      cursorRaf = 0
      const dt = Math.min(0.05, Math.max(0.004, (now - lastCursorFrame) / 1000))
      lastCursorFrame = now

      const w = window.innerWidth
      const h = window.innerHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      if (
        cursorCanvas!.width !== Math.round(w * dpr) ||
        cursorCanvas!.height !== Math.round(h * dpr)
      ) {
        cursorCanvas!.width = Math.round(w * dpr)
        cursorCanvas!.height = Math.round(h * dpr)
      }
      cursorCtx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      cursorCtx!.clearRect(0, 0, w, h)

      if (reducedMotion.matches) {
        trailNodes.length = 0
        clickPulses.length = 0
        cursorVisible = 0
        cursorCanvas!.removeAttribute('data-cursor-active')
        cursorCanvas!.removeAttribute('data-cursor-hover')
        return
      }

      const followAlpha = 1 - Math.pow(0.0006, dt)
      if (ringX < -1000) {
        ringX = pointerX
        ringY = pointerY
      } else {
        ringX += (pointerX - ringX) * followAlpha
        ringY += (pointerY - ringY) * followAlpha
      }

      const fadeAlpha = 1 - Math.pow(0.002, dt)
      cursorVisible += (cursorTargetVisible - cursorVisible) * fadeAlpha
      hoverMorph += (hoverTarget - hoverMorph) * fadeAlpha

      const TRAIL_TTL = 560
      const PULSE_TTL = 480
      while (trailNodes.length > 0 && now - trailNodes[0].born > TRAIL_TTL) {
        trailNodes.shift()
      }
      while (clickPulses.length > 0 && now - clickPulses[0].born > PULSE_TTL) {
        clickPulses.shift()
      }

      // 1. Quantized random-walk trail segments & vertices
      if (trailNodes.length > 0) {
        for (let i = 0; i < trailNodes.length; i++) {
          const node = trailNodes[i]
          const age = Math.max(0, Math.min(1, (now - node.born) / TRAIL_TTL))
          const life = Math.max(0, 1 - age)
          const nextX = i + 1 < trailNodes.length ? trailNodes[i + 1].x : ringX
          const nextY = i + 1 < trailNodes.length ? trailNodes[i + 1].y : ringY

          if (i + 1 < trailNodes.length || cursorVisible > 0.08) {
            cursorCtx!.strokeStyle = `rgba(150, 62, 48, ${(0.34 * life * life).toFixed(3)})`
            cursorCtx!.lineWidth = 1.25
            cursorCtx!.beginPath()
            cursorCtx!.moveTo(node.x, node.y)
            cursorCtx!.lineTo(nextX, nextY)
            cursorCtx!.stroke()
          }
        }

        for (const node of trailNodes) {
          const age = Math.max(0, Math.min(1, (now - node.born) / TRAIL_TTL))
          const life = Math.max(0, 1 - age)
          cursorCtx!.fillStyle = `rgba(246, 242, 233, ${(0.92 * life).toFixed(3)})`
          cursorCtx!.strokeStyle = `rgba(150, 62, 48, ${(0.62 * life).toFixed(3)})`
          cursorCtx!.lineWidth = 1.25
          cursorCtx!.beginPath()
          cursorCtx!.arc(node.x, node.y, 2.5, 0, Math.PI * 2)
          cursorCtx!.fill()
          cursorCtx!.stroke()

          if (node.token) {
            cursorCtx!.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace'
            cursorCtx!.fillStyle = `rgba(150, 62, 48, ${(0.68 * life).toFixed(3)})`
            cursorCtx!.fillText(node.token, node.x + 6, node.y - 5 - age * 9)
          }
        }
      }

      // 2. Click probability waves & 60-degree radial branch ticks
      for (const pulse of clickPulses) {
        const t = Math.max(0, Math.min(1, (now - pulse.born) / PULSE_TTL))
        const easeOut = 1 - Math.pow(1 - t, 3)
        const alpha = Math.max(0, 1 - t)
        const rad = Math.max(1, 5 + easeOut * 33)

        cursorCtx!.strokeStyle = `rgba(150, 62, 48, ${(0.52 * alpha).toFixed(3)})`
        cursorCtx!.lineWidth = 1.35
        cursorCtx!.beginPath()
        cursorCtx!.arc(pulse.x, pulse.y, rad, 0, Math.PI * 2)
        cursorCtx!.stroke()

        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3
          const r0 = rad * 0.58
          const r1 = rad * 0.94
          cursorCtx!.strokeStyle = `rgba(150, 62, 48, ${(0.35 * alpha).toFixed(3)})`
          cursorCtx!.lineWidth = 1
          cursorCtx!.beginPath()
          cursorCtx!.moveTo(pulse.x + Math.cos(ang) * r0, pulse.y + Math.sin(ang) * r0)
          cursorCtx!.lineTo(pulse.x + Math.cos(ang) * r1, pulse.y + Math.sin(ang) * r1)
          cursorCtx!.stroke()
        }
      }

      // 3. Spring-smoothed walker reticle
      if (cursorVisible > 0.02 && ringX > -500) {
        const baseR = 12 + hoverMorph * 6.5
        const rot = hoverMorph * (Math.PI * 0.25)
        const cornerRound = Math.max(2, (1 - hoverMorph) * baseR)

        cursorCtx!.save()
        cursorCtx!.translate(ringX, ringY)
        cursorCtx!.rotate(rot)

        if (hoverMorph > 0.05) {
          cursorCtx!.fillStyle = `rgba(150, 62, 48, ${(0.085 * hoverMorph * cursorVisible).toFixed(3)})`
        }
        cursorCtx!.strokeStyle = `rgba(150, 62, 48, ${((0.46 + hoverMorph * 0.34) * cursorVisible).toFixed(3)})`
        cursorCtx!.lineWidth = 1.25 + hoverMorph * 0.35

        cursorCtx!.beginPath()
        cursorCtx!.roundRect(-baseR, -baseR, baseR * 2, baseR * 2, cornerRound)
        if (hoverMorph > 0.05) cursorCtx!.fill()
        cursorCtx!.stroke()

        const tickAlpha = (1 - hoverMorph) * 0.42 * cursorVisible
        if (tickAlpha > 0.03) {
          cursorCtx!.strokeStyle = `rgba(150, 62, 48, ${tickAlpha.toFixed(3)})`
          cursorCtx!.lineWidth = 1
          const tIn = baseR + 2
          const tOut = baseR + 5
          cursorCtx!.beginPath()
          cursorCtx!.moveTo(tIn, 0)
          cursorCtx!.lineTo(tOut, 0)
          cursorCtx!.moveTo(-tIn, 0)
          cursorCtx!.lineTo(-tOut, 0)
          cursorCtx!.moveTo(0, tIn)
          cursorCtx!.lineTo(0, tOut)
          cursorCtx!.moveTo(0, -tIn)
          cursorCtx!.lineTo(0, -tOut)
          cursorCtx!.stroke()
        }
        cursorCtx!.restore()

        cursorCtx!.fillStyle = `rgba(150, 62, 48, ${(0.82 * cursorVisible).toFixed(3)})`
        cursorCtx!.beginPath()
        cursorCtx!.arc(pointerX, pointerY, 2.2, 0, Math.PI * 2)
        cursorCtx!.fill()
      }

      const needsNext =
        trailNodes.length > 0 ||
        clickPulses.length > 0 ||
        Math.hypot(pointerX - ringX, pointerY - ringY) > 0.35 ||
        Math.abs(cursorTargetVisible - cursorVisible) > 0.015 ||
        Math.abs(hoverTarget - hoverMorph) > 0.015

      if (needsNext) {
        cursorRaf = requestAnimationFrame(drawCursorFrame)
      }
    }

    function schedule() {
      if (!rafId) {
        lastBackdropTime = performance.now()
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    function scheduleCursor() {
      if (!cursorRaf) {
        lastCursorFrame = performance.now()
        cursorRaf = requestAnimationFrame(drawCursorFrame)
      }
    }

    function syncLightAndShadow(clientX: number, clientY: number, active: boolean) {
      const light = lightRef.current
      const board = document.querySelector<HTMLElement>('[data-chess-board]')
      if (!active || reducedMotion.matches) {
        light?.removeAttribute('data-active')
        board?.style.removeProperty('--chess-shadow-x')
        board?.style.removeProperty('--chess-shadow-y')
        return
      }
      if (light) {
        light.style.setProperty('--reading-light-x', `${clientX}px`)
        light.style.setProperty('--reading-light-y', `${clientY}px`)
        light.setAttribute('data-active', '')
      }
      if (board) {
        const rect = board.getBoundingClientRect()
        const centerX = rect.left + rect.width * 0.5
        const centerY = rect.top + rect.height * 0.5
        const normX = Math.max(
          -1,
          Math.min(1, (centerX - clientX) / Math.max(1, rect.width * 0.5)),
        )
        const normY = Math.max(
          -1,
          Math.min(1, (centerY - clientY) / Math.max(1, rect.height * 0.5)),
        )
        board.style.setProperty('--chess-shadow-x', `${(normX * 4.5).toFixed(2)}px`)
        board.style.setProperty('--chess-shadow-y', `${(normY * 4.5).toFixed(2)}px`)
      }
    }

    function handlePointerMove(event: PointerEvent) {
      const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
      if (reducedMotion.matches || !fineHover || event.pointerType === 'touch') {
        syncLightAndShadow(0, 0, false)
        cursorTargetVisible = 0
        cursorCanvas?.removeAttribute('data-cursor-active')
        cursorCanvas?.removeAttribute('data-cursor-hover')
        return
      }

      if (pointerX < -1000) {
        ringX = event.clientX
        ringY = event.clientY
        lastNodeX = event.clientX
        lastNodeY = event.clientY
      }

      pointerX = event.clientX
      pointerY = event.clientY
      targetPointerStrength = 1
      cursorTargetVisible = 1
      cursorCanvas?.setAttribute('data-cursor-active', '')

      const isInteractive =
        event.target instanceof Element && Boolean(event.target.closest(INTERACTIVE_SELECTOR))
      hoverTarget = isInteractive ? 1 : 0
      if (isInteractive) {
        cursorCanvas?.setAttribute('data-cursor-hover', 'true')
      } else {
        cursorCanvas?.removeAttribute('data-cursor-hover')
      }

      const dist = Math.hypot(event.clientX - lastNodeX, event.clientY - lastNodeY)
      if (dist >= 34) {
        stepCounter += 1
        const showToken = stepCounter % 3 === 0
        trailNodes.push({
          x: event.clientX,
          y: event.clientY,
          born: performance.now(),
          token: showToken
            ? CURSOR_TOKENS[(stepCounter / 3 - 1) % CURSOR_TOKENS.length]
            : undefined,
        })
        if (trailNodes.length > 10) trailNodes.shift()
        lastNodeX = event.clientX
        lastNodeY = event.clientY
      }

      syncLightAndShadow(event.clientX, event.clientY, true)
      schedule()
      scheduleCursor()
    }

    function handlePointerDown(event: PointerEvent) {
      if (reducedMotion.matches) return
      clickPulses.push({
        x: event.clientX,
        y: event.clientY,
        born: performance.now(),
      })
      if (clickPulses.length > 5) clickPulses.shift()
      scheduleCursor()
    }

    function handlePointerLeave() {
      targetPointerStrength = 0
      cursorTargetVisible = 0
      hoverTarget = 0
      cursorCanvas?.removeAttribute('data-cursor-active')
      cursorCanvas?.removeAttribute('data-cursor-hover')
      syncLightAndShadow(0, 0, false)
      schedule()
      scheduleCursor()
    }

    function handleMotionChange() {
      if (reducedMotion.matches) {
        syncLightAndShadow(0, 0, false)
        cursorTargetVisible = 0
        cursorCanvas?.removeAttribute('data-cursor-active')
        cursorCanvas?.removeAttribute('data-cursor-hover')
      }
      schedule()
      scheduleCursor()
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        schedule()
      } else if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    drawFrame()
    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })
    document.documentElement.addEventListener('pointerleave', handlePointerLeave)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handlePointerLeave)
    reducedMotion.addEventListener('change', handleMotionChange)

    return () => {
      cancelAnimationFrame(rafId)
      cancelAnimationFrame(cursorRaf)
      resizeObserver.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerdown', handlePointerDown)
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('blur', handlePointerLeave)
      reducedMotion.removeEventListener('change', handleMotionChange)
      syncLightAndShadow(0, 0, false)
      cursorCanvas.removeAttribute('data-cursor-active')
      cursorCanvas.removeAttribute('data-cursor-hover')
      root.style.removeProperty('--scroll-progress')
      root.style.removeProperty('--book-progress')
      root.style.removeProperty('--walk-remaining')
    }
  }, [library])

  return (
    <>
      <canvas ref={canvasRef} className="stochastic-backdrop" aria-hidden="true" />
      <div ref={lightRef} className="reading-light" aria-hidden="true" />
      <canvas ref={cursorCanvasRef} className="cursor-trail" aria-hidden="true" />
    </>
  )
}
