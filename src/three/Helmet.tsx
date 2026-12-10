import { useFrame, useLoader } from '@react-three/fiber'
import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import { STL_PARTS, stlUrl, type StlPart } from '../config/assetManifest'
import { usePresentationStore } from '../store/presentationStore'
import { anim } from './anim'
import { bodyCurve, bodyPoints, profileNormal, shellPoints, surfaceFrame } from './bowlProfile'
import { BASE_Y, clipShell, clipWrap, sectionPlane, wrapPlane } from './clipping'
import { createBrushedTexture, createCardboardTexture, createWrapTextures } from './textures'

/* ───────────────────────── Bowl + wrap (observed) ───────────────────────── */

function Bowl() {
  const steel = useMemo(() => {
    const g = new THREE.LatheGeometry(shellPoints(72), 160)
    g.computeVertexNormals()
    return g
  }, [])
  const wrap = useMemo(() => {
    const g = new THREE.LatheGeometry(bodyPoints(72, 0.0011).slice(1), 160)
    g.computeVertexNormals()
    return g
  }, [])
  const brushed = useMemo(() => createBrushedTexture(), [])
  const wrapTex = useMemo(() => createWrapTextures(0), [])

  return (
    <group>
      <mesh geometry={steel} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#dfe3e7"
          metalness={0.92}
          roughness={0.36}
          envMapIntensity={1.6}
          roughnessMap={brushed}
          anisotropy={0.7}
          clearcoat={0.3}
          side={THREE.DoubleSide}
          clippingPlanes={clipShell}
          clipShadows
        />
      </mesh>
      <mesh position={[0, 0.0026, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.1097, 0.0026, 16, 180]} />
        <meshPhysicalMaterial
          color="#aeb4ba"
          metalness={1}
          roughness={0.34}
          clippingPlanes={clipShell}
          clipShadows
        />
      </mesh>
      <mesh geometry={wrap} castShadow>
        <meshPhysicalMaterial
          map={wrapTex.map}
          roughnessMap={wrapTex.roughnessMap}
          bumpMap={wrapTex.bumpMap}
          bumpScale={0.6}
          roughness={0.38}
          metalness={0.18}
          clearcoat={1}
          clearcoatRoughness={0.18}
          sheen={0.4}
          sheenColor="#ff8a8a"
          side={THREE.DoubleSide}
          clippingPlanes={clipWrap}
          clipShadows
        />
      </mesh>
    </group>
  )
}

/* ───────────────────────── Cardboard stripes (observed) ───────────────────────── */

const STRIPE_COUNT = 8
const STRIPE_W = 0.011
const STRIPE_T = 0.0036
const STRIPE_SAMPLES = 48
const STRIPE_T0 = 0.025
const STRIPE_T1 = 0.96

/** A raised cardboard strip with a rectangular cross-section following the bowl profile. */
function stripeGeometry(azRad: number) {
  const radial = new THREE.Vector3(Math.sin(azRad), 0, Math.cos(azRad))
  const side = new THREE.Vector3(Math.cos(azRad), 0, -Math.sin(azRad))
  const pos: number[] = []
  const uvs: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= STRIPE_SAMPLES; i++) {
    const t = STRIPE_T0 + ((STRIPE_T1 - STRIPE_T0) * i) / STRIPE_SAMPLES
    const p = bodyCurve.getPoint(t)
    const n2 = profileNormal(t)
    const base = new THREE.Vector3(radial.x * p.x, p.y, radial.z * p.x)
    const n = new THREE.Vector3(radial.x * n2.x, n2.y, radial.z * n2.x).normalize()
    // Slightly uneven cut edges — handmade cardboard, not a perfect rib.
    const wobble = 1 + 0.06 * Math.sin(i * 0.9 + azRad * 3)
    const w = (STRIPE_W / 2) * wobble * (1 - 0.28 * Math.pow((t - STRIPE_T0) / (STRIPE_T1 - STRIPE_T0), 3))
    for (const [sx, sn] of [[-1, 0.0006], [1, 0.0006], [1, STRIPE_T], [-1, STRIPE_T]] as const) {
      const v = base.clone().addScaledVector(side, sx * w).addScaledVector(n, sn)
      pos.push(v.x, v.y, v.z)
      uvs.push((sx + 1) * 0.5, (t - STRIPE_T0) / (STRIPE_T1 - STRIPE_T0) * 4)
    }
  }
  for (let i = 0; i < STRIPE_SAMPLES; i++) {
    const a = i * 4
    const b = a + 4
    for (let k = 0; k < 4; k++) {
      const k2 = (k + 1) % 4
      idx.push(a + k, b + k, b + k2, a + k, b + k2, a + k2)
    }
  }
  const last = STRIPE_SAMPLES * 4
  idx.push(last, last + 1, last + 2, last, last + 2, last + 3, 0, 2, 1, 0, 3, 2)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const STRIPE_SEG_INDICES = 24

