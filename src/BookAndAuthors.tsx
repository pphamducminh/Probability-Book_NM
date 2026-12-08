import { ArrowRight, ArrowUpRight, Maximize2, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import ChessWalk from './ChessWalk'
import { authors, sources, type Language } from './publication'
import './BookAndAuthors.css'

const copy = {
  vi: {
    book: 'Cuốn sách',
    lead: 'Từ bốn ô vuông đến bảy dạng đường đi',
    caption: 'Một sợi chỉ hành trình duy nhất biến hình qua các miền hình học đặc trưng của cuốn sách khi cuộn trang.',
    stages: [
      { short: 'D1–2', tag: 'Dạng 1 & 2 · Hình vuông 4 đỉnh', stepLabel: 'Chu trình 4 bước' },
      { short: 'D4', tag: 'Dạng 4 · Tam giác đều ABC', stepLabel: 'Đường đi trên 3 cạnh' },
      { short: 'D6', tag: 'Dạng 6 · Tổ ong 7 ô lục giác', stepLabel: 'Tâm & vành 60°' },
      { short: 'D7', tag: 'Dạng 7 · Cạnh lưới & điểm cấm', stepLabel: 'Tránh giao điểm ×' },
    ],
    stageSwitchAria: 'Chọn miền hình học minh họa',
    sections: [
      ['Một câu hỏi sau buổi ôn thi', 'Trong một buổi ôn thi Toán chuyên, nhóm tác giả cùng giải một bài trong đề học sinh giỏi tỉnh Quảng Trị năm 2025. An nhảy giữa bốn ô vuông. Khi bài toán ban đầu đã có lời giải, nhóm thử đổi một chi tiết: nếu An được nhảy thêm một bước, còn bao nhiêu cách để trở về? Từ câu hỏi ấy, thầy và các học sinh lần lượt thay số bước, vị trí xuất phát, ô đích và cả hình dạng của bàn chơi.'],
      ['Đếm từ vị trí đang đứng', 'Trên bàn cờ 3×3, nếu được nhảy sang ô kề ngang, dọc hoặc chéo, An có tám lựa chọn khi đứng ở tâm, năm khi đứng giữa cạnh và ba khi đứng ở góc. Vì vậy, muốn đếm các đường đi ba bước, ta cần biết bước đầu tiên đã đưa An đến đâu. Việc chia trường hợp theo vị trí giúp học sinh THCS tự dựng lời giải bằng phép cộng và phép nhân quen thuộc.'],
      ['Khi luật di chuyển thay đổi', 'Trên bốn cạnh của hình vuông, mỗi bước chỉ dẫn đến một trong hai đỉnh bên cạnh. Trên lưới tổ ong, số ngả lại phụ thuộc vào việc ta ở ô trung tâm hay ở vành ngoài. Đến dạng đi trên cạnh lưới, câu hỏi có thể là làm sao tới đích mà tránh một giao điểm cho trước. Qua bảy dạng bài, người đọc tập xác định rõ thế nào là một đường hợp lệ trước khi đếm những đường thỏa điều kiện.'],
      ['Từ lời giải trên giấy đến hình động', 'Trong bản song ngữ Việt–Anh, người đọc có thể theo dõi cách phân tích bằng hai ngôn ngữ và tra các thuật ngữ toán học. Trong quá trình biên soạn, nhóm còn dùng chương trình C++ để liệt kê đường đi và kiểm tra kết quả đếm. Những hình tĩnh ghi lại từng bước trên trang giấy; thư viện ảnh động ở đây cho phép chọn một trường hợp và theo dõi trọn hành trình.'],
    ],
    expandBook: 'Mở to cuốn sách 3D',
    expandBookHint: 'Xoay 360° & soi chi tiết bìa sách',
    openLibrary: 'Mở thư viện ảnh động',
    authors: 'Tác giả',
    authorsQuote: '“Toán học không chỉ là những con số hay công thức khô khan, mà là cầu nối giữa tư duy logic, khả năng sáng tạo và tinh thần học hỏi không ngừng giữa các thế hệ học sinh.”',
    authorsQuoteCite: 'Trích lời dẫn nhóm tác giả · 2026',
    authorsLead: 'Dưới sự định hướng của TS. Lương Duy Nhật Minh, cuốn sách là cuộc gặp gỡ hiếm có giữa những học sinh đến từ các định hướng rất khác nhau nhưng cùng chung niềm say mê với xác suất và các bài toán đường đi:',
    pillars: [
      {
        tag: 'Toán học & Tiếp nối',
        body: 'Bảo Ngân xây dựng hệ thống bài toán và cấu trúc lập luận logic; Gia Hân (mới học lớp 7 năm 2026) đề xuất Dạng 7 và góp các hướng giải ngắn gọn cho hai chương cuối.',
      },
      {
        tag: 'Tin học & Mô phỏng',
        body: 'Đức Minh (giải HSG Quốc gia Tin học) kiểm chứng kết quả đếm bằng C++ và đưa các mô phỏng đường đi vượt khỏi giới hạn trang giấy in thành thư viện số này.',
      },
      {
        tag: 'Văn học & Địa lí',
        body: 'Bảo Ngọc và Khánh Thy mang góc nhìn giàu liên tưởng của các môn khoa học xã hội để diễn đạt bài toán trực quan, sinh động và dễ tiếp cận với học sinh THCS.',
      },
    ],
    biography: 'Tiểu sử',
  },
  en: {
    book: 'The Book',
    lead: 'From four squares to seven families of paths',
    caption: 'A single continuous path thread morphs across the book’s signature board geometries as you scroll.',
    stages: [
      { short: 'T1–2', tag: 'Types 1 & 2 · Four-vertex square', stepLabel: '4-step circuit' },
      { short: 'T4', tag: 'Type 4 · Equilateral triangle', stepLabel: '3-edge walk' },
      { short: 'T6', tag: 'Type 6 · 7-cell honeycomb', stepLabel: 'Center & 60° ring' },
      { short: 'T7', tag: 'Type 7 · Grid edges & obstacle', stepLabel: 'Bypassing vertex ×' },
    ],
    stageSwitchAria: 'Choose board geometry stage',
    sections: [
      ['A question after class', 'During a training session, the authors worked through a problem from the 2025 Quảng Trị provincial mathematics contest. An jumps between four squares. Once the group had a solution, they changed one detail: if An takes one more step, how many routes lead back to the start? The teacher and students began varying the length of the walk, its starting point, its destination and the shape of the board.'],
      ['Count from where you stand', 'On a 3×3 board, a move to a horizontal, vertical or diagonal neighbour gives An eight choices at the centre, five at the middle of an edge and three at a corner. To count three-step walks, it matters where the first jump lands. Sorting these positions into cases lets secondary school students build an argument using familiar rules of addition and multiplication.'],
      ['Change the rules, change the paths', 'Along the perimeter of a square, each move leads to one of two neighbouring vertices. On the honeycomb, the number of choices depends on whether you are in the central cell or on the outer ring. A lattice problem might ask for routes that reach a destination while avoiding a particular intersection. Across seven families of problems, readers first decide what makes a path legal, then count the paths that meet the extra condition.'],
      ['From a printed solution to a moving path', 'The Vietnamese–English edition lets readers follow the reasoning in both languages and consult a glossary of mathematical terms. During preparation, the authors used C++ programs to enumerate paths and check their counts. Still illustrations record individual moves on the printed page. In the accompanying animation library, readers can choose a case and follow the entire walk.'],
    ],
    expandBook: 'Expand 3D book',
    expandBookHint: 'Rotate 360° & inspect cover details',
    openLibrary: 'Open the animation library',
    authors: 'Authors',
    authorsQuote: '“Mathematics is not simply a collection of dry numbers and formulas, but a bridge connecting logical thinking, creativity, and the spirit of inquiry across generations of students.”',
    authorsQuoteCite: 'From the authors’ preface · 2026',
    authorsLead: 'Guided by lead author Dr. Lương Duy Nhật Minh, the book brings together students from distinct academic backgrounds who share a genuine curiosity for probability and random-path problems:',
    pillars: [
      {
        tag: 'Mathematics & Continuity',
        body: 'Bảo Ngân helped structure the problem sets and logical arguments, while Grade 7 student Gia Hân proposed Type 7 and contributed concise solutions in the final two chapters.',
      },
      {
        tag: 'Informatics & Simulation',
        body: 'Đức Minh (National Olympiad prize-winner in Informatics) verified path counts in C++ and built dynamic simulations beyond the limits of the printed page.',
      },
      {
        tag: 'Literature & Geography',
        body: 'Bảo Ngọc and Khánh Thy brought imaginative perspectives from the social sciences, making movement scenarios vivid, intuitive, and approachable for secondary students.',
      },
    ],
    biography: 'Biography',
  },
}

const portraitUrls = import.meta.glob<string>('/content/authors/**/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
})

