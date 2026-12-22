import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  batch, box, brass, contactShadow, gold, group, line, mesh, pi, randomSource, texture,
  type Finish, type Point,
} from './model'
import type { RoomShuffle } from './shuffle'
import { pulse, type Toy } from './toys'

function wrapping(bg: string, ink: string, pattern: 'snow' | 'stars' | 'tartan' | 'holly') {
  const map = texture(256, 256, c => {
    c.fillStyle = bg
    c.fillRect(0, 0, 256, 256)
    if (pattern === 'tartan') {
      c.translate(128, 128)
      for (let i = 0; i < 2; i++) {
        c.fillStyle = '#041a2c80'
        c.fillRect(-47, -128, 94, 256)
        c.fillStyle = '#ca282ba6'
        c.fillRect(-9, -128, 18, 256)
        c.fillStyle = ink
        for (const x of [-73, -62, 62, 73]) c.fillRect(x - 2, -128, 4, 256)
        c.rotate(pi / 2)
      }
      c.resetTransform()
    } else {
      for (let i = 0; i < 4; i++) {
        c.save()
        c.translate(i % 2 ? 192 : 64, i < 2 ? 64 : 192)
        c.strokeStyle = c.fillStyle = ink
        if (pattern === 'stars' || i === 1 || i === 2) {
          const size = i === 1 || i === 2 ? 0.5 : 1
          c.scale(size, size)
          c.fill(new Path2D('M0 -33 Q3 -3 24 0 Q3 3 0 33 Q-3 3 -24 0 Q-3 -3 0 -33'))
        } else if (pattern === 'snow') {
          c.lineWidth = 5
          c.lineCap = 'round'
          for (let k = 0; k < 6; k++) {
            c.rotate(pi / 3)
            c.stroke(new Path2D('M0 0 V42 M-13 34 L0 22 L13 34 M-8 14 L0 9 L8 14'))
          }
        } else {
          c.rotate(i ? 0.36 : -0.36)
          for (const side of [-1, 1]) {
            c.save()
            c.scale(side, 1)
            c.fill(new Path2D('M0 10 Q4 -2 3 -16 Q22 -13 23 -29 Q34 -20 46 -26 Q36 -12 46 -6 Q30 -4 33 8 Q19 3 0 10'))
            c.restore()
          }
          c.fillStyle = '#ac1530'
          for (const [x, y] of [[-11, 8], [11, 8], [0, 24]]) {
            c.beginPath()
            c.arc(x, y, 10, 0, 2 * pi)
            c.fill()
          }
        }
        c.restore()
      }
    }
    const random = randomSource(126)
    for (let i = 0; i < 4500; i++) {
      c.fillStyle = random() < 0.5 ? '#38132418' : '#fff4ca1a'
      c.fillRect(random() * 256, random() * 256, 1, 2)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.setScalar(pattern === 'stars' ? 3.4 : 2.35)
  return new T.MeshStandardMaterial({ map, roughness: 0.63 })
}

// Scale each pair of box faces in room units so even a shallow lid keeps the print in proportion.
function wrappedBox(p: T.Group, paper: Finish, size: Point, y: number, radius: number) {
  const geometry = box(p, paper, size, [0, y, 0], radius).geometry
  const uv = geometry.attributes.uv
  const [w, h, d] = size
  for (const { start, count, materialIndex } of geometry.groups) {
    const axis = Math.floor((materialIndex ?? 0) / 2)
    const width = axis === 0 ? d : w
    const height = axis === 1 ? d : h
    // Continue the front print over the top edge of the lid.
    const v = axis === 1 ? y + (h + d) / 2 : y
    for (let i = start; i < start + count; i++) {
      uv.setXY(i, (uv.getX(i) - 0.5) * width, (uv.getY(i) - 0.5) * height + v)
    }
  }
}

const satin = texture(128, 32, c => {
  const sheen = c.createLinearGradient(0, 0, 128, 0)
  for (const [x, colour] of [
    [0, '#88685a'], [0.04, '#ffffff'], [0.08, '#c2a396'], [0.14, '#f2dac0'],
    [0.35, '#fffdf5'], [0.83, '#dcbaa5'], [0.93, '#b69183'], [0.96, '#ffffff'], [1, '#957155'],
  ] as const) sheen.addColorStop(x, colour)
  c.fillStyle = sheen
  c.fillRect(0, 0, 128, 32)
  c.fillStyle = '#fff5d732'
  for (let i = 0; i < 128; i += 3) c.fillRect(i, 0, 1, 32)
})

export function satinRibbon(color: T.ColorRepresentation) {
  const band = new T.MeshStandardMaterial({
    color, map: satin, roughness: 0.34, metalness: 0.23, side: T.DoubleSide,
    emissive: color, emissiveMap: satin, emissiveIntensity: 0.12,
  })
  const bow = band.clone()
  bow.vertexColors = true
  return { band, bow }
}

function tiedBow() {
  const back = new T.CatmullRomCurve3([
    new T.Vector3(0.01, 0.084, -0.037),
    new T.Vector3(0.23, 0.234, -0.117),
    new T.Vector3(0.32, 0.141, -0.096),
    new T.Vector3(0.23, 0.043, -0.058),
    new T.Vector3(0.02, 0.026, -0.032),
  ])
  const front = new T.CatmullRomCurve3([
    new T.Vector3(0.01, 0.058, 0.04),
    new T.Vector3(0.218, 0.158, 0.079),
    new T.Vector3(0.315, 0.074, 0.093),
    new T.Vector3(0.216, 0.021, 0.098),
    new T.Vector3(0.02, 0.027, 0.037),
  ])
  // Curve the ribbon across its width as it curls back into the knot.
  const loop = new T.PlaneGeometry(1, 1, 8, 28)
  const { position, uv } = loop.attributes
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i)
    const t = 1 - uv.getY(i)
    const point = back.getPoint(t).lerp(front.getPoint(t), u)
    const arch = 0.025 * Math.sin(pi * u)
    point.x += arch * Math.sin(pi * t)
    point.y += arch * Math.cos(pi * t)
    position.setXYZ(i, point.x, point.y, point.z)
  }
  const tail = new T.PlaneGeometry(1, 1, 8, 12)
  const pos = tail.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const t = 0.5 - pos.getY(i)
    const z = t * (0.274 + Math.abs(x) * 0.148)
    const y = 0.014 + 0.054 * Math.sin(pi * t) + 0.018 * Math.cos(2 * pi * x) * t
    pos.setXYZ(i, x * (0.077 + 0.062 * t) + 0.028 * Math.sin(t * 2 * pi), y, z)
  }
  tail.rotateY(0.72)
  const half = mergeGeometries([loop, tail])
  const strips = mergeGeometries([half, half.clone().scale(-1, 1, 1).rotateY(0.14)])
  strips.computeVertexNormals()
  const knot = new RoundedBoxGeometry(0.116, 0.108, 0.152, 3, 0.042).rotateZ(-0.12).translate(0, 0.054, 0)
  const bow = mergeGeometries([strips.toNonIndexed(), knot])
  // Shade the satin where the upper fold shelters the inside of each loop.
  const points = bow.attributes.position
  const colours = new T.BufferAttribute(new Float32Array(points.count * 3), 3)
  for (let i = 0; i < points.count; i++) {
    const height = T.MathUtils.smoothstep(points.getY(i), 0.02, 0.12)
    const reach = T.MathUtils.smoothstep(points.getZ(i), 0.09, 0.18)
    const shade = 0.56 + 0.56 * Math.max(height, reach)
    colours.setXYZ(i, shade, shade, shade)
  }
  bow.setAttribute('color', colours)
  return bow
}

