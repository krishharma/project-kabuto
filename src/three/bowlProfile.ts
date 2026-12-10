import * as THREE from 'three'

/**
 * Schematic bowl profile (meters) — inverted mixing bowl, rim at y = 0.
 * Proportions follow the student's photos and ESTIMATED measurements
 * (outer rim ≈ 222 mm, height ≈ 114–127 mm). Not a scan.
 */
export const BOWL = {
  rimOuterRadius: 0.111,
  height: 0.121,
}

/** Lower lip: flat flange plus rolled bead, as seen in the side photo. */
const LIP: [number, number][] = [
  [0.1112, 0.0012],
  [0.1108, 0.0042],
  [0.1055, 0.0062],
  [0.1012, 0.0098],
]

/** Body control points from just above the lip to the crown. */
const BODY: [number, number][] = [
  [0.1004, 0.013],
  [0.1003, 0.032],
  [0.0993, 0.054],
  [0.0958, 0.077],
  [0.0883, 0.097],
  [0.0748, 0.1115],
  [0.0538, 0.1192],
  [0.0272, 0.1212],
  [0.0, 0.1215],
]

export const bodyCurve = new THREE.SplineCurve(BODY.map(([r, y]) => new THREE.Vector2(r, y)))

export function bodyPoints(samples = 64, offset = 0): THREE.Vector2[] {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= samples; i++) {
    const t = i / samples
    const p = bodyCurve.getPoint(t)
    if (offset !== 0) {
      const n = profileNormal(t)
      p.addScaledVector(n, offset)
    }
    pts.push(new THREE.Vector2(Math.max(0, p.x), p.y))
  }
  pts[pts.length - 1].x = 0
  return pts
}

export function shellPoints(samples = 64): THREE.Vector2[] {
  return [...LIP.map(([r, y]) => new THREE.Vector2(r, y)), ...bodyPoints(samples)]
}

/** Outward 2D normal (r, y) of the body profile at parameter t (0 = above lip, 1 = crown). */
export function profileNormal(t: number): THREE.Vector2 {
  const d = bodyCurve.getTangent(Math.min(0.999, Math.max(0.001, t)))
  return new THREE.Vector2(d.y, -d.x).normalize()
}

/**
 * World-space mount frame on the dome surface.
 * azDeg: 0 = front (+Z), 90 = helmet's right (+X). t: 0 = lower wall, 1 = crown.
 * Returns position, the outward normal, and a quaternion whose +Z points along the
 * normal and +Y points "up the surface" — matching the STL convention (parts lie in
 * XY, extruded along +Z), so a part sits flat against the dome.
 */
export function surfaceFrame(azDeg: number, t: number, standoff = 0.0015) {
  const az = THREE.MathUtils.degToRad(azDeg)
  const p = bodyCurve.getPoint(t)
  const n2 = profileNormal(t)
  const tan2 = bodyCurve.getTangent(Math.min(0.999, Math.max(0.001, t)))

  const radial = new THREE.Vector3(Math.sin(az), 0, Math.cos(az))
  const normal = new THREE.Vector3(radial.x * n2.x, n2.y, radial.z * n2.x).normalize()
  let up = new THREE.Vector3(radial.x * tan2.x, tan2.y, radial.z * tan2.x).normalize()
  if (t > 0.97) up = new THREE.Vector3(-radial.x, 0, -radial.z)

  const x = new THREE.Vector3().crossVectors(up, normal).normalize()
  const y = new THREE.Vector3().crossVectors(normal, x).normalize()
  const basis = new THREE.Matrix4().makeBasis(x, y, normal)
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(basis)

  const position = new THREE.Vector3(radial.x * p.x, p.y, radial.z * p.x).addScaledVector(
    normal,
    standoff,
  )
  return { position, normal, quaternion }
}
