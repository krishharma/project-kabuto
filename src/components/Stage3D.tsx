import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Component, Suspense, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { assetUrl } from '../config/assetManifest'
import { hotspots } from '../config/content'
import { scenes } from '../config/scenes'
import { scrollState, usePresentationStore } from '../store/presentationStore'
import { anim, damp } from '../three/anim'
import { BASE_Y, conceptPlane, sectionPlane, wrapPlane } from '../three/clipping'
import { Finale } from '../three/Finale'
import { Helmet } from '../three/Helmet'
import { Laptop } from '../three/Laptop'
import { LoadSpread } from '../three/labs/LoadSpread'
import { HotspotPins } from '../three/Overlays'

class CanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

const smooth = (t: number) => t * t * (3 - 2 * t)
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Drives clipping planes and animation channels from the scroll position and store. */
function Director() {
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = usePresentationStore.getState()
    const reduced = st.reducedMotion
    const nearest = scenes[Math.round(THREE.MathUtils.clamp(scrollState.progress, 0, scenes.length - 1))]
    const h = nearest.helmet
    const concept = h.concept ? 1 : 0
    const L = reduced ? 40 : 2.6

    const building = nearest.id === '04b-build'
    const step = st.buildStep
    anim.build = damp(anim.build, building ? 1 : 0, reduced ? 40 : 6, dt)
    anim.cad = damp(anim.cad, !building || step >= 1 ? 1 : 0, reduced ? 40 : 2.4, dt)
    anim.print = damp(anim.print, !building || step >= 2 ? 1 : 0, reduced ? 40 : 1.1, dt)
    anim.stripes = damp(anim.stripes, !building || step >= 4 ? 1 : 0, reduced ? 40 : 1.3, dt)
    anim.neck = damp(anim.neck, !building || step >= 6 ? 1 : 0, reduced ? 40 : 1.5, dt)

    anim.intro = damp(anim.intro, 1, reduced ? 40 : 0.9, dt)
    anim.wrap = damp(anim.wrap, (building ? step >= 3 : h.finish === 'wrapped') ? 1 : 0, building && !reduced ? 1.4 : L, dt)
    anim.concept = damp(anim.concept, concept, L, dt)
    anim.section = damp(anim.section, h.section ? 1 : 0, L, dt)
    anim.systems = damp(anim.systems, h.systems ? 1 : 0, L * 1.2, dt)
    const explodeTarget = building
      ? step >= 5
        ? 0
        : 0.8
      : nearest.id === '04-anatomy'
        ? st.explode / 100
        : 0
    anim.explode = damp(anim.explode, explodeTarget, building && !reduced ? 1.8 : L * 1.3, dt)
    anim.idle = damp(anim.idle, h.idle && !reduced ? 1 : 0, 1.5, dt)
    anim.laptop = damp(anim.laptop, nearest.id === '04-anatomy' ? 1 : 0, reduced ? 40 : 1.8, dt)
    anim.finale = damp(anim.finale, nearest.id === '12-conclusion' ? 1 : 0, reduced ? 40 : 0.75, dt)
    anim.proofRig = damp(anim.proofRig, nearest.id === '05-evidence' ? 1 : 0, reduced ? 40 : 1.6, dt)
    const rigL = reduced ? 40 : 1.6
    anim.systemsRig = damp(anim.systemsRig, 0, rigL, dt)
    anim.impulseRig = damp(anim.impulseRig, 0, rigL, dt)
    anim.energyRig = damp(anim.energyRig, 0, rigL, dt)
    anim.loadRig = damp(anim.loadRig, nearest.id === '09-loadpath' ? 1 : 0, rigL, dt)
    anim.limitsRig = damp(anim.limitsRig, 0, rigL, dt)

    wrapPlane.constant = THREE.MathUtils.lerp(BASE_Y - 0.006, BASE_Y + 0.42, ease(anim.wrap))
    conceptPlane.constant = -THREE.MathUtils.lerp(BASE_Y + 0.12, BASE_Y - 0.26, ease(anim.concept))
    sectionPlane.constant = THREE.MathUtils.lerp(0.45, 0.0, ease(anim.section))
  })
  return null
}