const bowGeometry = tiedBow()

// Follow the overhanging lip of the lid, with a slight crown down the centre of the ribbon.
function band(p: T.Group, material: T.Material, span: number, h: number, width: number, across: boolean, offset = 0) {
  const edge = span / 2
  const side = [
    [edge + 0.004, 0], [edge + 0.004, h - 0.17], [edge + 0.024, h - 0.106],
    [edge + 0.024, h], [edge + 0.018, h + 0.016], [edge + 0.004, h + 0.022],
  ]
  const path = [...side, ...side.slice().reverse().map(([z, y]) => [-z, y])]
  const segments = 8
  const strip = new T.PlaneGeometry(1, 1, segments, path.length - 1)
  const { position, uv } = strip.attributes
  for (let i = 0; i < position.count; i++) {
    const [z, y] = path[Math.floor(i / (segments + 1))]
    const u = uv.getX(i)
    const bulge = 0.006 * Math.sin(u * pi)
    const top = y > h
    position.setXYZ(i, (u - 0.5) * width, y + (top ? bulge + (across ? 0 : 0.009) : 0),
      z + (top ? 0 : Math.sign(z) * bulge))
  }
  strip.computeVertexNormals()
  if (across) strip.rotateY(pi / 2)
  mesh(p, strip, material, [0, 0, offset])
}

