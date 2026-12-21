import * as T from 'three'
import {
  ball,
  batch,
  box,
  brass,
  cylinder,
  glow,
  group,
  line,
  mesh,
  pi,
  place,
  randomSource,
  shadow,
  texture,
} from './model'
import { candle, candlelight } from './festive'
import { pulse, type Toy } from './toys'

function bookcase(root: T.Group): Toy {
  const p = group(root, [-6.18, 0, -0.58])
  const walnut = '#65301f'
  const oak = '#a35b32'
  shadow(p, [0, 0.02, 0], 2.9, 1.55)
  box(p, '#371b1b', [1.83, 2.78, 0.1], [0, 1.48, -0.34])
  for (const side of [-1, 1]) {
    box(p, walnut, [0.13, 2.8, 0.78], [side * 0.87, 1.47, 0], 0.018)
    box(p, oak, [0.052, 2.7, 0.045], [side * 0.87, 1.5, 0.393], 0.014)
    const door = group(p, [side * 0.4, 0.6, 0.33])
    box(door, walnut, [0.79, 0.86, 0.1], [0, 0, 0], 0.016)
    box(door, oak, [0.67, 0.72, 0.06], [0, 0, 0.05], 0.018)
    box(door, '#7b3922', [0.58, 0.63, 0.06], [0, 0, 0.063], 0.02)
    ball(door, brass, 0.045, [-side * 0.29, 0.18, 0.13])
  }
  for (const y of [0.09, 2.87]) {
    box(p, walnut, [2.02, 0.17, 0.89], [0, y, 0], 0.026)
    box(p, oak, [2.08, 0.053, 0.93], [0, y + 0.067, 0], 0.015)
  }
  const shelves = [1.04, 1.63, 2.22]
  for (const y of shelves) {
    box(p, walnut, [1.65, 0.08, 0.77], [0, y, 0], 0.01)
    box(p, oak, [1.64, 0.024, 0.04], [0, y + 0.02, 0.38])
  }
  batch(p)

  // Each shelf starts two books later, so the wave travels diagonally.
  const diagonals = Array.from({ length: 13 }, () => ({
    books: group(p),
    trim: new T.MeshStandardMaterial({ color: '#dca965', emissive: '#ffb531', emissiveIntensity: 0 }),
  }))
  const rand = randomSource(25)
  const covers = ['#286256', '#883433', '#b47c3f', '#344357', '#633045', '#456658']
  for (const [row, y] of shelves.entries()) {
    for (let i = 0; i < 9; i++) {
      const h = 0.35 + rand() * 0.15
      const { books, trim } = diagonals[i + row * 2]
      const book = group(books, [-0.71 + i * 0.168, y + 0.04, 0.09 + 0.018 * Math.sin(i * 4)])
      if (i === 8) book.rotation.z = -0.15
      const cover = covers[Math.floor(rand() * covers.length)]
      box(book, cover, [0.163, h, 0.42], [0, h / 2, 0], 0.014)
      for (const band of [0.055, h - 0.08])
        box(book, trim, [0.14, 0.014, 0.012], [0, band, 0.211])
    }
  }
  for (const { books } of diagonals) batch(books)
  return {
    base: group(p, [0, 1.05, 0.31]),
    label: 'Make the books dance',
    width: 1.68, height: 1.72, duration: 3.2,
    pose(t) {
      diagonals.forEach(({ books, trim }, i) => {
        const delay = i * 0.022
        const wave = pulse(t, delay, 0.23) + 0.75 * pulse(t, 0.77 - delay, 0.23)
        books.position.z = 0.34 * wave
        books.position.y = 0.018 * wave
        trim.emissiveIntensity = 2.4 * wave
      })
    },
  }
}

