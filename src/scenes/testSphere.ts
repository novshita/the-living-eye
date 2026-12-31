import * as THREE from 'three'

/** Stand-in subject for validating the ASCII pipeline; replaced by the eye in Milestone 3. */
export function createTestSphere(): THREE.Group {
  const group = new THREE.Group()
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 64, 64),
    new THREE.MeshStandardMaterial({ color: 0xdde6ee, roughness: 0.35, metalness: 0.05 }),
  )
  group.add(sphere)

  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(3, 2, 4)
  const rim = new THREE.DirectionalLight(0x8fb8ff, 1.2)
  rim.position.set(-4, -1, -2)
  group.add(key, rim, new THREE.AmbientLight(0x202830, 1))
  return group
}
