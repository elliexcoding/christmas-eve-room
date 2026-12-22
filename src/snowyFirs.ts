import * as T from 'three'
import { cylinder, lit, mesh, pi, randomSource } from './model'

// A bough has a curved snow cap, a shaded lip and a longer fringe of needles.
export function snowyFirs(root: T.Group) {
  const random = randomSource(697)
  const positions: number[] = []
  const colours: number[] = []
  const indices: number[] = []
  const frost = new T.Color('#d8f8ff')
  const blue = new T.Color('#618ada')
  const needles = new T.Color('#07253e')
  const colour = new T.Color()

  function bough(x: number, y: number, z: number, angle: number, reach: number, drop: number,
    width: number, snow: number, twig = false) {
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    const half = 2
    const stride = 2 * half + 1
    const steps = twig ? 3 : 6
    const light = 0.77 + 0.23 * sin
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const radius = reach * t
      const height = y - drop * (t + 0.075 * Math.sin(t * pi))
      const spread = width * (0.06 + 0.94 * Math.sin(t * pi) ** 0.65)
      for (let j = -half; j <= half; j++) {
        const edge = Math.abs(j) / half
        const fringe = Math.abs(j) === half || i === steps
        const offset = (j / half) * spread * (0.85 + random() * 0.32)
        const r = radius + width * random() * (fringe ? 0.43 : 0.15)
        positions.push(
          x + r * sin + offset * cos,
          height + spread * (snow * (1 - edge * edge) - edge * 0.31) - (fringe ? width * random() * 0.49 : 0),
          z + r * cos - offset * sin,
        )
        if (fringe || snow === 0 || (i === steps - 1 && edge >= 0.5)) colour.copy(needles).lerp(blue, random() * 0.094)
        else colour.copy(blue).lerp(frost, (1 - edge) ** 2 * light)
        colour.multiplyScalar((0.23 + 0.89 * t) * (0.81 + random() * 0.37))
        colours.push(colour.r, colour.g, colour.b)
        if (i === 0 || j === -half) continue
        const k = positions.length / 3 - 1
        indices.push(k - stride - 1, k - stride, k, k - stride - 1, k, k - 1)
      }
    }
    // Project small needle clusters beyond the snow line at the tip of each spray.
    const end = positions.length / 3 - 1 - half
    for (let j = -3; j <= 3; j++) {
      const tip = positions.length / 3
      const r = reach * (1.02 + random() * 0.16)
      const shift = j * width * 0.24
      positions.push(x + r * sin + shift * cos, y - drop * (1 + random() * 0.29), z + r * cos - shift * sin)
      colours.push(needles.r, needles.g, needles.b)
      const base = end - stride + Math.floor(j / 2)
      indices.push(base, tip, base + 1)
    }
  }

  function tree(x: number, y: number, z: number, height: number) {
    cylinder(root, lit('#202345'), height * 0.012, height * 0.029, height * 0.88,
      [x, y + height * 0.18, z], 8)
    for (let row = 0; row < 10; row++) {
      const t = row / 10
      const branches = 11 - Math.floor(t * 6)
      const level = y + height * (0.216 + 0.86 * t)
      for (let j = 0; j < branches; j++) {
        const angle = row * 2.4 + (j + random() * 0.3) * 2 * pi / branches
        const length = height * (0.018 + 0.212 * (1 - t)) * (0.76 + random() * 0.34)
        const drop = height * (0.129 - 0.062 * t + random() * 0.063)
        const width = length * 0.325 + height * 0.006
        bough(x, level, z, angle, length, drop, width, 0.3 + random() * 0.16)
        for (const side of [-1, 1]) {
          bough(x + Math.sin(angle) * length * 0.27, level - drop * 0.36,
            z + Math.cos(angle) * length * 0.27, angle + side * 0.49, length * (0.51 + random() * 0.33),
            drop * (0.46 + random() * 0.43), width * 0.63, random() < 0.62 ? 0 : 0.36, true)
        }
      }
    }
  }

  tree(-1.62, -1.58, 0.15, 3.18)
  tree(-0.88, -1.39, -0.15, 2.33)
  tree(-0.39, -1.44, 0.02, 1.45)
  tree(-1.27, -1.66, 0.37, 1.73)
  tree(1.91, -1.38, -0.05, 2.23)
  tree(1.53, -1.58, 0.15, 1.29)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  geometry.setIndex(indices)
  mesh(root, geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), [0, 0, 0])
}
