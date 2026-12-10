import type { StlPart } from '../config/assetManifest'

export const SCREEN_W = 1280
export const SCREEN_H = 800

const UI = {
  bg: '#1f2228',
  panel: '#272a31',
  line: '#353943',
  text: '#e9e6de',
  dim: '#8d949f',
  gold: '#d0a14b',
  red: '#d6404f',
  cyan: '#5dbcd2',
}

const MONO = '"IBM Plex Mono", ui-monospace, monospace'
const SANS = '"Source Sans 3 Variable", system-ui, sans-serif'

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines = 4) {
  const words = text.split(' ')
  let line = ''
  let lines = 0
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lh)
      line = w
      if (++lines >= maxLines) return
    } else line = test
  }
  if (line) ctx.fillText(line, x, y + lines * lh)
}

export interface CadFrame {
  parts: StlPart[]
  images: (HTMLImageElement | null)[]
  index: number
  /** 0 → black, 0–1 splash, ≥1 workspace (fades in over the next 0.5). */
  boot: number
}

export function drawCad(ctx: CanvasRenderingContext2D, f: CadFrame) {
  const { parts, images, index, boot } = f
  ctx.save()
  ctx.globalAlpha = 1
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H)

  if (boot <= 0) {
    ctx.restore()
    return
  }

  if (boot < 1) {
    const a = Math.min(1, boot * 3)
    ctx.globalAlpha = a
    ctx.fillStyle = '#16181d'
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H)
    ctx.fillStyle = UI.text
    ctx.textAlign = 'center'
    ctx.font = `600 64px ${SANS}`
    ctx.fillText('OpenSCAD', SCREEN_W / 2, SCREEN_H / 2 - 10)
    ctx.font = `400 24px ${MONO}`
    ctx.fillStyle = UI.dim
    ctx.fillText('Braxton_Kabuto_Decorative_Set_v4.scad', SCREEN_W / 2, SCREEN_H / 2 + 40)
    ctx.fillStyle = UI.line
    ctx.fillRect(SCREEN_W / 2 - 200, SCREEN_H / 2 + 90, 400, 6)
    ctx.fillStyle = UI.gold
    ctx.fillRect(SCREEN_W / 2 - 200, SCREEN_H / 2 + 90, 400 * Math.min(1, boot * 1.15), 6)
    ctx.restore()
    return
  }

  ctx.globalAlpha = Math.min(1, (boot - 1) * 2)
  ctx.fillStyle = UI.bg
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H)

  // title bar
  ctx.fillStyle = '#17191e'
  ctx.fillRect(0, 0, SCREEN_W, 52)
  ;['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(30 + i * 30, 26, 9, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.fillStyle = UI.dim
  ctx.textAlign = 'center'
  ctx.font = `500 22px ${SANS}`
  ctx.fillText('Braxton_Kabuto_Decorative_Set_v4.scad — OpenSCAD', SCREEN_W / 2, 34)

  // parts tree
  const LW = 330
  ctx.fillStyle = UI.panel
  ctx.fillRect(0, 52, LW, SCREEN_H - 52)
  ctx.textAlign = 'left'
  ctx.fillStyle = UI.dim
  ctx.font = `500 18px ${MONO}`
  ctx.fillText('PARTS  ·  6 STL', 28, 96)
  parts.forEach((p, i) => {
    const y = 124 + i * 92
    const on = i === index
    if (on) {
      ctx.fillStyle = 'rgba(208,161,75,0.16)'
      ctx.fillRect(0, y, LW, 80)
      ctx.fillStyle = UI.gold
      ctx.fillRect(0, y, 6, 80)
    }
    ctx.fillStyle = on ? UI.gold : UI.dim
    ctx.font = `500 20px ${MONO}`
    ctx.fillText(String(i + 1).padStart(2, '0'), 28, y + 34)
    ctx.fillStyle = on ? UI.text : '#c4c7cd'
    ctx.font = `${on ? 700 : 500} 27px ${SANS}`
    ctx.fillText(p.label, 74, y + 36)
    ctx.fillStyle = UI.dim
    ctx.font = `400 18px ${MONO}`
    ctx.fillText(`${p.sourceFile}  ×${p.physicalCount}`, 74, y + 64)
  })

  // viewport
  const VX = LW
  const VW = 600
  const VY = 52
  const VH = SCREEN_H - 52 - 96
  const g = ctx.createLinearGradient(0, VY, 0, VY + VH)
  g.addColorStop(0, '#fbf8ee')
  g.addColorStop(1, '#e9e2cc')
  ctx.fillStyle = g
  ctx.fillRect(VX, VY, VW, VH)
  ctx.strokeStyle = 'rgba(120,110,80,0.12)'
  ctx.lineWidth = 1
  for (let x = VX; x < VX + VW; x += 40) {
    ctx.beginPath()
    ctx.moveTo(x, VY)
    ctx.lineTo(x, VY + VH)
    ctx.stroke()
  }
  for (let y = VY; y < VY + VH; y += 40) {
    ctx.beginPath()
    ctx.moveTo(VX, y)
    ctx.lineTo(VX + VW, y)
    ctx.stroke()
  }
  const img = images[index]
  if (img && img.complete && img.naturalWidth) {
    const pad = 40
    const s = Math.min((VW - pad * 2) / img.naturalWidth, (VH - pad * 2 - 30) / img.naturalHeight)
    const w = img.naturalWidth * s
    const h = img.naturalHeight * s
    ctx.globalCompositeOperation = 'multiply'
    ctx.drawImage(img, VX + (VW - w) / 2, VY + 30 + (VH - 30 - h) / 2, w, h)
    ctx.globalCompositeOperation = 'source-over'
  }
  ctx.fillStyle = '#3b3527'
  ctx.font = `500 20px ${MONO}`
  ctx.fillText(parts[index].sourceFile, VX + 24, VY + 36)
  // axis gizmo
  const ox = VX + 50
  const oy = VY + VH - 40
  ;[
    ['#d6404f', 34, 0],
    ['#3f9b57', -14, -26],
    ['#3d7fd6', 0, -38],
  ].forEach(([c, dx, dy]) => {
    ctx.strokeStyle = c as string
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(ox, oy)
    ctx.lineTo(ox + (dx as number), oy + (dy as number))
    ctx.stroke()
  })

  // properties
  const PX = VX + VW
  const PW = SCREEN_W - PX
  ctx.fillStyle = UI.panel
  ctx.fillRect(PX, 52, PW, SCREEN_H - 52)
  const p = parts[index]
  ctx.fillStyle = UI.dim
  ctx.font = `500 18px ${MONO}`
  ctx.fillText('PROPERTIES', PX + 30, 96)
  ctx.fillStyle = UI.text
  ctx.font = `700 34px ${SANS}`
  wrap(ctx, p.label, PX + 30, 150, PW - 60, 40, 2)

  const row = (k: string, v: string, y: number, color = UI.text, size = 26) => {
    ctx.fillStyle = UI.dim
    ctx.font = `500 17px ${MONO}`
    ctx.fillText(k.toUpperCase(), PX + 30, y)
    ctx.fillStyle = color
    ctx.font = `600 ${size}px ${SANS}`
    wrap(ctx, v, PX + 30, y + 34, PW - 60, size + 6, 3)
  }
  row('Envelope', `${p.dimsMm.join(' × ')} mm`, 240, UI.gold, 30)
  row('Role', p.role, 330, UI.text, 23)
  row('Printed', `×${p.physicalCount} · red PLA`, 486)

  ctx.strokeStyle = UI.cyan
  ctx.lineWidth = 2
  ctx.strokeRect(PX + 30, 560, 170, 40)
  ctx.fillStyle = UI.cyan
  ctx.font = `600 18px ${MONO}`
  ctx.fillText('● DESIGNED', PX + 46, 587)

  // console
  ctx.fillStyle = '#15171b'
  ctx.fillRect(VX, VY + VH, VW, 96)
  ctx.font = `400 19px ${MONO}`
  ctx.fillStyle = UI.dim
  ctx.fillText(`> export("${p.sourceFile}")`, VX + 24, VY + VH + 38)
  ctx.fillStyle = '#8fbf98'
  ctx.fillText(`  envelope ${p.dimsMm.join(' × ')} mm · geometry only`, VX + 24, VY + VH + 70)

  ctx.restore()
}
