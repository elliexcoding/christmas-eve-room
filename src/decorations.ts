import * as T from 'three'
import { ball, batch, box, cylinder, glow, gold, group, line, lit, pi, relief, ruby, shadow } from './model'
import { star } from './festive'
import type { RoomShuffle } from './shuffle'
import type { Toy } from './toys'
import { rockingHorse } from './rockingHorse'
import { storybook } from './storybook'
import { snowboard } from './snowboard'

const cream = '#fff0ce'
const pine = '#17705a'
const navy = '#192337'
const biscuit = '#be642e'

function teddy(root: T.Group): Toy {
  const bear = group(root, [4.22, 0.89, 0.95])
  bear.rotation.y = -0.32
  const fur = '#cf803d'
  const patch = '#ffcc83'
  const head = new T.Group()
  head.position.y = 0.618
  head.rotation.z = 0.13
  shadow(bear, [0, 0.012, 0.1], 1, 0.86)
  ball(bear, fur, 0.234, [0, 0.245, 0], [1, 1.15, 0.91])
  ball(bear, patch, 0.16, [0, 0.247, 0.127], [0.96, 1.04, 0.62])
  ball(head, fur, 0.27, [0, 0, 0], [1, 0.93, 0.91])
  for (const s of [-1, 1]) {
    ball(bear, fur, 0.126, [s * 0.163, 0.123, 0.197], [1, 1.08, 1.06])
    ball(bear, patch, 0.087, [s * 0.163, 0.123, 0.302], [1, 1.13, 0.36])
    ball(head, fur, 0.107, [s * 0.205, 0.18, -0.019])
    ball(head, patch, 0.066, [s * 0.205, 0.18, 0.062], [1, 1, 0.5])
    ball(head, navy, 0.025, [s * 0.103, 0.032, 0.225])
    ball(head, lit(cream), 0.007, [s * 0.103 - 0.007, 0.041, 0.246])
    line(head, navy, 0.006, [
      [0, -0.05, 0.314],
      [0, -0.084, 0.308],
      [s * 0.039, -0.083, 0.298],
      [s * 0.055, -0.067, 0.298],
    ])
  }
  ball(head, patch, 0.114, [0, -0.064, 0.227], [1.08, 0.85, 0.74])
  ball(head, navy, 0.045, [0, -0.034, 0.31], [1, 0.74, 0.45])
  cylinder(bear, pine, 0.212, 0.225, 0.094, [0, 0.424, 0])
  cylinder(bear, cream, 0.225, 0.227, 0.016, [0, 0.393, 0])
  const scarf = group(bear, [0.12, 0.401, 0.184])
  scarf.rotation.z = 0.26
  box(scarf, pine, [0.107, 0.24, 0.04], [0, -0.1, 0], 0.01)
  for (const y of [-0.19, -0.15]) box(scarf, cream, [0.109, 0.018, 0.045], [0, y, 0])
  ball(bear, fur, 0.1, [-0.232, 0.288, 0.055], [1, 1.55, 1]).rotation.z = -0.48
  batch(bear)
  batch(head)
  bear.add(head)
  const paw = group(bear, [0.168, 0.411, 0.055])
  paw.rotation.z = 0.48
  ball(paw, fur, 0.1, [0, -0.139, 0], [1, 1.55, 1])
  return {
    base: bear, label: 'Wave to the teddy bear', width: 0.78, height: 0.96, duration: 1.9,
    pose(t) {
      const lift = T.MathUtils.smoothstep(Math.min(t, 1 - t), 0, 0.24)
      head.rotation.z = 0.13 + lift * (0.28 + 0.08 * Math.sin(4 * pi * t))
      paw.rotation.z = 0.48 + lift * (1.63 + 0.4 * Math.sin(8 * pi * t))
    },
  }
}