const profiles = authors.map((author) => {
  const profilePath = new URL(author.filePath, 'file:///src/')
  const portraitPath = author.portrait ? new URL(author.portrait, profilePath).pathname : null
  return { ...author, portraitUrl: portraitPath ? portraitUrls[portraitPath] : undefined }
})

function AuthorGeometricEmblem({ authorOrder }: { authorOrder: number }) {
  // Bespoke 4:5 geometric graph plate for the 3 authors without photographic portraits (zero <img> tags)
  if (authorOrder === 4) {
    // Chapter 6: 7-cell Honeycomb (center + 6 hexagonal vertices at 60 deg)
    const cx = 29
    const cy = 32
    const r = 16
    const ring = Array.from({ length: 6 }, (_, i) => {
      const a = (-Math.PI / 2) + (i * Math.PI) / 3
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const
    })
    return (
      <svg className="author-profile__emblem" viewBox="0 0 58 72" aria-hidden="true">
        <rect x="0.5" y="0.5" width="57" height="71" rx="2" className="author-emblem__bg" />
        {ring.map(([x, y], i) => {
          const [nx, ny] = ring[(i + 1) % 6]
          return (
            <g key={i}>
              <line x1={cx} y1={cy} x2={x} y2={y} className="author-emblem__grid" />
              <line x1={x} y1={y} x2={nx} y2={ny} className="author-emblem__grid" />
            </g>
          )
        })}
        <polyline
          points={`${ring[4][0]},${ring[4][1]} ${cx},${cy} ${ring[0][0]},${ring[0][1]} ${ring[1][0]},${ring[1][1]}`}
          className="author-emblem__path"
        />
        {ring.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.1" className="author-emblem__node" />
        ))}
        <circle cx={cx} cy={cy} r="2.8" className="author-emblem__origin" />
        <text x="29" y="63" textAnchor="middle" className="author-emblem__monogram">KT · VI</text>
      </svg>
    )
  }

  if (authorOrder === 6) {
    // Type 7: 3x3 Orthogonal square-grid edges with forbidden center intersection ×
    const xs = [14, 29, 44]
    const ys = [17, 32, 47]
    return (
      <svg className="author-profile__emblem" viewBox="0 0 58 72" aria-hidden="true">
        <rect x="0.5" y="0.5" width="57" height="71" rx="2" className="author-emblem__bg" />
        <line x1={xs[0]} y1={ys[0]} x2={xs[2]} y2={ys[0]} className="author-emblem__grid" />
        <line x1={xs[0]} y1={ys[2]} x2={xs[2]} y2={ys[2]} className="author-emblem__grid" />
        <line x1={xs[0]} y1={ys[0]} x2={xs[0]} y2={ys[2]} className="author-emblem__grid" />
        <line x1={xs[2]} y1={ys[0]} x2={xs[2]} y2={ys[2]} className="author-emblem__grid" />
        <line x1={xs[0]} y1={ys[1]} x2={xs[2]} y2={ys[1]} className="author-emblem__grid author-emblem__grid--dashed" />
        <line x1={xs[1]} y1={ys[0]} x2={xs[1]} y2={ys[2]} className="author-emblem__grid author-emblem__grid--dashed" />
        <polyline
          points={`${xs[0]},${ys[2]} ${xs[0]},${ys[0]} ${xs[2]},${ys[0]}`}
          className="author-emblem__path"
        />
        {ys.flatMap((y, rIdx) =>
          xs.map((x, cIdx) =>
            rIdx === 1 && cIdx === 1 ? (
              <g key="blocked" className="author-emblem__cross">
                <line x1={x - 3.2} y1={y - 3.2} x2={x + 3.2} y2={y + 3.2} />
                <line x1={x + 3.2} y1={y - 3.2} x2={x - 3.2} y2={y + 3.2} />
              </g>
            ) : (
              <circle
                key={`${rIdx}-${cIdx}`}
                cx={x}
                cy={y}
                r={rIdx === 2 && cIdx === 0 ? 2.8 : 2}
                className={rIdx === 2 && cIdx === 0 ? 'author-emblem__origin' : 'author-emblem__node'}
              />
            ),
          ),
        )}
        <text x="29" y="63" textAnchor="middle" className="author-emblem__monogram">GH · VII</text>
      </svg>
    )
  }

  // Lead author (authorOrder === 1): Origin 2x2 / 8-direction foundational compass lattice
  const pts = [
    [15, 18],
    [43, 18],
    [43, 46],
    [15, 46],
  ] as const
  return (
    <svg className="author-profile__emblem" viewBox="0 0 58 72" aria-hidden="true">
      <rect x="0.5" y="0.5" width="57" height="71" rx="2" className="author-emblem__bg" />
      <rect x="15" y="18" width="28" height="28" className="author-emblem__grid" />
      <line x1="15" y1="18" x2="43" y2="46" className="author-emblem__grid author-emblem__grid--dashed" />
      <line x1="43" y1="18" x2="15" y2="46" className="author-emblem__grid author-emblem__grid--dashed" />
      <polyline points="15,46 29,32 43,18 43,46 15,46" className="author-emblem__path" />
      {pts.map(([x, y], idx) => (
        <circle key={idx} cx={x} cy={y} r="2.2" className="author-emblem__node" />
      ))}
      <circle cx="29" cy="32" r="3.1" className="author-emblem__origin" />
      <text x="29" y="63" textAnchor="middle" className="author-emblem__monogram">NM · Ω</text>
    </svg>
  )
}

