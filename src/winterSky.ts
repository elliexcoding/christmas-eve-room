import * as T from 'three'
import { auroraY } from './aurora'
import { mesh, pi, randomSource, texture } from './model'

function nightSky(c: CanvasRenderingContext2D) {
  const sky = c.createLinearGradient(0, 0, 0, 700)
  sky.addColorStop(0, '#050e38')
  sky.addColorStop(0.22, '#101d50')
  sky.addColorStop(0.49, '#20427c')
  sky.addColorStop(0.69, '#597ecc')
  sky.addColorStop(0.81, '#e2acbd')
  sky.addColorStop(1, '#96b5f0')
  c.fillStyle = sky
  c.fillRect(0, 0, c.canvas.width, c.canvas.height)
}

function northernLights(root: T.Group, random: () => number) {
  const rays = texture(2048, 211, c => {
    const light = c.createLinearGradient(0, 0, 0, 211)
    light.addColorStop(0, '#8154e600')
    light.addColorStop(0.6, '#2ab6b941')
    light.addColorStop(0.83, '#40fabb80')
    light.addColorStop(1, '#246db000')
    c.fillStyle = light
    for (let x = 0; x < 2048; x++) {
      c.globalAlpha = (0.38 + 0.054 * Math.sin(x / 8) + random() * 0.12) * (1 + 0.54 * Math.cos((x - 914) / 60))
      c.fillRect(x, 0, 1, 211)
    }
  })
  const segments = 128
  const curtain = new T.PlaneGeometry(11, 1, segments, 1)
  const { position, uv } = curtain.attributes
  const light = new T.MeshBasicMaterial({
    map: rays, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  })
  mesh(root, curtain, light, [0.9, 0, -2.5]).renderOrder = -2
  return (seconds: number) => {
    light.opacity = 0.95 + 0.05 * Math.cos(seconds * 0.24)
    for (let i = 0; i <= segments; i++) {
      const y = auroraY(uv.getX(i) * 2048, seconds)
      position.setY(i, 3 - (y - 186) * 6 / 1024)
      position.setY(i + segments + 1, 3 - (y + 25) * 6 / 1024)
    }
    position.needsUpdate = true
  }
}

function stars(c: CanvasRenderingContext2D, random: () => number) {
  for (let i = 0; i < 1450; i++) {
    const x = random() * 2048
    const y = random() * 485
    const size = 0.45 + random() ** 6 * 1.45
    c.globalAlpha = 0.38 + random() * 0.6
    c.fillStyle = i % 4 ? '#e5f7ff' : '#ffdeb2'
    c.beginPath()
    c.arc(x, y, size, 0, 2 * pi)
    c.fill()
    if (size > 1.76) {
      c.fillRect(x - 5, y - 0.48, 10, 0.96)
      c.fillRect(x - 0.48, y - 6, 0.96, 12)
    }
  }
  c.globalAlpha = 1
}

function valley(c: CanvasRenderingContext2D) {
  const random = randomSource(114)
  for (let row = 0; row < 3; row++) {
    const y = 436 + row * 48
    const ridge = c.createLinearGradient(0, y - 38, 0, y + 96)
    ridge.addColorStop(0, ['#899bde', '#425d99', '#284577'][row])
    ridge.addColorStop(1, '#9bb8ef')
    c.fillStyle = ridge
    for (let x = 0; x < 2048; x += 2) {
      const peak = y + 28 * Math.sin(x / 81 + row * 2) + 12 * Math.cos(x / 31 - row) + random() * 3
      c.fillRect(x, peak, 2, 1024 - peak)
      if (row === 0) continue
      const height = (5 + random() ** 2 * 17) * row
      c.beginPath()
      c.moveTo(x, peak - height)
      c.lineTo(x + height * 0.21, peak + 5)
      c.lineTo(x - height * 0.21, peak + 5)
      c.fill()
    }
  }
}

function moonFace(c: CanvasRenderingContext2D) {
  const random = randomSource(185)
  const light = c.createRadialGradient(100, 84, 15, 128, 128, 128)
  light.addColorStop(0, '#fffef3')
  light.addColorStop(0.85, '#ffedc6')
  light.addColorStop(1, '#fffcef')
  c.fillStyle = light
  c.beginPath()
  c.arc(128, 128, 127, 0, 2 * pi)
  c.fill()
  c.clip()
  for (let i = 0; i < 85; i++) {
    const x = random() * 256
    const y = random() * 256
    const r = 2 + random() ** 3 * 29
    c.fillStyle = '#9b86a210'
    c.beginPath()
    c.ellipse(x, y, r * 0.82, r, x / 50, 0, 2 * pi)
    c.fill()
  }
}

export function winterSky(root: T.Group) {
  const backdrop = new T.PlaneGeometry(11, 6)
  const sky = texture(2, 1024, nightSky)
  mesh(root, backdrop, new T.MeshBasicMaterial({ map: sky }), [0.9, 0, -2.52])

  const random = randomSource(125)
  const aurora = northernLights(root, random)
  const foreground = texture(2048, 1024, c => {
    stars(c, random)
    valley(c)
    // Paint the disc and halo on the same layer, clear of the frame and behind the sleigh.
    c.translate(1119, 300)
    c.scale(1, 11 / 12)
    const halo = c.createRadialGradient(0, 0, 46, 0, 0, 230)
    halo.addColorStop(0, '#d2f1ff91')
    halo.addColorStop(0.34, '#87bbff41')
    halo.addColorStop(1, '#87bbff00')
    c.fillStyle = halo
    c.fillRect(-230, -230, 460, 460)
    c.scale(0.47, 0.47)
    c.translate(-128, -128)
    moonFace(c)
  })
  // Keep the moon and stars above the lights but behind the sleigh and snow.
  const details = new T.MeshBasicMaterial({ map: foreground, transparent: true, depthWrite: false })
  mesh(root, backdrop, details, [0.9, 0, -2.5]).renderOrder = -1
  return aurora
}
