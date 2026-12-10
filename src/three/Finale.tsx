import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { usePresentationStore } from '../store/presentationStore'
import { anim } from './anim'
import { clamp01, ease } from './labs/common'

const ENSO_R = 0.21
const ENSO_DROP = 0.05
const ENSO_BACK = 0.44
const ENSO_SEGS = 280
const ENSO_SWEEP = Math.PI * 2 * 0.92
const PETALS = 150

/** Dry-brush bristle texture: dense ink at the start of the stroke, breaking into streaks at the tail. */
function brushTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 128
  const g = c.getContext('2d')!
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 90; i++) {
    const y = 6 + rnd() * 116
    const end = 1024 * (0.55 + rnd() * 0.45)
    const grad = g.createLinearGradient(0, 0, end, 0)
    const a = 0.35 + rnd() * 0.5
    grad.addColorStop(0, `rgba(240,212,150,${a})`)
    grad.addColorStop(0.75, `rgba(226,186,110,${a * 0.85})`)
    grad.addColorStop(1, 'rgba(226,186,110,0)')
    g.strokeStyle = grad
    g.lineWidth = 1.5 + rnd() * 4
    g.beginPath()
    g.moveTo(0, y)
    for (let x = 0; x < end; x += 64) g.lineTo(x, y + (rnd() - 0.5) * 2.5)
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function ensoGeometry() {
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const start = Math.PI * 0.62
  for (let i = 0; i <= ENSO_SEGS; i++) {
    const t = i / ENSO_SEGS
    const th = start - t * ENSO_SWEEP
    const r = ENSO_R * (1 + 0.025 * Math.sin(3 * th + 1.1) + 0.012 * Math.sin(7 * th))
    const press = Math.min(1, t / 0.04)
    const w = (0.012 + 0.04 * Math.pow(1 - t, 1.4)) * (0.55 + 0.45 * press)
    const cx = Math.cos(th)
    const cy = Math.sin(th)
    pos.push(cx * (r - w / 2), cy * (r - w / 2), 0, cx * (r + w / 2), cy * (r + w / 2), 0)
    uv.push(t, 0, t, 1)
    if (i < ENSO_SEGS) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  return geo
}

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, 'rgba(200,48,63,0.55)')
  grad.addColorStop(0.45, 'rgba(160,30,45,0.22)')
  grad.addColorStop(1, 'rgba(120,20,30,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function petalGeometry() {
  const s = new THREE.Shape()
  s.moveTo(0, -0.5)
  s.quadraticCurveTo(0.5, -0.2, 0.32, 0.38)
  s.lineTo(0, 0.24)
  s.lineTo(-0.32, 0.38)
  s.quadraticCurveTo(-0.5, -0.2, 0, -0.5)
  const g = new THREE.ShapeGeometry(s, 6)
  g.scale(0.016, 0.016, 0.016)
  return g
}

type Petal = { x: number; z: number; off: number; speed: number; sway: number; phase: number; spin: THREE.Vector3; rate: number }

/** Closing tableau: an ensō painted behind the helmet, a low crimson sun, and drifting sakura. */
export function Finale() {
  const root = useRef<THREE.Group>(null)
  const facing = useRef<THREE.Group>(null)
  const enso = useRef<THREE.Mesh>(null)
  const ensoMat = useRef<THREE.MeshBasicMaterial>(null)
  const glowMat = useRef<THREE.MeshBasicMaterial>(null)
  const petalMesh = useRef<THREE.InstancedMesh>(null)
  const petalMat = useRef<THREE.MeshStandardMaterial>(null)
  const clock = useRef(0)
  const reduced = usePresentationStore((s) => s.reducedMotion)

  const brush = useMemo(brushTexture, [])
  const geo = useMemo(ensoGeometry, [])
  const glow = useMemo(glowTexture, [])
  const pGeo = useMemo(petalGeometry, [])
  const petals = useMemo<Petal[]>(() => {
    let seed = 11
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    return Array.from({ length: PETALS }, () => ({
      x: (rnd() - 0.5) * 1.6,
      z: (rnd() - 0.5) * 1.3,
      off: rnd(),
      speed: 0.035 + rnd() * 0.035,
      sway: 0.02 + rnd() * 0.04,
      phase: rnd() * Math.PI * 2,
      spin: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(),
      rate: 0.6 + rnd() * 1.6,
    }))
  }, [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const fwd = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, dt) => {
    const a = anim.finale
    if (!root.current || !facing.current || !enso.current || !petalMesh.current) return
    const vis = a > 0.002
    root.current.visible = vis
    if (!vis) return
    if (!reduced) clock.current += Math.min(dt, 0.05)

    const cam = state.camera.position
    state.camera.getWorldDirection(fwd)
    const reach = Math.hypot(cam.x, cam.z) + ENSO_BACK
    facing.current.position.copy(cam).addScaledVector(fwd, reach)
    facing.current.position.y -= ENSO_DROP
    facing.current.quaternion.copy(state.camera.quaternion)

    const stroke = ease(clamp01((a - 0.08) / 0.8))
    enso.current.geometry.setDrawRange(0, Math.floor(ENSO_SEGS * stroke) * 6)
    if (ensoMat.current) ensoMat.current.opacity = Math.min(1, a * 1.6)
    if (glowMat.current) glowMat.current.opacity = a

    const H = 0.95
    const t = clock.current
    for (let i = 0; i < PETALS; i++) {
      const p = petals[i]
      const fall = (p.off + (t * p.speed) / H) % 1
      dummy.position.set(
        p.x + Math.sin(t * 0.7 + p.phase) * p.sway + fall * 0.12,
        0.85 - fall * H,
        p.z + Math.cos(t * 0.5 + p.phase) * p.sway * 0.6,
      )
      q.setFromAxisAngle(p.spin, t * p.rate + p.phase)
      dummy.quaternion.copy(q)
      const s = Math.min(1, fall * 12, (1 - fall) * 12)
      dummy.scale.setScalar(s)
      dummy.updateMatrix()
      petalMesh.current.setMatrixAt(i, dummy.matrix)
    }
    petalMesh.current.instanceMatrix.needsUpdate = true
    if (petalMat.current) petalMat.current.opacity = a
  })

  return (
    <group ref={root} visible={false}>
      <group ref={facing}>
        <mesh position={[0, 0, -0.02]} renderOrder={-1}>
          <planeGeometry args={[1.3, 1.3]} />
          <meshBasicMaterial ref={glowMat} map={glow} transparent depthWrite={false} toneMapped={false} opacity={0} />
        </mesh>
        <mesh ref={enso} geometry={geo}>
          <meshBasicMaterial ref={ensoMat} map={brush} transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} opacity={0} />
        </mesh>
      </group>
      <instancedMesh ref={petalMesh} args={[pGeo, undefined, PETALS]} frustumCulled={false}>
        <meshStandardMaterial
          ref={petalMat}
          color="#f7c3cf"
          emissive="#6b2433"
          emissiveIntensity={0.6}
          roughness={0.6}
          side={THREE.DoubleSide}
          transparent
          opacity={0}
        />
      </instancedMesh>
    </group>
  )
}
