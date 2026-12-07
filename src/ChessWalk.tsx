import { useEffect, useRef, useState } from 'react'
import type { Language } from './publication'
import './ChessWalk.css'

const size = 3
const cellSize = 100
const boardSize = size * cellSize
const cells = Array.from({ length: size * size }, (_, index) => ({
  row: Math.floor(index / size),
  column: index % size,
}))

const positions = [
  { id: 'center', row: 1, column: 1 },
  { id: 'edge', row: 0, column: 1 },
  { id: 'corner', row: 0, column: 0 },
] as const

const steps = positions.map((position) => ({
  ...position,
  neighbors: cells.filter(({ row, column }) =>
    Math.max(Math.abs(row - position.row), Math.abs(column - position.column)) === 1,
  ),
}))

const copy = {
  vi: {
    title: 'Tâm – cạnh – góc',
    rule: 'Trên bàn cờ 3×3, An có thể đi ngang, dọc hoặc chéo sang một ô kề trong đúng một bước. Ô xuất phát không được tính.',
    diagram: 'Bàn cờ 3×3. Quân đỏ đánh dấu ô xuất phát, chấm nhỏ đánh dấu các ô có thể đến.',
    controls: 'Chọn vị trí xuất phát',
    destinations: 'ô có thể đến',
    source: 'Ô xuất phát',
    neighbor: 'Ô có thể đến',
    conclusion: 'Ô An đến sau bước đầu quyết định số lựa chọn cho bước kế tiếp, vì số ô kề ở mỗi vị trí khác nhau. Muốn đếm đường đi ba bước, ta có thể chia theo vị trí đến rồi cộng số cách đi tiếp trong từng trường hợp.',
    center: {
      button: 'Tâm',
      title: 'Xuất phát ở tâm',
      text: 'Vòng ô kề nằm trọn trong bàn cờ. An có thể đến bốn ô chung cạnh với ô giữa và bốn ô theo đường chéo.',
    },
    edge: {
      button: 'Cạnh',
      title: 'Xuất phát ở giữa cạnh trên',
      text: 'Mép bàn cờ chặn các hướng đi lên. An có thể đến hai ô cùng hàng hoặc ba ô ở hàng ngay dưới.',
    },
    corner: {
      button: 'Góc',
      title: 'Xuất phát ở góc trên trái',
      text: 'Hai mép bàn cờ giới hạn các hướng đi. An có thể sang phải, xuống dưới hoặc chéo xuống phải.',
    },
  },
  en: {
    title: 'Center, edge, corner',
    rule: 'On a 3×3 board, An can take one step to a horizontal, vertical or diagonal neighbor. The starting square is excluded.',
    diagram: '3×3 board. The red piece marks the starting square, and small dots mark reachable squares.',
    controls: 'Choose a starting square',
    destinations: 'reachable squares',
    source: 'Starting square',
    neighbor: 'Reachable square',
    conclusion: 'Where An lands after the first step determines how many choices are available next, because different positions have different neighbors. To count three-step walks, group the paths by where the first step lands and add the ways to continue from each position.',
    center: {
      button: 'Center',
      title: 'Start in the center',
      text: 'The entire ring of neighboring squares lies inside the board. An can reach the four squares that share an edge with the center and the four diagonal squares.',
    },
    edge: {
      button: 'Edge',
      title: 'Start at the middle of the top edge',
      text: 'The top edge blocks moves upward. An can reach two squares in the same row or three in the row just below.',
    },
    corner: {
      button: 'Corner',
      title: 'Start in the top-left corner',
      text: 'Two edges limit the available directions. An can move right, down, or diagonally down and to the right.',
    },
  },
}

const scrollLayout = '(min-width: 761px) and (min-height: 621px)'

