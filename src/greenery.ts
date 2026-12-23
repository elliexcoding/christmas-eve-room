import * as T from 'three'
import type { FairyLight } from './festive'
import { firNeedles } from './fir'
import { ball, box, brass, gold, group, line, mesh, pi, randomSource, ruby, texture, type Point } from './model'

function firSpray() {
  const spray = new T.PlaneGeometry(1, 1, 2, 4)
  const { position, uv } = spray.attributes
  const colour = new T.BufferAttribute(new Float32Array(position.count * 3), 3)
  for (let i = 0; i < position.count; i++) {
    const t = 1 - uv.getY(i)
    const x = position.getX(i)
    position.setXYZ(i, x, -t, 0.16 * Math.sin(t * pi) - x * x * 0.36)
    const shade = 0.2 + 1.7 * t * t
    colour.setXYZ(i, shade, shade, shade)
  }
  spray.setAttribute('color', colour)
  spray.computeVertexNormals()
  return spray
}

const spray = firSpray()
const fir = new T.MeshStandardMaterial({
  map: firNeedles, emissiveMap: firNeedles, emissive: '#293f31',
  vertexColors: true, alphaTest: 0.23, side: T.DoubleSide, roughness: 0.88,
})

const coneScale = new T.SphereGeometry(1, 7, 4)
function pineCone(p: T.Group) {
  ball(p, '#492116', 0.31, [0, 0, 0], [1, 1.52, 1])
  for (let row = 0; row < 5; row++) {
    const radius = [0.18, 0.26, 0.27, 0.23, 0.14][row]
    for (let j = 0; j < 7; j++) {
      const a = 2 * pi * (j + row * 0.5) / 7
      const piece = mesh(p, coneScale, j % 2 ? '#ab6231' : '#ce8642', [
        radius * Math.sin(a), 0.32 - 0.168 * row, radius * Math.cos(a),
      ])
      piece.rotation.set(-0.78, a, 0, 'YXZ')
      piece.scale.set(radius * 0.56, 0.172, 0.061)
    }
  }
}

const berry = new T.MeshStandardMaterial({ color: '#f51b2a', roughness: 0.24, emissive: '#5f080e' })
function berries(p: T.Group) {
  ball(p, berry, 0.178, [-0.15, 0.084, 0])
  ball(p, berry, 0.151, [0.157, 0.13, 0.04])
  ball(p, berry, 0.169, [0.035, -0.147, 0.12])
}

function greenery(p: T.Group, light: FairyLight, path: (t: number) => Point, width: number, closed: boolean) {
  const count = closed ? 48 : 54
  const random = randomSource(count)
  const stem = Array.from({ length: closed ? count : count + 1 }, (_, i) => path(i / count))
  line(p, '#092f22', width * 0.48, stem, closed)
  for (let i = 0; i < count; i++) {
    const [x, y, z] = stem[i]
    const next = stem[(i + 1) % stem.length]
    const angle = Math.atan2(next[1] - y, next[0] - x)
    // Lay the sprays around the wreath and fan them out from the middle of the mantel.
    const direction = !closed && i < count / 2 ? angle + pi : angle
    for (const offset of [-1, -0.38, 0.38, 1]) {
      const turn = direction + offset * (0.63 + random() * 0.47)
      // Trim upward tips near the candles to keep the elf's eyes clear.
      const trim = !closed && Math.abs(x) > 0.7 && Math.abs(x) < 1.2 && Math.sin(turn) > 0
      const length = width * (1.44 + random() * 0.56) * (trim ? 0.72 : 1)
      const branch = mesh(p, spray, fir, [
        x - Math.cos(direction) * width * 0.55,
        y - Math.sin(direction) * width * 0.55,
        z + width * (0.24 + random() * 0.56),
      ])
      branch.rotation.set(0.14 - random() * 0.39, random() - 0.5, turn + pi / 2, 'ZXY')
      branch.scale.set(length * 0.71, length, length)
    }
  }

  const clusters = closed ? 16 : 15
  for (let i = 0; i < clusters; i++) {
    const t = (i + 0.5) / clusters
    const [x, y, z] = path(t)
    const ornament = group(p, [x, y + (random() - 0.5) * width * 0.71, z + width * 1.16])
    ornament.rotation.z = (random() - 0.5) * 1.35
    ornament.scale.setScalar(width * (closed ? 1 : 1.22))
    if (i % 4 === 1) {
      pineCone(ornament)
      berries(group(ornament, [0.45, 0.22, 0.12]))
    } else if (i % 4 === 3) {
      berries(ornament)
    } else {
      ball(ornament, i % 4 === 0 ? gold : ruby, 0.35, [0, 0, 0])
      box(ornament, brass, [0.16, 0.12, 0.14], [0, 0.36, 0], 0.028)
      ball(ornament, i % 4 === 0 ? ruby : gold, 0.203, [-0.49, -0.16, 0.04])
    }
  }
  // Nest the lights between the decorations, alternating the two sides of the stem.
  const gaps = closed ? clusters : clusters + 1
  for (let i = 0; i < gaps; i++) {
    const end = !closed && (i === 0 || i === clusters)
    const t = closed ? i / clusters : T.MathUtils.clamp(i / clusters, 0.014, 0.986)
    const [x, y, z] = path(t)
    const angle = closed ? 2 * pi * t : pi / 2
    const offset = (i % 2 ? 1 : -1) * (0.34 + random() * 0.46) * width * (end ? 0.5 : 1)
    light(p, [x + offset * Math.cos(angle), y + offset * Math.sin(angle), z + width * 1.25], 0.029)
    if (!end && i % 3 === 0) {
      light(p, [x - offset * Math.cos(angle), y - offset * Math.sin(angle), z + width * 1.2], 0.021)
    }
  }
}

