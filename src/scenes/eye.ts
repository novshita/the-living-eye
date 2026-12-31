import * as THREE from 'three'

/** Angle (radians) from the optical axis to the limbus; ~11.5 mm iris on a 24 mm eyeball. */
const IRIS_ANGLE = 0.5

export interface Eye {
  group: THREE.Group
  /** Eyeball mesh; rotate this for gaze. The iris is drawn in object space so it follows. */
  ball: THREE.Mesh
  upperLid: THREE.Mesh
  lowerLid: THREE.Mesh
  /** uPupil: pupil radius as a fraction of the iris radius (0..1). */
  uniforms: { uPupil: THREE.IUniform<number> }
  /** Plain numbers for tweens and behaviour to write; apply() pushes them to the meshes. */
  state: { open: number; yaw: number; pitch: number }
  apply(): void
}

const eyeballVertex = /* glsl */ `
  #include <begin_vertex>
  vEyePos = position;
`

// Replaces <map_fragment>: sclera, iris and pupil from the object-space direction.
const eyeballFragment = /* glsl */ `
  vec3 n = normalize(vEyePos);
  float r = acos(clamp(n.z, -1.0, 1.0)) / IRIS_ANGLE; // 0 at the centre, 1 at the limbus
  float a = atan(n.y, n.x);
  if (r < uPupil) discard; // the pupil is a hole: the tunnel behind shows through as it dilates

  float fibers = 0.55 + 0.45 * sin(a * 64.0 + 2.0 * sin(a * 9.0 + r * 6.0) + r * 14.0);
  float crypts = 0.8 + 0.2 * sin(a * 23.0 - r * 30.0);
  vec3 iris = mix(vec3(0.55, 0.72, 0.85), vec3(0.10, 0.18, 0.30), smoothstep(0.25, 1.0, r));
  iris *= fibers * crypts;
  iris *= 1.0 - 0.7 * smoothstep(0.82, 1.0, r); // limbal ring
  iris *= smoothstep(uPupil, uPupil + 0.04, r);  // pupil

  vec3 sclera = mix(vec3(0.93, 0.91, 0.90), vec3(0.55, 0.40, 0.40), smoothstep(1.0, 2.6, r));
  diffuseColor.rgb = mix(iris, sclera, smoothstep(0.98, 1.06, r));
`

export function createEye(): Eye {
  const uniforms = { uPupil: { value: 0.35 } }

  const ballMaterial = new THREE.MeshStandardMaterial({ roughness: 0.45 })
  ballMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uPupil = uniforms.uPupil
    shader.vertexShader = `varying vec3 vEyePos;\n` + shader.vertexShader.replace('#include <begin_vertex>', eyeballVertex)
    shader.fragmentShader =
      `varying vec3 vEyePos;\nuniform float uPupil;\n#define IRIS_ANGLE ${IRIS_ANGLE}\n` +
      shader.fragmentShader.replace('#include <map_fragment>', eyeballFragment)
  }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), ballMaterial)

  // Glossy cap over the iris: black base with additive blending, so only the specular highlight shows.
  const cornea = new THREE.Mesh(
    new THREE.SphereGeometry(1.015, 48, 32, Math.PI / 2 - 0.7, 1.4, Math.PI / 2 - 0.7, 1.4),
    new THREE.MeshPhysicalMaterial({
      color: 0x000000, roughness: 0.04, clearcoat: 1,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  )
  ball.add(cornea)

  const lidMaterial = new THREE.MeshStandardMaterial({ color: 0x2a2422, roughness: 0.95, side: THREE.DoubleSide })
  // Front-hemisphere shells just outside the eyeball; the closed edges meet at the equator.
  const upperLid = new THREE.Mesh(new THREE.SphereGeometry(1.05, 64, 24, 0, Math.PI, 0, Math.PI / 2), lidMaterial)
  const lowerLid = new THREE.Mesh(new THREE.SphereGeometry(1.05, 64, 24, 0, Math.PI, Math.PI / 2, Math.PI / 2), lidMaterial)

  const group = new THREE.Group()
  group.add(ball, upperLid, lowerLid)

  const state = { open: 0, yaw: 0, pitch: 0 }
  return {
    group, ball, upperLid, lowerLid, uniforms, state,
    apply() {
      // Lids pivot around the corner-to-corner axis like real lids; the upper lid travels further.
      upperLid.rotation.x = -state.open * 1.05
      lowerLid.rotation.x = state.open * 0.55
      ball.rotation.set(-state.pitch, state.yaw, 0)
    },
  }
}
