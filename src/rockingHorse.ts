import * as T from 'three'
import { ball, batch, box, cylinder, gold, group, line, mesh, pi, relief, ruby, shadow, type Point } from './model'
import type { Toy } from './toys'

const wood = '#ffbf70'
const mane = '#68331e'
const cream = '#fff1c5'
const leather = '#562018'

function rockers(horse: T.Group) {
  const rail = new T.Shape()
  rail.moveTo(-0.96, 0.28)
  rail.quadraticCurveTo(0, -0.05, 0.96, 0.28)
  rail.bezierCurveTo(1.05, 0.38, 1.12, 0.18, 0.96, 0.17)
  rail.quadraticCurveTo(0, -0.16, -0.96, 0.17)
  rail.bezierCurveTo(-1.12, 0.18, -1.05, 0.38, -0.96, 0.28)
  for (const s of [-1, 1]) {
    const z = s * 0.205
    relief(horse, ruby, rail, 0.077, [0, 0, z - 0.039], 0.012)
    line(horse, gold, 0.011, [
      [-0.97, 0.23, z + 0.055], [-0.5, 0.103, z + 0.055], [0, 0.06, z + 0.055],
      [0.5, 0.103, z + 0.055], [0.97, 0.23, z + 0.055],
    ])
    box(horse, mane, [0.17, 0.068, 0.5], [s * 0.5, 0.19, 0], 0.019)
    for (const side of [-1, 1]) {
      const leg = group(horse, [s * 0.5, 0.215, side * 0.14])
      leg.rotation.z = s * 0.3
      cylinder(leg, wood, 0.095, 0.06, 0.48, [0, 0.25, 0])
      cylinder(leg, cream, 0.07, 0.078, 0.13, [0, 0.114, 0])
      box(leg, leather, [0.17, 0.09, 0.15], [-0.01, 0.036, 0], 0.027)
    }
  }
}

function head(horse: T.Group) {
  ball(horse, wood, 0.204, [-0.36, 0.97, 0], [1, 1.82, 0.85]).rotation.z = 0.43
  for (let i = 0; i < 6; i++) {
    ball(horse, mane, 0.084, [-0.37 + i * 0.062, 1.32 - i * 0.087, 0], [1.4, 1, 1.12])
  }
  const face = group(horse, [-0.53, 1.25, 0])
  face.rotation.z = 0.29
  ball(face, wood, 0.213, [0, 0, 0], [1.15, 1, 0.86])
  ball(face, wood, 0.163, [-0.19, -0.061, 0], [1.29, 0.91, 0.89])
  ball(face, cream, 0.14, [-0.332, -0.083, 0], [1, 0.92, 1.01])
  for (const s of [-1, 1]) {
    const ear = group(face, [0.023, 0.2, s * 0.086])
    ear.rotation.z = 0.08
    cylinder(ear, wood, 0.012, 0.088, 0.19, [0, 0.04, 0], 10)
    ball(ear, '#d27052', 0.035, [-0.014, 0.036, s * 0.045], [0.88, 2, 0.55])
    ball(face, leather, 0.046, [-0.057, 0.026, s * 0.181])
    ball(face, cream, 0.015, [-0.07, 0.041, s * 0.223])
    ball(face, leather, 0.018, [-0.397, -0.056, s * 0.119])
    line(face, ruby, 0.019, [
      [-0.276, -0.176, s * 0.09], [-0.26, -0.07, s * 0.155], [-0.22, 0.071, s * 0.077],
    ])
    line(face, ruby, 0.016, [
      [-0.26, -0.068, s * 0.15], [0.036, -0.044, s * 0.193], [0.103, 0.165, s * 0.109],
    ])
    ball(face, gold, 0.035, [0.037, -0.04, s * 0.196])
  }
  ball(face, mane, 0.1, [-0.114, 0.16, 0], [1.25, 0.73, 1.16])
  cylinder(face, mane, 0.027, 0.027, 0.59, [0.11, 0.035, 0]).rotation.x = pi / 2
  ball(face, gold, 0.044, [0.11, 0.035, 0.3])
}

export function rockingHorse(root: T.Group): Toy {
  const base = group(root, [1.5, 0.021, 3.36])
  base.rotation.y = 0.24
  base.scale.setScalar(0.87)
  shadow(base, [0, 0.005, 0], 2.47, 1.21)
  const horse = group(base)
  rockers(horse)
  head(horse)
  ball(horse, wood, 0.29, [0, 0.729, 0], [1.97, 0.9, 0.92])
  for (let i = 0; i < 3; i++) {
    const z = (i - 1) * 0.067
    const tail: Point[] = [[0.42, 0.84, z], [0.64, 0.76, z], [0.74, 0.52, z], [0.87, 0.45 + i * 0.025, z]]
    line(horse, i === 2 ? '#854021' : mane, 0.062, tail)
  }
  for (const [i, mat] of [gold, ruby].entries()) {
    const cloth = new T.CylinderGeometry(0.28, 0.28, 0.5 - i * 0.056, 24, 1, true, -0.1, pi + 0.2)
    cloth.scale(1, 1, 0.99)
    const saddle = mesh(horse, cloth, mat, [0.044, 0.727 + i * 0.018, 0])
    saddle.rotation.z = pi / 2
  }
  box(horse, leather, [0.37, 0.088, 0.35], [0.04, 1.006, 0], 0.041)
  for (const s of [-1, 1]) {
    box(horse, '#075347', [0.43, 0.24, 0.048], [0.043, 0.77, s * 0.255], 0.02)
    box(horse, gold, [0.43, 0.022, 0.05], [0.043, 0.663, s * 0.256])
    box(horse, leather, [0.051, 0.26, 0.034], [0, 0.84, s * 0.286])
    mesh(horse, new T.TorusGeometry(0.063, 0.013, 7, 16), gold, [0, 0.69, s * 0.311])
  }
  batch(horse)
  return {
    base, label: 'Rock the horse', width: 2.15, height: 1.6, duration: 3.2,
    pose(t) {
      const angle = 0.24 * Math.sin(6 * pi * t) * (1 - t) ** 1.5
      // Roll along the rails, using their radius of curvature at the centre.
      const radius = 0.96 ** 2 / 0.33
      horse.rotation.z = angle
      horse.position.x = radius * (Math.sin(angle) - angle)
      horse.position.y = radius * (1 - Math.cos(angle))
    },
  }
}
