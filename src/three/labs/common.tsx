import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { anim } from '../anim'

export type V3 = [number, number, number]
export type RigChannel = 'impulseRig' | 'energyRig' | 'geoRig' | 'proofRig' | 'systemsRig' | 'limitsRig' | 'loadRig'

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

export const LACQUER = '#16181d'
export const GOLD = '#c9973f'
export const RED = '#c8303f'

function floorTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(256, 256, 10, 256, 256, 256)
  grad.addColorStop(0, 'rgba(40,44,54,0.95)')
  grad.addColorStop(0.5, 'rgba(18,21,27,0.7)')
  grad.addColorStop(1, 'rgba(9,11,15,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 512, 512)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** A lit, self-contained pedestal area that rises in while its animation channel is active. */
export function Station({ position, channel, radius = 0.42, children }: { position: V3; channel: RigChannel; radius?: number; children: ReactNode }) {
  const outer = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const light = useRef<THREE.SpotLight>(null)
  const target = useMemo(() => new THREE.Object3D(), [])
  const tex = useMemo(floorTexture, [])

  useFrame(() => {
    const a = anim[channel]
    if (!outer.current || !inner.current || !light.current) return
    const vis = a > 0.003
    outer.current.visible = vis
    light.current.visible = vis
    if (!vis) return
    const r = ease(clamp01(a / 0.6))
    inner.current.position.y = -0.05 * (1 - r)
    inner.current.scale.setScalar(0.88 + 0.12 * r)
    light.current.intensity = 16 * r
  })

  return (
    <group position={position}>
      <group ref={outer} visible={false}>
        <primitive object={target} position={[0, 0.08, 0]} />
        <spotLight
          ref={light}
          position={[0.45, 1.15, 0.75]}
          angle={0.42}
          penumbra={0.9}
          intensity={0}
          color="#fff1dc"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0003}
          target={target}
        />
        <pointLight position={[-0.5, 0.35, -0.4]} intensity={0.5} color="#ff4d5e" distance={1.5} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0005, 0]} receiveShadow>
          <circleGeometry args={[radius, 72]} />
          <meshStandardMaterial map={tex} transparent roughness={0.9} depthWrite={false} />
        </mesh>
        <group ref={inner}>{children}</group>
      </group>
    </group>
  )
}

/** Canvas-backed texture for in-scene readout panels. */
export function useCanvasPanel(w: number, h: number) {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')!
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return { ctx, texture }
  }, [w, h])
}

export const MONO = '"IBM Plex Mono", ui-monospace, monospace'
export const SANS = '"Source Sans 3 Variable", system-ui, sans-serif'
export const SERIF = '"Fraunces Variable", Georgia, serif'

export const PAPER = '#ebe4d6'
export const PAPER_INK = '#1d1a16'
export const PAPER_MUTED = '#665e52'

/** Printed card stock with a red top edge, matching the HTML slide cards. */
export function panelFrame(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#a8322c'
  ctx.fillRect(0, 0, w, 7)
}

export function illustrativeTag(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.font = `italic 400 17px ${SERIF}`
  ctx.fillStyle = PAPER_MUTED
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.fillText('illustrative, not measured', x, y)
}