function readingLamp(root: T.Group) {
  const p = group(root, [5.55, 0, 0.04])
  shadow(p, [0, 0.02, 0], 1.3, 1.04)
  cylinder(p, brass, 0.29, 0.36, 0.09, [0, 0.05, 0])
  cylinder(p, brass, 0.038, 0.05, 2.79, [0, 1.46, 0])
  for (const y of [0.17, 2.62, 3.65]) ball(p, brass, 0.076, [0, y, 0], [1, 1.5, 1])
  const folds = 36
  const shade = new T.CylinderGeometry(0.34, 0.59, 0.81, folds * 2, 1, true)
  const vertices = shade.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const column = i % (folds * 2 + 1)
    const pleat = column % 2 ? 0.94 : 1
    vertices.setX(i, vertices.getX(i) * pleat)
    vertices.setZ(i, vertices.getZ(i) * pleat)
  }
  const map = texture(64, 128, (c) => {
    const light = c.createLinearGradient(0, 0, 0, 128)
    light.addColorStop(0, '#cf7936')
    light.addColorStop(0.64, '#fff1ab')
    light.addColorStop(1, '#ffc565')
    c.fillStyle = light
    c.fillRect(0, 0, 64, 128)
    c.fillStyle = '#a9491340'
    c.fillRect(0, 0, 32, 128)
  })
  map.wrapS = T.RepeatWrapping
  map.repeat.x = folds
  const linen = new T.MeshBasicMaterial({ map, side: T.DoubleSide })
  mesh(p, shade, linen, [0, 3.2, 0])
  for (const [r, y] of [[0.33, 3.605], [0.576, 2.795]]) {
    mesh(p, new T.TorusGeometry(r, 0.022, 8, 48), brass, [0, y, 0]).rotation.x = pi / 2
  }
  glow(p, [0, 2.95, 0.64], 2.65, '#ffac55', 0.39)
  place(p, new T.PointLight(0xffb863, 4.4, 3.9), [-0.27, 2.72, 0.43])
}

function footstool(root: T.Group) {
  const p = group(root, [4.01, 0, 2.59])
  p.rotation.y = -0.47
  shadow(p, [0, 0.024, 0], 2.02, 1.58)
  for (const x of [-0.47, 0.47]) {
    for (const z of [-0.31, 0.31]) {
      cylinder(p, '#612e1e', 0.077, 0.048, 0.31, [x, 0.16, z])
      cylinder(p, brass, 0.053, 0.05, 0.052, [x, 0.036, z])
    }
  }
  box(p, '#612e1e', [1.19, 0.13, 0.84], [0, 0.29, 0], 0.044)
  box(p, '#851728', [1.32, 0.32, 0.99], [0, 0.47, 0], 0.127)
  box(p, '#c75f40', [1.325, 0.018, 0.995], [0, 0.47, 0], 0.009)
  for (const x of [-0.28, 0.28]) ball(p, '#671926', 0.041, [x, 0.63, 0], [1, 0.37, 1])
}

