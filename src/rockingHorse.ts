import * as T from 'three'
import {
  ball, batch, box, contactShadow, cylinder, gold, group, line, lit, mesh, pi, randomSource, relief, shadow, texture,
  type Finish, type Point,
} from './model'
import type { Toy } from './toys'

const grain = texture(512, 512, (c) => {
  const random = randomSource(1225)
  c.fillStyle = '#ffbb68'
  c.fillRect(0, 0, 512, 512)
  for (let y = -40; y < 552; y += 1 + random() * 5) {
    c.lineWidth = random() * 2.5 + 0.4
    c.strokeStyle = random() < 0.5 ? '#99411721' : '#fff5bd37'
    c.beginPath()
    for (let x = 0; x <= 512; x += 4) {
      const wave = 7 * Math.sin(x / 66 + y / 28) + 3 * Math.cos(x / 35 - y / 14)
      c.lineTo(x, y + wave + 18 * Math.exp(-(((x - 320) / 86) ** 2 + ((y - 250) / 50) ** 2)))
    }
    c.stroke()
  }
})
const maple = new T.MeshStandardMaterial({
  map: grain, roughness: 0.37, emissiveMap: grain, emissive: '#754428',
})
const ivory = new T.MeshStandardMaterial({ color: '#fff2cf', emissive: '#554329', roughness: 0.34 })
const lacquer = new T.MeshStandardMaterial({ color: '#d71929', emissive: '#56060c', roughness: 0.24 })
const chestnut = new T.MeshStandardMaterial({ color: '#83341b', roughness: 0.33 })
const leather = '#491b14'
const pine = new T.MeshStandardMaterial({ color: '#087666', emissive: '#002b23', roughness: 0.74 })

// Each cross-section gives the centre in profile, the radius in profile and the half-depth.
type Section = [x: number, y: number, radius: number, depth: number]

function carve(parent: T.Group, finish: Finish, axis: 'x' | 'y', sections: Section[]) {
  const centres = new T.CatmullRomCurve3(sections.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'catmullrom')
  const radii = new T.CatmullRomCurve3(sections.map(([, , r, d]) => new T.Vector3(r, d, 0)), false, 'catmullrom')
  const steps = (sections.length - 1) * 3
  const rings = centres.getPoints(steps)
  const sizes = radii.getPoints(steps)
  // Start with unit rings. Fit each one to its elliptical section before computing the normals.
  const shape = new T.LatheGeometry(rings.map((_, i) => new T.Vector2(1, i)), 20, pi)
  const { position, uv } = shape.attributes
  for (let i = 0; i < position.count; i++) {
    const j = i % rings.length
    const shift = position.getX(i) * sizes[j].x
    const x = rings[j].x + (axis === 'y' ? shift : 0)
    const y = rings[j].y - (axis === 'x' ? shift : 0)
    const z = position.getZ(i) * sizes[j].y
    position.setXYZ(i, x, y, z)
    uv.setXY(i, 0.5 + x * 0.75, 0.5 + (y - rings[0].y + z * 0.25) * 0.7)
  }
  shape.computeVertexNormals()
  mesh(parent, shape, finish, [0, 0, 0])
}

