import * as T from 'three'
import {
  ball,
  box,
  brass,
  cylinder,
  glow,
  group,
  line,
  lit,
  mesh,
  pi,
  place,
  relief,
  ruby,
  type Point,
} from './model'

const bulb = lit('#fff8bc')
const glowOpacity = 0.79
export function light(p: T.Group, at: Point, r = 0.036, finish = bulb) {
  ball(p, finish, r, at)
  return glow(p, [at[0], at[1], at[2] + r], r * 14, '#ff9d2d', glowOpacity)
}

// Keep the room bulbs separate from the candle flames and the tree light show.
export function fairyLights() {
  const bulbs = bulb.clone()
  const halos: T.SpriteMaterial[] = []
  const unlit = new T.Color('#2d2934')
  function add(p: T.Group, at: Point, radius: number) {
    halos.push(light(p, at, radius, bulbs).material)
  }
  function setBrightness(level: number) {
    bulbs.color.lerpColors(unlit, bulb.color, level)
    for (const halo of halos) halo.opacity = glowOpacity * level
  }
  return { add, setBrightness }
}

export type FairyLight = ReturnType<typeof fairyLights>['add']

export function star(p: T.Group, at: Point) {
  const r = 0.393
  const b = group(p, at)
  const points: number[] = []
  for (let i = 0; i < 10; i++) {
    const a = pi / 2 + (i * pi) / 5,
      d = i % 2 ? r * 0.44 : r
    points.push(Math.cos(a) * d, Math.sin(a) * d, 0)
  }

  for (let i = 0; i < 10; i++) {
    const face = new T.BufferGeometry()
    const j = (i + 1) % 10
    face.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [0, 0, 0.14, ...points.slice(i * 3, i * 3 + 3), ...points.slice(j * 3, j * 3 + 3)],
        3,
      ),
    )
    face.computeVertexNormals()
    mesh(b, face, lit(i % 2 ? '#fff4aa' : '#ffb62b'), [0, 0, 0])
  }
  glow(b, [0, 0, 0.16], 1.83, '#ff9f29', 0.72)
  return b
}

export function candle(p: T.Group, x: number, y: number, z: number, h: number, r = 0.105) {
  const b = group(p, [x, y, z])
  cylinder(b, brass, r * 1.44, r * 1.3, 0.056, [0, 0.028, 0])
  cylinder(b, new T.MeshStandardMaterial({ color: '#ffe2ac', emissive: '#683516' }), r, r, h, [
    0,
    h / 2 + 0.055,
    0,
  ])
  for (let i = 0; i < 6; i++) {
    const a = i * 2.36
    ball(
      b,
      '#ffdfa2',
      r * 0.19,
      [Math.cos(a) * r * 0.93, h + 0.035, Math.sin(a) * r * 0.93],
      [1, 1 + (i % 3), 1],
    )
  }
  cylinder(b, '#3f231a', 0.009, 0.009, 0.09, [0, h + 0.083, 0])
  return group(b, [0, h + 0.102, 0])
}

const flameShape = new T.LatheGeometry(
  [
    new T.Vector2(0, 0),
    new T.Vector2(0.029, 0.017),
    new T.Vector2(0.042, 0.05),
    new T.Vector2(0.038, 0.09),
    new T.Vector2(0.022, 0.14),
    new T.Vector2(0, 0.215),
  ],
  12,
)

// Attach the moving flames after batching the wax and holders.
export function candlelight({ wicks, lamp }: { wicks: T.Group[]; lamp: T.PointLight }) {
  const intensity = lamp.intensity
  const flames = wicks.map((wick, i) => {
    const flame = mesh(wick, flameShape, bulb, [0, 0, 0])
    const halo = glow(wick, [0, 0.083, 0.037], 1.15, '#ff8b1e', 0.88)
    const phase = lamp.position.x * 2.5 + i * 2.4
    return { flame, halo, phase }
  })
  return (t: number) => {
    let total = 0
    for (const { flame, halo, phase } of flames) {
      const flicker =
        0.5 * Math.sin(t * 6.1 + phase) +
        0.32 * Math.sin(t * 11.7 + phase * 2.3) +
        0.18 * Math.sin(t * 19.3 + phase * 0.7)
      flame.scale.y = 1 + 0.21 * flicker
      flame.rotation.z = 0.16 * Math.sin(t * 4.3 + phase) + 0.08 * Math.sin(t * 9.1 + phase * 3)
      halo.material.opacity = 0.84 + 0.15 * flicker
      halo.scale.setScalar(1.15 + 0.12 * flicker)
      total += flicker
    }
    lamp.intensity = intensity * (1 + 0.22 * total / flames.length)
  }
}

