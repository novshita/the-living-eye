import * as THREE from 'three'
import { AsciiPass } from '../ascii/AsciiPass.ts'
import { createEye, type Eye } from '../scenes/eye.ts'
import { Director } from '../animations/director.ts'

export interface EngineOptions {
  cellSize: number
  /** Seconds into the master timeline to start from. */
  startAt?: number
  onFps?: (fps: number) => void
}

function createLights(): THREE.Light[] {
  const key = new THREE.DirectionalLight(0xffffff, 2.4)
  key.position.set(2, 3, 4)
  const fill = new THREE.DirectionalLight(0x8fb8ff, 0.9)
  fill.position.set(-3, -0.5, 2)
  return [key, fill, new THREE.AmbientLight(0x303840, 0.9)]
}

/** Owns renderer, scene, camera, the ASCII post-pass and the frame loop. */
export class Engine {
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera: THREE.PerspectiveCamera
  readonly ascii: AsciiPass
  private readonly clock = new THREE.Clock()
  readonly eye: Eye
  private readonly director: Director
  private frames = 0
  private fpsTimer = 0
  private resizeObserver: ResizeObserver

  private readonly opts: EngineOptions

  constructor(canvas: HTMLCanvasElement, opts: EngineOptions) {
    this.opts = opts
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
    this.camera.position.set(0, 0, 4)
    this.ascii = new AsciiPass(this.renderer, opts.cellSize)
    this.eye = createEye()
    this.scene.add(this.eye.group, ...createLights())
    this.director = new Director(this.eye, this.ascii, opts.startAt)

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
    this.director.update(dt, this.clock.elapsedTime)
    this.eye.apply()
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
    this.director.dispose()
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