function CardboardStripes() {
  const card = useMemo(() => createCardboardTexture(), [])
  const geos = useMemo(() => Array.from({ length: STRIPE_COUNT }, (_, s) => stripeGeometry(((s + 0.5) / STRIPE_COUNT) * Math.PI * 2)), [])
  useFrame(() => {
    geos.forEach((g, s) => {
      const delay = (s / STRIPE_COUNT) * 0.35
      const a = Math.min(1, Math.max(0, (anim.stripes - delay) / (1 - 0.35)))
      const segs = Math.round(a * STRIPE_SAMPLES)
      g.setDrawRange(0, segs >= STRIPE_SAMPLES ? Infinity : segs * STRIPE_SEG_INDICES)
    })
  })
  return (
    <group>
      {geos.map((g, s) => (
        <mesh key={s} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial
            map={card.map}
            bumpMap={card.bumpMap}
            bumpScale={0.0014}
            color="#c4a882"
            roughness={0.94}
            metalness={0}
            clippingPlanes={clipWrap}
            clipShadows
          />
        </mesh>
      ))}
    </group>
  )
}

/* ───────────────────────── Printed STL parts (designed / observed prints) ───────────────────────── */

export function partBase(part: StlPart) {
  if (part.mount.kind === 'free') {
    return {
      position: new THREE.Vector3(...part.mount.position),
      quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(...part.mount.rotation)),
    }
  }
  const f = surfaceFrame(part.mount.az, part.mount.t, 0.0016)
  if (part.mount.spin) {
    f.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), part.mount.spin))
  }
  return { position: f.position, quaternion: f.quaternion }
}

const tmpV = new THREE.Vector3()

