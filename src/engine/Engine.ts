import * as THREE from 'three'
import { AsciiPass } from '../ascii/AsciiPass.ts'
import { createTestSphere } from '../scenes/testSphere.ts'

export interface EngineOptions {
  cellSize: number
  onFps?: (fps: number) => void
}

/** Owns renderer, scene, camera, the ASCII post-pass and the frame loop. */
export class Engine {
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera: THREE.PerspectiveCamera
  readonly ascii: AsciiPass
  private readonly clock = new THREE.Clock()
  private readonly subject: THREE.Object3D
  private frames = 0
  private fpsTimer = 0
  private resizeObserver: ResizeObserver

  private readonly opts: EngineOptions

  constructor(canvas: HTMLCanvasElement, opts: EngineOptions) {
    this.opts = opts
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
    this.camera.position.set(0, 0, 6)
    this.ascii = new AsciiPass(this.renderer, opts.cellSize)
    this.subject = createTestSphere()
    this.scene.add(this.subject)

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(canvas)
    this.resize()
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.renderer.domElement
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.ascii.setSize(w, h)
  }

  start() {
    this.renderer.setAnimationLoop(() => this.frame())
  }

  private frame() {
    const dt = this.clock.getDelta()
    this.subject.rotation.y += dt * 0.3
    this.ascii.render(this.scene, this.camera)

    if (this.opts.onFps) {
      this.frames++
      this.fpsTimer += dt
      if (this.fpsTimer >= 0.5) {
        this.opts.onFps(Math.round(this.frames / this.fpsTimer))
        this.frames = 0
        this.fpsTimer = 0
      }
    }
  }

  dispose() {
    this.renderer.setAnimationLoop(null)
    this.resizeObserver.disconnect()
    this.ascii.dispose()
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose()
        ;(o.material as THREE.Material).dispose()
      }
    })
    this.renderer.dispose()
  }
}
