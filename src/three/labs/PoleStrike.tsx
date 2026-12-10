import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { usePresentationStore } from '../../store/presentationStore'
import { anim } from '../anim'
import { BASE_Y } from '../clipping'

/** Contact point on the upper shell, and the direction the pole travels in from. */
const HIT = new THREE.Vector3(0.05, BASE_Y + 0.1, 0.035)
const DIR = new THREE.Vector3(0.58, 0.7, 0.4).normalize()
const UP = new THREE.Vector3(0, 1, 0)
const LEN = 0.96
const R = 0.016
const TRAVEL = 0.4
const CYCLE = 3.6

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Gap from the shell, and a 0–1 spark at the moment of contact. */
function strike(u: number): { gap: number; spark: number } {
  const rest = R + 0.008
  if (u < 0.42) return { gap: rest + TRAVEL * (1 - ease(u / 0.42)), spark: 0 }
  if (u < 0.56) {
    const k = (u - 0.42) / 0.14
    return { gap: rest + Math.sin(k * Math.PI) * 0.016, spark: Math.sin(k * Math.PI) }
  }
  if (u < 0.74) return { gap: rest, spark: 0 }
  return { gap: rest + TRAVEL * ease((u - 0.74) / 0.26), spark: 0 }
}

/** A long steel pole striking the shell. Illustrative — not a test that was run. */
export function PoleStrike() {
  const group = useRef<THREE.Group>(null)
  const flash = useRef<THREE.Mesh>(null)
  const light = useRef<THREE.PointLight>(null)
  const tip = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const show = anim.energyRig
    g.visible = show > 0.04
    if (!g.visible) return
    const reduced = usePresentationStore.getState().reducedMotion
    const u = reduced ? 0.5 : (state.clock.elapsedTime % CYCLE) / CYCLE
    const { gap, spark } = reduced ? { gap: R + 0.008, spark: 0 } : strike(u)
    tip.copy(DIR).multiplyScalar(gap).add(HIT)
    g.position.copy(tip)
    g.quaternion.setFromUnitVectors(UP, DIR)
    if (flash.current) {
      flash.current.scale.setScalar(0.55 + spark * 1.6)
      const mat = flash.current.material as THREE.MeshBasicMaterial
      mat.opacity = spark * 0.9 * show
    }
    if (light.current) light.current.intensity = spark * 7 * show
  })

  return (
    <group ref={group} visible={false}>
      <mesh position={[0, LEN / 2, 0]} castShadow>
        <cylinderGeometry args={[R * 0.9, R, LEN, 28]} />
        <meshPhysicalMaterial color="#d7dce4" metalness={0.94} roughness={0.18} />
      </mesh>
      <mesh castShadow>
        <sphereGeometry args={[R, 28, 16]} />
        <meshPhysicalMaterial color="#c5ccd4" metalness={0.92} roughness={0.22} />
      </mesh>
      <mesh position={[0, LEN * 0.78, 0]}>
        <cylinderGeometry args={[R * 1.28, R * 1.28, 0.014, 24]} />
        <meshStandardMaterial color="#8e949e" metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh ref={flash} position={[0, -R * 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.022, 0.04, 40]} />
        <meshBasicMaterial color="#ffe2ae" transparent opacity={0} toneMapped={false} depthWrite={false} />
      </mesh>
      <pointLight ref={light} position={[0, -R, 0]} color="#ffd7a2" intensity={0} distance={0.5} />
    </group>
  )
}
