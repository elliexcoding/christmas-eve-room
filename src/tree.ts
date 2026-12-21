import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  ball,
  batch,
  box,
  brass,
  cylinder,
  gold,
  group,
  line,
  lit,
  mesh,
  pi,
  place,
  randomSource,
  ruby,
  shadow,
  texture,
  type Finish,
  type Point,
} from './model'
import { light, star } from './festive'
import { treeLightShow } from './treeLights'
import type { RoomShuffle } from './shuffle'
import { pulse, type Toy } from './toys'

// Each skirt curves down into a ring of overlapping branch tips.
function branches(p: T.Group, y: number, r: number, h: number, index: number) {
  const geo = new T.CylinderGeometry(0.045, r, h, 96, 12, true)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      t = 0.5 - pos.getY(i) / h
    const a = Math.atan2(z, x) + index * 1.72
    const lobe = Math.cos(a * (16 - index)) * 0.5 + 0.5
    const edge = t ** 3
    const scale = 0.84 + 0.16 * t + (0.13 * lobe - 0.065 + 0.03 * Math.cos(a * 7)) * edge
    pos.setXYZ(i, x * scale, pos.getY(i) + edge * (0.16 - 0.29 * lobe) * Math.sqrt(r), z * scale)
  }
  geo.computeVertexNormals()
  const mat = new T.MeshStandardMaterial({
    color: ['#07503b', '#0b583e', '#116341'][index % 3],
    side: T.DoubleSide,
  })
  mesh(p, geo, mat, [0, y + h / 2, 0])
  cylinder(p, '#063124', r * 0.98, 0.02, 0.175, [0, y - 0.047, 0], 48)
}
function wrapping(bg: string, fg: string) {
  const map = texture(256, 256, (c) => {
    c.fillStyle = bg
    c.fillRect(0, 0, 256, 256)
    c.strokeStyle = fg
    c.lineWidth = 2.6
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        c.save()
        c.translate(((i + 0.5) * 256) / 6, ((j + 0.5) * 256) / 6)
        for (let k = 0; k < 6; k++) {
          c.rotate(pi / 3)
          c.beginPath()
          c.moveTo(0, 0)
          c.lineTo(0, 13)
          c.moveTo(-4, 10)
          c.lineTo(0, 6)
          c.lineTo(4, 10)
          c.stroke()
        }
        c.restore()
      }
  })
  return new T.MeshStandardMaterial({ map })
}

export function paperRibbon({ color }: T.MeshStandardMaterial) {
  const band = new T.MeshStandardMaterial({ color, roughness: 0.68 })
  const bow = band.clone()
  bow.side = T.DoubleSide
  bow.vertexColors = true
  return { band, bow }
}

function paperBow() {
  // The two edges spread apart and twist as the strip curls back into the knot.
  const back = new T.CatmullRomCurve3([
    new T.Vector3(0.02, 0.075, -0.04),
    new T.Vector3(0.25, 0.205, -0.09),
    new T.Vector3(0.3, 0.1, -0.065),
    new T.Vector3(0.21, 0.025, -0.055),
    new T.Vector3(0.02, 0.025, -0.04),
  ])
  const front = new T.CatmullRomCurve3([
    new T.Vector3(0.02, 0.06, 0.045),
    new T.Vector3(0.23, 0.125, 0.063),
    new T.Vector3(0.29, 0.075, 0.085),
    new T.Vector3(0.2, 0.018, 0.09),
    new T.Vector3(0.02, 0.025, 0.05),
  ])
  const segments = 24
  const loop = new T.PlaneGeometry(1, 1, 1, segments)
  for (let i = 0; i <= segments; i++) {
    loop.attributes.position.setXYZ(2 * i, ...back.getPoint(i / segments).toArray())
    loop.attributes.position.setXYZ(2 * i + 1, ...front.getPoint(i / segments).toArray())
  }

  // Arch the tail above the lid and cut a V into its end.
  const tail = new T.PlaneGeometry(1, 1, 2, 8)
  const pos = tail.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const t = 0.5 - pos.getY(i)
    const z = t * (x === 0 ? 0.26 : 0.33)
    const y = 0.004 + 0.026 * Math.sin(pi * z / 0.33)
    pos.setXYZ(i, x * (0.08 + 0.055 * t), y, z)
  }
  tail.rotateY(0.68)
  const half = mergeGeometries([loop, tail])
  const strips = mergeGeometries([half, half.clone().scale(-1, 1, 1)])
  strips.computeVertexNormals()
  const knot = new RoundedBoxGeometry(0.12, 0.1, 0.16, 2, 0.018).translate(0, 0.041, 0)
  const bow = mergeGeometries([strips.toNonIndexed(), knot])
  // Shade the paper where the upper fold shelters the inside of each loop.
  const points = bow.attributes.position
  const colours = new T.BufferAttribute(new Float32Array(points.count * 3), 3)
  for (let i = 0; i < points.count; i++) {
    const height = T.MathUtils.smoothstep(points.getY(i), 0.02, 0.12)
    const reach = T.MathUtils.smoothstep(points.getZ(i), 0.09, 0.18)
    const shade = 0.48 + 0.52 * Math.max(height, reach)
    colours.setXYZ(i, shade, shade, shade)
  }
  bow.setAttribute('color', colours)
  return bow
}

