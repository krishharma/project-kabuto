import * as THREE from 'three'

function noiseCanvas(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  draw(ctx)
  return c
}

/** Red reflective gift-wrap with dark applied stripes. Lathe UVs: u wraps around, v runs rim → crown. */
export function createWrapTextures(stripeCount = 8) {
  const W = 2048
  const H = 512

  const color = noiseCanvas(W, H, (ctx) => {
    const g = ctx.createLinearGradient(0, H, 0, 0)
    g.addColorStop(0, '#8e1622')
    g.addColorStop(0.55, '#b0202e')
    g.addColorStop(1, '#c42a38')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)

    for (let i = 0; i < 9000; i++) {
      const a = Math.random() * 0.06
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,200,200,${a})` : `rgba(40,0,6,${a})`
      ctx.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1 + Math.random() * 2)
    }

    // Stripes are separate cardboard meshes — keep the wrap clean underneath.
    void stripeCount
  })

  const rough = noiseCanvas(W / 2, H / 2, (ctx) => {
    ctx.fillStyle = '#6a6a6a'
    ctx.fillRect(0, 0, W / 2, H / 2)
    for (let i = 0; i < 2600; i++) {
      const v = 60 + Math.random() * 120
      ctx.strokeStyle = `rgba(${v},${v},${v},0.35)`
      ctx.lineWidth = 0.6 + Math.random() * 1.4
      ctx.beginPath()
      const x = Math.random() * (W / 2)
      const y = Math.random() * (H / 2)
      ctx.moveTo(x, y)
      ctx.lineTo(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 30)
      ctx.stroke()
    }
  })

  const map = new THREE.CanvasTexture(color)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const roughnessMap = new THREE.CanvasTexture(rough)
  for (const t of [map, roughnessMap]) {
    t.wrapS = THREE.RepeatWrapping
    t.wrapT = THREE.ClampToEdgeWrapping
  }
  return { map, roughnessMap, bumpMap: roughnessMap }
}

/** Corrugated craft-cardboard look for the glued-on strips and neck plates. */
export function createCardboardTexture() {
  const W = 256
  const H = 512
  const color = noiseCanvas(W, H, (ctx) => {
    ctx.fillStyle = '#3a322c'
    ctx.fillRect(0, 0, W, H)
    for (let x = 0; x < W; x += 7) {
      ctx.fillStyle = x % 14 === 0 ? '#4a4038' : '#322b26'
      ctx.fillRect(x, 0, 4, H)
      ctx.fillStyle = 'rgba(255,220,180,0.06)'
      ctx.fillRect(x + 1, 0, 1, H)
    }
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = `rgba(20,14,10,${Math.random() * 0.12})`
      ctx.fillRect(Math.random() * W, Math.random() * H, 2, 3)
    }
  })
  const bump = noiseCanvas(W, H, (ctx) => {
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, W, H)
    for (let x = 0; x < W; x += 7) {
      ctx.fillStyle = '#b0b0b0'
      ctx.fillRect(x, 0, 3, H)
      ctx.fillStyle = '#505050'
      ctx.fillRect(x + 3, 0, 4, H)
    }
  })
  const map = new THREE.CanvasTexture(color)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.anisotropy = 4
  const bumpMap = new THREE.CanvasTexture(bump)
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping
  return { map, bumpMap }
}

/** Fine circumferential brushing for the stainless rim / bare bowl. */
export function createBrushedTexture() {
  const c = noiseCanvas(1024, 256, (ctx) => {
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, 1024, 256)
    for (let y = 0; y < 256; y++) {
      const v = 110 + Math.random() * 40
      ctx.fillStyle = `rgba(${v},${v},${v},0.5)`
      ctx.fillRect(0, y, 1024, 1)
    }
  })
  const t = new THREE.CanvasTexture(c)
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.RepeatWrapping
  return t
}