function wreathBow(p: T.Group) {
  const bow = group(p, [0, -0.75, 0.38])
  const map = texture(128, 128, c => {
    c.fillStyle = '#d81429'
    c.fillRect(0, 0, 128, 128)
    c.fillStyle = '#ffc372'
    for (const x of [4, 121]) c.fillRect(x, 0, 3, 128)
  })
  const velvet = new T.MeshStandardMaterial({
    map, emissiveMap: map, emissive: '#68111b', roughness: 0.54, side: T.DoubleSide,
  })
  for (const side of [-1, 1]) {
    const loop = new T.PlaneGeometry(1, 1, 12, 28)
    const { position, uv } = loop.attributes
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i) - 0.5
      const t = uv.getY(i)
      const reach = Math.sin(pi * t)
      const fold = 0.046 * Math.cos(4 * pi * u) * (1 - reach)
      position.setXYZ(i,
        side * (0.026 + (0.51 + 0.052 * u - 0.29 * u * u) * reach),
        u * (0.097 + 0.35 * Math.sqrt(reach)) + 0.096 * reach - 0.047 * reach ** 9,
        0.137 * Math.sin(2 * pi * t) + fold + 0.071 * Math.cos(u * 2 * pi) * reach,
      )
    }
    loop.computeVertexNormals()
    mesh(bow, loop, velvet, [0, 0, 0])
    const tail = new T.PlaneGeometry(1, 1, 10, 16)
    const vertices = tail.attributes.position
    for (let i = 0; i < vertices.count; i++) {
      const u = vertices.getX(i)
      const t = 0.5 - vertices.getY(i)
      const notch = (1 - 2 * Math.abs(u)) * 0.123 * t ** 5
      vertices.setXYZ(i,
        side * (0.035 + 0.31 * t ** 1.5 + u * (0.14 + 0.09 * t)),
        -0.53 * t + u * t * 0.17 + notch,
        -0.065 + 0.058 * Math.sin(2 * pi * t + side * 0.4) + 0.043 * Math.cos(pi * u),
      )
    }
    tail.computeVertexNormals()
    mesh(bow, tail, velvet, [0, 0, 0])
  }
  box(bow, ruby, [0.195, 0.218, 0.2], [0, 0, 0.059], 0.084).rotation.z = -0.09
}

export function mantelGreenery(root: T.Group, light: FairyLight) {
  const wreath = group(root, [0, 4.47, -0.99])
  greenery(wreath, light, t => [0.848 * Math.cos(t * 2 * pi), 0.848 * Math.sin(t * 2 * pi), 0], 0.26, true)
  wreathBow(wreath)
  greenery(root, light, t => [4.5 * t - 2.25, 3.099 - 0.17 * Math.sin(t * 3 * pi) ** 2, 0.602], 0.155, false)
}