const bowGeometry = paperBow()

export function gift(
  p: T.Group,
  mat: Finish,
  ribbon: ReturnType<typeof paperRibbon>,
  at: Point,
  w: number,
  h: number,
  angle: number,
  bowZ = 0,
) {
  const base = group(p, at)
  base.rotation.y = angle
  const d = w * 0.82
  shadow(base, [0, 0.012, 0], w * 1.9, d * 1.92)
  const b = group(base)
  box(b, mat, [w, h, d], [0, h / 2, 0], 0.026)
  box(b, mat, [w + 0.04, 0.125, d + 0.04], [0, h - 0.045, 0], 0.014)
  box(b, ribbon.band, [0.135, h + 0.035, d + 0.052], [0, h / 2 + 0.008, 0], 0.009)
  box(b, ribbon.band, [w + 0.052, h + 0.044, 0.131], [0, h / 2 + 0.009, bowZ], 0.009)
  batch(b)
  const bow = mesh(b, bowGeometry, ribbon.bow, [0, h + 0.031, bowZ])
  bow.scale.setScalar(Math.min(1, w / 0.8))
  return { base, parcel: b, bow }
}

function presents(p: T.Group, ivory: T.MeshStandardMaterial, shuffle: RoomShuffle): Toy {
  const red = wrapping('#9e1824', '#ffbe72')
  const paper = wrapping('#f6d298', '#a54825')
  const goldRibbon = paperRibbon(gold)
  const redRibbon = paperRibbon(ruby)
  const stack = gift(p, '#1e6556', goldRibbon, [0.61, 0, 1.33], 1.12, 0.72, -0.29)
  // Tie the bow towards the front to clear the lowest branch.
  const top = gift(p, '#c3262e', paperRibbon(ivory), [0.55, 0.74, 1.33], 0.59, 0.39, 0.16, 0.135)
  // Keep the small parcel on the green box as the pair jumps.
  stack.bow.removeFromParent()
  stack.parcel.attach(top.base)
  const gifts = [
    gift(p, red, goldRibbon, [-0.79, 0, 1.07], 1.16, 0.92, 0.22),
    gift(p, paper, redRibbon, [-0.21, 0, 1.95], 0.81, 0.66, 0.19),
    { ...stack, bow: top.bow },
    gift(p, '#bd162c', goldRibbon, [1.13, 0.023, 2.05], 0.92, 0.51, -0.1),
    gift(p, paper, redRibbon, [1.39, 0, 0.93], 0.7, 0.99, 0.29),
  ]
  shuffle.swap('creamGift', gifts[1].base, 'redGift', gifts[3].base)
  return {
    base: group(p, [0.23, -0.31, 1.6]),
    label: 'Make the presents jump',
    width: 3.5, height: 1.76, duration: 2.6,
    pose(t) {
      gifts.forEach(({ parcel, bow }, i) => {
        const time = t - i * 0.115
        const jump = T.MathUtils.clamp((time - 0.07) / 0.28, 0, 1)
        const lift = 4 * jump * (1 - jump)
        const squash = pulse(time, 0, 0.1) + pulse(time, 0.32, 0.11)
        parcel.position.y = 0.33 * lift
        parcel.rotation.z = 0.15 * lift * (i % 2 ? -1 : 1)
        parcel.scale.y = 1 - 0.12 * squash
        bow.rotation.y = 0.8 * Math.sin(10 * pi * time) * pulse(time, 0, 0.54)
      })
    },
  }
}
function cane(p: T.Group, at: Point, angle: number) {
  const b = group(p, at)
  b.rotation.z = angle
  const path: Point[] = [
    [0, -0.23, 0],
    [0, 0.04, 0],
    [0.018, 0.167, 0],
    [0.104, 0.194, 0],
    [0.154, 0.125, 0],
  ]
  line(b, '#fff3ce', 0.034, path)
  const curve = new T.CatmullRomCurve3(path.map((q) => new T.Vector3(...q)))
  for (let i = 0; i < 8; i++) {
    const a = curve.getPointAt(i / 8),
      v = curve.getTangentAt(i / 8)
    const band = cylinder(b, ruby, 0.035, 0.035, 0.038, a.toArray(), 10)
    band.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v)
  }
}
export function tree(root: T.Group, space: T.Group, toys: Toy[], shuffle: RoomShuffle) {
  const p = group(root, [-3.94, 0, 0.19])
  const planets = group(space, p.position.toArray())
  const ornaments = group(root, p.position.toArray())
  const pair: T.Group[] = []
  const colours = ['#67e9ff', '#ec9dff', '#8f98ff', '#64ffcb'].map(
    (color) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3 }),
  )
  const rnd = randomSource(25)
  const rows = []
  cylinder(p, '#4d291c', 0.16, 0.24, 1.67, [0, 0.84, 0])
  shadow(p, [0, 0.017, 0], 5.3, 4.1, 1)
  const ivory = new T.MeshStandardMaterial({ color: '#fff2d2', metalness: 0.2, roughness: 0.28 })
  for (let i = 0; i < 7; i++) {
    // A separate material per row keeps the room's other lights warm.
    const bulb = lit('#fff8bc').clone()
    const halos: T.SpriteMaterial[] = []
    rows.push({ bulb, halos })
    const r = 1.68 - i * 0.214,
      y = 0.71 + i * 0.558,
      h = i === 6 ? 0.72 : 1.53 - i * 0.102
    branches(p, y, r, h, i)
    const cord: Point[] = []
    for (let j = 0; j < 81; j++) {
      const a = (pi * 2 * j) / 80,
        dy = 0.16 + 0.12 * Math.sin(4 * a + i * 2.6)
      const radius = r * (1 - dy / h) + 0.062
      const pt: Point = [Math.sin(a) * radius, y + dy, Math.cos(a) * radius]
      cord.push(pt)
      if (j % (i < 3 ? 2 : 4) === 0 && Math.cos(a) > -0.55) {
        halos.push(light(p, pt, 0.033 + rnd() * 0.012, bulb).material)
      }
    }
    line(p, '#b47826', 0.011, cord)
    const n = Math.round(r * 5.7)
    for (let j = 0; j < n; j++) {
      const a = -1.45 + ((j + rnd() * 0.5) * 3.3) / n
      const dy = 0.185 + rnd() * 0.163
      const radius = r * (1 - dy / h) + 0.134
      const at: Point = [Math.sin(a) * radius, y + dy, Math.cos(a) * radius]
      if (j % 4 === 1 && i < 5) {
        cane(p, at, rnd() - 0.5)
        continue
      }
      const size = 0.095 + rnd() * 0.06
      const finish = [ruby, gold, ivory, ruby, gold][(j + i * 2) % 5]
      // These two branches have no planet overlay in the space theme.
      if (j === 2 && (i === 1 || i === 3)) {
        const bauble = group(ornaments, at)
        ball(bauble, finish, size, [0, 0, 0])
        cylinder(bauble, brass, 0.034, 0.04, 0.05, [0, size, 0], 10)
        pair.push(bauble)
        continue
      }
      ball(p, finish, size, at)
      if ((j + i) % 2 === 0) {
        const planet = group(planets, at)
        planet.rotation.z = i % 2 ? 0.38 : -0.39
        ball(planet, colours[(i + Math.floor(j / 2)) % colours.length], size * 1.06, [0, 0, 0])
        mesh(planet, new T.TorusGeometry(size * 1.56, 0.015, 8, 36), lit('#ffdd87'), [0, 0, 0])
          .rotation.x = 1.23
      }
      cylinder(p, brass, 0.034, 0.04, 0.05, [at[0], at[1] + size, at[2]], 10)
    }
  }
  const topper = star(p, [0, 5.01, 0])
  place(p, new T.PointLight(0xffab43, 3.55, 4.4), [0.29, 2.02, 1.82])
  place(p, new T.PointLight(0xffba51, 1.76, 2.75), [0, 4.92, 0.48])
  batch(p)
  batch(planets)
  shuffle.swap('gold', pair[0], 'ruby', pair[1])
  toys.push(presents(p, ivory, shuffle))
  toys.push({
    base: group(topper, [0, -0.43, 0]),
    label: 'Select the tree star three times for a light show',
    width: 0.86, height: 0.86, clicks: 3, castsShadow: false,
    ...treeLightShow(rows),
  })

  const halos = rows.flatMap(row => row.halos)
  return (t: number) => {
    halos.forEach((halo, i) => {
      const speed = 1.2 + (i % 5) * 0.17
      halo.opacity = 0.74 + 0.18 * Math.sin(t * speed + i * 2.4)
    })
  }
}
