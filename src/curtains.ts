import * as T from 'three'
import { ball, box, brass, contactShadow, cylinder, gold, group, line, mesh, pi, type Point, randomSource, texture } from './model'

const pleats = 4
const heading = 2.23
const topInner = 0.915
const topOuter = 2.125
const hemInner = 1.295
const hemOuter = 2.36
const panelZ = 0.61
const drop = heading + 3.17
const tieX = 2.25
const tieY = -1.05
const gather = (heading - tieY) / drop

function velvet() {
  const map = texture(256, 1024, (c) => {
    const random = randomSource(114)
    c.fillStyle = '#b71936'
    c.fillRect(0, 0, 256, 1024)
    for (let i = 0; i < 38000; i++) {
      c.fillStyle = random() < 0.5 ? '#49082036' : '#ffad8b24'
      c.fillRect(random() * 256, random() * 1024, 1, 1 + random() * 3)
    }
    // Turned edges and a narrow line of stitching along the hems.
    c.strokeStyle = '#680f29'
    c.lineWidth = 2
    c.strokeRect(6, 24, 244, 978)
    c.strokeStyle = '#ee8568'
    c.lineWidth = 1
    c.setLineDash([2, 2])
    c.strokeRect(4, 22, 248, 982)
  })
  return new T.MeshStandardMaterial({
    map, roughness: 0.8, vertexColors: true, side: T.DoubleSide,
  })
}

function panel(side: number) {
  const cloth = new T.PlaneGeometry(1, 1, pleats * 16, 60)
  const { position, uv } = cloth.attributes
  const shade = new T.BufferAttribute(new Float32Array(position.count * 3), 3)
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i)
    const t = 1 - uv.getY(i)
    const above = t < gather
    const distance = above ? 1 - t / gather : (t - gather) / (1 - gather)
    // The inner edge sweeps out to the cord, then falls in a loose skirt.
    const spread = 1 - (1 - distance) ** (above ? 1.55 : 2)
    const inner = T.MathUtils.lerp(tieX - 0.145, above ? topInner : hemInner, spread)
    const outer = T.MathUtils.lerp(tieX + 0.145, above ? topOuter : hemOuter, distance)
    const x = T.MathUtils.lerp(inner, outer, u)
    const drift = Math.sin(pi * u) * Math.sin(pi * distance) * Math.sin(9 * u + 4 * t + side)
    const phase = 2 * pi * pleats * u + drift
    const fold = Math.cos(phase)
    const depth = (0.054 + 0.064 * spread) * (0.8 + 0.2 * T.MathUtils.smoothstep(t, 0, 0.12))
    const z = panelZ + depth * (0.82 * fold + 0.18 * Math.sin(phase * 2))
      + 0.09 * Math.sin(pi * distance)
    const y = heading - drop * t + 0.045 * fold * t ** 12
    position.setXYZ(i, side * x, y, z)
    // Darken the recesses that receive less light between neighbouring folds.
    const light = (0.46 + 0.68 * Math.sqrt((fold + 1) / 2)) * (0.8 + 0.2 * Math.min(1, distance * 5))
    shade.setXYZ(i, light, light, light)
  }
  cloth.setAttribute('color', shade)
  cloth.computeVertexNormals()
  return cloth
}

function tieback(p: T.Group, side: number) {
  const tie = group(p, [side * tieX, tieY, panelZ])
  // Wind two strands around the gathered cloth.
  for (const sign of [-1, 1]) {
    const path = Array.from({ length: 96 }, (_, i) => {
      const a = 2 * pi * i / 96
      const twist = sign * 0.021 * Math.cos(15 * a)
      return new T.Vector3(
        (0.193 + twist) * Math.cos(a),
        sign * 0.021 * Math.sin(15 * a) - 0.046 * Math.sin(a) + 0.035 * side * Math.cos(a),
        (0.137 + twist) * Math.sin(a),
      )
    })
    const cord = new T.CatmullRomCurve3(path, true)
    mesh(tie, new T.TubeGeometry(cord, 96, 0.025, 6, true), sign > 0 ? gold : brass, [0, 0, 0])
  }
  line(tie, gold, 0.018, [[0.087, -0.04, 0.119], [0.14, -0.08, 0.172], [0.15, -0.17, 0.187]])
  const tassel = group(tie, [0.15, -0.17, 0.187])
  ball(tassel, gold, 0.057, [0, 0, 0], [1, 1.22, 1])
  cylinder(tassel, brass, 0.039, 0.05, 0.034, [0, -0.067, 0])
  cylinder(tassel, '#cc791f', 0.039, 0.078, 0.193, [0, -0.179, 0])
  for (let j = 0; j < 18; j++) {
    const a = 2 * pi * j / 18
    const at: Point = [0.059 * Math.cos(a), -0.18 + 0.008 * Math.cos(5 * a), 0.059 * Math.sin(a)]
    const strand = cylinder(tassel, j % 2 ? brass : gold, 0.008, 0.012, 0.2, at, 5)
    strand.rotation.set(-0.21 * Math.sin(a), 0, 0.21 * Math.cos(a))
  }
}

export function curtains(p: T.Group) {
  const fabric = velvet()
  const leftHem: Point = [-(hemInner + hemOuter) / 2, 0.012 - p.position.y, panelZ]
  contactShadow(p, leftHem, hemOuter - hemInner, 0.4, 'box', 0.72)
  // The velvet hangs behind a shallow walnut pelmet that hides the track.
  box(p, '#53281d', [4.56, 0.065, 0.84], [0, heading + 0.04, 0.38], 0.012)
  box(p, '#824328', [4.6, 0.137, 0.09], [0, heading, 0.8], 0.016)
  box(p, brass, [4.56, 0.014, 0.012], [0, heading - 0.041, 0.845], 0.005)
  for (const side of [-1, 1]) {
    mesh(p, panel(side), fabric, [0, 0, 0])
    tieback(p, side)
  }
}
