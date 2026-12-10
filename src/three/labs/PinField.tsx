import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { anim } from '../anim'
import { nominalPressure } from '../../physics/uncertainty'
import { usePresentationStore } from '../../store/presentationStore'
import { clamp01, ease, GOLD, illustrativeTag, LACQUER, MONO, panelFrame, SERIF, Station, useCanvasPanel, type V3 } from './common'

const POS: V3 = [-0.95, 0, -0.9]
const BASE_H = 0.024
const N = 26
const PITCH = 0.0115
const PIN_W = 0.0088
const PIN_H = 0.05
const FRAME_Y = 0.3
const PANEL_W = 512
const PANEL_H = 240
const P_MIN = 5e3
const P_MAX = 3e6

const STOPS: [number, THREE.Color][] = [
  [0, new THREE.Color('#1c2026')],
  [0.18, new THREE.Color('#2f7f8a')],
  [0.55, new THREE.Color('#d0a14b')],
  [1, new THREE.Color('#ff3d55')],
]

/** Makes each pin emit its own instance colour so the pressure map reads as a glowing heat field. */
function glowFromInstanceColor(shader: { fragmentShader: string }) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <emissivemap_fragment>",
    "#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * 0.3;",
  )
}

function heat(v: number, out: THREE.Color) {
  for (let i = 1; i < STOPS.length; i++) {
    if (v <= STOPS[i][0]) {
      const [a, ca] = STOPS[i - 1]
      const [b, cb] = STOPS[i]
      return out.copy(ca).lerp(cb, (v - a) / (b - a))
    }
  }
  return out.copy(STOPS[STOPS.length - 1][1])
}

/** Visual contact radius, indentation depth, and dome radius for a force/area setting. */
function contact(forceN: number, areaCm2: number) {
  const a = 0.02 + Math.sqrt(areaCm2 / 40) * 0.11
  const delta = 0.006 + 0.008 * (forceN / 300)
  const R = (a * a) / (2 * delta)
  return { a, delta, R, capR: Math.min(R * 0.97, a * 1.3 + 0.012, 0.15) }
}

function drawPanel(ctx: CanvasRenderingContext2D, forceN: number, areaCm2: number, p: number) {
  panelFrame(ctx, PANEL_W, PANEL_H)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `500 16px ${MONO}`
  ctx.fillStyle = '#e9d3a5'
  ctx.fillText('CONTACT PRESSURE MAP', 26, 40)
  illustrativeTag(ctx, PANEL_W - 22, 34)
  ctx.font = `400 46px ${SERIF}`
  ctx.fillStyle = '#efe4cc'
  ctx.fillText(p >= 1e6 ? `${(p / 1e6).toFixed(2)} MPa` : `${(p / 1000).toFixed(0)} kPa`, 26, 116)
  ctx.font = `400 16px ${MONO}`
  ctx.fillStyle = 'rgba(233,211,165,0.6)'
  ctx.fillText(`p̄ = F/A = ${forceN} N ÷ ${areaCm2} cm²`, 26, 152)
  const gx = 26
  const gw = PANEL_W - 52
  const grad = ctx.createLinearGradient(gx, 0, gx + gw, 0)
  STOPS.forEach(([s, c]) => grad.addColorStop(s, `#${c.getHexString()}`))
  ctx.fillStyle = grad
  ctx.fillRect(gx, 180, gw, 12)
  ctx.font = `400 13px ${MONO}`
  ctx.fillStyle = 'rgba(233,211,165,0.5)'
  ctx.fillText('LOW', gx, 214)
  ctx.textAlign = 'right'
  ctx.fillText('HIGH', gx + gw, 214)
}

