import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { anim } from '../anim'
import { BASE_Y } from '../clipping'
import { bodyCurve, profileNormal } from '../bowlProfile'
import { usePresentationStore } from '../../store/presentationStore'
import { clamp01, ease, GOLD, SERIF } from './common'

/** Hit lands near the crown; arrows fan along the steel shell — design intent, not a measured field. */
const HIT_T = 0.82
const ARROWS: { az: number; len: number; label?: string }[] = [
  { az: 0, len: 0.09 },
  { az: 48, len: 0.1, label: 'through the steel' },
  { az: -48, len: 0.1 },
  { az: 95, len: 0.085 },
  { az: -95, len: 0.085 },
  { az: 140, len: 0.07 },
  { az: -140, len: 0.07 },
]

function surfacePoint(t: number, azDeg: number, lift = 0.004) {
  const az = (azDeg * Math.PI) / 180
  const p = bodyCurve.getPoint(t)
  const n2 = profileNormal(t)
  const radial = new THREE.Vector3(Math.sin(az), 0, Math.cos(az))
  const n = new THREE.Vector3(radial.x * n2.x, n2.y, radial.z * n2.x).normalize()
  const base = new THREE.Vector3(radial.x * p.x, p.y, radial.z * p.x)
  return base.addScaledVector(n, lift)
}

function Arrow({ az, len, phase }: { az: number; len: number; phase: number }) {
  const mesh = useRef<THREE.Group>(null)
  const from = useMemo(() => surfacePoint(HIT_T, az, 0.005), [az])
  const to = useMemo(() => surfacePoint(HIT_T - len * 3.2, az, 0.005), [az, len])
  const { quat, mid, shaftLen } = useMemo(() => {
    const dir = to.clone().sub(from)
    const shaftLen = dir.length()
    const mid = from.clone().lerp(to, 0.5)
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
    return { quat, mid, shaftLen }
  }, [from, to])

  useFrame(() => {
    if (!mesh.current) return
    const a = clamp01((anim.loadRig - phase) / 0.35)
    mesh.current.scale.setScalar(0.001 + 0.999 * ease(a))
    mesh.current.visible = a > 0.02
  })

  return (
    <group ref={mesh} position={mid} quaternion={quat} visible={false}>
      <mesh castShadow>
        <cylinderGeometry args={[0.0016, 0.0022, shaftLen * 0.78, 8]} />
        <meshStandardMaterial color={GOLD} roughness={0.4} metalness={0.55} emissive={GOLD} emissiveIntensity={0.15} />
      </mesh>
      <mesh position={[0, shaftLen * 0.42, 0]}>
        <coneGeometry args={[0.0055, 0.016, 10]} />
        <meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.6} emissive={GOLD} emissiveIntensity={0.2} />
      </mesh>
    </group>
  )
}

export function LoadSpread() {
  const root = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const tagA = useRef<HTMLDivElement>(null)
  const tagB = useRef<HTMLDivElement>(null)
  const hit = useMemo(() => surfacePoint(HIT_T, 8, 0.006), [])
  const reduced = usePresentationStore((s) => s.reducedMotion)

  useFrame((state) => {
    if (!root.current) return
    const a = anim.loadRig
    root.current.visible = a > 0.02
    if (tagA.current) tagA.current.style.opacity = a > 0.45 ? '0.9' : '0'
    if (tagB.current) tagB.current.style.opacity = a > 0.55 ? '0.85' : '0'
    if (!root.current.visible) return
    const pulse = reduced ? 1 : 0.85 + 0.15 * Math.sin(state.clock.elapsedTime * 2.2)
    if (ring.current) {
      const s = 0.7 + 0.55 * ease(clamp01(a)) * pulse
      ring.current.scale.setScalar(s)
      const mat = ring.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.35 * ease(clamp01(a)) * pulse
    }
  })

  return (
    <group ref={root} position={[0, BASE_Y, 0]} visible={false}>
      <mesh ref={ring} position={hit} rotation={[Math.PI / 2, 0, 0.2]}>
        <torusGeometry args={[0.028, 0.0012, 8, 48]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      {ARROWS.map((a, i) => (
        <Arrow key={i} az={a.az} len={a.len} phase={0.08 + i * 0.05} />
      ))}
      <Html position={[hit.x + 0.02, hit.y + 0.06, hit.z + 0.02]} center style={{ pointerEvents: 'none' }}>
        <div
          ref={tagA}
          style={{
            fontFamily: SERIF,
            fontStyle: 'italic',
            fontSize: '13px',
            color: '#efe6d4',
            whiteSpace: 'nowrap',
            opacity: 0,
            textShadow: '0 1px 8px rgba(0,0,0,0.8)',
          }}
        >
          hit lands here
        </div>
      </Html>
      <Html position={[0.12, 0.05, -0.02]} center style={{ pointerEvents: 'none' }}>
        <div
          ref={tagB}
          style={{
            fontFamily: SERIF,
            fontStyle: 'italic',
            fontSize: '12px',
            color: '#d4b45a',
            whiteSpace: 'nowrap',
            opacity: 0,
            textShadow: '0 1px 8px rgba(0,0,0,0.8)',
          }}
        >
          idea: spread through the steel
        </div>
      </Html>
    </group>
  )
}
