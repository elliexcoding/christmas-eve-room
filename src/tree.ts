import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  ball,
  batch,
  box,
  brass,
  contactShadow,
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
import { light } from './festive'
import { fir } from './fir'
import { treeLightShow } from './treeLights'
import type { RoomShuffle } from './shuffle'
import { pulse, type Toy } from './toys'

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
  const shade = contactShadow(base, [0, 0.012, 0], w, d, 'box')
  const b = group(base)
  box(b, mat, [w, h, d], [0, h / 2, 0], 0.026)
  box(b, mat, [w + 0.04, 0.125, d + 0.04], [0, h - 0.045, 0], 0.014)
  box(b, ribbon.band, [0.135, h + 0.035, d + 0.052], [0, h / 2 + 0.008, 0], 0.009)
  box(b, ribbon.band, [w + 0.052, h + 0.044, 0.131], [0, h / 2 + 0.009, bowZ], 0.009)
  batch(b)
  const bow = mesh(b, bowGeometry, ribbon.bow, [0, h + 0.031, bowZ])
  bow.scale.setScalar(Math.min(1, w / 0.8))
  return { base, parcel: b, bow, shade }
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

// The camera looks towards the centre of the room from the right of the tree.
const facing = 0.32

function paintedGlass(base: string, pattern: string) {
  const map = texture(512, 256, c => {
    c.fillStyle = base
    c.fillRect(0, 0, 512, 256)
    c.fillStyle = pattern
    c.strokeStyle = pattern
    c.lineWidth = 3
    for (const y of [82, 90, 166, 174]) c.fillRect(0, y, 512, 2)
    for (let x = 0; x <= 512; x += 64) {
      c.save()
      c.translate(x, 128)
      if (x % 128 === 0) {
        for (let i = 0; i < 6; i++) {
          c.rotate(pi / 3)
          c.beginPath()
          c.moveTo(0, 0)
          c.lineTo(0, 30)
          c.moveTo(-8, 22)
          c.lineTo(0, 15)
          c.lineTo(8, 22)
          c.stroke()
        }
      } else {
        c.rotate(pi / 4)
        c.fillRect(-6, -6, 12, 12)
      }
      c.restore()
    }
  })
  return new T.MeshStandardMaterial({ map, metalness: 0.24, roughness: 0.16, envMapIntensity: 0.36 })
}

function bauble(p: T.Group, finish: T.Material, size: number, angle: number) {
  ball(p, finish, size, [0, 0, 0]).rotation.y = facing
  cylinder(p, brass, 0.031, 0.044, 0.047, [0, size, 0], 12)
  mesh(p, new T.TorusGeometry(0.028, 0.006, 5, 14), gold, [0, size + 0.04, 0])
  line(p, brass, 0.005, [
    [0, size + 0.066, 0],
    [-Math.sin(angle) * 0.13, size + 0.11, -Math.cos(angle) * 0.13],
    [-Math.sin(angle) * 0.28, size + 0.13, -Math.cos(angle) * 0.28],
  ])
}

function glint(halo: HTMLCanvasElement) {
  return texture(128, 128, c => {
    c.drawImage(halo, 0, 0)
    const shine = c.createRadialGradient(64, 64, 6, 64, 64, 39)
    shine.addColorStop(0, '#fff')
    shine.addColorStop(1, '#ffffff00')
    c.fillStyle = shine
    c.fill(new Path2D('M64 25 C65 61 67 63 98 64 C67 65 65 67 64 103 C63 67 61 65 30 64 C61 63 63 61 64 25'))
  })
}

function treeStar(p: T.Group, envMap: T.Texture | null) {
  const topper = group(p, [0, 5.075, 0.038])
  topper.rotation.y = facing - 0.14
  const metal = new T.MeshStandardMaterial({
    color: '#ffcf70', metalness: 0.78, roughness: 0.22, envMap, envMapIntensity: 0.64,
  })

  // Two pressed halves meet at a narrow rolled edge. Each fold has its own normal.
  const vertices: number[] = []
  const centres: number[] = []
  function corner(i: number, scale: number, depth: number): Point {
    const angle = pi / 2 + i * pi / 5
    const radius = (i % 2 ? 0.155 : 0.34) * scale
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, depth]
  }
  for (let i = 0; i < 10; i++) {
    const j = (i + 1) % 10
    for (const side of [1, -1]) {
      const a = side === 1 ? i : j
      const b = side === 1 ? j : i
      const left = corner(a, 0.91, side * 0.009)
      const right = corner(b, 0.91, side * 0.009)
      const rimA = corner(a, 0.965, side * 0.013)
      const rimB = corner(b, 0.965, side * 0.013)
      const edge = corner(a, 1, 0)
      centres.push(vertices.length / 3)
      vertices.push(0, 0, side * 0.13, ...left, ...right)
      vertices.push(...left, ...rimA, ...right, ...rimA, ...rimB, ...right)
      vertices.push(...rimA, ...edge, ...rimB, ...edge, ...corner(b, 1, 0), ...rimB)
    }
  }
  const shell = new T.BufferGeometry()
  shell.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  shell.computeVertexNormals()
  // Soften the crown where the folds meet, keeping the outer creases sharp.
  const normals = shell.attributes.normal
  for (const i of centres) normals.setZ(i, normals.getZ(i) * 1.42)
  shell.normalizeNormals()
  mesh(topper, shell, metal, [0, 0, 0])

  // The wire socket widens around the tip of the fir.
  cylinder(topper, brass, 0.018, 0.024, 0.09, [0, -0.164, -0.02])
  const coil: Point[] = []
  for (let i = 0; i <= 60; i++) {
    const t = i / 60
    const radius = 0.025 + 0.053 * t
    const angle = t * 10 * pi
    coil.push([radius * Math.cos(angle), -0.193 - 0.21 * t, radius * Math.sin(angle) - 0.02 - 0.018 * t])
  }
  line(topper, brass, 0.009, coil)
  return topper
}