export function bow(p: T.Group, at: Point, size: number) {
  const b = group(p, at)
  b.scale.setScalar(size)
  for (const s of [-1, 1]) {
    const loop = new T.Shape()
    loop.moveTo(0, 0)
    loop.bezierCurveTo(0.59, 0.48, 0.67, 0.43, 0.63, -0.025)
    loop.bezierCurveTo(0.66, -0.29, 0.28, -0.11, 0, 0)
    relief(b, ruby, loop, 0.11, [0, 0, 0], 0.036).scale.x = s
    const tail = new T.Shape()
    tail.moveTo(0.02, 0)
    tail.quadraticCurveTo(0.07, -0.52, 0.4, -0.86)
    tail.lineTo(0.44, -0.62)
    tail.lineTo(0.65, -0.68)
    tail.quadraticCurveTo(0.36, -0.35, 0.15, 0.02)
    relief(b, '#b00d23', tail, 0.05, [0, 0, 0], 0.017).scale.x = s
  }
  box(b, ruby, [0.29, 0.28, 0.26], [0, 0.02, 0.096], 0.085)
}

export function stockings(root: T.Group) {
  const sock = new T.Shape()
  sock.moveTo(-0.19, 0)
  sock.lineTo(-0.18, -0.61)
  sock.bezierCurveTo(-0.19, -0.78, -0.57, -0.73, -0.55, -0.96)
  sock.bezierCurveTo(-0.52, -1.23, -0.19, -1.12, 0.09, -0.99)
  sock.quadraticCurveTo(0.26, -0.93, 0.21, -0.69)
  sock.lineTo(0.19, 0)
  sock.closePath()
  return [-1.18, 0, 1.18].map((x, i) => {
    const p = group(root, [x, 2.78, 0.55])
    p.rotation.z = [-0.14, 0.05, -0.09][i]
    const wool = '#fff1cc'
    line(p, '#95212a', 0.025, [
      [-0.1, 0, 0],
      [0.04, 0.24, -0.04],
      [0.14, 0.02, 0],
    ])
    relief(p, i === 1 ? '#0d694e' : '#b81229', sock, 0.095, [0, 0, 0], 0.055)
    box(p, wool, [0.59, 0.245, 0.29], [0, 0, 0.045], 0.069)
    for (let k = -6; k <= 6; k++) ball(p, wool, 0.055, [k * 0.0405, 0, 0.158], [0.77, 2.13, 0.74])
    const toe = new T.Shape()
    toe.moveTo(-0.445, -0.841)
    toe.bezierCurveTo(-0.604, -0.91, -0.582, -1.14, -0.356, -1.13)
    toe.quadraticCurveTo(-0.295, -0.969, -0.445, -0.841)
    relief(p, wool, toe, 0.194, [0, 0, -0.05], 0.026)
    const heel = new T.Shape()
    heel.moveTo(0.226, -0.696)
    heel.quadraticCurveTo(0.03, -0.762, 0.132, -0.969)
    heel.quadraticCurveTo(0.276, -0.911, 0.226, -0.696)
    relief(p, wool, heel, 0.194, [0, 0, -0.05], 0.025)
    for (const y of [-0.256, -0.665]) {
      box(p, wool, [0.47, 0.027, 0.025], [0, y, 0.155], 0.008)
      for (let j = -2; j <= 2; j++)
        box(
          p,
          wool,
          [0.032, 0.032, 0.016],
          [j * 0.087, y + (y < -0.5 ? 0.058 : -0.058), 0.158],
        ).rotation.z = pi / 4
    }
    for (let j = 0; j < 6; j++) {
      const spoke = group(p, [0, -0.461, 0.156])
      spoke.rotation.z = (j * pi) / 3
      box(spoke, wool, [0.022, 0.153, 0.021], [0, 0.068, 0], 0.006)
      for (const s of [-1, 1])
        box(spoke, wool, [0.018, 0.056, 0.017], [s * 0.019, 0.094, 0.001], 0.005).rotation.z = -s * 0.78
    }
    return p
  })
}
export function candles(p: T.Group, x: number, y: number, z: number) {
  const wicks = [
    candle(p, x - 0.21, y, z, 0.46, 0.109),
    candle(p, x + 0.066, y, z - 0.04, 0.66, 0.12),
    candle(p, x + 0.24, y, z + 0.112, 0.29, 0.089),
  ]
  const lamp = place(p, new T.PointLight(0xff9e40, 1.95, 2.65), [x, y + 0.8, z + 0.14])
  return { wicks, lamp }
}
