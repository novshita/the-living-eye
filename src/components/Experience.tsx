import { useEffect, useRef, useState } from 'react'
import { Engine } from '../engine/Engine.ts'

const params = new URLSearchParams(location.search)
const debug = params.has('debug')
// ?cell=N pins the glyph size in CSS px and disables adaptive density. Phones start finer: fewer pixels to fill.
const cellSize = Number(params.get('cell')) || (Math.min(innerWidth, innerHeight) < 600 ? 9 : 12)
const adaptive = !params.has('cell')
// ?reduced previews the reduced-motion cut without changing OS settings.
const reducedMotion = params.has('reduced') || matchMedia('(prefers-reduced-motion: reduce)').matches
// ?t=SECONDS starts the master timeline at that point, for scene review.
const startAt = Number(params.get('t')) || 0

export default function Experience() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stats, setStats] = useState({ fps: 0, cell: cellSize })

  useEffect(() => {
    const engine = new Engine(canvasRef.current!, {
      cellSize, adaptive, reducedMotion, startAt,
      onStats: debug ? (fps, cell) => setStats({ fps, cell }) : undefined,
    })
    engine.start()
    return () => engine.dispose()
  }, [])

  return (
    <>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="The Living Eye: a human eye rendered in ASCII characters emerges from darkness, opens, follows your cursor, then draws you through its pupil into a cosmic heart."
      />
      {debug && <div className="fps">{stats.fps} fps · cell {stats.cell}px</div>}
    </>
  )
}
