import * as T from 'three'
import { presents } from './presents'
import {
  ball,
  batch,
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
  type Point,
} from './model'
import { light } from './festive'
import { fir } from './fir'
import { treeLightShow } from './treeLights'
import type { RoomShuffle } from './shuffle'
import type { Toy } from './toys'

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
  toys.push(presents(p, shuffle))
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