function giftTag({ parcel, height: h, depth: d }: ReturnType<typeof gift>) {
  const card = texture(192, 256, c => {
    c.fillStyle = '#ffe8b7'
    c.fill(new Path2D('M0 49 L49 0 H143 L192 49 V256 H0 Z'))
    c.strokeStyle = '#af6830'
    c.lineWidth = 5
    c.stroke(new Path2D('M10 54 L54 10 H138 L182 54 V246 H10 Z'))
    c.fillStyle = '#9b1622'
    c.font = 'italic bold 88px Georgia, serif'
    c.textAlign = 'center'
    c.fillText('Joy', 96, 159, 155)
    c.fillStyle = '#286547'
    for (const side of [-1, 1]) {
      c.beginPath()
      c.ellipse(96 + side * 25, 202, 25, 10, -side * 0.42, 0, 2 * pi)
      c.fill()
    }
    c.fillStyle = '#c81828'
    c.beginPath()
    c.arc(96, 208, 12, 0, 2 * pi)
    c.fill()
  })
  const tag = group(parcel, [0.115, h - 0.026, d / 2 + 0.04])
  tag.rotation.z = 0.41
  const stock = new T.MeshStandardMaterial({ map: card, alphaTest: 0.5, roughness: 0.8 })
  mesh(tag, new T.PlaneGeometry(0.173, 0.23), stock, [0, -0.082, 0])
  mesh(tag, new T.TorusGeometry(0.013, 0.004, 6, 12), brass, [0, 0, 0.003])
  line(parcel, gold, 0.005, [
    [0, h + 0.064, 0], [0.088, h + 0.038, d * 0.33],
    [0.129, h + 0.025, d / 2 + 0.012], [0.115, h - 0.026, d / 2 + 0.046],
  ])
}

export function gift(
  p: T.Group,
  mat: Finish,
  ribbon: ReturnType<typeof satinRibbon>,
  at: Point,
  w: number,
  h: number,
  angle: number,
  bowZ = 0,
) {
  const base = group(p, at)
  base.rotation.y = angle
  const d = w * 0.82
  const shade = contactShadow(base, [0, 0.012, 0], w, d, 'box')
  const b = group(base)
  wrappedBox(b, mat, [w, h, d], h / 2, 0.02)
  wrappedBox(b, mat, [w + 0.04, 0.125, d + 0.04], h - 0.045, 0.012)
  const width = Math.min(0.147, w * 0.17)
  band(b, ribbon.band, d, h, width, false)
  band(b, ribbon.band, w, h, width, true, bowZ)
  batch(b)
  const bow = mesh(b, bowGeometry, ribbon.bow, [0, h + 0.038, bowZ])
  const scale = Math.min(1.08, w / 0.85)
  // Keep the ribbon tails on the lid when the bow sits forward of the centre.
  bow.scale.set(scale, scale, Math.min(scale, (d / 2 + 0.02 - bowZ) / 0.34))
  return { base, parcel: b, bow, shade, height: h, depth: d }
}

export function presents(p: T.Group, shuffle: RoomShuffle): Toy {
  const red = wrapping('#a11525', '#ffd08a', 'snow')
  const holly = wrapping('#ffe2ae', '#14513c', 'holly')
  const cream = wrapping('#ffe2ae', '#ad2631', 'snow')
  const stars = wrapping('#b8162a', '#ffb65d', 'stars')
  const tartan = wrapping('#176355', '#daaa57', 'tartan')
  const goldRibbon = satinRibbon('#ffbf52')
  const redRibbon = satinRibbon('#ec1933')
  const stack = gift(p, tartan, goldRibbon, [0.61, 0, 1.33], 1.12, 0.72, -0.29)
  // Tie the bow towards the front to clear the lowest branch.
  const top = gift(p, '#c3262e', satinRibbon('#fff2d2'), [0.55, 0.74, 1.33], 0.59, 0.39, 0.16, 0.107)
  // Keep the small parcel on the green box as the pair jumps.
  stack.bow.removeFromParent()
  stack.parcel.attach(top.base)
  const front = gift(p, stars, goldRibbon, [1.13, 0.023, 2.05], 0.92, 0.51, -0.1)
  giftTag(front)
  const gifts = [
    gift(p, red, goldRibbon, [-0.79, 0, 1.07], 1.16, 0.92, 0.22, 0.15),
    gift(p, holly, redRibbon, [-0.21, 0, 1.95], 0.81, 0.66, 0.19),
    { ...stack, bow: top.bow },
    front,
    gift(p, cream, redRibbon, [1.39, 0, 0.93], 0.7, 0.99, 0.29),
  ]
  shuffle.swap('creamGift', gifts[1].base, 'redGift', gifts[3].base)
  return {
    base: group(p, [0.23, -0.31, 1.6]),
    label: 'Make the presents jump',
    width: 3.5, height: 1.76, duration: 2.6,
    pose(t) {
      gifts.forEach(({ parcel, bow, shade }, i) => {
        const time = t - i * 0.115
        const jump = T.MathUtils.clamp((time - 0.07) / 0.28, 0, 1)
        const lift = 4 * jump * (1 - jump)
        const squash = pulse(time, 0, 0.1) + pulse(time, 0.32, 0.11)
        shade.material.opacity = 0.85 - 0.6 * lift
        shade.scale.setScalar(1 + 0.26 * lift)
        parcel.position.y = 0.33 * lift
        parcel.rotation.z = 0.15 * lift * (i % 2 ? -1 : 1)
        parcel.scale.y = 1 - 0.12 * squash
        bow.rotation.y = 0.8 * Math.sin(10 * pi * time) * pulse(time, 0, 0.54)
      })
    },
  }
}
