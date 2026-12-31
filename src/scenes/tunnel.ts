import * as THREE from 'three'
import vert from '../shaders/tunnel.vert.glsl?raw'
import frag from '../shaders/tunnel.frag.glsl?raw'

const COUNT = 1200
const LENGTH = 30

export interface Tunnel {
  object: THREE.LineSegments
  uniforms: {
    uDist: THREE.IUniform<number>
    uSpeed: THREE.IUniform<number>
    uStreak: THREE.IUniform<number>
    uOpacity: THREE.IUniform<number>
  }
  update(dt: number): void
}

/**
 * Scene 05: radial streaks. Each particle is a short line along the view axis,
 * so it projects as a radial streak; motion and twist happen in the vertex shader.
 */
export function createTunnel(): Tunnel {
  const positions = new Float32Array(COUNT * 2 * 3)
  const colors = new Float32Array(COUNT * 2 * 3)
  const z0 = new Float32Array(COUNT * 2)
  const tail = new Float32Array(COUNT * 2)
  const palette = [new THREE.Color(0.7, 0.85, 1), new THREE.Color(0.75, 0.6, 1), new THREE.Color(1, 1, 1)]

  for (let i = 0; i < COUNT; i++) {
    const r = 0.1 + Math.sqrt(Math.random()) * 0.8 // uniform over the annulus; fits inside the eyeball
    const a = Math.random() * Math.PI * 2
    const c = palette[Math.floor(Math.random() * palette.length)]
    const z = Math.random() * LENGTH
    for (let v = 0; v < 2; v++) {
      const k = i * 2 + v
      positions.set([Math.cos(a) * r, Math.sin(a) * r, 0], k * 3)
      colors.set([c.r, c.g, c.b], k * 3)
      z0[k] = z
      tail[k] = v
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aZ0', new THREE.BufferAttribute(z0, 1))
  geometry.setAttribute('aTail', new THREE.BufferAttribute(tail, 1))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -LENGTH / 2), LENGTH)

  const uniforms = {
    uDist: { value: 0 },
    uSpeed: { value: 0 },
    uStreak: { value: 0.4 },
    uOpacity: { value: 0 },
    uLength: { value: LENGTH },
    uTwist: { value: 1 },
  }
  const material = new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, uniforms,
    vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  })
  const object = new THREE.LineSegments(geometry, material)
  object.position.z = 0.4 // the whole field sits inside the eyeball, so it is seen only through the pupil

  return {
    object, uniforms,
    update(dt) {
      uniforms.uDist.value += uniforms.uSpeed.value * dt
    },
  }
}
