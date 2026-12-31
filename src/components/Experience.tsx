import { useEffect, useRef, useState } from 'react'
import { Engine } from '../engine/Engine.ts'

const params = new URLSearchParams(location.search)
const debug = params.has('debug')
// ?cell=N overrides the glyph size in CSS px for ASCII-density review.
const cellSize = Number(params.get('cell')) || 12
// ?t=SECONDS starts the master timeline at that point, for scene review.
const startAt = Number(params.get('t')) || 0

export default function Experience() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fps, setFps] = useState(0)

  useEffect(() => {
    const engine = new Engine(canvasRef.current!, { cellSize, startAt, onFps: debug ? setFps : undefined })
    engine.start()
    return () => engine.dispose()
  }, [])

  return (
    <>
      <canvas ref={canvasRef} />
      {debug && <div className="fps">{fps} fps · cell {cellSize}px</div>}
    </>
  )
}
