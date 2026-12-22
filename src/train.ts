import * as T from 'three'
import { ball, batch, box, contactShadow, cylinder, glow, gold, group, lit, mesh, pi, ruby, texture } from './model'
import { star } from './festive'
import { trainRoute } from './trainRoute'
import { pulse, type Toy } from './toys'

const navy = '#192337'
const smooth = T.MathUtils.smoothstep

function wheels(body: T.Group, axles: number[]) {
  for (const x of axles) {
    cylinder(body, navy, 0.107, 0.107, 0.36, [x, 0.107, 0]).rotation.x = pi / 2
    cylinder(body, ruby, 0.078, 0.078, 0.367, [x, 0.107, 0]).rotation.x = pi / 2
    for (const side of [-1, 1]) ball(body, gold, 0.031, [x, 0.107, side * 0.185])
  }
}

function cargo(wagon: T.Group) {
  const parcels = group(wagon)
  for (const [x, h, colour] of [[-0.12, 0.2, ruby], [0.1, 0.26, '#098471']] as const) {
    const y = 0.315 + h / 2
    box(parcels, colour, [0.2, h, 0.236], [x, y, 0], 0.015)
    box(parcels, gold, [0.047, h + 0.01, 0.247], [x, y, 0])
    box(parcels, gold, [0.21, 0.039, 0.247], [x, y, 0])
    for (const side of [-1, 1])
      ball(parcels, gold, 0.038, [x + side * 0.04, y + h / 2 + 0.022, 0], [1.4, 0.78, 1])
  }
  batch(parcels)
  return parcels
}

function railway(base: T.Group, route: T.CatmullRomCurve3) {
  const rails = group(base)
  const finish = new T.MeshBasicMaterial({ color: '#ffcd58' })
  const sleepers = group(rails)
  const left: T.Vector3[] = []
  const right: T.Vector3[] = []
  for (let i = 0; i < 100; i++) {
    const centre = route.getPointAt(i / 100)
    const tangent = route.getTangentAt(i / 100)
    const side = new T.Vector3(-tangent.z, 0, tangent.x).normalize()
    left.push(centre.clone().addScaledVector(side, -0.107))
    right.push(centre.clone().addScaledVector(side, 0.107))
    const tie = box(sleepers, finish, [0.027, 0.018, 0.32], centre.toArray())
    tie.rotation.y = -Math.atan2(tangent.z, tangent.x)
  }
  batch(sleepers)
  for (const points of [left, right]) {
    const curve = new T.CatmullRomCurve3(points, true)
    mesh(rails, new T.TubeGeometry(curve, 240, 0.013, 6, true), finish, [0, 0, 0])
  }
  finish.transparent = true
  finish.depthWrite = false
  return { rails, finish }
}

