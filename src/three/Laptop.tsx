import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { STL_PARTS } from '../config/assetManifest'
import { usePresentationStore } from '../store/presentationStore'
import { anim } from './anim'
import { drawCad, SCREEN_H, SCREEN_W } from './cadScreen'

const LAPTOP_POS: [number, number, number] = [0.95, 0, 0.1]

const W = 0.34
const D = 0.235
const H = 0.012
const LID_T = 0.0065
const OPEN = 1.9
const KEY_COLS = 14
const KEY_ROWS = 5

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

function Keyboard() {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    let i = 0
    for (let r = 0; r < KEY_ROWS; r++) {
      for (let c = 0; c < KEY_COLS; c++) {
        m.makeTranslation((c - (KEY_COLS - 1) / 2) * 0.0212, H + 0.0011, -0.088 + r * 0.0196)
        ref.current?.setMatrixAt(i++, m)
      }
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, KEY_COLS * KEY_ROWS]} castShadow>
      <boxGeometry args={[0.0178, 0.0022, 0.0164]} />
      <meshStandardMaterial color="#101114" roughness={0.65} metalness={0.1} />
    </instancedMesh>
  )
}

export type ScreenPainter = {
  /** Cheap identity of the current frame; the screen is only repainted when it changes. */
  keyOf: (time: number, boot: number) => string
  paint: (ctx: CanvasRenderingContext2D, time: number, boot: number) => void
}

/** A laptop that rises, opens its lid and boots a canvas-drawn screen while `level()` goes to 1. */
export function LaptopModel({
  position,
  scale = 1,
  level,
  painter,
}: {
  position: [number, number, number]
  scale?: number
  level: () => number
  painter: ScreenPainter
}) {
  const group = useRef<THREE.Group>(null)
  const lid = useRef<THREE.Group>(null)
  const screenMat = useRef<THREE.MeshBasicMaterial>(null)
  const glow = useRef<THREE.PointLight>(null)
  const boot = useRef(0)
  const lastKey = useRef('')

  const { ctx, texture } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = SCREEN_W
    canvas.height = SCREEN_H
    const ctx = canvas.getContext('2d')!
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return { ctx, texture }
  }, [])
  useEffect(() => () => texture.dispose(), [texture])

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const a = level()
    if (!group.current || !lid.current) return
    group.current.visible = a > 0.003
    if (!group.current.visible) {
      boot.current = 0
      return
    }
    const rise = ease(clamp01(a / 0.45))
    group.current.position.set(position[0], position[1] - 0.06 * (1 - rise), position[2])
    group.current.scale.setScalar(scale * (0.85 + 0.15 * rise))
    const open = ease(clamp01((a - 0.3) / 0.6))
    lid.current.rotation.x = -OPEN * open

    const st = usePresentationStore.getState()
    if (open > 0.85) boot.current = Math.min(2, boot.current + dt * (st.reducedMotion ? 10 : 0.9))
    else boot.current = Math.max(0, boot.current - dt * 3)

    const b = Math.round(boot.current * 30) / 30
    const t = state.clock.elapsedTime
    const key = `${painter.keyOf(t, b)}|${b}`
    if (key !== lastKey.current) {
      lastKey.current = key
      painter.paint(ctx, t, b)
      texture.needsUpdate = true
    }
    const on = clamp01(boot.current * 4)
    screenMat.current?.color.setScalar(on)
    if (glow.current) glow.current.intensity = 0.5 * on * a
  })

  return (
    <group ref={group} position={position} visible={false}>
      <RoundedBox args={[W, H, D]} radius={0.004} smoothness={4} position={[0, H / 2, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#2b2e35" metalness={0.85} roughness={0.32} clearcoat={0.3} />
      </RoundedBox>
      <mesh position={[0, H + 0.0002, -0.049]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.305, 0.104]} />
        <meshStandardMaterial color="#0b0c0f" roughness={0.8} />
      </mesh>
      <Keyboard />
      <RoundedBox args={[0.12, 0.0008, 0.072]} radius={0.0004} smoothness={2} position={[0, H + 0.0002, 0.061]}>
        <meshPhysicalMaterial color="#33363e" metalness={0.6} roughness={0.22} clearcoat={0.6} />
      </RoundedBox>

      <group ref={lid} position={[0, H, -D / 2]}>
        <RoundedBox args={[W, LID_T, D]} radius={0.003} smoothness={4} position={[0, LID_T / 2, D / 2]} castShadow>
          <meshPhysicalMaterial color="#2b2e35" metalness={0.85} roughness={0.3} clearcoat={0.4} />
        </RoundedBox>
        <mesh position={[0, -0.0002, D / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W - 0.006, D - 0.006]} />
          <meshStandardMaterial color="#050507" roughness={0.25} metalness={0.2} />
        </mesh>
        <mesh position={[0, -0.0005, D / 2 + 0.006]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.312, 0.195]} />
          <meshBasicMaterial ref={screenMat} map={texture} toneMapped={false} color="#000000" />
        </mesh>
        <pointLight ref={glow} position={[0, -0.12, D / 2]} color="#e6edff" intensity={0} distance={0.6} decay={2} />
      </group>
    </group>
  )
}

export function Laptop() {
  const images = useMemo<(HTMLImageElement | null)[]>(() => STL_PARTS.map(() => null), [])
  const version = useRef(0)
  useEffect(() => {
    STL_PARTS.forEach((p, i) => {
      const img = new Image()
      img.onload = () => {
        images[i] = img
        version.current++
      }
      img.src = p.render
    })
  }, [images])

  const painter = useMemo<ScreenPainter>(() => {
    const indexAt = (t: number) => {
      const st = usePresentationStore.getState()
      const iso = STL_PARTS.findIndex((p) => p.id === st.isolatedPart)
      return iso >= 0 ? iso : Math.floor(t / 3.4) % STL_PARTS.length
    }
    return {
      keyOf: (t) => `${indexAt(t)}|${version.current}`,
      paint: (ctx, t, boot) => drawCad(ctx, { parts: STL_PARTS, images, index: indexAt(t), boot }),
    }
  }, [images])

  return <LaptopModel position={LAPTOP_POS} level={() => anim.laptop} painter={painter} />
}