function rockers(horse: T.Group) {
  const rail = new T.Shape()
  rail.moveTo(-0.96, 0.28)
  rail.quadraticCurveTo(0, -0.05, 0.96, 0.28)
  rail.bezierCurveTo(1.05, 0.38, 1.12, 0.18, 0.96, 0.17)
  rail.quadraticCurveTo(0, -0.16, -0.96, 0.17)
  rail.bezierCurveTo(-1.12, 0.18, -1.05, 0.38, -0.96, 0.28)
  for (const s of [-1, 1]) {
    const z = s * 0.205
    relief(horse, lacquer, rail, 0.078, [0, 0, z - 0.039], 0.012)
    for (const y of [0.022, 0.097]) {
      const stripe: Point[] = []
      for (let i = -8; i <= 8; i++) stripe.push([i * 0.12, y + 0.165 * (i / 8) ** 2, s * 0.257])
      line(horse, gold, 0.006, stripe)
    }
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.2
      const diamond = box(horse, gold, [0.033, 0.033, 0.009], [x, 0.06 + 0.179 * x * x, s * 0.258])
      diamond.rotation.z = pi / 4 + x * 0.35
    }
    box(horse, chestnut, [0.208, 0.066, 0.52], [s * 0.5, 0.192, 0], 0.018)
    for (const side of [-1, 1]) {
      ball(horse, gold, 0.034, [side * 0.994, 0.235, s * 0.258], [1, 1, 0.45])
      const leg = group(horse, [s * 0.5, 0.222, side * 0.15])
      carve(leg, maple, 'y', [
        [0, 0.12, 0.055, 0.054], [-s * 0.045, 0.24, 0.06, 0.055],
        [-s * 0.055, 0.31, 0.081, 0.068], [-s * 0.09, 0.39, 0.094, 0.078],
        [-s * 0.15, 0.51, 0.135, 0.091], [-s * 0.16, 0.6, 0.07, 0.05],
        [-s * 0.16, 0.625, 0, 0],
      ])
      carve(leg, ivory, 'y', [
        [0, 0.061, 0.073, 0.07], [0, 0.11, 0.078, 0.074],
        [-s * 0.022, 0.17, 0.066, 0.062], [-s * 0.039, 0.215, 0.065, 0.062],
        [-s * 0.04, 0.224, 0.055, 0.052],
      ])
      carve(leg, leather, 'y', [
        [-0.01, 0, 0.092, 0.078], [-0.01, 0.024, 0.096, 0.083],
        [0, 0.083, 0.081, 0.077], [0, 0.092, 0.068, 0.065],
      ])
      cylinder(leg, gold, 0.082, 0.084, 0.013, [0, 0.084, 0]).scale.x = 1.04
    }
  }
}

// Taper each carved lock to a swept tip, with a fine ridge along the visible face.
function lock(horse: T.Group, points: Point[], radius: number, finish: Finish = chestnut) {
  const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)))
  const tube = new T.TubeGeometry(path, 20, 1, 12)
  const { position, normal } = tube.attributes
  const ridge: Point[] = []
  for (let i = 0; i <= 20; i++) {
    const t = i / 20
    const centre = path.getPointAt(t)
    const r = radius * Math.sin(pi * t ** 0.7) ** 0.6
    for (let j = 0; j <= tube.parameters.radialSegments; j++) {
      const k = i * (tube.parameters.radialSegments + 1) + j
      position.setXYZ(k, centre.x + r * normal.getX(k), centre.y + r * normal.getY(k), centre.z + r * normal.getZ(k))
    }
    if (i > 1 && i < 19 && i % 2 === 0) ridge.push([centre.x, centre.y, centre.z + r * 0.98])
  }
  tube.computeVertexNormals()
  mesh(horse, tube, finish, [0, 0, 0])
  line(horse, '#c36a34', 0.004, ridge)
}

function hair(horse: T.Group) {
  for (let i = 0; i < 5; i++) {
    const x = -0.24 - i * 0.055
    const y = 1.06 + i * 0.087
    lock(horse, [[x, y, 0], [x + 0.115, y - 0.017, 0.054],
      [x + 0.18, y - 0.128, 0.08], [x + 0.25, y - 0.16, 0.075]], 0.085, leather)
    lock(horse, [[x, y, 0.068], [x + 0.078, y - 0.025, 0.115],
      [x + 0.115, y - 0.13, 0.15], [x + 0.193, y - 0.17, 0.153]], 0.061)
  }
  lock(horse, [[0.43, 0.84, 0], [0.63, 0.8, 0], [0.78, 0.55, 0], [0.98, 0.55, 0]], 0.116, leather)
  lock(horse, [[0.45, 0.85, 0.025], [0.64, 0.844, 0.04], [0.81, 0.66, 0.061], [0.96, 0.66, 0.056]], 0.075)
  lock(horse, [[0.46, 0.84, 0.046], [0.63, 0.775, 0.088], [0.75, 0.54, 0.098], [0.94, 0.49, 0.09]], 0.075)
  lock(horse, [[0.46, 0.82, 0.065], [0.6, 0.72, 0.1], [0.68, 0.48, 0.11], [0.84, 0.4, 0.1]], 0.054, leather)
}

