import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode, type RefObject } from 'react'
import * as THREE from 'three'
import { hotspots } from '../config/content'
import { usePresentationStore } from '../store/presentationStore'
import { anim } from './anim'
import { bodyCurve } from './bowlProfile'
import { BASE_Y } from './clipping'

export const pinLayer: RefObject<HTMLDivElement | null> = { current: null }

const CYAN = '#5dbcd2'
const GOLD = '#d0a14b'

function Arrow({
  from,
  to,
  color = CYAN,
  radius = 0.0028,
}: {
  from: [number, number, number]
  to: [number, number, number]
  color?: string
  radius?: number
}) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const len = dir.length()
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
    return { position: a, quaternion: q, length: len }
  }, [from, to])
  const head = Math.min(0.03, length * 0.35)
  return (
    <group position={position} quaternion={quaternion}>
      <mesh position={[0, (length - head) / 2, 0]}>
        <cylinderGeometry args={[radius, radius, length - head, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <mesh position={[0, length - head / 2, 0]}>
        <coneGeometry args={[radius * 3.2, head, 18]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Label({ position, children, tone = 'cyan' }: { position: [number, number, number]; children: ReactNode; tone?: 'cyan' | 'gold' | 'muted' }) {
  return (
    <Html position={position} portal={pinLayer as RefObject<HTMLElement>} center zIndexRange={[20, 0]}>
      <div className={`scene-label tone-${tone}`}>{children}</div>
    </Html>
  )
}

/** Abstract striker / shell / object / support schematic. Visible in the systems, impulse, and demo scenes. */
export function SystemsOverlay({ showLabels }: { showLabels: boolean }) {
  const group = useRef<THREE.Group>(null)
  const striker = useRef<THREE.Group>(null)
  const impulseMs = usePresentationStore((s) => s.impulseMs)

  useFrame((state) => {
    if (!group.current) return
    const s = anim.systems
    group.current.visible = s > 0.01
    group.current.scale.setScalar(0.001 + s * 0.999)
    if (striker.current) {
      const period = 0.8 + impulseMs / 40
      const ph = (state.clock.elapsedTime % period) / period
      const travel = ph < 0.5 ? Math.sin(ph * Math.PI * 2) : 0
      striker.current.position.y = -travel * 0.02
    }
  })

  return (
    <group ref={group} position={[0, 0, 0]}>
      <group ref={striker}>
        <Arrow from={[0, BASE_Y + 0.29, 0]} to={[0, BASE_Y + 0.165, 0]} radius={0.004} />
      </group>
      <mesh position={[0, BASE_Y + 0.042, 0]} scale={[1, 0.82, 1]} castShadow>
        <sphereGeometry args={[0.042, 40, 28]} />
        <meshPhysicalMaterial color="#7f9a5c" roughness={0.65} sheen={0.6} sheenColor="#c6e09b" />
      </mesh>
      <mesh position={[0, BASE_Y - 0.006, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.012, 64]} />
        <meshStandardMaterial color="#232a33" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, (BASE_Y - 0.012) / 2, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.045, BASE_Y - 0.012, 32]} />
        <meshStandardMaterial color="#1a1f27" roughness={0.5} metalness={0.5} />
      </mesh>
      {showLabels && (
        <>
          <Label position={[0, BASE_Y + 0.31, 0]}>Striker · m, v</Label>
          <Label position={[-0.13, BASE_Y + 0.13, 0.03]} tone="gold">Shell + interfaces</Label>
          <Label position={[0.1, BASE_Y + 0.03, 0.06]} tone="cyan">Test object</Label>
          <Label position={[0.13, BASE_Y - 0.03, 0.08]} tone="muted">Support</Label>
        </>
      )}
    </group>
  )
}

function meridian(azSign: 1 | -1, offset: number) {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= 40; i++) {
    const t = 1 - i / 40
    const p = bodyCurve.getPoint(t)
    pts.push(new THREE.Vector3(0, BASE_Y + p.y + offset, azSign * (p.x + offset)))
  }
  return new THREE.CatmullRomCurve3(pts)
}

/** Load-path schematic for the geometry scene: nominal contact area, force, meridian paths, rim reactions. */
export function GeometryOverlay({ showLabels }: { showLabels: boolean }) {
  const group = useRef<THREE.Group>(null)
  const { forceN, areaCm2, rimSupported } = usePresentationStore((s) => s.geometry)
  const radius = Math.sqrt((areaCm2 * 1e-4) / Math.PI)
  const arrowLen = 0.06 + (forceN / 300) * 0.12

  const paths = useMemo(
    () => [meridian(1, 0.006), meridian(-1, 0.006)].map((c) => new THREE.TubeGeometry(c, 80, 0.0018, 8)),
    [],
  )
  const dentPath = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 30; i++) {
      const z = -0.06 + (0.12 * i) / 30
      const dent = 0.016 * Math.exp(-(z * z) / 0.0006)
      pts.push(new THREE.Vector3(0.0015, BASE_Y + 0.1215 - dent - (z * z) * 1.2, z))
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0015, 8)
  }, [])

  useFrame(() => {
    if (!group.current) return
    const s = anim.geo
    group.current.visible = s > 0.01
    group.current.scale.setScalar(0.001 + s * 0.999)
  })

  return (
    <group ref={group}>
      <mesh position={[0, BASE_Y + 0.1245, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius, 48]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.45} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <Arrow from={[0, BASE_Y + 0.125 + arrowLen, 0]} to={[0, BASE_Y + 0.127, 0]} radius={0.0035} />
      {paths.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color={CYAN} transparent opacity={rimSupported ? 0.9 : 0.25} toneMapped={false} />
        </mesh>
      ))}
      {rimSupported ? (
        <>
          <mesh position={[0, BASE_Y - 0.006, 0]} receiveShadow>
            <cylinderGeometry args={[0.13, 0.13, 0.01, 64]} />
            <meshStandardMaterial color="#232a33" roughness={0.6} metalness={0.4} />
          </mesh>
          <Arrow from={[0, BASE_Y - 0.07, 0.108]} to={[0, BASE_Y - 0.012, 0.108]} color={GOLD} />
          <Arrow from={[0, BASE_Y - 0.07, -0.108]} to={[0, BASE_Y - 0.012, -0.108]} color={GOLD} />
        </>
      ) : (
        <mesh geometry={dentPath}>
          <meshBasicMaterial color="#ff7b7b" toneMapped={false} />
        </mesh>
      )}
      {showLabels && (
        <>
          <Label position={[0, BASE_Y + 0.14 + arrowLen, 0]}>
            F = {forceN} N over A = {areaCm2} cm²
          </Label>
          {rimSupported ? (
            <Label position={[0, BASE_Y - 0.085, 0.11]} tone="gold">Rim reaction (supported)</Label>
          ) : (
            <Label position={[0, BASE_Y + 0.07, 0.03]} tone="muted">Possible local dent · illustrative</Label>
          )}
          <Label position={[0, BASE_Y + 0.07, 0.15]} tone="muted">ILLUSTRATIVE · NOT FEA</Label>
        </>
      )}
    </group>
  )
}

/** Numbered ornament pins for the heritage scene. */
export function HotspotPins() {
  const active = usePresentationStore((s) => s.activeHotspot)
  const setActive = usePresentationStore((s) => s.setActiveHotspot)
  return (
    <>
      {hotspots.map((h, i) => (
        <Html
          key={h.id}
          position={[h.anchor[0], h.anchor[1] + BASE_Y, h.anchor[2]]}
          portal={pinLayer as RefObject<HTMLElement>}
          center
          zIndexRange={[30, 0]}
        >
          <button
            type="button"
            className={`pin ${active === h.id ? 'is-active' : ''}`}
            onClick={() => setActive(active === h.id ? null : h.id)}
            aria-label={`${h.label} (${h.term})`}
          >
            <span>{i + 1}</span>
            <em>{h.label}</em>
          </button>
        </Html>
      ))}
    </>
  )
}

/** Part name tags while the anatomy view is exploded. */