interface TopoStage {
  nodes: [number, number][]
  active: number[]
  edges: [number, number, boolean?][]
  thread: [number, number][]
  forbiddenCenter?: boolean
}

const TOPO_STAGES: TopoStage[] = (() => {
  // Stage 0: Four-vertex square (Types 1 & 2)
  const sqBL: [number, number] = [-0.62, 0.62]
  const sqTL: [number, number] = [-0.62, -0.62]
  const sqTR: [number, number] = [0.62, -0.62]
  const sqBR: [number, number] = [0.62, 0.62]
  const stage0: TopoStage = {
    nodes: [sqBL, sqTL, sqTL, sqTR, sqTR, sqBR, sqBR, sqBL, [0, 0]],
    active: [1, 0, 1, 0, 1, 0, 1, 0, 0],
    edges: [
      [0, 2],
      [2, 4],
      [4, 6],
      [6, 0],
      [0, 4, true],
      [2, 6, true],
    ],
    thread: [sqBL, sqTL, sqTR, sqBR, sqBL],
  }

  // Stage 1: Equilateral triangle ABC (Type 4)
  const triA: [number, number] = [-0.68, 0.5]
  const triB: [number, number] = [0, -0.72]
  const triC: [number, number] = [0.68, 0.5]
  const stage1: TopoStage = {
    nodes: [triA, triB, triB, triB, triC, triC, triC, triA, [0, 0.09]],
    active: [1, 0, 1, 0, 1, 0, 0, 0, 0],
    edges: [
      [0, 2],
      [2, 4],
      [4, 0],
    ],
    thread: [triA, triB, triC, triA, triB],
  }

  // Stage 2: 7-cell Honeycomb (Type 6: center + 6 regular hexagonal neighbors)
  const hexR = 0.74
  const hexRing: [number, number][] = Array.from({ length: 6 }, (_, idx) => {
    const deg = 150 + idx * 60
    const rad = (deg * Math.PI) / 180
    return [Math.cos(rad) * hexR, Math.sin(rad) * hexR]
  })
  const stage2: TopoStage = {
    nodes: [
      hexRing[0],
      hexRing[1],
      hexRing[2],
      hexRing[3],
      hexRing[4],
      hexRing[4],
      hexRing[5],
      hexRing[0],
      [0, 0],
    ],
    active: [1, 1, 1, 1, 1, 0, 1, 0, 1],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 6],
      [6, 0],
      [8, 0],
      [8, 1],
      [8, 2],
      [8, 3],
      [8, 4],
      [8, 6],
    ],
    thread: [hexRing[0], [0, 0], hexRing[2], hexRing[3], hexRing[4]],
  }

  // Stage 3: 3x3 Orthogonal Grid Edges with Forbidden Center × (Type 7)
  const g = 0.66
  const stage3Nodes: [number, number][] = [
    [-g, g],
    [-g, 0],
    [-g, -g],
    [0, -g],
    [g, -g],
    [g, 0],
    [g, g],
    [0, g],
    [0, 0],
  ]
  const stage3: TopoStage = {
    nodes: stage3Nodes,
    active: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 0],
      [1, 8, true],
      [3, 8, true],
      [5, 8, true],
      [7, 8, true],
    ],
    thread: [stage3Nodes[0], stage3Nodes[1], stage3Nodes[2], stage3Nodes[3], stage3Nodes[4]],
    forbiddenCenter: true,
  }

  return [stage0, stage1, stage2, stage3]
})()