export function PinField() {
  const pins = useRef<THREE.InstancedMesh>(null)
  const dome = useRef<THREE.Group>(null)
  const rod = useRef<THREE.Mesh>(null)
  const heights = useRef(new Float32Array(N * N).fill(PIN_H))
  const press = useRef(0)
  const lastKey = useRef('')
  const { ctx, texture } = useCanvasPanel(PANEL_W, PANEL_H)
  const forceN = usePresentationStore((s) => s.geometry.forceN)
  const areaCm2 = usePresentationStore((s) => s.geometry.areaCm2)
  const { R, capR } = contact(forceN, areaCm2)
  const thetaMax = Math.asin(capR / R)
  const domeGeo = useMemo(() => new THREE.SphereGeometry(R, 72, 24, 0, Math.PI * 2, 0, thetaMax).rotateX(Math.PI), [R, thetaMax])
  const lidY = -R * Math.cos(thetaMax)
  const pinGeo = useMemo(() => new THREE.BoxGeometry(PIN_W, 1, PIN_W).translate(0, 0.5, 0), [])

  useLayoutEffect(() => {
    const m = pins.current
    if (!m) return
    const c = new THREE.Color()
    for (let i = 0; i < N * N; i++) m.setColorAt(i, heat(0, c))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [])

  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), c: new THREE.Color() }), [])

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const m = pins.current
    if (!m || !dome.current || !rod.current || anim.geoRig < 0.003) return
    const st = usePresentationStore.getState()
    const { forceN: F, areaCm2: A } = st.geometry
    const { delta, R: r0, capR: c0 } = contact(F, A)
    const entry = ease(clamp01((anim.geoRig - 0.35) / 0.65))
    const breathe = st.reducedMotion ? 1 : 0.9 + 0.1 * Math.sin(state.clock.elapsedTime * 1.7)
    press.current = entry * breathe
    const de = delta * press.current
    const ae = Math.sqrt(2 * r0 * de)
    const p = nominalPressure(F, A / 1e4)
    const q = clamp01(Math.log10(p / P_MIN) / Math.log10(P_MAX / P_MIN)) * 0.85 + 0.15
    const surface = BASE_H + PIN_H
    const lift = (1 - entry) * 0.08

    const k = st.reducedMotion ? 1 : 1 - Math.exp(-14 * dt)
    const half = ((N - 1) * PITCH) / 2
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const idx = i * N + j
        const x = i * PITCH - half
        const z = j * PITCH - half
        const rr = x * x + z * z
        const depth = Math.max(0, de - rr / (2 * r0))
        const h = heights.current[idx] + (PIN_H - depth - heights.current[idx]) * k
        heights.current[idx] = h
        tmp.m.makeScale(1, h, 1).setPosition(x, BASE_H, z)
        m.setMatrixAt(idx, tmp.m)
        const v = ae > 0 && rr < ae * ae ? q * Math.sqrt(1 - rr / (ae * ae)) : 0
        m.setColorAt(idx, heat(v, tmp.c))
      }
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true

    const centerY = surface - de + r0 + lift
    dome.current.position.y = centerY
    const top = centerY - r0 * Math.cos(Math.asin(c0 / r0))
    rod.current.position.y = (top + FRAME_Y) / 2
    rod.current.scale.y = Math.max(0.001, FRAME_Y - top)

    const key = `${F}|${A}`
    if (key !== lastKey.current) {
      lastKey.current = key
      drawPanel(ctx, F, A, p)
      texture.needsUpdate = true
    }
  })

  const span = N * PITCH + 0.03
  return (
    <Station position={POS} channel="geoRig">
      <RoundedBox args={[span + 0.03, BASE_H, span + 0.03]} radius={0.006} smoothness={4} position={[0, BASE_H / 2, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color={LACQUER} roughness={0.35} metalness={0.3} clearcoat={0.8} />
      </RoundedBox>
      <instancedMesh ref={pins} args={[pinGeo, undefined, N * N]} castShadow receiveShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.55} metalness={0.08} envMapIntensity={0.5} onBeforeCompile={glowFromInstanceColor} />
      </instancedMesh>

      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (span / 2 + 0.005), FRAME_Y / 2, 0]} castShadow>
          <cylinderGeometry args={[0.006, 0.006, FRAME_Y, 16]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
        </mesh>
      ))}
      <RoundedBox args={[span + 0.03, 0.02, 0.03]} radius={0.004} smoothness={3} position={[0, FRAME_Y + 0.01, 0]} castShadow>
        <meshStandardMaterial color="#2a2d33" metalness={0.85} roughness={0.35} />
      </RoundedBox>
      <mesh ref={rod} castShadow>
        <cylinderGeometry args={[0.007, 0.007, 1, 20]} />
        <meshStandardMaterial color="#cfd5db" metalness={1} roughness={0.2} />
      </mesh>
      <group ref={dome}>
        <mesh geometry={domeGeo} renderOrder={2}>
          <meshPhysicalMaterial color="#e8f0f6" transparent opacity={0.22} roughness={0.04} metalness={0.1} clearcoat={1} envMapIntensity={1.4} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[0, lidY, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
          <circleGeometry args={[capR, 72]} />
          <meshPhysicalMaterial color="#e8f0f6" transparent opacity={0.12} roughness={0.04} clearcoat={1} depthWrite={false} />
        </mesh>
        <mesh position={[0, lidY + 0.0006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[capR - 0.004, capR, 72]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
        </mesh>
      </group>

      <mesh position={[0, 0.15, -span / 2 - 0.03]} rotation={[-0.25, 0, 0]}>
        <planeGeometry args={[0.2, 0.2 * (PANEL_H / PANEL_W)]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
    </Station>
  )
}