function head(horse: T.Group) {
  carve(horse, maple, 'y', [
    [-0.3, 0.56, 0.06, 0.06], [-0.315, 0.73, 0.245, 0.228],
    [-0.34, 0.91, 0.223, 0.191], [-0.364, 1.117, 0.156, 0.143],
    [-0.424, 1.28, 0.16, 0.147], [-0.48, 1.37, 0.118, 0.1], [-0.5, 1.4, 0, 0],
  ])
  const face = group(horse, [-0.53, 1.25, 0])
  face.rotation.z = 0.38
  carve(face, maple, 'x', [
    [-0.381, -0.066, 0, 0], [-0.306, -0.06, 0.116, 0.113], [-0.212, -0.047, 0.14, 0.13],
    [-0.085, -0.008, 0.187, 0.172], [0.022, 0, 0.207, 0.182],
    [0.146, 0.005, 0.156, 0.147], [0.211, 0, 0.066, 0.074], [0.226, 0, 0, 0],
  ])
  ball(face, ivory, 0.137, [-0.343, -0.068, 0], [1.05, 0.92, 1])
  for (const s of [-1, 1]) {
    const ear = group(face, [0.028 + s * 0.022, 0.144, s * 0.086])
    ear.rotation.x = s * 0.28
    ear.rotation.z = -0.24 - s * 0.13
    carve(ear, maple, 'y', [[0, 0, 0.053, 0.044], [0, 0.077, 0.068, 0.047],
      [-0.01, 0.154, 0.042, 0.031], [-0.033, 0.205, 0, 0]])
    ball(ear, '#c45a42', 0.034, [-0.018, 0.103, s * 0.032], [1, 2.05, 0.42]).rotation.z = 0.2
    ball(face, leather, 0.048, [-0.073, 0.028, s * 0.171], [1, 1.13, 0.48])
    ball(face, '#130f18', 0.038, [-0.078, 0.031, s * 0.182], [1, 1.1, 0.51])
    ball(face, lit('#fff4cf'), 0.012, [-0.092, 0.046, s * 0.2])
    ball(face, leather, 0.021, [-0.401, -0.031, s * 0.117], [1, 0.76, 0.48])
    line(face, leather, 0.006, [
      [-0.467, -0.123, 0], [-0.438, -0.133, s * 0.078], [-0.396, -0.138, s * 0.102], [-0.368, -0.123, s * 0.121],
    ])
    line(face, lacquer, 0.018, [
      [-0.278, -0.183, 0], [-0.272, -0.149, s * 0.092], [-0.265, -0.055, s * 0.134],
      [-0.253, 0.04, s * 0.09], [-0.244, 0.083, 0],
    ])
    line(face, lacquer, 0.016, [
      [-0.266, -0.063, s * 0.134], [-0.125, -0.084, s * 0.151], [0.036, -0.061, s * 0.178],
      [0.063, 0.06, s * 0.17], [0.093, 0.164, s * 0.083],
    ])
    ball(face, gold, 0.034, [0.036, -0.061, s * 0.183], [1, 1, 0.46])
    mesh(face, new T.TorusGeometry(0.036, 0.009, 8, 20), gold, [-0.258, -0.07, s * 0.152])
    line(horse, chestnut, 0.012, [
      [-0.751, 1.073, s * 0.161], [-0.61, 0.918, s * 0.213],
      [-0.365, 0.913, s * 0.239], [-0.134, 1.023, s * 0.156],
    ])
    for (let i = -1; i <= 1; i++) {
      ball(horse, gold, 0.017, [-0.49 + i * 0.058, 0.9 + i * i * 0.004, s * (0.231 + i * 0.007)])
    }
    ball(face, gold, 0.038, [0.113, 0.027, s * 0.297])
  }
  lock(face, [[0.038, 0.166, 0], [-0.074, 0.223, 0], [-0.182, 0.154, 0.042], [-0.261, 0.13, 0.053]], 0.07, leather)
  lock(face, [[0.016, 0.166, 0.06], [-0.071, 0.203, 0.106], [-0.147, 0.128, 0.132], [-0.204, 0.115, 0.119]], 0.048)
  cylinder(face, chestnut, 0.026, 0.026, 0.59, [0.113, 0.027, 0]).rotation.x = pi / 2
}

