import * as T from 'three'
import {
  ball,
  batch,
  box,
  brass,
  contactShadow,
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
  type Point,
} from './model'
import { candle, candlelight } from './festive'
import { pulse, type Toy } from './toys'

function bookcase(root: T.Group): Toy {
  const p = group(root, [-6.18, 0, -0.58])
  const walnut = '#65301f'
  const oak = '#a35b32'
  contactShadow(p, [0, 0.012, 0], 2.02, 0.91, 'box')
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

function linenShade() {
  const map = texture(1024, 256, (c) => {
    const random = randomSource(1312)
    const light = c.createLinearGradient(0, 0, 0, 256)
    light.addColorStop(0, '#dbad78')
    light.addColorStop(0.18, '#ffe1aa')
    light.addColorStop(0.55, '#fff7d8')
    light.addColorStop(0.86, '#ffe7ab')
    light.addColorStop(1, '#fbd391')
    c.fillStyle = light
    c.fillRect(0, 0, 1024, 256)

    // Darken the edges where the viewer looks through the linen at an angle.
    const sides = c.createLinearGradient(0, 0, 1024, 0)
    for (const x of [0, 0.25, 0.5, 0.75, 1]) {
      sides.addColorStop(x, x === 0.5 ? '#a65b2400' : '#a65b2460')
    }
    c.fillStyle = sides
    c.fillRect(0, 0, 1024, 256)
    for (let i = 0; i < 4600; i++) {
      c.fillStyle = random() < 0.5 ? '#98552714' : '#fffbea35'
      const length = 4 + random() * 64
      c.fillRect(random() * 1088 - 64, random() * 320 - 64, i % 2 ? 1 : length, i % 2 ? length : 1)
    }
    c.fillStyle = '#b46b343d'
    for (const y of [0, 248]) c.fillRect(0, y, 1024, 8)
  })
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide })
}

function lampOak() {
  const grain = texture(64, 256, (c) => {
    const random = randomSource(804)
    const stain = c.createLinearGradient(0, 0, 0, 256)
    stain.addColorStop(0, '#784326')
    stain.addColorStop(0.25, '#b67946')
    stain.addColorStop(1, '#d8a56b')
    c.fillStyle = stain
    c.fillRect(0, 0, 64, 256)
    for (let x = 0; x < 64; x++) {
      c.strokeStyle = random() < 0.5 ? '#58260734' : '#ffcd8529'
      c.beginPath()
      c.moveTo(x, 0)
      c.quadraticCurveTo(x + 4 * random(), 60, x, 256)
      c.stroke()
    }
  })
  return new T.MeshStandardMaterial({ map: grain, roughness: 0.72 })
}

export function readingLamp(root: T.Group) {
  const p = group(root, [5.38, 0, -0.12])
  shadow(p, [0, 0.02, 0], 1.3, 1.04)
  const oak = lampOak()
  const stand = group(p)
  stand.rotation.y = -0.43
  for (let i = 0; i < 3; i++) {
    const joint = group(stand, [0, 2.64, 0])
    joint.rotation.y = pi + i * 2 * pi / 3
    const leg = group(joint, [0, 0, 0.061])
    leg.rotation.x = -0.185
    cylinder(leg, oak, 0.048, 0.035, 2.64, [0, -1.32, 0])
    cylinder(leg, brass, 0.036, 0.035, 0.06, [0, -2.65, 0])
  }
  const bronze = new T.MeshStandardMaterial({ color: '#9c652e', metalness: 0.68, roughness: 0.39 })
  cylinder(p, bronze, 0.119, 0.119, 0.085, [0, 2.646, 0])
  cylinder(p, bronze, 0.065, 0.078, 0.16, [0, 2.768, 0])
  cylinder(stand, '#795135', 0.005, 0.005, 0.375, [0.298, 2.626, 0.12], 8)
  cylinder(stand, brass, 0.016, 0.016, 0.029, [0.298, 2.443, 0.12])
  ball(stand, oak, 0.033, [0.298, 2.396, 0.12], [1, 1.38, 1])

  const bottom = 2.795
  const top = 3.49
  const shade = new T.CylinderGeometry(0.555, 0.605, top - bottom, 80, 1, true)
  const linen = linenShade()
  mesh(stand, shade, linen, [0, (top + bottom) / 2, 0]).rotation.y = pi
  const binding = new T.MeshBasicMaterial({ color: '#e4b477' })
  for (const [r, y] of [[0.555, top], [0.605, bottom]]) {
    mesh(p, new T.TorusGeometry(r, 0.009, 8, 80), binding, [0, y, 0]).rotation.x = pi / 2
  }
  const halo = glow(p, [0, 2.95, 0.64], 2.65, '#ffac55', 0.39)
  const lamp = place(p, new T.PointLight(0xffb863, 4.4, 3.9), [-0.1, 2.72, 0.59])
  batch(p)
  const intensity = lamp.intensity
  const opacity = halo.material.opacity
  const moonlit = new T.Color('#5868a0')
  const rim = binding.color.clone()
  const white = new T.Color()
  return {
    base: group(p, [0, 2.32, 0.08]),
    label: 'Floor lamp', width: 1.36, height: 1.22,
    setBrightness(level: number) {
      linen.color.lerpColors(moonlit, white, level)
      binding.color.copy(linen.color).multiply(rim)
      halo.material.opacity = opacity * level
      lamp.intensity = intensity * level
    },
  }
}

