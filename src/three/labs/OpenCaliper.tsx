import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { usePresentationStore } from '../../store/presentationStore'
import { anim } from '../anim'
import { pinLayer } from '../Overlays'
import { GOLD } from './common'

/** Beside the shell, jaws pointing at it but never closed. The slide's point is that nothing here was measured. */
const POS: [number, number, number] = [0.2, 0, -0.04]
const BEAM = 0.36
const JAW = 0.12
const STEEL = { color: '#d5dae2', metalness: 0.94, roughness: 0.2 }

export function OpenCaliper() {
  const group = useRef<THREE.Group>(null)
  const jaw = useRef<THREE.Group>(null)
  const label = useRef<HTMLDivElement>(null)

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const show = anim.limitsRig
    g.visible = show > 0.04
    if (label.current) label.current.style.opacity = show > 0.55 ? '1' : '0'
    if (!g.visible || !jaw.current) return
    const reduced = usePresentationStore.getState().reducedMotion
    const sweep = reduced ? 0.5 : (Math.sin(state.clock.elapsedTime * 0.7) + 1) / 2
    jaw.current.position.y = 0.16 + sweep * 0.14
  })

  return (
    <group ref={group} position={POS} rotation={[0, 0.35, 0]} visible={false}>
      <mesh position={[0, 0.08 + BEAM / 2, 0]} castShadow>
        <boxGeometry args={[0.012, BEAM, 0.006]} />
        <meshPhysicalMaterial {...STEEL} />
      </mesh>
      <mesh position={[-JAW / 2 + 0.004, 0.1, 0]} castShadow>
        <boxGeometry args={[JAW, 0.009, 0.006]} />
        <meshPhysicalMaterial {...STEEL} />
      </mesh>
      <mesh position={[-JAW + 0.008, 0.112, 0]}>
        <boxGeometry args={[0.004, 0.02, 0.005]} />
        <meshPhysicalMaterial {...STEEL} />
      </mesh>
      <group ref={jaw} position={[0, 0.24, 0]}>
        <mesh position={[0.01, 0, 0]} castShadow>
          <boxGeometry args={[0.028, 0.032, 0.008]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[-JAW / 2 + 0.006, 0, 0]} castShadow>
          <boxGeometry args={[JAW, 0.008, 0.0055]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[-JAW + 0.01, -0.012, 0]}>
          <boxGeometry args={[0.004, 0.02, 0.0045]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0.01, 0.004, 0.005]}>
          <cylinderGeometry args={[0.004, 0.004, 0.004, 16]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.28} />
        </mesh>
      </group>
      <Html position={[-0.02, 0.42, 0]} portal={pinLayer as RefObject<HTMLElement>} center zIndexRange={[20, 0]}>
        <div ref={label} className="scene-label tone-muted" style={{ opacity: 0 }}>
          Not measured
        </div>
      </Html>
    </group>
  )
}