export function train(root: T.Group, space: T.Group) {
  const base = group(root, [-1.51, 0.02, 2.14])
  base.rotation.y = -0.09
  const toy = group(base)
  const shade = contactShadow(toy, [-0.02, 0, 0], 1.41, 0.41, 'box', 0.8)
  const cab = group(toy, [0.26, 0, 0])
  const wagon = group(toy, [-0.465, 0, 0])
  const red = ruby.clone()
  const green = new T.MeshStandardMaterial({ color: '#17705a', roughness: 0.79 })
  box(wagon, gold, [0.56, 0.047, 0.165], [0.032, 0.137, 0])
  box(wagon, red, [0.51, 0.17, 0.3], [0, 0.229, 0], 0.018)
  box(wagon, green, [0.544, 0.04, 0.334], [0, 0.304, 0], 0.01)
  wheels(wagon, [-0.144, 0.139])
  batch(wagon)
  const baubles = group(wagon)
  for (const [i, colour] of [gold, ruby, gold].entries())
    ball(baubles, colour, 0.09, [-0.162 + i * 0.155, i === 1 ? 0.365 : 0.324, 0])

  box(cab, gold, [0.898, 0.047, 0.165], [0, 0.137, 0])
  box(cab, red, [0.854, 0.096, 0.324], [0.02, 0.188, 0], 0.018)
  box(cab, green, [0.327, 0.343, 0.302], [-0.228, 0.397, 0], 0.014)
  box(cab, gold, [0.202, 0.175, 0.31], [-0.228, 0.422, 0], 0.018)
  box(cab, navy, [0.157, 0.13, 0.318], [-0.228, 0.422, 0], 0.018)
  box(cab, red, [0.408, 0.079, 0.393], [-0.228, 0.58, 0], 0.033)
  cylinder(cab, green, 0.134, 0.134, 0.442, [0.137, 0.34, 0]).rotation.z = pi / 2
  for (const x of [-0.008, 0.336])
    cylinder(cab, gold, 0.14, 0.14, 0.035, [x, 0.34, 0]).rotation.z = pi / 2
  cylinder(cab, navy, 0.069, 0.048, 0.15, [0.24, 0.523, 0])
  cylinder(cab, gold, 0.078, 0.078, 0.035, [0.24, 0.586, 0])
  wheels(cab, [-0.253, -0.005, 0.251])
  batch(cab)
  const sparks = Array.from({ length: 3 }, () => {
    const spark = star(cab, [0.24, 0.6, 0])
    spark.visible = false
    return spark
  })
  function puff(t: number) {
    sparks.forEach((spark, i) => {
      const rise = T.MathUtils.clamp((t - i * 0.2) / 0.55, 0, 1)
      spark.visible = rise > 0 && rise < 1
      spark.position.set(0.24 - 0.54 * rise ** 2, 0.6 + 0.84 * rise, 0)
      spark.rotation.z = rise * pi
      spark.scale.setScalar(0.27 * Math.sin(pi * rise))
    })
  }
  const engine: Toy = {
    base, label: 'Send the toy train puffing along', width: 1.54, height: 0.68, duration: 2.5,
    pose(t) {
      toy.position.x = 0.32 * Math.sin(pi * t) ** 2
      puff(t)
    },
  }

  function gild() {
    engine.label = 'Send the Golden Train around the tree'
    red.copy(gold)
    red.color.set('#fca320')
    red.emissive.set('#753500')
    green.copy(gold)
    green.color.set('#ffdf75')
    green.emissive.set('#945100')
    baubles.visible = false
    cargo(wagon)
    const extra = wagon.clone()
    toy.add(extra)
    const lamp = glow(cab, [0.44, 0.34, 0], 1.15, '#ffbd33')
    ball(cab, lit('#fff7bc'), 0.077, [0.375, 0.34, 0])
    const winter = trainRoute(base, false)
    const orbit = trainRoute(base, true)
    const { rails, finish } = railway(base, winter)
    const glint = texture(64, 64, c => {
      c.fillStyle = '#fff'
      c.fill(new Path2D('M32 0 Q35 29 64 32 Q35 35 32 64 Q29 35 0 32 Q29 29 32 0'))
    })
    const trail = Array.from({ length: 27 }, (_, i) => {
      const spark = glow(base, [0, 0, 0], 0.24)
      if (i % 3 === 0) spark.material.map = glint
      return spark
    })
    return (t: number) => {
      const route = space.visible ? orbit : winter
      const length = route.getLength()
      const moving = smooth(t, 0.1, 0.95)
      const distance = moving * length
      const lift = smooth(distance, 0, 1.6) * smooth(length - distance, 0, 1.6)
      const scale = 1 - 0.24 * smooth(distance, 0, 0.85) * smooth(length - distance, 0, 0.85)
      const light = smooth(t, 0, 0.1) * (1 - smooth(t, 0.91, 1))
      lamp.material.opacity = 0.86 + 2.5 * pulse(t, 0, 0.12)
      lamp.scale.setScalar(1.15 + pulse(t, 0, 0.12))
      puff(t / 0.16)
      shade.visible = distance === 0 || moving === 1
      rails.visible = !space.visible && light > 0
      finish.opacity = 0.8 * light

      function placeCar(car: T.Group, offset: number) {
        const u = T.MathUtils.euclideanModulo(distance - offset * scale, length) / length
        const tangent = route.getTangentAt(u)
        car.position.copy(route.getPointAt(u))
        car.rotation.set(0, -Math.atan2(tangent.z, tangent.x), Math.asin(tangent.y), 'YXZ')
        car.scale.setScalar(scale)
      }
      placeCar(cab, 0)
      placeCar(wagon, 0.725)
      extra.visible = lift > 0
      if (extra.visible) {
        placeCar(extra, 1.3)
        extra.scale.multiplyScalar(lift)
      }
      trail.forEach((spark, i) => {
        const age = (t * 11 + i / trail.length) % 1
        const behind = distance - 1.55 * scale - age * (space.visible ? 2.3 : 1.65)
        spark.visible = behind > 0 && light > 0
        if (!spark.visible) return
        spark.position.copy(route.getPointAt(behind / length))
        spark.position.y += 0.11 + age * (0.15 + 0.3 * Math.sin(i * 5))
        spark.position.x += 0.19 * age * Math.sin(i * 2)
        spark.material.color.set(space.visible && i % 2 ? '#89eaff' : '#ffbf39')
        spark.material.opacity = 2.5 * (1 - age) * light
        const twinkle = Math.sin(pi * age)
        spark.scale.setScalar(i % 3 === 0 ? 0.15 * twinkle : 0.14 + 0.16 * twinkle)
      })
    }
  }

  let ride: ReturnType<typeof gild> | undefined
  const journey = {
    duration: 11,
    pose(t: number) {
      ride ??= gild()
      ride(t)
    },
  }
  return { engine, journey }
}