function footstool(root: T.Group) {
  const p = group(root, [4.01, 0, 2.59])
  p.rotation.y = -0.47
  contactShadow(p, [0, 0.02, 0], 1.38, 1.04, 'box', 0.57)
  for (const x of [-0.47, 0.47]) {
    for (const z of [-0.31, 0.31]) {
      cylinder(p, '#612e1e', 0.077, 0.048, 0.31, [x, 0.16, z])
      contactShadow(p, [x, 0.02, z], 0.23, 0.22, 'round')
      cylinder(p, brass, 0.053, 0.05, 0.052, [x, 0.036, z])
    }
  }
  box(p, '#612e1e', [1.19, 0.13, 0.84], [0, 0.29, 0], 0.044)
  box(p, '#851728', [1.32, 0.32, 0.99], [0, 0.47, 0], 0.127)
  box(p, '#c75f40', [1.325, 0.018, 0.995], [0, 0.47, 0], 0.009)
  for (const x of [-0.28, 0.28]) ball(p, '#671926', 0.041, [x, 0.63, 0], [1, 0.37, 1])
}

function chairBack(chair: T.Group, velvet: T.MeshStandardMaterial, trim: string) {
  const back = group(chair, [0, 1.24, -0.64])
  back.rotation.x = -0.12
  box(back, velvet, [1.95, 1.61, 0.38], [0, 0, -0.07], 0.19)

  const buttons = [-0.46, 0, 0.46]
  const row = 0.505
  // Pull the padding in at each button and gather it along two diagonal folds.
  function padding(x: number, y: number) {
    const edge = (1 - (x / 0.85) ** 4) * (1 - ((y - 0.2) / 0.61) ** 4)
    let depth = 0.325 * Math.max(0, edge) ** 0.38
    let shade = 1
    for (const centre of buttons) {
      const dx = x - centre
      const dy = y - row
      const distanceSq = dx * dx + dy * dy
      const tuck = Math.exp(-distanceSq / 0.008)
      const crease = Math.abs(dx) - 0.86 * Math.abs(dy)
      const fold = Math.exp(-distanceSq / 0.029 - crease * crease / 0.00065)
      depth -= 0.071 * tuck + 0.015 * fold
      shade -= 0.5 * tuck + 0.14 * fold
    }
    return { height: y - 0.068 * (x / 0.85) ** 4, depth, shade }
  }

  const panel = new T.PlaneGeometry(1.7, 1.22, 96, 72)
  const { position } = panel.attributes
  const colours = new T.BufferAttribute(new Float32Array(position.count * 3), 3)
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i) + 0.2
    const { height, depth, shade } = padding(x, y)
    position.setXYZ(i, x, height, depth)
    colours.setXYZ(i, shade, shade, shade)
  }
  panel.setAttribute('color', colours)
  panel.computeVertexNormals()
  const fabric = velvet.clone()
  fabric.vertexColors = true
  mesh(back, panel, fabric, [0, 0, 0])
  for (const x of buttons) {
    const { height, depth } = padding(x, row)
    ball(back, velvet, 0.035, [x, height, depth + 0.022], [1, 1, 0.49])
  }
  const seam: Point[] = []
  for (let i = -8; i <= 8; i++) {
    const x = i * 0.1
    const { height, depth } = padding(x, 0.793)
    seam.push([x, height, depth])
  }
  line(back, trim, 0.01, seam)
}

function chairArms(chair: T.Group, velvet: T.MeshStandardMaterial, trim: string) {
  const roll = new T.LatheGeometry([
    new T.Vector2(0, -0.69), new T.Vector2(0.18, -0.62), new T.Vector2(0.2, -0.32),
    new T.Vector2(0.192, 0.26), new T.Vector2(0.207, 0.68), new T.Vector2(0.208, 0.812),
    new T.Vector2(0.197, 0.865), new T.Vector2(0.167, 0.895), new T.Vector2(0.11, 0.912),
    new T.Vector2(0, 0.918),
  ], 32)
  roll.rotateX(pi / 2)
  const wing = new T.CapsuleGeometry(0.182, 0.6, 8, 28, 16)
  const { position } = wing.attributes
  for (let i = 0; i < position.count; i++) {
    const sweep = Math.max(0, 0.24 - position.getY(i)) ** 2
    const z = position.getZ(i)
    position.setZ(i, z * 1.84 + sweep * (0.65 + 3 * z))
  }
  wing.computeVertexNormals()
  for (const s of [-1, 1]) {
    const x = s * 0.929
    box(chair, velvet, [0.345, 0.76, 1.6], [x, 0.803, 0.042], 0.124)
    mesh(chair, wing, velvet, [s * 0.885, 1.515, -0.482])
    mesh(chair, roll, velvet, [x, 1.124, 0])
    ball(chair, brass, 0.025, [x, 1.124, 0.918], [1, 1, 0.6])
    mesh(chair, new T.TorusGeometry(0.168, 0.011, 7, 32), trim, [x, 1.124, 0.895])
    for (const side of [-1, 1]) {
      line(chair, trim, 0.009, [
        [x + side * 0.111, 0.494, 0.815], [x + side * 0.118, 0.72, 0.822],
        [x + side * 0.118, 0.915, 0.822], [x + side * 0.14, 1.002, 0.848],
      ])
    }
  }
}