export function tree(
  root: T.Group,
  space: T.Group,
  toys: Toy[],
  shuffle: RoomShuffle,
  environment: T.Texture | null,
) {
  const p = group(root, [-3.94, 0, 0.19])
  const planets = group(space, p.position.toArray())
  const ornaments = group(root, p.position.toArray())
  const pair: T.Group[] = []
  const colours = ['#67e9ff', '#ec9dff', '#8f98ff', '#64ffcb'].map(
    (color) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3 }),
  )
  const glass = [paintedGlass('#c20b29', '#ffe596'), gold, paintedGlass('#fff0c9', '#ba2630'), ruby, gold]
  const rnd = randomSource(25)
  const rows = []
  let sparkle: T.Texture | undefined
  fir(p)
  cylinder(p, '#4d291c', 0.16, 0.24, 1.67, [0, 0.84, 0])
  shadow(p, [0, 0.017, 0], 5.3, 4.1, 1)
  const ivory = new T.MeshStandardMaterial({ color: '#fff2d2', metalness: 0.2, roughness: 0.28 })
  for (let i = 0; i < 7; i++) {
    // A separate material per row keeps the room's other lights warm.
    const bulb = lit('#fff8bc').clone()
    const halos: T.SpriteMaterial[] = []
    rows.push({ bulb, halos })
    const r = 1.68 - i * 0.214,
      y = 0.71 + i * 0.558
    const cord: Point[] = []
    for (let j = 0; j < 81; j++) {
      const a = (pi * 2 * j) / 80,
        dy = 0.16 + 0.12 * Math.sin(4 * a + i * 2.6)
      const radius = r - dy * 0.38 - (i === 0 ? 0.23 : 0.015)
      const pt: Point = [Math.sin(a) * radius, y + dy, Math.cos(a) * radius]
      cord.push(pt)
      if (j < 80 && j % (i < 4 ? 2 : 4) === 0 && Math.cos(a) > -0.55) {
        const halo = light(p, pt, 0.024 + rnd() * 0.013, bulb)
        if ((j + i * 3) % 13 === 0 && halo.material.map?.image instanceof HTMLCanvasElement) {
          sparkle ??= glint(halo.material.map.image)
          halo.material.map = sparkle
          halo.scale.multiplyScalar(1.12)
        }
        halos.push(halo.material)
      }
    }
    line(p, '#96622b', 0.007, cord)
    for (let j = 0; j < r * 6; j++) {
      const a = facing + (j / (r * 6) - 0.5) * 2.85
      const dy = 0.29 + rnd() * 0.24
      const radius = r - dy * 0.38 - rnd() * 0.065
      const at: Point = [Math.sin(a) * radius, y + dy, Math.cos(a) * radius]
      ball(p, bulb, 0.012 + rnd() * 0.011, at)
    }
    if (i === 0) continue
    const n = Math.round(r * 5.7)
    for (let j = 0; j < n; j++) {
      const a = facing + 1.12 * Math.asin(2 * (j + 0.39 + rnd() * 0.22) / n - 1)
      // Leave the elf's face clear between the two right-hand baubles.
      const lift = i === 3 && j === 4 ? 0.13 : 0
      const dy = 0.253 + rnd() * 0.21 + lift
      const radius = r - dy * 0.38 + 0.032
      const at: Point = [Math.sin(a) * radius, y + dy, Math.cos(a) * radius]
      if (j === (i % 2 ? 1 : n - 2) && i < 5) {
        cane(p, at, rnd() - 0.5)
        continue
      }
      const size = 0.099 + rnd() * 0.052
      const movable = j === 2 && (i === 1 || i === 3)
      const ornament = group(movable ? ornaments : p, at)
      bauble(ornament, glass[(j + i * 2) % 5], size, a)
      if (movable) {
        pair.push(ornament)
        continue
      }
      if ((j + i) % 2 === 0) {
        const planet = group(planets, at)
        planet.rotation.z = i % 2 ? 0.38 : -0.39
        ball(planet, colours[(i + Math.floor(j / 2)) % colours.length], size * 1.06, [0, 0, 0])
        mesh(planet, new T.TorusGeometry(size * 1.56, 0.015, 8, 36), lit('#ffdd87'), [0, 0, 0])
          .rotation.x = 1.23
      }
    }
  }
  const topper = treeStar(p, environment)
  place(p, new T.PointLight(0xffbd73, 3.1, 4.4), [0.29, 2.08, 2.51])
  place(p, new T.PointLight(0xffcc72, 1.52, 2.75), [0, 4.92, 0.82])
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
