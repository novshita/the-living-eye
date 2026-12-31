import * as THREE from 'three'
import { createGlyphAtlas, type GlyphAtlas } from './glyphAtlas.ts'
import vert from '../shaders/ascii.vert.glsl?raw'
import frag from '../shaders/ascii.frag.glsl?raw'

/**
 * GPU ASCII renderer: the scene is drawn into a render target with one
 * multisampled texel per character cell, then a full-screen quad maps each
 * cell's luminance to a glyph from the atlas.
 */
export class AsciiPass {
  private atlas: GlyphAtlas
  private width = 1
  private height = 1
  private target: THREE.WebGLRenderTarget
  private readonly material: THREE.ShaderMaterial
  /** Tweened by the director; 0 is full darkness. */
  readonly exposure: THREE.IUniform<number>
  readonly warp: THREE.IUniform<number>
  private readonly quadScene = new THREE.Scene()
  private readonly quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

  private readonly renderer: THREE.WebGLRenderer

  constructor(renderer: THREE.WebGLRenderer, cellSize: number) {
    this.renderer = renderer
    this.atlas = createGlyphAtlas(cellSize)
    this.target = new THREE.WebGLRenderTarget(1, 1, {
      samples: 4, // MSAA averages the cell so luminance does not flicker between frames
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: true,
    })
    this.material = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: {
        uScene: { value: this.target.texture },
        uGlyphs: { value: this.atlas.texture },
        uGrid: { value: new THREE.Vector2(1, 1) },
        uGlyphCount: { value: this.atlas.count },
        uExposure: { value: 1 },
        uWarp: { value: 0 },
        uAspect: { value: 1 },
      },
      depthTest: false,
      depthWrite: false,
    })
    this.exposure = this.material.uniforms.uExposure
    this.warp = this.material.uniforms.uWarp
    this.quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material))
  }

  /** Width/height in CSS px. The grid is derived from the glyph cell size. */
  setSize(width: number, height: number) {
    this.width = width
    this.height = height
    const cols = Math.max(1, Math.floor(width / this.atlas.cellWidth))
    const rows = Math.max(1, Math.floor(height / this.atlas.cellHeight))
    this.target.setSize(cols, rows)
    this.material.uniforms.uGrid.value.set(cols, rows)
    this.material.uniforms.uAspect.value = width / height
  }

  /** Rebuilds the glyph atlas; used by adaptive density to coarsen the grid. */
  setCellSize(cellSize: number) {
    this.atlas.texture.dispose()
    this.atlas = createGlyphAtlas(cellSize)
    this.material.uniforms.uGlyphs.value = this.atlas.texture
    this.setSize(this.width, this.height)
  }

  render(scene: THREE.Scene, camera: THREE.Camera) {
    this.renderer.setRenderTarget(this.target)
    this.renderer.render(scene, camera)
    this.renderer.setRenderTarget(null)
    this.renderer.render(this.quadScene, this.quadCamera)
  }

  dispose() {
    this.target.dispose()
    this.atlas.texture.dispose()
    this.material.dispose()
    this.quadScene.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose())
  }
}