function armchair(root: T.Group) {
  const p = group(root, [4.68, 0, 0.88])
  p.rotation.y = -0.47
  const nap = texture(256, 256, (c) => {
    const random = randomSource(2412)
    c.fillStyle = '#ad2035'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 16000; i++) {
      c.fillStyle = random() < 0.5 ? '#60062020' : '#ff946614'
      c.fillRect(random() * 256, random() * 256, 1, 2)
    }
  })
  const velvet = new T.MeshStandardMaterial({ map: nap, roughness: 0.86 })
  const trim = '#c84946'
  contactShadow(p, [0, 0.02, 0], 2.15, 1.81, 'box', 0.69)
  for (const x of [-0.8, 0.8])
    for (const z of [-0.65, 0.65]) {
      cylinder(p, '#482119', 0.097, 0.055, 0.4, [x, 0.2, z])
      cylinder(p, brass, 0.064, 0.057, 0.063, [x, 0.043, z])
      contactShadow(p, [x, 0.02, z], 0.29, 0.26, 'round')
    }
  box(p, velvet, [2.05, 0.37, 1.66], [0, 0.45, 0], 0.13)
  box(p, velvet, [1.61, 0.307, 1.46], [0, 0.74, 0.133], 0.114)
  for (const y of [0.644, 0.836]) {
    line(p, trim, 0.01, [
      [-0.768, y, 0.724], [-0.734, y, 0.819], [-0.65, y, 0.85],
      [0, y, 0.85], [0.65, y, 0.85], [0.734, y, 0.819], [0.768, y, 0.724],
    ])
  }
  chairBack(p, velvet, trim)
  chairArms(p, velvet, trim)
  snowflakeCushion(p)
}

function snowflakeCushion(chair: T.Group) {
  const cushion = group(chair, [0.235, 1.244, -0.043])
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
  const panel = new T.PlaneGeometry(2, 2, 32, 32)
  const { position } = panel.attributes
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i)
    const v = position.getY(i)
    const loft = Math.sqrt((1 - Math.abs(u) ** 3) * (1 - Math.abs(v) ** 3))
    position.setXYZ(i, u * (0.47 - 0.042 * v ** 2), v * (0.45 - 0.042 * u ** 2), 0.193 * loft)
  }
  panel.computeVertexNormals()
  mesh(cushion, panel, new T.MeshStandardMaterial({ map }), [0, 0, 0])
  mesh(cushion, panel, '#eac38a', [0, 0, 0]).rotation.y = pi
  const seam: Point[] = []
  const { widthSegments: width, heightSegments: height } = panel.parameters
  const stride = width + 1
  for (const [start, step] of [[0, 1], [width, stride], [position.count - 1, -1], [height * stride, -stride]]) {
    for (let i = 0; i < width; i += 4) {
      const index = start + i * step
      seam.push([position.getX(index), position.getY(index), 0])
    }
  }
  line(cushion, '#b35738', 0.011, seam, true)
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
  shadow(p, [0, 0.02, 0], 2.45, 2.18, 0.74)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * pi) / 3
    const leg = group(p)
    leg.rotation.y = a
    cylinder(leg, wood, 0.066, 0.04, 0.84, [0, 0.413, 0.39]).rotation.x = -0.17
    cylinder(leg, brass, 0.047, 0.042, 0.098, [0, 0.061, 0.45]).rotation.x = -0.17
    contactShadow(leg, [0, 0.02, 0.46], 0.23, 0.22, 'round')
  }
  cylinder(p, wood, 0.65, 0.594, 0.125, [0, 0.85, 0], 48)
  cylinder(p, brass, 0.646, 0.646, 0.025, [0, 0.87, 0], 48)
  cylinder(p, '#9b4d22', 0.648, 0.672, 0.06, [0, 0.931, 0], 48)
  const cup = group(p, [0.19, 0.963, 0.124])
  contactShadow(cup, [0, 0.002, 0], 0.294, 0.29, 'round', 0.75)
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
  contactShadow(p, [-0.237, 0.965, -0.069], 0.34, 0.34, 'round', 0.66)
  const wick = candle(p, -0.237, 0.963, -0.069, 0.302, 0.117)
  const lamp = place(p, new T.PointLight(0xffad54, 0.95, 2.25), [-0.237, 1.52, -0.069])
  return { wicks: [wick], lamp, cup }
}
export function furniture(root: T.Group, toys: Toy[]) {
  footstool(root)
  armchair(root)
  const light = table(root)
  batch(root)
  toys.push(bookcase(root), hotChocolate(light.cup))
  return candlelight(light)
}
