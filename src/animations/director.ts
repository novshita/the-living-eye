import gsap from 'gsap'
import type { Eye } from '../scenes/eye.ts'
import type * as THREE from 'three'
import type { AsciiPass } from '../ascii/AsciiPass.ts'
import type { Tunnel } from '../scenes/tunnel.ts'
import type { Cosmos } from '../scenes/cosmos.ts'
import { EyeBehaviour } from './eyeBehaviour.ts'

const REST_OPEN = 0.75
/** Timeline seconds. Scene 03 runs from SCENE3_AT until the zoom; input can skip that wait. */
const SCENE3_AT = 7
const ZOOM_AT = 17
const TUNNEL_AT = 22
const REVEAL_AT = 25
const END_AT = 40

/** Central scene controller: owns the master timeline and the per-frame behaviours. */
export class Director {
  private readonly timeline: gsap.core.Timeline
  private readonly behaviour: EyeBehaviour
  private readonly skipAhead = () => {
    const t = this.timeline.time()
    if (t > SCENE3_AT && t < ZOOM_AT) this.timeline.seek('zoom', false)
    else if (t >= this.timeline.labels.end) this.timeline.restart(true, false)
  }

  /** startAt seeks the timeline to that second, firing the callbacks on the way; for review and reproducibility. */
  constructor(eye: Eye, ascii: AsciiPass, camera: THREE.PerspectiveCamera, tunnel: Tunnel, cosmos: Cosmos, reducedMotion: boolean, startAt = 0) {
    this.behaviour = new EyeBehaviour(eye)
    ascii.exposure.value = 0
    eye.uniforms.uPupil.value = 0.55 // dark-adapted before the lids open

    this.timeline = gsap.timeline()
      // Tweens scrub back on restart; the one direct change needs undoing by hand.
      .call(() => { eye.group.visible = true }, undefined, 0)
      // Scene 01: characters emerge from darkness, density rising with exposure.
      .to(ascii.exposure, { value: 1, duration: 4, ease: 'power1.inOut' }, 1)
      // Scene 02: lids open and the pupil constricts to the light.
      .to(eye.state, { open: REST_OPEN, duration: 2.4, ease: 'power2.inOut' }, 4.5)
      .to(eye.uniforms.uPupil, { value: 0.35, duration: 2, ease: 'power2.out' }, 5)
      // Scene 03: hand over to live behaviour.
      .call(() => this.behaviour.start(), undefined, SCENE3_AT)
      .addLabel('zoom', ZOOM_AT)
      .call(() => this.behaviour.stop(), undefined, 'zoom')

    if (reducedMotion) {
      // Reduced motion: no zoom, warp or tunnel. The eye fades to black and the formed heart fades in.
      this.timeline
        .to(eye.state, { yaw: 0, pitch: 0, duration: 1.5, ease: 'power2.inOut' }, 'zoom')
        .to(ascii.exposure, { value: 0, duration: 3, ease: 'power1.inOut' }, ZOOM_AT + 1)
        .call(() => { eye.group.visible = false }, undefined, ZOOM_AT + 4)
        .set(camera.position, { z: -3 }, ZOOM_AT + 4)
        .set(cosmos.uniforms.uReveal, { value: 1 }, ZOOM_AT + 4)
        .set(cosmos.uniforms.uForm, { value: 1 }, ZOOM_AT + 4)
        .to(ascii.exposure, { value: 1, duration: 4, ease: 'power1.inOut' }, ZOOM_AT + 4.5)
        .addLabel('end', ZOOM_AT + 9)
      if (startAt > 0) this.timeline.seek(startAt, false)
      this.listen()
      return
    }

    this.timeline
      // Scene 04: gaze settles on the viewer, the camera approaches, the pupil swallows the iris.
      .to(eye.state, { yaw: 0, pitch: 0, open: 1, duration: 1.5, ease: 'power2.inOut' }, 'zoom')
      .to(camera.position, { z: 1.35, duration: TUNNEL_AT - ZOOM_AT, ease: 'power2.in' }, 'zoom')
      .to(ascii.warp, { value: 1, duration: 3.5, ease: 'power1.in' }, ZOOM_AT + 1.5)
      .to(eye.uniforms.uPupil, { value: 1.05, duration: 3, ease: 'power2.in' }, ZOOM_AT + 2)
      .to(tunnel.uniforms.uOpacity, { value: 0.55, duration: 2.5 }, ZOOM_AT + 2.5)
      .to(tunnel.uniforms.uSpeed, { value: 9, duration: 6, ease: 'power2.in' }, ZOOM_AT + 2)
      // Scene 05: the pupil fills the frame; the eye can leave unseen while the streaks lengthen.
      .addLabel('tunnel', TUNNEL_AT)
      .call(() => { eye.group.visible = false }, undefined, 'tunnel')
      .to(camera.position, { z: 0.3, duration: REVEAL_AT - TUNNEL_AT, ease: 'none' }, 'tunnel')
      .to(ascii.warp, { value: 0.35, duration: 4, ease: 'power1.inOut' }, 'tunnel')
      .to(tunnel.uniforms.uStreak, { value: 1.6, duration: 3 }, 'tunnel')
      // Scene 06: the tunnel slows and fades while the cosmos fades in around it; the dust gathers into the heart.
      .addLabel('reveal', REVEAL_AT)
      .to(tunnel.uniforms.uSpeed, { value: 0.6, duration: 3, ease: 'power2.out' }, 'reveal')
      .to(tunnel.uniforms.uOpacity, { value: 0, duration: 3 }, 'reveal')
      .to(ascii.warp, { value: 0, duration: 4 }, 'reveal')
      .to(camera.position, { z: -3, duration: END_AT - REVEAL_AT, ease: 'none' }, 'reveal')
      .to(cosmos.uniforms.uReveal, { value: 1, duration: 5, ease: 'power1.inOut' }, REVEAL_AT + 0.5)
      .to(cosmos.uniforms.uForm, { value: 1, duration: 8, ease: 'power2.inOut' }, REVEAL_AT + 6)
      .addLabel('end', END_AT)
    if (startAt > 0) this.timeline.seek(startAt, false)
    this.listen()
  }

  private listen() {
    addEventListener('pointerdown', this.skipAhead)
    addEventListener('wheel', this.skipAhead)
    addEventListener('keydown', this.skipAhead)
  }

  update(dt: number, elapsed: number) {
    this.behaviour.update(dt, elapsed)
  }

  dispose() {
    removeEventListener('pointerdown', this.skipAhead)
    removeEventListener('wheel', this.skipAhead)
    removeEventListener('keydown', this.skipAhead)
    this.timeline.kill()
    this.behaviour.dispose()
  }
}
