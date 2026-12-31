import * as THREE from 'three'

const STARS = 1500
const DUST = 900
const HEART_SCALE = 2.4

export interface Cosmos {
  group: THREE.Group
  /** uReveal fades the whole environment in; uForm 0..1 gathers the dust into the heart. */
  uniforms: { uTime: THREE.IUniform<number>; uReveal: THREE.IUniform<number>; uForm: THREE.IUniform<number> }
  update(dt: number): void
}

const noiseGlsl = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
    return v;
  }
`

const nebulaFrag = /* glsl */ `
  uniform float uTime, uReveal;
  varying vec2 vUv;
  ${noiseGlsl}
  void main() {
    vec2 p = (vUv - 0.5) * vec2(1.55, 1.0);
    float r = length(p);
    float n1 = fbm(p * 6.0 + vec2(uTime * 0.02, 0.0));
    float n2 = fbm(p * 10.0 - vec2(0.0, uTime * 0.015) + n1);
    // Only the brighter filaments survive, and everything fades to black well inside the plane.
    float body = smoothstep(0.5, 0.85, n1 + 0.1) * (1.0 - smoothstep(0.15, 0.45, r));
    float core = exp(-r * r * 25.0) * (0.5 + 0.5 * n2);
    vec3 col = vec3(0.35, 0.55, 0.85) * body * 0.35 + vec3(0.6, 0.4, 0.95) * core * 0.45;
    gl_FragColor = vec4(col * uReveal, 1.0);
  }
`

const starsVert = /* glsl */ `
  attribute float aSeed;
  uniform float uTime, uReveal;
  varying float vAlpha;
  void main() {
    vAlpha = uReveal * (0.5 + 0.5 * sin(uTime * 2.0 + aSeed * 40.0)) * (0.4 + 0.6 * aSeed);
    gl_PointSize = 1.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const dustVert = /* glsl */ `
  attribute vec3 aTarget;
  attribute float aDelay, aSeed;
  uniform float uTime, uReveal, uForm;
  varying float vAlpha;
  void main() {
    float f = smoothstep(aDelay, aDelay + 0.5, uForm);
    vec3 drift = vec3(sin(uTime * 0.3 + aSeed * 6.0), cos(uTime * 0.23 + aSeed * 11.0), sin(uTime * 0.17 + aSeed * 15.0));
    vec3 breathe = aTarget * (1.0 + 0.03 * sin(uTime * 1.3));
    vec3 p = mix(position, breathe, f) + drift * 0.15 * (1.0 - 0.7 * f);
    vAlpha = uReveal * (0.45 + 0.55 * f);
    gl_PointSize = 1.0 + 0.8 * f;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const pointFrag = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() { gl_FragColor = vec4(vColor * vAlpha, 1.0); }
`

const additive = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false } as const

export function createCosmos(): Cosmos {
  const uniforms = { uTime: { value: 0 }, uReveal: { value: 0 }, uForm: { value: 0 } }
  const group = new THREE.Group()
  group.position.z = -12

  // Nebula: one large additive plane behind the heart.
  const nebula = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9), // sized to the final camera's view, so the corners stay black
    new THREE.ShaderMaterial({
      uniforms, ...additive,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: nebulaFrag,
    }),
  )
  nebula.position.z = -4

  // Stars: a shell around the camera's path.
  const sp = new Float32Array(STARS * 3), sc = new Float32Array(STARS * 3), ss = new Float32Array(STARS)
  for (let i = 0; i < STARS; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(35)
    sp.set([v.x, v.y, v.z + 4], i * 3)
    const blue = Math.random() * 0.3
    sc.set([1 - blue, 1 - blue * 0.4, 1], i * 3)
    ss[i] = Math.random()
  }
  const starsGeo = new THREE.BufferGeometry()
  starsGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3))
  starsGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3))
  starsGeo.setAttribute('aSeed', new THREE.BufferAttribute(ss, 1))
  const stars = new THREE.Points(starsGeo, new THREE.ShaderMaterial({
    uniforms, ...additive, vertexColors: true,
    vertexShader: 'varying vec3 vColor;\n' + starsVert.replace('vAlpha =', 'vColor = color; vAlpha ='),
    fragmentShader: pointFrag,
  }))

  // Dust: scattered at first, each grain owning a point on the heart curve.
  const dp = new Float32Array(DUST * 3), dt = new Float32Array(DUST * 3), dc = new Float32Array(DUST * 3)
  const dd = new Float32Array(DUST), ds = new Float32Array(DUST)
  for (let i = 0; i < DUST; i++) {
    dp.set([(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6], i * 3)
    const t = Math.random() * Math.PI * 2
    const fill = Math.random() < 0.2 ? 0.4 + Math.random() * 0.6 : 1 // a few grains inside the outline
    const hx = 16 * Math.sin(t) ** 3
    const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    dt.set([hx / 17 * HEART_SCALE * fill, hy / 17 * HEART_SCALE * fill, (Math.random() - 0.5) * 0.2], i * 3)
    const violet = Math.random()
    dc.set([0.75 + 0.25 * (1 - violet), 0.6 + 0.4 * (1 - violet), 1], i * 3)
    dd[i] = Math.random() * 0.5
    ds[i] = Math.random()
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3))
  dustGeo.setAttribute('aTarget', new THREE.BufferAttribute(dt, 3))
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dc, 3))
  dustGeo.setAttribute('aDelay', new THREE.BufferAttribute(dd, 1))
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(ds, 1))
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    uniforms, ...additive, vertexColors: true,
    vertexShader: 'varying vec3 vColor;\n' + dustVert.replace('vAlpha =', 'vColor = color; vAlpha ='),
    fragmentShader: pointFrag,
  }))

  group.add(nebula, stars, dust)
  return {
    group, uniforms,
    update(dt) { uniforms.uTime.value += dt },
  }
}