function gingerbread(root: T.Group): Toy {
  const base = group(root, [3.46, 1.38, -1.01])
  base.rotation.y = -0.12
  shadow(base, [0, 0.005, 0], 1.15, 0.69)
  const house = group(base)
  const gable = new T.Shape()
  gable.moveTo(-0.35, 0)
  gable.lineTo(0.35, 0)
  gable.lineTo(0.35, 0.38)
  gable.lineTo(0, 0.68)
  gable.lineTo(-0.35, 0.38)
  gable.closePath()
  relief(house, biscuit, gable, 0.388, [0, 0.01, -0.194], 0.008)
  box(house, cream, [0.81, 0.05, 0.5], [0, 0.025, 0], 0.025)
  box(house, biscuit, [0.11, 0.26, 0.12], [0.207, 0.591, -0.059])
  box(house, cream, [0.14, 0.05, 0.146], [0.207, 0.717, -0.059], 0.02)
  box(house, cream, [0.182, 0.268, 0.025], [0, 0.165, 0.206], 0.012)
  box(house, ruby, [0.137, 0.237, 0.03], [0, 0.152, 0.216], 0.012)
  ball(house, gold, 0.018, [0.041, 0.145, 0.239])
  for (const s of [-1, 1]) {
    const roof = group(house, [0.197 * s, 0.535, 0])
    roof.rotation.z = -s * 0.7
    box(roof, biscuit, [0.57, 0.06, 0.488], [0, 0, 0], 0.016)
    box(roof, cream, [0.574, 0.05, 0.51], [0, 0.042, 0], 0.024)
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.09 * s
      ball(roof, cream, 0.046, [x, 0.026, 0.243])
      ball(roof, i % 2 ? ruby : pine, 0.025, [x, 0.03, 0.277])
      ball(house, cream, 0.035, [s * 0.344, 0.066 + 0.059 * i, 0.198])
    }
    const x = 0.211 * s
    box(house, lit('#ffc455'), [0.133, 0.15, 0.023], [x, 0.214, 0.207])
    box(house, cream, [0.016, 0.15, 0.025], [x, 0.214, 0.215])
    box(house, cream, [0.133, 0.016, 0.025], [x, 0.214, 0.215])
    box(house, cream, [0.172, 0.024, 0.044], [x, 0.14, 0.218], 0.01)
  }
  ball(house, cream, 0.091, [0, 0.45, 0.2], [1, 1, 0.23])
  ball(house, pine, 0.07, [0, 0.45, 0.22], [1, 1, 0.28])
  ball(house, ruby, 0.036, [0, 0.45, 0.24])
  batch(house)
  const windows = [-0.211, 0.211].map(x => glow(house, [x, 0.214, 0.25], 0.7, '#ffbd42', 0))
  return {
    base, label: 'Rock the gingerbread house', width: 0.95, height: 0.78, duration: 2.1,
    pose(t) {
      const angle = 0.2 * Math.sin(5 * pi * t) * (1 - t)
      house.rotation.z = angle
      house.position.y = 0.405 * Math.abs(Math.sin(angle))
      for (const pane of windows) pane.material.opacity = 5 * Math.abs(angle)
    },
  }
}

function nutcracker(root: T.Group): Toy {
  const guard = group(root, [1.92, 0.345, 0.76])
  guard.rotation.y = -0.13
  const wood = '#ffcb91'
  shadow(guard, [0, 0.006, 0], 0.87, 0.81)
  cylinder(guard, pine, 0.24, 0.25, 0.071, [0, 0.037, 0])
  cylinder(guard, gold, 0.25, 0.25, 0.019, [0, 0.053, 0])
  cylinder(guard, ruby, 0.149, 0.155, 0.386, [0, 0.625, 0])
  cylinder(guard, navy, 0.158, 0.159, 0.056, [0, 0.49, 0])
  box(guard, gold, [0.082, 0.061, 0.02], [0, 0.49, 0.155])
  cylinder(guard, wood, 0.164, 0.16, 0.287, [0, 0.922, 0])
  cylinder(guard, navy, 0.185, 0.17, 0.24, [0, 1.18, 0])
  for (const y of [1.066, 1.294]) cylinder(guard, gold, 0.19, 0.19, 0.03, [0, y, 0])
  ball(guard, gold, 0.049, [0, 1.34, 0])
  ball(guard, gold, 0.063, [0, 1.18, 0.174], [1, 1.2, 0.36])
  ball(guard, ruby, 0.033, [0, 1.18, 0.198])
  for (const y of [0.57, 0.644, 0.718]) box(guard, gold, [0.208, 0.02, 0.03], [0, y, 0.132])
  for (const s of [-1, 1]) {
    const leg = s * 0.077
    cylinder(guard, cream, 0.066, 0.066, 0.18, [leg, 0.364, 0])
    cylinder(guard, navy, 0.065, 0.061, 0.208, [leg, 0.201, 0])
    cylinder(guard, gold, 0.069, 0.069, 0.027, [leg, 0.299, 0])
    box(guard, navy, [0.127, 0.102, 0.224], [leg, 0.121, 0.046], 0.035)
    ball(guard, cream, 0.068, [s * 0.148, 0.901, -0.032], [1, 2.13, 1])
    ball(guard, navy, 0.022, [s * 0.063, 0.972, 0.151], [0.82, 1.31, 0.52])
    ball(guard, ruby, 0.029, [s * 0.107, 0.915, 0.123], [1, 1, 0.45])
    ball(guard, navy, 0.04, [s * 0.062, 0.88, 0.158], [1.64, 0.54, 0.47]).rotation.z = s * 0.27
  }
  box(guard, wood, [0.049, 0.083, 0.054], [0, 0.93, 0.173], 0.009)
  box(guard, navy, [0.138, 0.067, 0.022], [0, 0.819, 0.159])
  for (let i = -2; i <= 2; i++) box(guard, cream, [0.021, 0.046, 0.02], [i * 0.025, 0.819, 0.168])
  batch(guard)
  const arms = [-1, 1].map(side => {
    const arm = group(guard, [side * 0.202, 0.758, 0])
    cylinder(arm, ruby, 0.059, 0.052, 0.31, [0, -0.141, 0])
    cylinder(arm, gold, 0.07, 0.076, 0.057, [0, 0, 0])
    cylinder(arm, navy, 0.058, 0.06, 0.069, [0, -0.268, 0])
    ball(arm, wood, 0.052, [0, -0.328, 0])
    return { arm, side }
  })
  return {
    base: guard, label: 'Make the nutcracker march', width: 0.63, height: 1.4, duration: 2.4,
    pose(t) {
      const beat = Math.sin(6 * pi * t) * T.MathUtils.smoothstep(1 - t, 0, 0.25)
      for (const { arm, side } of arms) {
        const swing = side * beat
        arm.rotation.x = -1.25 * swing
        arm.rotation.z = side * (0.24 * Math.abs(swing) + 0.72 * Math.max(0, swing))
      }
    },
  }
}

