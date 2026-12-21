import * as T from 'three'
import {
  ball,
  batch,
  box,
  brass,
  cylinder,
  glow,
  group,
  lit,
  mesh,
  pi,
  place,
  randomSource,
  relief,
  shadow,
  texture,
  type Point,
} from './model'
import type { RoomShuffle } from './shuffle'
import { candlelight, candles, greenery, stockings, wreath } from './festive'

function masonry(root: T.Group) {
  const rand = randomSource(57)
  const stone = () => ['#ae7960', '#bc8263', '#c59270', '#a26a52', '#b17a5b'][Math.floor(rand() * 5)]
  shadow(root, [0, 0.018, 0], 7.4, 3.9, 0.99)
  box(root, '#643927', [4.59, 0.22, 2.39], [0, 0.11, -0.11], 0.045)
  for (let i = -2; i <= 2; i++) box(root, stone(), [0.93, 0.15, 2.52], [i * 0.94, 0.27, -0.1], 0.025)
  box(root, '#251315', [3.92, 2.49, 0.2], [0, 1.55, -1.1])
  for (let j = 0; j < 8; j++)
    for (let i = -2; i <= 2; i++) {
      box(
        root,
        (i + j) % 2 ? '#481e18' : '#3a1917',
        [0.69, 0.262, 0.19],
        [i * 0.71 + (j % 2 ? 0.32 : 0), 0.46 + j * 0.28, -0.94],
        0.013,
      )
    }
  for (const s of [-1, 1]) {
    box(root, '#633929', [0.73, 2.4, 1.22], [s * 1.68, 1.53, -0.52])
    for (let j = 0; j < 6; j++) {
      const w = j % 2 ? 0.51 : 0.31
      box(root, stone(), [w - 0.015, 0.38, 1.39], [s * (2.065 - w / 2), 0.535 + j * 0.405, -0.53], 0.029)
      box(
        root,
        stone(),
        [0.76 - w, 0.38, 1.39],
        [s * (1.28 + (0.76 - w) / 2), 0.535 + j * 0.405, -0.53],
        0.029,
      )
    }
    for (let i = 0; i < 3; i++)
      box(root, stone(), [0.41, 0.35, 1.34], [s * 1.371, 0.52 + 0.37 * i, -0.417], 0.026)
  }
  box(root, '#643b2f', [3.27, 0.84, 1.26], [0, 2.34, -0.54])
  for (let i = -2; i <= 2; i++) box(root, stone(), [0.584, 0.45, 1.35], [i * 0.604, 2.51, -0.53], 0.03)
  // Each stone follows the elliptical arch of the firebox.
  const point = (a: number, outer: boolean): [number, number] => [
    Math.cos(a) * (outer ? 1.57 : 1.17),
    1.45 + Math.sin(a) * (outer ? 0.94 : 0.55),
  ]
  for (let i = 0; i < 13; i++) {
    const a = (i * pi) / 13 + 0.007,
      b = ((i + 1) * pi) / 13 - 0.007
    const wedge = new T.Shape()
    wedge.moveTo(...point(a, false))
    wedge.lineTo(...point(b, false))
    wedge.lineTo(...point(b, true))
    wedge.lineTo(...point(a, true))
    wedge.closePath()
    relief(root, stone(), wedge, 1.24, [0, 0, -0.98], 0.009)
  }
  for (const [y, w, h, d, col] of [
    [2.74, 4.28, 0.15, 1.71, '#492017'],
    [2.875, 4.53, 0.21, 1.85, '#763719'],
    [3.04, 4.72, 0.16, 1.99, '#a85729'],
  ] as const)
    box(root, col, [w, h, d], [0, y, -0.34], 0.033)
  box(root, brass, [4.5, 0.024, 0.03], [0, 2.926, 0.59])
}
function logs(p: T.Group) {
  const rnd = randomSource(92)
  box(p, '#301516', [2.32, 0.08, 1.5], [0, 0.365, -0.37], 0.019)
  for (let i = 0; i < 80; i++) {
    const glowing = lit(i % 2 ? '#ff5e0e' : '#f49223')
    ball(
      p,
      i % 3 ? '#34191a' : glowing,
      0.046 + rnd() * 0.039,
      [(rnd() - 0.5) * 1.88, 0.43, rnd() * 0.69 - 0.48],
      [1.4, 0.72, 1],
    )
  }
  // Three logs on the embers support two shorter logs behind the grate.
  for (const [x, y, z, yaw, tilt, lengthScale] of [
    [0, 0.55, -0.54, 0.1, 0.01, 1],
    [0, 0.55, -0.2, 0.14, -0.01, 1],
    [0, 0.55, 0.155, 0.14, 0.01, 1],
    [-0.425, 0.79, -0.145, 1.02, 0.035, 0.69],
    [0.43, 0.785, -0.145, -0.97, -0.025, 0.7],
  ]) {
    const b = group(p, [x, y, z])
    b.rotation.y = yaw
    b.rotation.z = pi / 2 + tilt
    b.scale.set(0.85, lengthScale, 0.85)
    cylinder(b, '#401913', 0.122, 0.142, 1.68, [0, 0, 0], 12)
    for (const s of [-1, 1]) {
      for (let k = 0; k < 5; k++)
        cylinder(b, k % 2 ? '#69351c' : '#af6133', 0.12 - 0.024 * k, 0.12 - 0.024 * k, 0.01, [
          0,
          s * (0.841 + k * 0.004),
          0,
        ])
    }
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4
      cylinder(
        b,
        j === 1 ? '#b8370c' : '#2a1414',
        0.019,
        0.015,
        1.55,
        [0.129 * Math.sin(a), 0, 0.129 * Math.cos(a)],
        6,
      )
    }
  }
  for (const x of [-0.94, 0.94]) {
    cylinder(p, '#20151a', 0.043, 0.06, 0.53, [x, 0.6, 0.49])
    ball(p, brass, 0.078, [x, 0.885, 0.49])
  }
  for (let i = 0; i < 2; i++) box(p, '#28191b', [2.03, 0.047, 0.063], [0, 0.47 + 0.156 * i, 0.49], 0.014)
}
function fire(root: T.Group) {
  const p = group(root, [0, 0.68, -0.04])
  const rnd = randomSource(45)
  const flame = new T.LatheGeometry(
    [
      [0, 0],
      [0.62, 0.05],
      [1, 0.19],
      [0.96, 0.33],
      [0.64, 0.55],
      [0.36, 0.72],
      [0.17, 0.88],
      [0, 1],
    ].map(([r, y]) => new T.Vector2(r, y)),
    12,
  )
  const pos = flame.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    pos.setX(i, pos.getX(i) + y * y * 0.83 - 0.36 * Math.sin(y * 2 * pi))
  }
  // All three layers share a gradient from the hot base to the cooler tip.
  const map = texture(1, 64, (c) => {
    const gradient = c.createLinearGradient(0, 64, 0, 0)
    gradient.addColorStop(0, '#fffce1')
    gradient.addColorStop(0.4, '#ffdf68')
    gradient.addColorStop(1, '#ff600e')
    c.fillStyle = gradient
    c.fillRect(0, 0, 1, 64)
  })
  const layers = ['#ffae5a', '#ffdc92', '#ffffff'].map((color) => new T.MeshBasicMaterial({ map, color }))
  const tongues = Array.from({ length: 13 }, (_, i) => {
    const x = (i - 6) * 0.133
    const b = group(p, [x, 0, rnd() * 0.2])
    const h = (1.21 - Math.abs(x) * 0.77) * (0.61 + rnd() * 0.5)
    for (const [j, mat] of layers.entries()) {
      const m = mesh(b, flame, mat, [0, 0, j * 0.072])
      m.scale.set(0.159 - j * 0.039, 1 - j * 0.218, 0.117 - j * 0.026)
    }
    return { b, h, phase: rnd() * 7 }
  })
  const amber = lit('#ffac0d')
  const sparks = Array.from({ length: 26 }, () => ball(p, amber, 1, [rnd() * 1.45 - 0.725, 0, 0.22]))
  const lamp = place(p, new T.PointLight(0xff8b38, 8, 5.6), [0, 0.44, 0.87])
  const halo = glow(p, [0, 0.42, 0.56], 4.25, '#ff721d', 0.48)
  glow(p, [0, 0.23, 0.37], 2.3, '#ff920c', 0.4)
  return (t: number) => {
    for (const { b, h, phase: a } of tongues) {
      b.scale.y = h * (0.93 + 0.143 * Math.sin(a + t * 5.1) + 0.074 * Math.cos(a * 4 + t * 8.9))
      b.rotation.z = 0.18 * Math.sin(t * 3 + a) + 0.07 * Math.sin(6.5 * t)
      b.rotation.y = 1.4 * Math.cos(a * 7 + t * 2.1)
    }
    sparks.forEach((s, i) => {
      const k = (t * (0.51 + 0.06 * (i % 6)) + i * 0.618) % 1
      s.position.y = k * 1.24
      s.position.z = 0.32 + 0.08 * Math.cos(i + t * 3)
      s.scale.set(0.76, 1.69, 1).multiplyScalar((0.009 + 0.003 * (i % 4)) * (1 - k * k))
    })
    const flicker = Math.sin(t * 7) * 0.08 + Math.sin(t * 12.17) * 0.045 + Math.sin(t * 3.7) * 0.1
    lamp.intensity = 8 * (1 + flicker * 0.65)
    halo.material.opacity = 0.45 + flicker * 0.27
  }
}
export function hearth(root: T.Group, shuffle: RoomShuffle) {
  const fixed = group(root)
  masonry(fixed)
  logs(fixed)
  const socks = stockings(root)
  for (const sock of socks) batch(sock)
  shuffle.swap('greenSock', socks[1], 'redSock', socks[2])
  wreath(fixed)
  greenery(
    fixed,
    (t): Point => [4.5 * t - 2.25, 3.099 - 0.17 * Math.sin(t * 3 * pi) ** 2, 0.602],
    104,
    0.155,
  )
  const lights = [-1.63, 1.63].map((x) => candles(fixed, x, 3.12, 0.04))
  batch(fixed)
  const updateCandles = lights.map(candlelight)
  const animate = fire(root)
  return (t: number) => {
    animate(t)
    for (const update of updateCandles) update(t)
  }
}