export default function ChessWalk({ language }: { language: Language }) {
  const scene = useRef<HTMLElement>(null)
  const [selected, setSelected] = useState(0)
  const step = steps[selected]
  const labels = copy[language]

  useEffect(() => {
    const section = scene.current
    if (!section) return

    const panels = Array.from(section.querySelectorAll<HTMLElement>('[data-chess-step]'))
    const desktop = window.matchMedia(scrollLayout)
    let frame = 0

    function measure() {
      frame = 0
      if (!desktop.matches) return

      const readingLine = window.innerHeight * .48
      let current = 0
      for (const [index, panel] of panels.entries()) {
        if (panel.getBoundingClientRect().top > readingLine) break
        current = index
      }
      setSelected(current)
    }

    function schedule() {
      if (!frame && desktop.matches) frame = requestAnimationFrame(measure)
    }

    const observer = new ResizeObserver(schedule)
    observer.observe(section)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    desktop.addEventListener('change', schedule)
    schedule()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      desktop.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section ref={scene} className="chess-walk" aria-labelledby="chess-walk-title">
      <header className="chess-walk__intro" data-reading-anchor="chess-intro">
        <h3 id="chess-walk-title">{labels.title}</h3>
        <p>{labels.rule}</p>
      </header>

      <figure className="chess-walk__figure" data-reading-anchor="board">
        <div className="chess-walk__board" data-chess-board="" data-chess-state={step.id}>
          <svg viewBox={`0 0 ${boardSize} ${boardSize}`} role="img" aria-label={labels.diagram}>
            {cells.map((cell) => {
              const { row, column } = cell
              const cellKind = row === step.row && column === step.column
                ? 'source'
                : step.neighbors.includes(cell) ? 'neighbor' : 'empty'

              return (
                <g
                  key={`${row},${column}`}
                  transform={`translate(${column * cellSize} ${row * cellSize})`}
                  data-chess-cell={`${row},${column}`}
                  data-chess-cell-kind={cellKind}
                  className={(row + column) % 2 === 0 ? 'chess-walk__cell chess-walk__cell--light' : 'chess-walk__cell'}
                >
                  <rect className="chess-walk__square" width={cellSize} height={cellSize} />
                  <circle className="chess-walk__dot" cx={cellSize / 2} cy={cellSize / 2} r="4.8" />
                </g>
              )
            })}
            <path
              className="chess-walk__grid"
              d="M.75 .75H299.25V299.25H.75Z M100 0V300 M200 0V300 M0 100H300 M0 200H300"
            />
            <g transform={`translate(${(step.column + .5) * cellSize} ${(step.row + .5) * cellSize})`}>
              <circle className="chess-walk__shadow" cy="3" r="22" />
              <circle className="chess-walk__piece" r="22" data-chess-piece="" />
              <circle className="chess-walk__piece-rim" r="15" />
            </g>
          </svg>
        </div>

        <figcaption>
          <p className="chess-walk__result" role="status" aria-atomic="true">
            <span className="chess-walk__count">{step.neighbors.length}</span>
            <span className="chess-walk__result-label">
              <span>{labels.destinations}</span>
              <span>{labels[step.id].title}</span>
            </span>
          </p>
          <div className="chess-walk__legend">
            <span><i aria-hidden="true" />{labels.source}</span>
            <span><i aria-hidden="true" />{labels.neighbor}</span>
          </div>
          <div className="chess-walk__controls" role="group" aria-label={labels.controls}>
            {steps.map(({ id }, index) => (
              <button key={id} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
                {labels[id].button}
              </button>
            ))}
          </div>
        </figcaption>
      </figure>

      <div className="chess-walk__story">
        {steps.map(({ id }, index) => (
          <article key={id} className="chess-walk__step" data-reading-anchor={`chess-${id}`} data-chess-step={id} data-active={index === selected}>
            <h4>{labels[id].title}</h4>
            <p>{labels[id].text}</p>
          </article>
        ))}
        <p className="chess-walk__conclusion" data-reading-anchor="chess-conclusion">{labels.conclusion}</p>
      </div>
    </section>
  )
}