function CameraRig() {
  const { camera, size } = useThree()
  const pos = useRef(new THREE.Vector3(0.9, 0.5, 1.6))
  const look = useRef(new THREE.Vector3(0, 0.17, 0))
  const shift = useRef(0)
  const hotspotW = useRef(0)
  const hsPose = useRef({ az: 0, el: 0, dist: 0.6, targetY: 0.2 })

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const st = usePresentationStore.getState()
    const p = THREE.MathUtils.clamp(scrollState.progress, 0, scenes.length - 1)
    const i0 = Math.floor(p)
    const i1 = Math.min(scenes.length - 1, i0 + 1)
    const t = smooth(p - i0)
    const a = scenes[i0].camera
    const b = scenes[i1].camera
    let az = THREE.MathUtils.lerp(a.az, b.az, t)
    let el = THREE.MathUtils.lerp(a.el, b.el, t)
    let dist = THREE.MathUtils.lerp(a.dist, b.dist, t)
    let ty = THREE.MathUtils.lerp(a.targetY, b.targetY, t)
    let sh = THREE.MathUtils.lerp(a.shift, b.shift, t)
    let tx = THREE.MathUtils.lerp(a.tx ?? 0, b.tx ?? 0, t)
    let tz = THREE.MathUtils.lerp(a.tz ?? 0, b.tz ?? 0, t)

    const hs = st.activeHotspot ? hotspots.find((x) => x.id === st.activeHotspot) : null
    if (hs) hsPose.current = hs.camera
    hotspotW.current = damp(hotspotW.current, hs ? 1 : 0, 3, dt)
    const w = hotspotW.current
    az = THREE.MathUtils.lerp(az, hsPose.current.az, w)
    el = THREE.MathUtils.lerp(el, hsPose.current.el, w)
    dist = THREE.MathUtils.lerp(dist, hsPose.current.dist, w)
    ty = THREE.MathUtils.lerp(ty, hsPose.current.targetY, w)
    tx *= 1 - w
    tz *= 1 - w

    az += Math.sin(state.clock.elapsedTime * 0.22) * 16 * anim.idle
    dist *= 1 + (1 - anim.intro) * 1.4
    el += (1 - anim.intro) * 14

    const narrow = size.width < 820
    if (narrow) {
      sh = 0
      dist *= 1.35
      ty -= 0.07
    }

    const azR = THREE.MathUtils.degToRad(az)
    const elR = THREE.MathUtils.degToRad(el)
    const goal = new THREE.Vector3(
      tx + Math.sin(azR) * Math.cos(elR) * dist,
      ty + Math.sin(elR) * dist,
      tz + Math.cos(azR) * Math.cos(elR) * dist,
    )
    const k = st.reducedMotion ? 1 : 1 - Math.exp(-4.5 * dt)
    pos.current.lerp(goal, k)
    look.current.lerp(new THREE.Vector3(tx, ty, tz), k)
    shift.current += (sh - shift.current) * k

    camera.position.copy(pos.current)
    camera.lookAt(look.current)
    const cam = camera as THREE.PerspectiveCamera
    cam.setViewOffset(size.width, size.height, -shift.current * size.width, 0, size.width, size.height)
  })

  return null
}

function Lighting() {
  const key = useRef<THREE.SpotLight>(null)
  const rim = useRef<THREE.DirectionalLight>(null)
  useFrame(() => {
    if (key.current) key.current.intensity = 26 * anim.intro
    if (rim.current) rim.current.intensity = 2.4 * anim.intro
  })
  return (
    <>
      <ambientLight intensity={0.12} />
      <spotLight
        ref={key}
        position={[0.9, 1.6, 1.1]}
        angle={0.42}
        penumbra={0.85}
        intensity={26}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
      />
      <directionalLight ref={rim} position={[-1.2, 0.8, -1.4]} intensity={2.4} color="#ff4d5e" />
      <directionalLight position={[1.4, 0.3, -0.6]} intensity={0.8} color="#d0a14b" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#fff4e6" position={[0, 2.2, 1.6]} scale={[3.5, 0.9, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color="#ffe0c2" position={[2.5, 0.8, 0]} scale={[0.6, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#b42d3b" position={[-2.6, 0.6, -1.2]} scale={[1.2, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.4} color="#d0a14b" position={[1.2, 1.4, -2.4]} scale={1.2} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.4} color="#2a3240" position={[0, -1.5, 0]} scale={[6, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.9} color="#f3dcb4" position={[-2.4, 0.15, 1.4]} scale={[1.6, 0.35, 1]} target={[0, 0.1, 0]} />
        <Lightformer form="rect" intensity={0.9} color="#f3dcb4" position={[0, 0.15, -2.6]} scale={[2.4, 0.35, 1]} target={[0, 0.1, 0]} />
        <Lightformer form="rect" intensity={0.7} color="#e7c48a" position={[2.4, 0.1, -1.6]} scale={[1.6, 0.3, 1]} target={[0, 0.1, 0]} />
      </Environment>
    </>
  )
}

function Floor() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(256, 256, 10, 256, 256, 256)
    grad.addColorStop(0, 'rgba(34,40,50,0.95)')
    grad.addColorStop(0.45, 'rgba(18,21,27,0.7)')
    grad.addColorStop(1, 'rgba(9,11,15,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 512, 512)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[1.1, 96]} />
        <meshStandardMaterial map={tex} transparent roughness={0.9} depthWrite={false} />
      </mesh>
      <ContactShadows position={[0, 0.002, 0]} opacity={0.7} scale={1.2} blur={2.6} far={0.4} resolution={512} color="#000000" />
    </group>
  )
}

function SceneOverlays() {
  const sceneId = usePresentationStore((s) => s.sceneId)
  return <>{sceneId === '03-heritage' && <HotspotPins />}</>
}

function StaticFallback() {
  return (
    <div className="webgl-fallback">
      <img src={assetUrl('assets/concepts/Traditional_Kabuto_Concept_Assembly.png')} alt="Concept CAD of the kabuto (3D view unavailable)" />
      <p>3D view unavailable on this device — all slide content remains readable.</p>
    </div>
  )
}

export function Stage3D() {
  return (
    <div className="stage-3d" aria-hidden>
      <CanvasErrorBoundary fallback={<StaticFallback />}>
        <Canvas
          shadows
          dpr={[1, 1.8]}
          camera={{ position: [0.9, 0.5, 1.6], fov: 32, near: 0.01, far: 30 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
          onCreated={({ gl }) => {
            gl.localClippingEnabled = true
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.05
            gl.setClearColor(0x000000, 0)
          }}
        >
          <Director />
          <CameraRig />
          <Lighting />
          <Suspense fallback={null}>
            <Helmet />
          </Suspense>
          <Suspense fallback={null}>
            <Laptop />
          </Suspense>
          <LoadSpread />
          <Finale />
          <SceneOverlays />
          <Floor />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  )
}
