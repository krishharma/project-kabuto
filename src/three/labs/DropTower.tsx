import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ILLUSTRATIVE_IMPULSE_NS } from '../../physics/impulse'
import { usePresentationStore } from '../../store/presentationStore'
import { clamp01, illustrativeTag, LACQUER, PAPER_INK, PAPER_MUTED, panelFrame, SANS, SERIF, Station, useCanvasPanel, type V3 } from './common'

const POS: V3 = [-0.95, 0, 0.1]
const BASE_H = 0.022
const TUBE_H = 0.3
const TUBE_R = 0.03
const BALL_R = 0.017
const HARD_MS = 10
const FALL = 0.8
const REBOUND = 0.5
const REST = 0.9
const PANEL_W = 512
const PANEL_H = 300
const T_MAX_MS = 110
const F_MAX_N = 420

/** Slowed-down on-screen duration of a contact lasting `ms` milliseconds. */
const contactSec = (ms: number) => 0.18 + (ms / 100) * 1.1
const peakForce = (ms: number) => (Math.PI * ILLUSTRATIVE_IMPULSE_NS) / (2 * (ms / 1000))

function drawTrace(ctx: CanvasRenderingContext2D, title: string, ms: number, progress: number, color: string) {
  const w = PANEL_W
  const h = PANEL_H
  panelFrame(ctx, w, h)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `500 26px ${SERIF}`
  ctx.fillStyle = PAPER_INK
  ctx.fillText(title, 26, 44)
  illustrativeTag(ctx, w - 22, 34)

  const x0 = 54
  const x1 = w - 26
  const y0 = h - 56
  const y1 = 70
  ctx.strokeStyle = 'rgba(29,26,22,0.1)'
  ctx.lineWidth = 1
  for (let i = 0; i <= 4; i++) {
    const y = y0 - ((y0 - y1) * i) / 4
    ctx.beginPath()
    ctx.moveTo(x0, y)
    ctx.lineTo(x1, y)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(29,26,22,0.55)'
  ctx.beginPath()
  ctx.moveTo(x0, y1)
  ctx.lineTo(x0, y0)
  ctx.lineTo(x1, y0)
  ctx.stroke()
  ctx.fillStyle = PAPER_MUTED
  ctx.font = `italic 400 17px ${SERIF}`
  ctx.fillText('F', x0 - 22, y1 + 6)
  ctx.fillText('t', x1 - 6, y0 + 22)

  const fpk = peakForce(ms)
  const px = (tMs: number) => x0 + ((x1 - x0) * tMs) / T_MAX_MS
  const py = (f: number) => y0 - ((y0 - y1) * Math.min(f, F_MAX_N)) / F_MAX_N
  const steps = 80
  const until = Math.round(steps * progress)
  if (until > 0) {
    ctx.beginPath()
    ctx.moveTo(px(0), py(0))
    for (let i = 0; i <= until; i++) {
      const t = (ms * i) / steps
      ctx.lineTo(px(t), py(fpk * Math.sin((Math.PI * i) / steps)))
    }
    const tEnd = (ms * until) / steps
    const fill = ctx.createLinearGradient(0, y1, 0, y0)
    fill.addColorStop(0, color + '40')
    fill.addColorStop(1, color + '08')
    ctx.lineTo(px(tEnd), y0)
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
    ctx.beginPath()
    for (let i = 0; i <= until; i++) {
      const t = (ms * i) / steps
      const f = fpk * Math.sin((Math.PI * i) / steps)
      if (i === 0) ctx.moveTo(px(t), py(f))
      else ctx.lineTo(px(t), py(f))
    }
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.stroke()
  }

  const favg = ILLUSTRATIVE_IMPULSE_NS / (ms / 1000)
  const value = `${favg.toFixed(0)} N`
  ctx.font = `500 34px ${SERIF}`
  ctx.fillStyle = PAPER_INK
  ctx.fillText(value, x0 + 6, h - 16)
  const vw = ctx.measureText(value).width
  ctx.font = `400 17px ${SANS}`
  ctx.fillStyle = PAPER_MUTED
  ctx.fillText('average force', x0 + 6 + vw + 12, h - 22)
  ctx.textAlign = 'right'
  ctx.font = `600 19px ${SANS}`
  ctx.fillStyle = PAPER_INK
  ctx.fillText(`Δt = ${ms} ms`, x1, h - 20)
}

function Tower({ x, soft }: { x: number; soft: boolean }) {
  const ball = useRef<THREE.Mesh>(null)
  const pad = useRef<THREE.Mesh>(null)
  const t = useRef(soft ? 0.4 : 0)
  const lastKey = useRef('')
  const { ctx, texture } = useCanvasPanel(PANEL_W, PANEL_H)
  const padH = soft ? 0.034 : 0.008
  const color = soft ? '#2f5d74' : '#a8322c'
  const padGeo = useMemo(() => new THREE.CylinderGeometry(TUBE_R - 0.004, TUBE_R - 0.004, padH, 48).translate(0, padH / 2, 0), [padH])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    if (!ball.current || !pad.current) return
    const st = usePresentationStore.getState()
    const ms = soft ? st.impulseMs : HARD_MS
    const c = contactSec(ms)
    const total = FALL + c + REBOUND + REST
    t.current = (t.current + dt * (st.reducedMotion ? 0 : 1)) % total
    if (st.reducedMotion) t.current = FALL + c * 0.5

    const surface = BASE_H + padH
    const rest = surface + BALL_R
    const top = BASE_H + TUBE_H - 0.03
    const maxDepth = soft ? 0.006 + (ms / 100) * 0.02 : 0.0015
    let y = rest
    let progress = 1
    let squash = 0
    let scale = 1
    const tt = t.current
    if (tt < FALL) {
      const u = tt / FALL
      y = top - (top - rest) * u * u
      progress = 0
      scale = clamp01(tt / 0.12)
    } else if (tt < FALL + c) {
      const u = (tt - FALL) / c
      const s = Math.sin(Math.PI * u)
      squash = s
      y = rest - maxDepth * s
      progress = u
    } else if (tt < FALL + c + REBOUND) {
      const u = (tt - FALL - c) / REBOUND
      y = rest + (soft ? 0.012 : 0.05) * 4 * u * (1 - u)
    } else {
      scale = clamp01((total - tt) / 0.2)
    }
    ball.current.position.y = y
    const sq = soft ? 0 : 0.18 * squash
    ball.current.scale.set(scale * (1 + sq * 0.5), scale * (1 - sq), scale * (1 + sq * 0.5))
    pad.current.scale.y = soft ? Math.max(0.2, (padH - maxDepth * squash) / padH) : 1

    const key = `${ms}|${Math.round(progress * 60)}`
    if (key !== lastKey.current) {
      lastKey.current = key
      drawTrace(ctx, soft ? 'Foam pad' : 'Hard pad', ms, progress, color)
      texture.needsUpdate = true
    }
  })

  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, BASE_H + TUBE_H / 2, 0]}>
        <cylinderGeometry args={[TUBE_R, TUBE_R, TUBE_H, 48, 1, true]} />
        <meshPhysicalMaterial color="#dfe8f0" transparent opacity={0.13} roughness={0.05} metalness={0} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {[BASE_H + 0.004, BASE_H + TUBE_H].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[TUBE_R + 0.001, 0.0024, 12, 64]} />
          <meshStandardMaterial color="#9aa1a8" metalness={0.9} roughness={0.35} />
        </mesh>
      ))}
      <mesh ref={pad} geometry={padGeo} position={[0, BASE_H, 0]} castShadow receiveShadow>
        {soft ? (
          <meshStandardMaterial color="#3b1c22" roughness={0.92} metalness={0} />
        ) : (
          <meshStandardMaterial color="#cfd5db" roughness={0.25} metalness={0.95} />
        )}
      </mesh>
      <mesh ref={ball} castShadow>
        <sphereGeometry args={[BALL_R, 40, 24]} />
        <meshStandardMaterial color="#e6e9ec" metalness={1} roughness={0.12} envMapIntensity={1.6} />
      </mesh>
      <mesh position={[0, BASE_H + TUBE_H + 0.062, 0]}>
        <planeGeometry args={[0.17, 0.17 * (PANEL_H / PANEL_W)]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

export function DropTower() {
  return (
    <Station position={POS} channel="impulseRig">
      <RoundedBox args={[0.42, BASE_H, 0.16]} radius={0.005} smoothness={4} position={[0, BASE_H / 2, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color={LACQUER} roughness={0.35} metalness={0.3} clearcoat={0.8} />
      </RoundedBox>
      <Tower x={-0.095} soft={false} />
      <Tower x={0.095} soft />
    </Station>
  )
}
