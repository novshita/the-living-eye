import gsap from 'gsap'
import type { Eye } from '../scenes/eye.ts'

const MAX_YAW = 0.35   // radians; keeps the gaze anatomically plausible
const MAX_PITCH = 0.25
const IDLE_AFTER = 3   // seconds without pointer movement before idle gaze resumes

/** Scene 03: gaze tracking with limits, idle drift, blinking and pupil oscillation. */
export class EyeBehaviour {
  private readonly target = { yaw: 0, pitch: 0 }
  private lastPointer = -Infinity
  private nextIdle = 0
  private blinkTimer?: gsap.core.Tween
  private blink?: gsap.core.Tween
  private active = false
  private readonly onPointer = (e: PointerEvent) => {
    this.target.yaw = (e.clientX / innerWidth * 2 - 1) * MAX_YAW
    this.target.pitch = (1 - e.clientY / innerHeight * 2) * MAX_PITCH
    this.lastPointer = performance.now() / 1000
  }

  private readonly eye: Eye

  constructor(eye: Eye) {
    this.eye = eye
  }

  start() {
    this.active = true
    addEventListener('pointermove', this.onPointer)
    this.scheduleBlink()
  }

  stop() {
    this.active = false
    removeEventListener('pointermove', this.onPointer)
    this.blinkTimer?.kill()
    this.blink?.kill()
  }

  private scheduleBlink() {
    this.blinkTimer = gsap.delayedCall(gsap.utils.random(3, 7), () => {
      this.blink = gsap.to(this.eye.state, { open: 0, duration: 0.09, yoyo: true, repeat: 1, ease: 'power2.in', onComplete: () => this.scheduleBlink() })
    })
  }

  update(dt: number, elapsed: number) {
    if (!this.active) return
    const s = this.eye.state
    if (elapsed - this.lastPointer > IDLE_AFTER && elapsed > this.nextIdle) {
      this.target.yaw = gsap.utils.random(-0.6, 0.6) * MAX_YAW
      this.target.pitch = gsap.utils.random(-0.5, 0.5) * MAX_PITCH
      this.nextIdle = elapsed + gsap.utils.random(1.5, 4)
    }
    const k = 1 - Math.exp(-dt * 5) // frame-rate independent smoothing
    s.yaw += (this.target.yaw - s.yaw) * k
    s.pitch += (this.target.pitch - s.pitch) * k
    // Slow breathing of the pupil; subtle so it reads as alive, not pulsing.
    this.eye.uniforms.uPupil.value = 0.35 + 0.04 * Math.sin(elapsed * 0.7) + 0.02 * Math.sin(elapsed * 1.9)
  }

  dispose() {
    this.stop()
  }
}