function saddle(horse: T.Group) {
  const cloth = new T.Shape()
  cloth.moveTo(-0.204, 0.872)
  cloth.lineTo(0.284, 0.872)
  cloth.lineTo(0.284, 0.704)
  cloth.quadraticCurveTo(0.284, 0.642, 0.206, 0.633)
  cloth.lineTo(0.04, 0.585)
  cloth.lineTo(-0.126, 0.633)
  cloth.quadraticCurveTo(-0.204, 0.642, -0.204, 0.704)
  cloth.closePath()
  const pad = new T.CylinderGeometry(0.28, 0.28, 0.5, 32, 1, true, 0, pi)
  mesh(horse, pad, pine, [0.04, 0.729, 0]).rotation.z = pi / 2
  carve(horse, lacquer, 'x', [
    [-0.188, 1.003, 0, 0], [-0.158, 1, 0.075, 0.139], [-0.089, 0.985, 0.057, 0.167],
    [0.063, 0.977, 0.054, 0.188], [0.178, 0.99, 0.065, 0.18], [0.235, 1.009, 0.06, 0.14], [0.27, 1.005, 0, 0],
  ])
  for (const x of [-0.186, 0.266]) {
    const piping: Point[] = []
    for (let i = 0; i <= 16; i++) {
      const angle = (i / 16 - 0.5) * 2
      piping.push([x, 0.729 + 0.282 * Math.cos(angle), 0.282 * Math.sin(angle)])
    }
    line(horse, gold, 0.009, piping)
  }
  for (const s of [-1, 1]) {
    relief(horse, pine, cloth, 0.027, [0, 0, s * 0.257 - 0.0135], 0.008)
    line(horse, gold, 0.009, [
      [-0.186, 0.882, s * 0.24], [-0.186, 0.872, s * 0.28], [-0.18, 0.694, s * 0.28],
      [-0.105, 0.652, s * 0.28],
      [0.04, 0.61, s * 0.28], [0.185, 0.652, s * 0.28], [0.26, 0.694, s * 0.28],
      [0.266, 0.872, s * 0.28], [0.266, 0.882, s * 0.24],
    ])
    line(horse, gold, 0.008, [
      [-0.16, 1, s * 0.143], [-0.086, 0.985, s * 0.168], [0.064, 0.977, s * 0.188],
      [0.178, 0.99, s * 0.18], [0.235, 1.009, s * 0.14],
    ])
    ball(horse, lacquer, 0.119, [0.01, 0.867, s * 0.261], [1.07, 0.96, 0.34])
    box(horse, leather, [0.047, 0.213, 0.019], [0.01, 0.835, s * 0.306], 0.008)
    ball(horse, gold, 0.017, [0.01, 0.908, s * 0.32])
    line(horse, gold, 0.013, [
      [-0.05, 0.638, s * 0.32], [0.01, 0.743, s * 0.32], [0.07, 0.638, s * 0.32],
      [0.055, 0.607, s * 0.32], [-0.035, 0.607, s * 0.32],
    ], true)
    for (const x of [-0.112, 0.181]) {
      for (let i = 0; i < 3; i++) {
        box(horse, ivory, [0.012, 0.088, 0.006], [x, 0.738, s * 0.281]).rotation.z = i * pi / 3
      }
      ball(horse, gold, 0.015, [x, 0.738, s * 0.284])
    }
  }
}

export function rockingHorse(root: T.Group): Toy {
  const base = group(root, [1.5, 0.021, 3.36])
  base.rotation.y = 0.24
  base.scale.setScalar(0.87)
  shadow(base, [0, 0, 0], 2.86, 1.47, 0.84)
  const contacts = [-0.205, 0.205].map(z => contactShadow(base, [0, 0, z], 1.05, 0.165, 'round'))
  const horse = group(base)
  rockers(horse)
  head(horse)
  carve(horse, maple, 'x', [
    [-0.54, 0.746, 0, 0], [-0.463, 0.735, 0.177, 0.18], [-0.299, 0.727, 0.253, 0.24],
    [-0.058, 0.726, 0.259, 0.261], [0.163, 0.733, 0.231, 0.241], [0.348, 0.746, 0.238, 0.231],
    [0.505, 0.749, 0.172, 0.158], [0.574, 0.744, 0, 0],
  ])
  hair(horse)
  saddle(horse)
  batch(horse)
  return {
    base, label: 'Rock the horse', width: 2.15, height: 1.6, duration: 3.2,
    pose(t) {
      const angle = 0.24 * Math.sin(6 * pi * t) * (1 - t) ** 1.5
      // Roll along the rails, using their radius of curvature at the centre.
      const radius = 0.96 ** 2 / 0.33
      for (const contact of contacts) contact.position.x = -radius * angle
      horse.rotation.z = angle
      horse.position.x = radius * (Math.sin(angle) - angle)
      horse.position.y = radius * (1 - Math.cos(angle))
    },
  }
}
