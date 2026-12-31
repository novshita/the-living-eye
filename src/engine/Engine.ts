import * as THREE from 'three'
import { AsciiPass } from '../ascii/AsciiPass.ts'
import { createEye, type Eye } from '../scenes/eye.ts'
import { createTunnel, type Tunnel } from '../scenes/tunnel.ts'
import { createCosmos, type Cosmos } from '../scenes/cosmos.ts'
import { Director } from '../animations/director.ts'

export interface EngineOptions {
  cellSize: number
  /** Coarsen the grid automatically while the frame rate stays low. */
  adaptive: boolean
  reducedMotion: boolean
  /** Seconds into the master timeline to start from. */
  startAt?: number
  onStats?: (fps: number, cellSize: number) => void
}

const BASE_FOV = 35
const MIN_FPS = 45
const MAX_CELL = 20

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
  private readonly tunnel: Tunnel
  private readonly cosmos: Cosmos
  private readonly director: Director
  private frames = 0
  private fpsTimer = 0
  private cellSize: number
  private resizeObserver: ResizeObserver

  private readonly opts: EngineOptions

  constructor(canvas: HTMLCanvasElement, opts: EngineOptions) {
    this.opts = opts
    this.cellSize = opts.cellSize
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.1, 100)
    this.camera.position.set(0, 0, 4)
    this.ascii = new AsciiPass(this.renderer, opts.cellSize)
    this.eye = createEye()
    this.tunnel = createTunnel()
    this.cosmos = createCosmos()
    this.scene.add(this.eye.group, this.tunnel.object, this.cosmos.group, ...createLights())
    this.director = new Director(this.eye, this.ascii, this.camera, this.tunnel, this.cosmos, opts.reducedMotion, opts.startAt)

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(canvas)
    this.resize()
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.renderer.domElement
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    // Portrait: keep the horizontal field of view instead, so the eye still fits the width.
    this.camera.fov = w >= h ? BASE_FOV : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2)) / this.camera.aspect))
    this.camera.updateProjectionMatrix()
    this.ascii.setSize(w, h)
  }

  start() {
    this.renderer.setAnimationLoop(() => this.frame())
  }

  private frame() {
    const dt = this.clock.getDelta()
    this.director.update(dt, this.clock.elapsedTime)
    this.tunnel.update(dt)
    this.cosmos.update(dt)
    this.eye.apply()
    this.ascii.render(this.scene, this.camera)

    this.frames++
    this.fpsTimer += dt
    if (this.fpsTimer >= 1) {
      const fps = this.frames / this.fpsTimer
      // Skip the first seconds: shader compilation stalls would trigger a false step.
      if (this.opts.adaptive && this.clock.elapsedTime > 3 && fps < MIN_FPS && this.cellSize < MAX_CELL) {
        this.cellSize += 2
        this.ascii.setCellSize(this.cellSize)
      }
      this.opts.onStats?.(Math.round(fps), this.cellSize)
      this.frames = 0
      this.fpsTimer = 0
    }
  }

  dispose() {
    this.renderer.setAnimationLoop(null)
    this.resizeObserver.disconnect()
    this.director.dispose()
    this.ascii.dispose()
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments || o instanceof THREE.Points) {
        o.geometry.dispose()
        ;(o.material as THREE.Material).dispose()
      }
    })
    this.renderer.dispose()
  }
}