function train(root: T.Group): Toy {
  const base = group(root, [-1.51, 0.02, 2.14])
  base.rotation.y = -0.09
  const toy = group(base)
  shadow(toy, [0, 0.006, 0], 2.09, 0.63)
  box(toy, gold, [1.42, 0.047, 0.165], [0, 0.137, 0])
  box(toy, ruby, [0.51, 0.17, 0.3], [-0.465, 0.229, 0], 0.018)
  box(toy, pine, [0.544, 0.04, 0.334], [-0.465, 0.304, 0], 0.01)
  for (const [i, colour] of [gold, ruby, gold].entries())
    ball(toy, colour, 0.09, [-0.627 + i * 0.155, i === 1 ? 0.365 : 0.324, 0])
  box(toy, ruby, [0.854, 0.096, 0.324], [0.28, 0.188, 0], 0.018)
  box(toy, pine, [0.327, 0.343, 0.302], [0.032, 0.397, 0], 0.014)
  box(toy, gold, [0.202, 0.175, 0.31], [0.032, 0.422, 0], 0.018)
  box(toy, navy, [0.157, 0.13, 0.318], [0.032, 0.422, 0], 0.018)
  box(toy, ruby, [0.408, 0.079, 0.393], [0.032, 0.58, 0], 0.033)
  cylinder(toy, pine, 0.134, 0.134, 0.442, [0.397, 0.34, 0]).rotation.z = pi / 2
  for (const x of [0.252, 0.596])
    cylinder(toy, gold, 0.14, 0.14, 0.035, [x, 0.34, 0]).rotation.z = pi / 2
  cylinder(toy, navy, 0.069, 0.048, 0.15, [0.5, 0.523, 0])
  cylinder(toy, gold, 0.078, 0.078, 0.035, [0.5, 0.586, 0])
  for (const x of [-0.609, -0.326, 0.007, 0.255, 0.511]) {
    cylinder(toy, navy, 0.107, 0.107, 0.36, [x, 0.107, 0]).rotation.x = pi / 2
    cylinder(toy, ruby, 0.078, 0.078, 0.367, [x, 0.107, 0]).rotation.x = pi / 2
    ball(toy, gold, 0.031, [x, 0.107, 0.185])
  }
  batch(toy)
  const sparks = Array.from({ length: 3 }, () => {
    const spark = star(toy, [0.5, 0.6, 0])
    batch(spark)
    spark.visible = false
    return spark
  })
  return {
    base, label: 'Send the toy train puffing along', width: 1.54, height: 0.68, duration: 2.5,
    pose(t) {
      toy.position.x = 0.32 * Math.sin(pi * t) ** 2
      sparks.forEach((spark, i) => {
        const rise = T.MathUtils.clamp((t - i * 0.2) / 0.55, 0, 1)
        spark.visible = rise > 0 && rise < 1
        spark.position.set(0.5 - 0.54 * rise ** 2, 0.6 + 0.84 * rise, 0)
        spark.rotation.z = rise * pi
        spark.scale.setScalar(0.27 * Math.sin(pi * rise))
      })
    },
  }
}

export function decorations(root: T.Group, toys: Toy[], shuffle: RoomShuffle) {
  snowboard(root)
  batch(root)
  const book = storybook(root)
  const engine = train(root)
  const horse = rockingHorse(root)
  const soldier = nutcracker(root)
  const bear = teddy(root)
  toys.push(book, engine, horse, soldier, gingerbread(root), bear)
  shuffle.add('book', book.cover, [3.05, 0, 0], 0.48)
  shuffle.add('horse', horse.base, [-2.76, 0, 0])
  shuffle.add('train', engine.base, [1.95, 0, 0])
  shuffle.add('guard', soldier.base, [-3.24, 0, 0])
  shuffle.add('teddy', bear.base, [-0.2, -0.26, 1.38])
}
