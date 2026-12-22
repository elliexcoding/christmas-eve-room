import * as T from 'three'
import { drawSleigh, sleighFlight, sleighFrame, sleighSheet } from './sleigh'
import {
  ball,
  box,
  batch,
  cylinder,
  glow,
  group,
  lit,
  mesh,
  pi,
  place,
  randomSource,
  texture,
} from './model'

const snow = lit('#c7e2ff'),
  blue = lit('#779ade'),
  wood = lit('#332749'),
  windowLight = lit('#ffdf8c')
function fir(p: T.Group, x: number, y: number, z: number, h: number, distant: boolean) {
  const b = group(p, [x, y, z])
  const green = distant ? lit('#395995') : lit('#123562')
  for (let i = 0; i < 4; i++) {
    const r = (0.23 - i * 0.036) * h
    const base = i * 0.2 * h
    cylinder(b, green, 0, r, h * 0.4, [0, base + 0.2 * h, 0], 9)
    cylinder(b, distant ? blue : snow, 0, r * 0.91, h * 0.36, [0, base + 0.255 * h, 0], 9)
  }
}
function cottage(p: T.Group) {
  const b = group(p, [0.94, -0.75, -0.85])
  box(b, wood, [0.97, 0.56, 0.42], [0, 0, 0])
  box(b, wood, [0.11, 0.45, 0.15], [0.27, 0.49, 0])
  box(b, snow, [0.15, 0.06, 0.17], [0.27, 0.72, 0], 0.02)
  for (const s of [-1, 1]) {
    box(b, wood, [0.74, 0.12, 0.65], [s * 0.275, 0.44, 0]).rotation.z = -s * 0.67
    box(b, snow, [0.76, 0.1, 0.71], [s * 0.28, 0.51, 0], 0.04).rotation.z = -s * 0.67
    box(b, wood, [0.64, 0.37, 0.42], [0, 0.24, 0])
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        box(b, windowLight, [0.072, 0.093, 0.018], [s * 0.265 + u * 0.045, v * 0.057, 0.219])
    glow(b, [s * 0.265, 0, 0.265], 0.58, '#ff922f', 0.6)
  }
  ball(b, windowLight, 0.069, [0, 0.4, 0.22])
}
export function landscape(root: T.Group) {
  // The background fills the opening even at the ends of the camera movement.
  const p = group(root, [4.85, 3.25, -2.8])
  const rand = randomSource(88)
  const sky = texture(32, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512)
    g.addColorStop(0, '#050e38')
    g.addColorStop(0.52, '#2451a0')
    g.addColorStop(0.76, '#acbffa')
    g.addColorStop(1, '#eddbff')
    c.fillStyle = g
    c.fillRect(0, 0, 32, 512)
  })
  mesh(p, new T.PlaneGeometry(11, 6), new T.MeshBasicMaterial({ map: sky }), [0.9, 0, -2.5])
  for (let i = 0; i < 105; i++)
    ball(p, lit('#c5edff'), rand() * 0.014 + 0.004, [rand() * 8 - 3, rand() * 3, -2.4])
  ball(p, lit('#fff5d8'), 0.31, [1.31, 1.23, -2.22])
  glow(p, [1.31, 1.23, -1.85], 2.65, '#a5e8ff', 0.74)
  for (let i = 0; i < 23; i++)
    fir(p, rand() * 6 - 2.5, -1.12, -1.92 + rand() * 0.3, 0.92 + rand() * 0.85, true)
  ball(p, blue, 1, [1.8, -1.68, -1.55], [5, 0.89, 0.39])
  cottage(p)
  ball(p, snow, 1, [0.83, -1.95, -0.55], [4, 0.97, 0.43])
  ball(p, blue, 1, [-1.5, -2.13, -0.16], [3, 1.32, 0.32])
  for (const [x, y, h] of [
    [-1.68, -1.18, 2.98],
    [-0.84, -1.11, 1.95],
    [-0.34, -1.29, 1.15],
    [1.84, -1.35, 2.1],
    [1.45, -1.43, 1.17],
    [-1.29, -1.57, 1.56],
  ])
    fir(p, x, y, 0, h, false)
  ball(p, snow, 1, [-0.6, -2.52, 0.46], [4, 1.14, 0.32])
  batch(p)
  const flight = sleighFlight()
  const { columns, rows, width, height } = sleighSheet
  const silhouettes = texture(width * columns, height * rows, drawSleigh)
  silhouettes.repeat.set(1 / columns, 1 / rows)
  const sleigh = mesh(
    p,
    new T.PlaneGeometry(width / 200, height / 200),
    new T.MeshBasicMaterial({ map: silhouettes, transparent: true, depthWrite: false }),
    [0, 0, -1.72],
  )
  sleigh.visible = false
  const data = new Float32Array(480 * 3)
  for (let i = 0; i < data.length; i += 3) {
    data[i] = rand() * 5.6 - 2.8
    data[i + 1] = rand() * 5 - 2.5
    data[i + 2] = rand() * 2.2 - 1.23
  }
  const flakes = new T.BufferGeometry()
  const pos = new T.BufferAttribute(data.slice(), 3)
  flakes.setAttribute('position', pos)
  const dot = texture(32, 32, (c) => {
    c.fillStyle = 'white'
    c.beginPath()
    c.arc(16, 16, 15, 0, 2 * pi)
    c.fill()
  })
  place(
    p,
    new T.Points(
      flakes,
      new T.PointsMaterial({ size: 0.034, map: dot, transparent: true, depthWrite: false }),
    ),
    [0, 0, 0],
  )
  return (t: number) => {
    const progress = flight(t)
    sleigh.visible = progress !== undefined
    if (progress !== undefined) {
      const frame = sleighFrame(progress)
      silhouettes.offset.set((frame % columns) / columns, 1 - (Math.floor(frame / columns) + 1) / rows)
      // Start and finish behind the wall, with a shallow arc across the moon.
      sleigh.position.x = -2.7 + 6.5 * progress
      sleigh.position.y = 0.88 + 0.38 * Math.sin(pi * progress)
      sleigh.rotation.z = 0.14 * Math.cos(pi * progress)
    }
    for (let i = 0; i < data.length; i += 3) {
      pos.array[i] = data[i] + 0.11 * Math.sin(i + t * 0.85)
      pos.array[i + 1] = 2.5 - ((data[i + 1] + 2.5 + t * (0.21 + 0.035 * (i % 7))) % 5)
    }
    pos.needsUpdate = true
  }
}