function PrintedPart({ part }: { part: StlPart }) {
  const raw = useLoader(STLLoader, stlUrl(part.sourceFile))
  const geometry = useMemo(() => {
    const g = raw.clone()
    g.computeVertexNormals()
    return g
  }, [raw])
  const base = useMemo(() => partBase(part), [part])
  const dir = useMemo(() => new THREE.Vector3(...part.explodeDir).normalize(), [part])
  const ref = useRef<THREE.Mesh>(null)
  const mat = useRef<THREE.MeshPhysicalMaterial>(null)
  const holo = useRef<THREE.MeshBasicMaterial>(null)
  const isolated = usePresentationStore((s) => s.isolatedPart)
  const dimmed = isolated !== null && isolated !== part.id
  const selected = isolated === part.id
  const printPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 10), [])
  const clip = useMemo(() => [printPlane, sectionPlane], [printPlane])
  /** Vertical extent of the mounted part, relative to the helmet group. */
  const span = useMemo(() => {
    geometry.computeBoundingBox()
    const box = geometry.boundingBox!.clone().applyMatrix4(new THREE.Matrix4().compose(base.position, base.quaternion, new THREE.Vector3(0.001, 0.001, 0.001)))
    return { min: box.min.y, max: box.max.y }
  }, [geometry, base])

  useLayoutEffect(() => {
    ref.current?.quaternion.copy(base.quaternion)
  }, [base])

  useFrame(() => {
    if (!ref.current) return
    ref.current.position.copy(base.position).addScaledVector(dir, 0.13 * anim.explode)
    if (anim.build > 0.5) {
      const groupY = ref.current.parent ? tmpV.setFromMatrixPosition(ref.current.parent.matrixWorld).y : BASE_Y
      const bottom = groupY + span.min + dir.y * 0.13 * anim.explode - 0.0005
      printPlane.constant = bottom + (span.max - span.min + 0.001) * anim.print
    } else {
      printPlane.constant = wrapPlane.constant
    }
    if (holo.current) {
      const o = 0.55 * anim.build * anim.cad * (1 - anim.print)
      holo.current.opacity = o
      holo.current.visible = o > 0.01
    }
    if (mat.current) {
      const target = dimmed ? 0.12 : 1
      mat.current.opacity += (target - mat.current.opacity) * 0.15
      mat.current.transparent = mat.current.opacity < 0.99
      mat.current.depthWrite = !mat.current.transparent
      mat.current.emissiveIntensity = selected ? 0.5 + Math.sin(performance.now() / 300) * 0.15 : 0
    }
  })

  return (
    <mesh ref={ref} geometry={geometry} scale={0.001} castShadow receiveShadow>
      <meshPhysicalMaterial
        ref={mat}
        color="#c01f2d"
        roughness={0.5}
        metalness={0.05}
        clearcoat={0.25}
        clearcoatRoughness={0.5}
        emissive="#ff3344"
        emissiveIntensity={0}
        clippingPlanes={clip}
        clipShadows
      />
      <mesh geometry={geometry}>
        <meshBasicMaterial ref={holo} color="#6fd3e0" wireframe transparent opacity={0} depthWrite={false} toneMapped={false} visible={false} />
      </mesh>
    </mesh>
  )
}

function ProxyPart({ part }: { part: StlPart }) {
  const base = useMemo(() => partBase(part), [part])
  const [w, h, d] = part.dimsMm
  return (
    <mesh position={base.position} quaternion={base.quaternion}>
      <boxGeometry args={[w / 1000, h / 1000, d / 1000]} />
      <meshStandardMaterial color="#c01f2d" roughness={0.6} clippingPlanes={clipWrap} />
    </mesh>
  )
}

/** Parts mounted on the 3D helmet; the flat crown ridge and crown tile are printed but not shown on the model. */
const HELMET_PARTS = STL_PARTS.filter((p) => p.id !== 'crown_ridge' && p.id !== 'crown_tile' && p.id !== 'neck_lame')

function PrintedParts() {
  return (
    <group>
      {HELMET_PARTS.map((p) => (
        <Suspense key={p.id} fallback={<ProxyPart part={p} />}>
          <PrintedPart part={p} />
        </Suspense>
      ))}
    </group>
  )
}

/* ───────────────────────── Cardboard rear neck (as-built) ───────────────────────── */

/** Arc length ≈ previous flat width; plates follow the bowl’s back curve only. */
const NECK_ARC = 0.195 / 0.11
const NECK_START = Math.PI - NECK_ARC / 2
const NECK_H = 0.026
const NECK_OVERLAP = 0.007
const NECK_T = 0.0034

function onBack(r: number, y: number, th: number) {
  return new THREE.Vector3(r * Math.sin(th), y, r * Math.cos(th))
}

/** One curved cardboard lame: a short rear arc, slightly flared outward as it drops. */
function neckPlateGeometry(i: number) {
  const yTop = -0.004 - i * (NECK_H - NECK_OVERLAP)
  const rIn = 0.109 + i * 0.003
  const rOut = rIn + NECK_T
  const flare = 0.004 + i * 0.003
  const pts = [
    new THREE.Vector2(rIn, yTop),
    new THREE.Vector2(rOut, yTop),
    new THREE.Vector2(rOut + flare, yTop - NECK_H),
    new THREE.Vector2(rIn + flare * 0.35, yTop - NECK_H),
    new THREE.Vector2(rIn, yTop),
  ]
  const g = new THREE.LatheGeometry(pts, 28, NECK_START, NECK_ARC)
  g.computeVertexNormals()
  return g
}

