import * as THREE from 'three'

/** Sparse → dense, as required by the spec. */
export const PALETTE = ' .,:;irsXA253hMHGS#9B&@'

export interface GlyphAtlas {
  texture: THREE.CanvasTexture
  cellWidth: number  // CSS px
  cellHeight: number // CSS px
  count: number
}

/** Draws the palette once into a single-row strip texture, white glyphs on transparent. */
export function createGlyphAtlas(cellSize: number): GlyphAtlas {
  const scale = Math.min(devicePixelRatio, 2)
  const font = `${cellSize * scale}px "Menlo", "DejaVu Sans Mono", "Consolas", monospace`
  const probe = document.createElement('canvas').getContext('2d')!
  probe.font = font
  const cellW = Math.ceil(probe.measureText('M').width)
  const cellH = Math.ceil(cellSize * scale * 1.15)

  const canvas = document.createElement('canvas')
  canvas.width = cellW * PALETTE.length
  canvas.height = cellH
  const ctx = canvas.getContext('2d')!
  ctx.font = font
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i < PALETTE.length; i++) {
    ctx.fillText(PALETTE[i], cellW * (i + 0.5), cellH / 2)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.minFilter = THREE.LinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.generateMipmaps = false
  return { texture, cellWidth: cellW / scale, cellHeight: cellH / scale, count: PALETTE.length }
}
