import * as T from 'three'
import { cylinder, mesh, pi, randomSource, texture } from './model'

// Each curved spray shares this cut-out. The needles taper to a fine point at the edge.
function needles(c: CanvasRenderingContext2D) {
  const random = randomSource(197)
  function twig(x: number, y: number, angle: number, length: number) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.fillStyle = '#54472c'
    c.fillRect(-3, 0, 6, length)
    for (let i = 0; i * 2.6 < length; i++) {
      const offset = i * 2.6
      const t = offset / length
      const side = i % 2 ? 1 : -1
      const reach = (26 + random() * 37) * (1 - 0.55 * t)
      const dx = reach * (0.28 + random() * 0.72) * side
      const dy = reach * (0.42 + random() * 0.5)
      const shade = 0.4 + t * 0.32 + random() * 0.54
      c.fillStyle = `rgb(${55 * shade},${142 * shade},${99 * shade})`
      c.beginPath()
      c.moveTo(-side * 3, offset)
      c.quadraticCurveTo(dx * 0.62, offset + dy * 0.3, dx, offset + dy)
      c.quadraticCurveTo(dx * 0.7, offset + dy * 0.68, side * 3, offset + 9)
      c.fill()
    }
    c.restore()
  }
  for (let i = 0; i < 9; i++) {
    for (const side of [-1, 1]) {
      twig(256, 10 + i * 43 + random() * 15, side * (0.94 - 0.055 * i), 220 - 16 * i)
    }
  }
  twig(256, 0, 0, 469)
}

export function fir(p: T.Group) {
  const random = randomSource(516)
  const positions: number[] = []
  const colours: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  function spray(angle: number, reach: number, height: number, size: number, tint: number, side: number) {
    const spread = side * size * (0.27 + random() * 0.12)
    const tip = reach - Math.abs(spread) * 0.42
    const drop = size * (0.68 + random() * 0.28)
    const tilt = (random() - 0.5) * 0.29
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    for (let k = 0; k <= 4; k++) {
      const t = k / 4
      const r = Math.max(0.015, tip - size * (1 - t) * 0.56)
      const y = Math.min(4.88, height + drop * (1 - t) - 0.06 * Math.sin(t * pi))
      for (const edge of [-1, 0, 1]) {
        const x = (t * spread + edge * size * 0.32) * Math.min(1, (4.91 - y) * 2)
        const z = r - Math.abs(edge) * size * 0.085
        positions.push(
          sin * z + cos * x,
          y + size * (edge * tilt - Math.abs(edge) * 0.08),
          cos * z - sin * x,
        )
        const light = tint * (0.1 + 0.9 * t * t)
        colours.push(light, light, light)
        uvs.push((edge + 1) / 2, 1 - t)
      }
      if (k === 0) continue
      const previous = positions.length / 3 - 6
      for (const a of [previous, previous + 1]) {
        indices.push(a, a + 3, a + 1, a + 1, a + 3, a + 4)
      }
    }
  }

  // Alternate long boughs with shorter ones to break up the outline between the strings of lights.
  for (let row = 0; row < 20; row++) {
    const radius = 1.69 - row * 0.081
    const count = Math.ceil(6 + radius * 12)
    for (let j = 0; j < count; j++) {
      const angle = row * 2.4 + (j + random() * 0.33) * 2 * pi / count
      // The two stacks of presents sit beneath the front boughs.
      const clearance = Math.cos(angle) > 0.25 ? Math.max(0, 3 - row) * 0.17 : 0
      const reach = radius * (0.89 + random() * 0.14 + (row % 2) * 0.055) - clearance
      const height = 0.69 + row * 0.203 + random() * 0.16 + clearance * 0.48
      const size = 0.49 + radius * 0.28
      const tint = 0.5 + random() * 1.35
      for (const side of [-1, 1, 0]) {
        spray(angle, reach, height, size, tint, side)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const map = texture(512, 512, needles)
  const foliage = new T.MeshStandardMaterial({
    map, emissiveMap: map, emissive: 0x303c37,
    side: T.DoubleSide, alphaTest: 0.26, vertexColors: true,
  })
  const branches = mesh(p, geometry, foliage, [0, 0, 0])
  // The solid core casts the shadow instead of the individual needles.
  branches.castShadow = false
  cylinder(p, '#062f23', 0.03, 1.15, 3.59, [0, 2.57, 0], 36)
}