export default function BookAndAuthors({
  language,
  onExpandBook,
}: {
  language: Language
  onExpandBook?: () => void
}) {
  const text = copy[language]
  const splitRef = useRef<HTMLDivElement>(null)
  const plateRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const manualStageRef = useRef<{ stage: number; scrollAtTap: number } | null>(null)
  const animProgressRef = useRef(0.08)
  const triggerSelectRef = useRef<((nextStage: number) => void) | null>(null)
  const [progress, setProgress] = useState(0.08)
  const [manualStage, setManualStage] = useState<number | null>(null)

  useEffect(() => {
    const split = splitRef.current
    const plate = plateRef.current
    const canvas = canvasRef.current
    if (!split || !plate || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0

    function computeScrollProgress() {
      if (window.innerWidth <= 760) {
        const plateRect = plate!.getBoundingClientRect()
        const startTop = window.innerHeight * 0.78
        const endTop = 74
        return Math.max(0.02, Math.min(1, (startTop - plateRect.top) / Math.max(1, startTop - endTop)))
      }
      const rect = split!.getBoundingClientRect()
      const enterY = window.innerHeight * 0.78
      const exitSpan = enterY + Math.max(160, rect.height * 0.42)
      return Math.max(0.04, Math.min(1, (enterY - rect.top) / Math.max(1, exitSpan)))
    }

    function drawStageEdges(
      verts: { x: number; y: number }[],
      edges: [number, number, boolean?][],
      alpha: number,
    ) {
      if (alpha <= 0.01) return
      for (const [u, v, dashed] of edges) {
        const a = verts[u]
        const b = verts[v]
        const len = Math.hypot(b.x - a.x, b.y - a.y)
        if (len < 2) continue
        ctx!.save()
        if (dashed) {
          ctx!.setLineDash([4, 4])
          ctx!.strokeStyle = `rgba(150, 62, 48, ${(0.2 * alpha).toFixed(3)})`
          ctx!.lineWidth = 1.05
        } else {
          ctx!.strokeStyle = `rgba(141, 125, 108, ${(0.44 * alpha).toFixed(3)})`
          ctx!.lineWidth = 1.25
        }
        ctx!.beginPath()
        ctx!.moveTo(a.x, a.y)
        ctx!.lineTo(b.x, b.y)
        ctx!.stroke()
        ctx!.restore()
      }
    }

    function draw() {
      raf = 0
      const manual = manualStageRef.current
      if (manual && Math.abs(window.scrollY - manual.scrollAtTap) > 40) {
        manualStageRef.current = null
        setManualStage(null)
      }

      const activeManual = manualStageRef.current
      const maxStage = TOPO_STAGES.length - 1
      const targetP = activeManual
        ? activeManual.stage / maxStage
        : reducedMotion.matches
          ? 0.68
          : computeScrollProgress()

      if (reducedMotion.matches || !activeManual) {
        animProgressRef.current = targetP
      } else {
        animProgressRef.current += (targetP - animProgressRef.current) * 0.22
        if (Math.abs(targetP - animProgressRef.current) < 0.003) {
          animProgressRef.current = targetP
        }
      }

      const p = animProgressRef.current
      setProgress(p)

      const box = canvas!.getBoundingClientRect()
      const w = Math.max(180, box.width || 228)
      const h = Math.max(150, box.height || 184)
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      if (canvas!.width !== Math.round(w * dpr) || canvas!.height !== Math.round(h * dpr)) {
        canvas!.width = Math.round(w * dpr)
        canvas!.height = Math.round(h * dpr)
      }
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.clearRect(0, 0, w, h)

      const cx = w * 0.5
      const cy = h * 0.51
      const radius = Math.min(w, h) * 0.4

      const scaled = Math.max(0, Math.min(maxStage - 0.0001, p * maxStage))
      const stageIdx = Math.floor(scaled)
      const localT = scaled - stageIdx
      const ease = localT * localT * (3 - 2 * localT)

      const stA = TOPO_STAGES[stageIdx]
      const stB = TOPO_STAGES[stageIdx + 1]

      const verts = stA.nodes.map((pt, idx) => ({
        x: cx + (pt[0] + (stB.nodes[idx][0] - pt[0]) * ease) * radius,
        y: cy + (pt[1] + (stB.nodes[idx][1] - pt[1]) * ease) * radius,
        alpha: stA.active[idx] * (1 - ease) + stB.active[idx] * ease,
      }))

      drawStageEdges(verts, stA.edges, 1 - ease)
      drawStageEdges(verts, stB.edges, ease)

      const threadPts = stA.thread.map((pt, idx) => ({
        x: cx + (pt[0] + (stB.thread[idx][0] - pt[0]) * ease) * radius,
        y: cy + (pt[1] + (stB.thread[idx][1] - pt[1]) * ease) * radius,
      }))

      const totalSteps = threadPts.length - 1
      const threadProg = activeManual
        ? totalSteps
        : Math.max(0.24, Math.min(totalSteps, (0.16 + p * 0.84) * totalSteps))
      const tFull = Math.min(totalSteps - 1, Math.floor(threadProg))
      const tFrac = Math.min(1, threadProg - tFull)

      ctx!.save()
      ctx!.strokeStyle = '#963e30'
      ctx!.lineWidth = 2.65
      ctx!.lineCap = 'round'
      ctx!.lineJoin = 'round'
      ctx!.beginPath()
      for (let k = 0; k <= tFull; k++) {
        const pt = threadPts[k]
        if (k === 0) ctx!.moveTo(pt.x, pt.y)
        else ctx!.lineTo(pt.x, pt.y)
      }
      const tp0 = threadPts[tFull]
      const tp1 = threadPts[tFull + 1]
      const headX = tp0.x + (tp1.x - tp0.x) * tFrac
      const headY = tp0.y + (tp1.y - tp0.y) * tFrac
      ctx!.lineTo(headX, headY)
      ctx!.stroke()
      ctx!.restore()

      const forbiddenWeight =
        (stA.forbiddenCenter ? 1 - ease : 0) + (stB.forbiddenCenter ? ease : 0)

      verts.forEach((pt, idx) => {
        if (pt.alpha <= 0.03) return
        if (idx === 8 && forbiddenWeight > 0.45) {
          ctx!.save()
          ctx!.strokeStyle = `rgba(40, 37, 31, ${Math.min(1, forbiddenWeight).toFixed(3)})`
          ctx!.lineWidth = 1.85
          ctx!.lineCap = 'round'
          ctx!.beginPath()
          ctx!.moveTo(pt.x - 4.8, pt.y - 4.8)
          ctx!.lineTo(pt.x + 4.8, pt.y + 4.8)
          ctx!.moveTo(pt.x + 4.8, pt.y - 4.8)
          ctx!.lineTo(pt.x - 4.8, pt.y + 4.8)
          ctx!.stroke()
          ctx!.restore()
          return
        }

        const isOrigin = idx === 0
        ctx!.save()
        ctx!.globalAlpha = Math.min(1, pt.alpha)
        ctx!.fillStyle = '#f6f2e9'
        ctx!.strokeStyle = isOrigin ? '#963e30' : '#9c8e7b'
        ctx!.lineWidth = isOrigin ? 2 : 1.35
        ctx!.beginPath()
        ctx!.arc(pt.x, pt.y, isOrigin ? 4.8 : 3.7, 0, Math.PI * 2)
        ctx!.fill()
        ctx!.stroke()
        ctx!.restore()
      })

      ctx!.fillStyle = 'rgba(150, 62, 48, 0.2)'
      ctx!.beginPath()
      ctx!.arc(headX, headY, 9, 0, Math.PI * 2)
      ctx!.fill()

      ctx!.fillStyle = '#963e30'
      ctx!.beginPath()
      ctx!.arc(headX, headY, 4.6, 0, Math.PI * 2)
      ctx!.fill()

      ctx!.strokeStyle = '#fff9ee'
      ctx!.lineWidth = 1.1
      ctx!.beginPath()
      ctx!.arc(headX, headY, 4.6, 0, Math.PI * 2)
      ctx!.stroke()

      if (activeManual && Math.abs(targetP - animProgressRef.current) >= 0.003) {
        raf = requestAnimationFrame(draw)
      }
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(draw)
    }

    triggerSelectRef.current = (nextStage: number) => {
      manualStageRef.current = { stage: nextStage, scrollAtTap: window.scrollY }
      setManualStage(nextStage)
      schedule()
    }

    draw()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reducedMotion.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(raf)
      triggerSelectRef.current = null
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reducedMotion.removeEventListener('change', schedule)
    }
  }, [])

  const stageIndex =
    manualStage ?? Math.min(text.stages.length - 1, Math.round(progress * (text.stages.length - 1)))
  const activeStage = text.stages[stageIndex]

  return (
    <>
      <section id="book" className="editorial-section book-intro" aria-labelledby="book-title" tabIndex={-1}>
        <div ref={splitRef} className="book-intro__split">
          <div className="book-margin">
            <h2 id="book-title" className="section-title">{text.book}</h2>
            <figure ref={plateRef} className="walk-plate">
              <div className="walk-plate__frame">
                <div className="walk-plate__header">
                  <span className="walk-plate__stage">{activeStage.tag}</span>
                  <span className="walk-plate__step">{activeStage.stepLabel}</span>
                </div>
                <canvas
                  ref={canvasRef}
                  className="walk-plate__canvas"
                  aria-hidden="true"
                  onClick={() => triggerSelectRef.current?.((stageIndex + 1) % text.stages.length)}
                />
                <div className="walk-plate__tabs" role="group" aria-label={text.stageSwitchAria}>
                  {text.stages.map((st, idx) => (
                    <button
                      key={st.short}
                      type="button"
                      className="walk-plate__tab"
                      aria-label={st.tag}
                      aria-pressed={stageIndex === idx}
                      onClick={() => triggerSelectRef.current?.(idx)}
                    >
                      {st.short}
                    </button>
                  ))}
                </div>
              </div>
              <figcaption>{text.caption}</figcaption>
            </figure>
            {onExpandBook ? (
              <button
                type="button"
                className="book-margin__expand"
                onClick={onExpandBook}
              >
                <Maximize2 size={14} aria-hidden="true" />
                <span>{text.expandBook}</span>
                <small>{text.expandBookHint}</small>
              </button>
            ) : null}
          </div>

          <div className="book-intro__body" data-reading-anchor="book-lead">
            <p className="book-intro__lead">{text.lead}</p>
            {text.sections.slice(0, 2).map(([heading, paragraph], idx) => (
              <div className="book-passage" key={heading} data-reading-anchor={`book-p-${idx}`}>
                <h3>{heading}</h3>
                <p className="book-intro__explanation">{paragraph}</p>
              </div>
            ))}
          </div>
        </div>

        <ChessWalk language={language} />

        <div className="book-intro__body book-intro__after">
          {text.sections.slice(2).map(([heading, paragraph], idx) => (
            <div className="book-passage" key={heading} data-reading-anchor={`book-p-${idx + 2}`}>
              <h3>{heading}</h3>
              <p className="book-intro__explanation">{paragraph}</p>
            </div>
          ))}
          <div className="book-passage book-intro__actions">
            {onExpandBook ? (
              <button
                type="button"
                className="button button--primary book-intro__expand"
                onClick={onExpandBook}
              >
                <Maximize2 size={15} aria-hidden="true" />
                {text.expandBook}
              </button>
            ) : null}
            <a className="button button--outline book-intro__library" href="#animations">
              {text.openLibrary} <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
          <ul className="book-intro__sources" role="list">
            {sources.map(({ href, bookLabel }) => bookLabel ? (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {bookLabel[language]} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </li>
            ) : null)}
          </ul>
        </div>
      </section>

      <section id="authors" className="editorial-section authors-section" aria-labelledby="authors-title" tabIndex={-1}>
        <div className="authors-margin">
          <h2 id="authors-title" className="section-title">{text.authors}</h2>
          <figure className="authors-quote">
            <blockquote>{text.authorsQuote}</blockquote>
            <figcaption>{text.authorsQuoteCite}</figcaption>
          </figure>
        </div>

        <div className="authors-main">
          <div className="authors-story">
            <p className="authors-story__lead">{text.authorsLead}</p>
            <div className="authors-pillars">
              {text.pillars.map((pillar) => (
                <div className="authors-pillar" key={pillar.tag}>
                  <strong>{pillar.tag}</strong>
                  <p>{pillar.body}</p>
                </div>
              ))}
            </div>
          </div>

          <ol className="author-directory" role="list">
            {profiles.map((author) => {
              const { role, bio } = author[language]

              return (
                <li key={author.authorOrder}>
                  <details className="author-profile">
                    <summary>
                      {author.portraitUrl ? (
                        <img
                          className="author-profile__portrait"
                          src={author.portraitUrl}
                          alt=""
                          width={640}
                          height={800}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <AuthorGeometricEmblem authorOrder={author.authorOrder} />
                      )}
                      <span className="author-profile__identity">
                        <span className="author-profile__name">{author.name}</span>
                        <span className="author-profile__role">{role}</span>
                      </span>
                      <span className="author-profile__toggle">
                        <span>{text.biography}</span>
                        <Plus size={19} strokeWidth={1.5} aria-hidden="true" />
                      </span>
                    </summary>
                    <p className="author-profile__bio">{bio}</p>
                  </details>
                </li>
              )
            })}
          </ol>
        </div>
      </section>
    </>
  )
}
