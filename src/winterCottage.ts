import * as T from 'three'
import { ball, box, cylinder, glow, group, lit, mesh, pi, randomSource, relief, texture } from './model'

const snow = lit('#d4e7ff')
const shade = lit('#88a7e5')
const timber = lit('#352338')
const trim = lit('#984433')
const amber = lit('#ffdf88')
const light = lit('#fff7c2')

function cladding() {
  const map = texture(256, 256, c => {
    const random = randomSource(854)
    for (let y = 0; y < 256; y += 16) {
      const board = c.createLinearGradient(0, y, 0, y + 16)
      board.addColorStop(0, '#422238')
      board.addColorStop(0.23, '#7c3540')
      board.addColorStop(0.82, '#a4513d')
      board.addColorStop(1, '#582333')
      c.fillStyle = board
      c.fillRect(0, y, 256, 16)
      for (let i = 0; i < 45; i++) {
        c.fillStyle = random() < 0.5 ? '#3f132629' : '#ffa6541f'
        c.fillRect(random() * 256, y + random() * 15, 3 + random() * 27, 1)
      }
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshBasicMaterial({ map })
}

function cottageWindow(cabin: T.Group, x: number) {
  const frame = group(cabin, [x, 0.295, 0.248])
  box(frame, timber, [0.247, 0.295, 0.044], [0, 0, 0])
  for (const side of [-1, 1]) {
    const u = side * 0.052
    box(frame, light, [0.087, 0.096, 0.012], [u, 0.062, 0.025])
    box(frame, amber, [0.087, 0.108, 0.012], [u, -0.057, 0.025])
    box(frame, trim, [0.041, 0.257, 0.025], [side * 0.145, 0, 0.01])
  }
  box(frame, snow, [0.271, 0.03, 0.077], [0, -0.134, 0.039], 0.014)
  glow(frame, [0, 0, 0.069], 0.62, '#ff8a2f', 0.76)
}

function chimneySmoke(stack: T.Group) {
  const cloud = texture(64, 64, c => {
    const haze = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    haze.addColorStop(0, '#fff5eec9')
    haze.addColorStop(1, '#e2eaff00')
    c.fillStyle = haze
    c.fillRect(0, 0, 64, 64)
  })
  const count = 32
  const smoke = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const colours = new T.BufferAttribute(new Float32Array(count * 4), 4)
  smoke.setAttribute('position', positions)
  smoke.setAttribute('color', colours)
  const vapour = new T.PointsMaterial({
    size: 0.51, map: cloud, vertexColors: true, transparent: true, depthWrite: false,
  })
  stack.add(new T.Points(smoke, vapour))
  return (seconds: number) => {
    for (let i = 0; i < count; i++) {
      const t = (i / count + seconds * 0.18) % 1
      const wind = 0.42 * t ** 2 + 0.068 * Math.sin(9 * t - seconds * 1.3) * t
      positions.setXYZ(i, wind, 0.24 + t * 0.84, 0)
      colours.setXYZW(i, 1, 1, 1, 0.21 * Math.sin(t * pi) * (1 - t))
    }
    positions.needsUpdate = true
    colours.needsUpdate = true
  }
}

function snowyRoof(cabin: T.Group) {
  const random = randomSource(91)
  for (const side of [-1, 1]) {
    const roof = group(cabin, [side * 0.272, 0.752, 0])
    roof.rotation.z = -side * 0.653
    box(roof, timber, [0.704, 0.089, 0.645], [0, 0, 0], 0.016)
    box(roof, shade, [0.735, 0.119, 0.69], [0, 0.082, 0], 0.05)
    box(roof, snow, [0.738, 0.098, 0.698], [0, 0.115, 0], 0.048)
    for (let i = 0; i < 11; i++) {
      const x = (i - 5) * 0.061
      ball(roof, snow, 0.041, [x, 0.079 + random() * 0.018, 0.325], [1.37, 0.5 + random(), 0.61])
      if (i % 2 === 0) ball(roof, light, 0.015, [x, -0.036, 0.33])
    }
  }
  box(cabin, snow, [0.214, 0.139, 0.69], [0, 1.028, 0], 0.069)
  const stack = group(cabin, [-0.343, 0.905, -0.09])
  box(stack, timber, [0.118, 0.396, 0.138], [0, 0, 0])
  box(stack, trim, [0.15, 0.057, 0.162], [0, 0.172, 0])
  box(stack, snow, [0.168, 0.039, 0.18], [0, 0.211, 0], 0.018)
  return chimneySmoke(stack)
}

export function winterCottage(parent: T.Group) {
  const cabin = group(parent, [0.945, -1.19, -0.84])
  cabin.rotation.y = -0.19
  const wall = new T.Shape()
  wall.moveTo(-0.492, 0)
  wall.lineTo(0.492, 0)
  wall.lineTo(0.492, 0.59)
  wall.lineTo(0, 0.968)
  wall.lineTo(-0.492, 0.59)
  wall.closePath()
  relief(cabin, cladding(), wall, 0.47, [0, 0, -0.235])
  for (const side of [-1, 1]) {
    cottageWindow(cabin, side * 0.291)
    box(cabin, timber, [0.042, 0.59, 0.045], [side * 0.474, 0.295, 0.241])
  }
  box(cabin, timber, [0.213, 0.463, 0.037], [0, 0.23, 0.249])
  box(cabin, lit('#ba2631'), [0.161, 0.43, 0.025], [0, 0.214, 0.267])
  mesh(cabin, new T.TorusGeometry(0.046, 0.018, 6, 18), lit('#095441'), [0, 0.323, 0.286])
  ball(cabin, lit('#ff5440'), 0.017, [0, 0.28, 0.306], [1.6, 1, 1])
  box(cabin, timber, [0.272, 0.064, 0.115], [0, 0.071, 0.324], 0.009)
  for (const side of [-1, 1]) {
    ball(cabin, shade, 0.13, [side * 0.345, 0.033, 0.265], [1.86, 0.61, 1])
    ball(cabin, snow, 0.127, [side * 0.348, 0.063, 0.265], [1.81, 0.51, 1])
  }
  box(cabin, snow, [0.24, 0.035, 0.09], [0, 0.472, 0.268], 0.015)
  ball(cabin, amber, 0.014, [0.056, 0.197, 0.29])
  cylinder(cabin, light, 0.068, 0.068, 0.025, [0, 0.67, 0.25]).rotation.x = pi / 2
  mesh(cabin, new T.TorusGeometry(0.078, 0.014, 6, 24), timber, [0, 0.67, 0.27])
  for (const angle of [-pi / 4, pi / 4]) {
    box(cabin, timber, [0.014, 0.148, 0.014], [0, 0.67, 0.267]).rotation.z = angle
  }
  glow(cabin, [0, 0.67, 0.29], 0.43, '#ff9239', 0.66)
  gardenFence(parent)
  return snowyRoof(cabin)
}

function gardenFence(parent: T.Group) {
  for (const side of [-1, 1]) {
    const fence = group(parent, [0.78 + side * 0.361, -1.49, -0.092])
    for (let i = 0; i < 4; i++) {
      const x = side * i * 0.251
      box(fence, timber, [0.045, 0.375, 0.045], [x, 0.034, 0], 0.006)
      ball(fence, snow, 0.046, [x, 0.222, 0], [1, 0.5, 1])
      ball(fence, shade, 0.068, [x, 0.012, 0.012], [1.41, 0.59, 1])
    }
    box(fence, timber, [0.77, 0.053, 0.029], [side * 0.377, 0.129, 0])
    box(fence, snow, [0.77, 0.023, 0.05], [side * 0.377, 0.16, 0], 0.011)
    for (let i = 0; i < 3; i++) {
      ball(fence, light, 0.014, [side * (i + 0.5) * 0.251, 0.118, 0.022])
    }
  }
}