function armchair(root: T.Group) {
  const p = group(root, [4.68, 0, 0.88])
  p.rotation.y = -0.47
  const velvet = '#851728',
    piping = '#b32d35'
  shadow(p, [0, 0.024, 0], 3.89, 3.22, 0.99)
  for (const x of [-0.8, 0.8])
    for (const z of [-0.65, 0.65]) {
      cylinder(p, '#482119', 0.097, 0.055, 0.4, [x, 0.2, z])
      cylinder(p, brass, 0.064, 0.057, 0.063, [x, 0.043, z])
      shadow(p, [x, 0.021, z], 0.57, 0.49)
    }
  box(p, velvet, [2.05, 0.37, 1.66], [0, 0.45, 0], 0.13)
  box(p, piping, [1.69, 0.32, 1.46], [0, 0.736, 0.133], 0.16)
  box(p, velvet, [1.95, 1.63, 0.52], [0, 1.24, -0.64], 0.25).rotation.x = -0.12
  for (const s of [-1, 1]) {
    box(p, velvet, [0.39, 0.76, 1.62], [s * 0.927, 0.857, 0.042], 0.18)
    const roll = box(p, piping, [0.4, 0.37, 1.69], [s * 0.927, 1.129, 0.056], 0.171)
    ball(roll, brass, 0.025, [0, 0, 1.69 / 2])
    box(p, velvet, [0.388, 0.89, 0.76], [s * 0.882, 1.52, -0.443], 0.19).rotation.x = -0.18
    for (let i = 0; i < 3; i++) ball(p, '#661624', 0.038, [s * (i + 0.5) * 0.233, 1.739, -0.424])
  }
  const cushion = group(p, [0.21, 1.26, -0.056])
  cushion.rotation.set(-0.27, -0.21, -0.24)
  const map = texture(512, 512, (c) => {
    c.fillStyle = '#eac38a'
    c.fillRect(0, 0, 512, 512)
    c.translate(256, 256)
    c.strokeStyle = '#a72223'
    c.lineWidth = 12
    for (let i = 0; i < 8; i++) {
      c.rotate(pi / 4)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, 172)
      for (const y of [63, 100]) {
        c.moveTo(-42, y + 43)
        c.lineTo(0, y)
        c.lineTo(42, y + 43)
      }
      c.stroke()
    }
    c.setLineDash([9, 13])
    c.lineWidth = 5
    c.strokeRect(-188, -188, 376, 376)
  })
  box(cushion, new T.MeshStandardMaterial({ map }), [0.932, 0.902, 0.368], [0, 0, 0], 0.181)
}
function hotChocolate(cup: T.Group): Toy {
  const steam = group(cup, [0, 0.35, 0])
  steam.visible = false
  const mist = texture(64, 128, c => {
    const edges = c.createLinearGradient(0, 0, 64, 0)
    edges.addColorStop(0, '#fff0')
    edges.addColorStop(0.5, '#fff')
    edges.addColorStop(1, '#fff0')
    c.fillStyle = edges
    c.fillRect(0, 0, 64, 128)
    c.globalCompositeOperation = 'destination-in'
    const fade = c.createLinearGradient(0, 0, 0, 128)
    fade.addColorStop(0, '#fff0')
    fade.addColorStop(0.7, '#fff')
    fade.addColorStop(1, '#fff0')
    c.fillStyle = fade
    c.fillRect(0, 0, 64, 128)
  })
  const material = new T.MeshBasicMaterial({
    map: mist, color: '#fff4e2', transparent: true, depthWrite: false,
  })
  const wisps = [-0.08, 0, 0.08].map(x =>
    mesh(steam, new T.PlaneGeometry(1, 1, 1, 24), material, [x, 0, 0]),
  )
  return {
    base: group(cup, [0.04, -0.08, 0]),
    label: 'Make the hot chocolate steam',
    width: 0.57, height: 0.5, duration: 4, narrow: true, castsShadow: false,
    pose(t) {
      steam.visible = t > 0
      material.opacity = 0.64 * T.MathUtils.smoothstep(t, 0, 0.15) * (1 - T.MathUtils.smoothstep(t, 0.7, 1))
      wisps.forEach(({ geometry }, i) => {
        const points = geometry.attributes.position
        const phase = t * 13 + i * 2.1
        const height = (i === 1 ? 0.76 : 0.56) + 0.08 * Math.sin(phase)
        for (let j = 0; j < points.count; j += 2) {
          const y = geometry.attributes.uv.getY(j)
          const x = (0.018 + y * 0.05) * Math.sin(y * 9 - phase)
          const radius = 0.026 + 0.065 * y
          points.setXY(j, x - radius, y * height)
          points.setXY(j + 1, x + radius, y * height)
        }
        points.needsUpdate = true
      })
    },
  }
}
function table(root: T.Group) {
  const p = group(root, [2.982, 0, 1.78])
  const wood = '#753719'
  shadow(p, [0, 0.025, 0], 1.79, 1.52)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * pi) / 3
    const leg = group(p)
    leg.rotation.y = a
    cylinder(leg, wood, 0.066, 0.04, 0.84, [0, 0.413, 0.39]).rotation.x = -0.17
    cylinder(leg, brass, 0.047, 0.042, 0.098, [0, 0.061, 0.45]).rotation.x = -0.17
    shadow(leg, [0, 0.025, 0.45], 0.42, 0.4)
  }
  cylinder(p, wood, 0.65, 0.594, 0.125, [0, 0.85, 0], 48)
  cylinder(p, brass, 0.646, 0.646, 0.025, [0, 0.87, 0], 48)
  cylinder(p, '#9b4d22', 0.648, 0.672, 0.06, [0, 0.931, 0], 48)
  const cup = group(p, [0.19, 0.963, 0.124])
  cylinder(cup, '#186153', 0.163, 0.127, 0.297, [0, 0.148, 0])
  cylinder(cup, '#361611', 0.15, 0.15, 0.008, [0, 0.299, 0])
  mesh(cup, new T.TorusGeometry(0.157, 0.011, 8, 32), brass, [0, 0.298, 0]).rotation.x = pi / 2
  line(cup, '#186153', 0.026, [
    [0.136, 0.241, 0],
    [0.255, 0.251, 0],
    [0.262, 0.136, 0],
    [0.136, 0.06, 0],
  ])
  for (let i = 0; i < 3; i++)
    box(
      cup,
      '#ffeac7',
      [0.09, 0.085, 0.078],
      [Math.cos(i * 2.09) * 0.068, 0.319, Math.sin(i * 2.09) * 0.068],
      0.023,
    ).rotation.y = i
  const wick = candle(p, -0.237, 0.963, -0.069, 0.302, 0.117)
  const lamp = place(p, new T.PointLight(0xffad54, 0.95, 2.25), [-0.237, 1.52, -0.069])
  return { wicks: [wick], lamp, cup }
}
export function furniture(root: T.Group, toys: Toy[]) {
  readingLamp(root)
  footstool(root)
  armchair(root)
  const light = table(root)
  batch(root)
  toys.push(bookcase(root), hotChocolate(light.cup))
  return candlelight(light)
}
