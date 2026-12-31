import gsap from 'gsap'
import type { Eye } from '../scenes/eye.ts'
import type { AsciiPass } from '../ascii/AsciiPass.ts'
import { EyeBehaviour } from './eyeBehaviour.ts'

const REST_OPEN = 0.75

/** Central scene controller: owns the master timeline and the per-frame behaviours. */
export class Director {
  private readonly timeline: gsap.core.Timeline
  private readonly behaviour: EyeBehaviour
  private behaviourActive = false

  /** startAt seeks the timeline to that second, firing the callbacks on the way; for review and reproducibility. */
  constructor(eye: Eye, ascii: AsciiPass, startAt = 0) {
    this.behaviour = new EyeBehaviour(eye)
    ascii.exposure.value = 0
    eye.uniforms.uPupil.value = 0.55 // dark-adapted before the lids open

    this.timeline = gsap.timeline()
      // Scene 01: characters emerge from darkness, density rising with exposure.
      .to(ascii.exposure, { value: 1, duration: 4, ease: 'power1.inOut' }, 1)
      // Scene 02: lids open and the pupil constricts to the light.
      .to(eye.state, { open: REST_OPEN, duration: 2.4, ease: 'power2.inOut' }, 4.5)
      .to(eye.uniforms.uPupil, { value: 0.35, duration: 2, ease: 'power2.out' }, 5)
      // Scene 03: hand over to live behaviour.
      .call(() => { this.behaviour.start(); this.behaviourActive = true })
    if (startAt > 0) this.timeline.seek(startAt, false)
  }

  update(dt: number, elapsed: number) {
    if (this.behaviourActive) this.behaviour.update(dt, elapsed)
  }

  dispose() {
    this.timeline.kill()
    this.behaviour.dispose()
  }
}
