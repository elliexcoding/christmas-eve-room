import * as T from 'three'
import { winterSky } from './winterSky'
import { snowyFirs } from './snowyFirs'
import { drawSleigh, sleighFlight, sleighFrame, sleighSheet } from './sleigh'
import { winterCottage } from './winterCottage'
import { batch, group, mesh, pi, place, randomSource, texture } from './model'

function snowfield(root: T.Group) {
  const snow = new T.PlaneGeometry(9, 2, 168, 52)
  const { position } = snow.attributes
  const colours = new T.BufferAttribute(new Float32Array(position.count * 3), 3)
  const powder = new T.Color('#ccdeff')
  const twilight = new T.Color('#5674be')
  const lamplight = new T.Color('#ffcb89')
  const colour = new T.Color()
  const random = randomSource(57)
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) + 0.7
    const z = 0.96 - (position.getY(i) + 1) * 1.22
    const t = Math.max(0, (z + 0.55) / 1.5)
    const path = 0.89 + 0.252 * Math.sin(10.1 * t) - 0.54 * t
    const track = Math.exp(-(((x - path) / (0.101 + 0.29 * t)) ** 4))
    const bank = Math.sin(4 * x + z * 8) + Math.cos(2 * x - 11 * z)
    const hill = 0.12 * Math.sin(x * 2.8 - z * 3.5) + 0.044 * bank
    const drift = T.MathUtils.smoothstep(Math.abs(x - 0.9), 0.34, 1.2)
    const y = -1.114 - 1.2 * t + hill * drift - 0.027 * track
    position.setXYZ(i, x, y, z)
    const shadow = 0.08 + 0.37 * drift + 0.12 * bank + 0.77 * track + 0.079 * random()
    const warmth = Math.exp(-(((x - 0.9) / 0.56) ** 2 + ((z + 0.56) / 0.32) ** 2))
    colour.copy(powder).lerp(twilight, T.MathUtils.clamp(shadow, 0, 1)).lerp(lamplight, 0.79 * warmth * (1 - 0.4 * track))
    colours.setXYZ(i, colour.r, colour.g, colour.b)
  }
  snow.setAttribute('color', colours)
  mesh(root, snow, new T.MeshBasicMaterial({ vertexColors: true }), [0, 0, 0])
}

export function landscape(root: T.Group) {
  // The background fills the opening even at the ends of the camera movement.
  const p = group(root, [4.85, 3.25, -2.8])
  const aurora = winterSky(p)
  snowfield(p)
  const smoke = winterCottage(p)
  snowyFirs(p)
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
  const rand = randomSource(88)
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
    const flake = c.createRadialGradient(16, 16, 0, 16, 16, 16)
    flake.addColorStop(0, '#ffffff')
    flake.addColorStop(0.45, '#f5faffeb')
    flake.addColorStop(1, '#d6eaff00')
    c.fillStyle = flake
    c.fillRect(0, 0, 32, 32)
  })
  place(
    p,
    new T.Points(
      flakes,
      new T.PointsMaterial({ size: 0.063, map: dot, transparent: true, depthWrite: false }),
    ),
    [0, 0, 0],
  )
  return (t: number) => {
    aurora(t)
    smoke(t)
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