function CardboardNeck() {
  const group = useRef<THREE.Group>(null)
  const card = useMemo(() => createCardboardTexture(), [])
  const plates = useMemo(() => [0, 1, 2].map(neckPlateGeometry), [])
  const gemStrip = useMemo(() => {
    const r = 0.1115
    const y0 = 0.002
    const y1 = -0.008
    const g = new THREE.LatheGeometry(
      [new THREE.Vector2(r, y0), new THREE.Vector2(r + 0.004, y0), new THREE.Vector2(r + 0.004, y1), new THREE.Vector2(r, y1)],
      24,
      NECK_START + 0.06,
      NECK_ARC - 0.12,
    )
    g.computeVertexNormals()
    return g
  }, [])
  const gems = useMemo(() => {
    const n = 9
    return Array.from({ length: n }, (_, i) => {
      const th = NECK_START + 0.1 + ((NECK_ARC - 0.2) * i) / (n - 1)
      return onBack(0.114, -0.002, th)
    })
  }, [])
  const straps = useMemo(() => {
    return ([-1, 1] as const).map((side) => {
      const th = Math.PI + side * NECK_ARC * 0.28
      const pts = [onBack(0.111, 0.006, th), onBack(0.111, -0.018, th), onBack(0.112, -0.034, th)]
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.0032, 6, false)
    })
  }, [])

  useFrame(() => {
    if (!group.current) return
    const a = anim.neck
    group.current.visible = a > 0.04
    group.current.scale.setScalar(0.001 + 0.999 * Math.min(1, a))
    group.current.position.y = -0.02 * (1 - Math.min(1, a))
  })

  return (
    <group ref={group}>
      <mesh geometry={gemStrip} castShadow receiveShadow>
        <meshStandardMaterial color="#b01f2c" roughness={0.55} metalness={0.05} clippingPlanes={clipWrap} clipShadows />
      </mesh>
      {gems.map((p, i) => (
        <mesh key={i} position={p} castShadow>
          <sphereGeometry args={[0.0024, 10, 8]} />
          <meshStandardMaterial color="#d4b45a" roughness={0.35} metalness={0.55} clippingPlanes={clipWrap} clipShadows />
        </mesh>
      ))}
      {straps.map((g, i) => (
        <mesh key={i} geometry={g} castShadow>
          <meshStandardMaterial color="#1a1e24" roughness={0.88} metalness={0} clippingPlanes={clipWrap} clipShadows />
        </mesh>
      ))}
      {plates.map((g, i) => (
        <mesh key={i} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial
            map={card.map}
            bumpMap={card.bumpMap}
            bumpScale={0.001}
            color="#6e655c"
            roughness={0.96}
            metalness={0}
            side={THREE.DoubleSide}
            clippingPlanes={clipWrap}
            clipShadows
          />
        </mesh>
      ))}
    </group>
  )
}

/* ───────────────────────── Assembly ───────────────────────── */

export function Helmet() {
  const group = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!group.current) return
    const t = state.clock.elapsedTime
    const show = 1 - Math.max(anim.systems, anim.proofRig)
    group.current.visible = show > 0.02
    group.current.scale.setScalar(Math.max(0.001, show))
    group.current.position.y = BASE_Y + Math.sin(t * 0.6) * 0.003 * anim.idle
    const striking = anim.energyRig > 0.45 && !usePresentationStore.getState().reducedMotion
    const u = (t % 3.6) / 3.6
    const kick = striking && u > 0.4 && u < 0.72 ? Math.sin(((u - 0.4) / 0.32) * Math.PI) : 0
    group.current.rotation.z = -kick * 0.045
    group.current.rotation.x = kick * 0.012
  })

  return (
    <group ref={group} position={[0, BASE_Y, 0]}>
      <Bowl />
      <CardboardStripes />
      <PrintedParts />
      <CardboardNeck />
    </group>
  )
}

HELMET_PARTS.forEach((p) => useLoader.preload(STLLoader, stlUrl(p.sourceFile)))
