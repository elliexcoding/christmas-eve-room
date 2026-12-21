import * as T from 'three'
import { light } from './festive'
import { drift, footprints, snowfield } from './snowfield'
import {
  ball, batch, box, cylinder, glow, group, line, lit, mesh, pi, randomSource, shadow, texture,
  type Point,
} from './model'

function winterSky() {
  const random = randomSource(24)
  return texture(2048, 768, c => {
    const sky = c.createLinearGradient(0, 0, 0, 720)
    sky.addColorStop(0, '#080e37')
    sky.addColorStop(0.36, '#1f3880')
    sky.addColorStop(0.67, '#647fca')
    sky.addColorStop(0.89, '#ffc8bd')
    c.fillStyle = sky
    c.fillRect(0, 0, 2048, 768)
    for (let i = 0; i < 310; i++) {
      const x = random() * 2048, y = random() * 510, r = random() * 1.9 + 0.45
      c.fillStyle = i % 4 ? '#fff8da' : '#c2e3ff'
      c.beginPath()
      c.arc(x, y, r, 0, pi * 2)
      c.fill()
      if (i % 13 === 0) {
        c.fillRect(x - 0.8, y - 4 * r, 1.6, 8 * r)
        c.fillRect(x - 3 * r, y - 0.8, 6 * r, 1.6)
      }
    }
    for (let i = 0; i < 13; i++) {
      const x = i * 195 - 140, y = 355 + random() * 147
      c.fillStyle = '#7089ce'
      c.beginPath()
      c.moveTo(x - 345, 632)
      c.lineTo(x, y)
      c.lineTo(x + 343, 632)
      c.fill()
      c.fillStyle = '#b9cbf3'
      c.beginPath()
      c.moveTo(x - 98, y + (632 - y) * 98 / 345)
      c.lineTo(x, y)
      c.lineTo(x + 93, y + (632 - y) * 93 / 343)
      c.lineTo(x + 26, y + 31)
      c.lineTo(x + 6, y + 52)
      c.lineTo(x - 27, y + 30)
      c.fill()
    }
    for (const [i, colour] of ['#526eb1', '#345490', '#233e71'].entries()) {
      c.fillStyle = colour
      for (let x = 0; x < 2090; x += 8 + random() * 17) {
        const base = 567 + i * 63 + 32 * Math.sin(x / 97 + i * 2)
        const height = 45 + random() * 129
        c.fillRect(x - 18, base, 39, 768 - base)
        for (let j = 0; j < 4; j++) {
          const top = base - height + j * height * 0.2
          const w = height * (0.09 + j * 0.04)
          c.beginPath()
          c.moveTo(x, top)
          c.lineTo(x + w, top + height * 0.48)
          c.lineTo(x - w, top + height * 0.48)
          c.fill()
        }
      }
    }
  })
}

function fir(decorated: boolean) {
  const tree = new T.Group()
  cylinder(tree, '#673c3d', 9, 14, 82, [0, 39, 0])
  for (let i = 0; i < 5; i++) {
    const r = 108 - i * 17
    const y = 106 + i * 58
    // Drooping branch tips follow the profile of the Christmas tree in the room.
    for (const snowy of [false, true]) {
      const skirt = new T.CylinderGeometry(2, r, snowy ? 125 : 139, 64, 8)
      const pos = skirt.attributes.position
      for (let k = 0; k < pos.count; k++) {
        const x = pos.getX(k), z = pos.getZ(k)
        const angle = Math.atan2(x, z) + i * 1.7
        const edge = (Math.hypot(x, z) / r) ** 3
        const tip = Math.cos(angle * 12) * 0.6 + Math.sin(angle * 7) * 0.35
        const scale = (snowy ? 0.96 : 1) + edge * tip * 0.09
        pos.setXYZ(k, x * scale, pos.getY(k) - edge * (7 + tip * 10), z * scale)
      }
      skirt.computeVertexNormals()
      mesh(tree, skirt, snowy ? '#d9efff' : '#074739', [0, y + (snowy ? 22 : 0), 0])
    }
    if (!decorated || i === 4) continue
    for (let j = 0; j < 7 - i; j++) {
      const a = pi * (j + 0.5) / (7 - i)
      const at: Point = [Math.cos(a) * r * 0.94, y - 60 + 4 * Math.cos(a), Math.sin(a) * r * 0.97]
      if (j % 3 === 1) ball(tree, '#d51836', 7, at)
      else light(tree, at, 3.8)
    }
  }
  batch(tree)
  return tree
}

function chalet() {
  const house = new T.Group()
  const wood = '#602d25'
  const trim = '#a74f2e'
  const flame = lit('#ffe69b')
  box(house, wood, [222, 111, 60], [0, 54, 0])
  for (let i = 0; i < 16; i++) {
    const width = 224 - Math.max(0, i - 8) * 27
    box(house, i % 2 ? '#773b2d' : '#884335', [width, 11, 63], [0, i * 11 + 5, 0], 2)
  }
  box(house, trim, [31, 81, 32], [67, 154, -7], 2)
  box(house, '#ecf7ff', [39, 14, 42], [67, 195, -7], 5)
  for (const s of [-1, 1]) {
    const roof = group(house, [s * 64, 136, 0])
    roof.rotation.z = -s * 0.62
    box(roof, wood, [168, 19, 103], [0, 0, 0], 3)
    box(roof, '#f0f8ff', [174, 21, 110], [0, 16, 0], 9)
    for (let i = -3; i < 4; i++) light(roof, [i * 22, -6, 54], 3.4)
    const window = group(house, [s * 65, 56, 38])
    box(window, wood, [51, 63, 8], [0, 0, -2], 3)
    for (const x of [-10, 10])
      for (const y of [-13, 13]) box(window, flame, [16, 22, 4], [x, y, 2])
    box(window, '#ebf8ff', [62, 9, 15], [0, -30, 5], 4)
    glow(window, [0, 0, 9], 175, '#ff932d', 1)
  }
  box(house, wood, [51, 84, 12], [0, 42, 38], 5)
  box(house, '#ae1b28', [41, 77, 9], [0, 39, 45], 3)
  ball(house, flame, 3, [13, 34, 51])
  for (let i = 0; i < 14; i++)
    ball(house, '#09523b', 4, [11 * Math.cos(i * pi / 7), 57 + 11 * Math.sin(i * pi / 7), 52])
  ball(house, '#fa2128', 5, [0, 46, 56], [1.5, 1, 1])
  ball(house, flame, 15, [0, 126, 34])
  glow(house, [0, 126, 52], 110, '#ff9227', 0.9)
  for (const s of [-1, 1]) box(house, wood, [3, 32, 3], [0, 126, 50]).rotation.z = s * pi / 4
  batch(house)
  return house
}

function undergrowth(seed: number) {
  const bush = new T.Group()
  const random = randomSource(808 + seed)
  const shade = shadow(bush, [9, 0, 0], 279, 39, 0.62, '#39579c')
  shade.rotation.x = 0
  for (let j = 0; j < 6; j++) {
    const sprig = group(bush, [(random() - 0.5) * 128, 0, 6])
    sprig.rotation.z = (random() - 0.5) * 1.2
    const h = 32 + random() * 48
    const stem = '#64392b'
    line(sprig, stem, 1.7, [[0, 0, 0], [4, h * 0.67, 0], [1, h, 0]])
    for (const side of [-1, 1]) {
      const y = h * (0.66 + random() * 0.22)
      line(sprig, stem, 1.4, [[3, 0.44 * h, 0], [side * 12, y, 0]])
      if (random() < 0.68) ball(sprig, '#c42437', 4.1, [side * 12, y, 0])
    }
  }
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 25
    const y = 7 + random() * 19
    ball(bush, j % 2 ? '#155348' : '#154146', 1, [x, y, 17], [32, y + 1, 15])
    ball(bush, '#e2f5ff', 1, [x - 2, y * 1.65, 21], [31, y * 0.61, 14])
  }
  batch(bush)
  const mound = drift(bush, seed + 2)
  mound.position.set(0, 0, 40)
  mound.scale.set(132, 18, 16)
  return bush
}

function fence() {
  const rails = new T.Group()
  // Let the fence follow the hillside and leave a gap opposite the cottage door.
  const height = (x: number) => 16 * Math.cos(x / 132) + 6 * Math.sin(x / 64) - 38 * (x / 550) ** 2
  for (let x = -550; x <= 550; x += 100) {
    const post = group(rails, [x, height(x), 0])
    box(post, '#613427', [16, 71, 16], [0, 31, 12], 2)
    ball(post, '#f1f9ff', 1, [0, 68, 12], [13, 6, 12])
    const mound = drift(post, x / 73)
    mound.position.set(0, -6, 24)
    mound.scale.set(57, 19 + 5 * Math.cos(x / 12), 6)
    if (x === 550 || x === 150) continue
    const rise = height(x + 100) - height(x)
    const span = group(post, [50, rise / 2, 0])
    span.rotation.z = Math.atan2(rise, 100)
    const length = Math.hypot(100, rise)
    for (const y of [10, 42]) {
      box(span, '#754034', [length, 12, 9], [0, y, 0])
      box(span, '#e3f4ff', [length, 5, 12], [0, y + 7, 0])
    }
    const cable: Point[] = []
    for (let j = 0; j <= 6; j++) {
      const at: Point = [j * 100 / 6, 54 + j * rise / 6 - Math.sin(pi * j / 6) * 22, 24]
      cable.push(at)
      if (j % 2) light(post, at, 3.3)
    }
    line(post, '#303021', 1.5, cable)
  }
  batch(rails)
  return rails
}

export function winterGarden(scene: T.Scene) {
  const sky = mesh(scene, new T.PlaneGeometry(1, 456),
    new T.MeshBasicMaterial({ map: winterSky() }), [0, 785, -1420])
  const moon = group(scene, [0, 849, -1360])
  ball(moon, lit('#fff6cf'), 52, [0, 0, 0])
  glow(moon, [0, 0, 60], 470, '#ffdd98', 0.56)
  const ground = snowfield(scene)
  const path = footprints(scene)
  const distantSnow = box(scene, lit('#a8c5ef'), [1, 94, 1], [0, 577, -950])
  const house = chalet()
  const rails = fence()
  scene.add(house, rails)
  const thickets = [
    [0.01, 384, 1.2], [0.24, 566, 0.61], [0.58, 580, 0.37],
    [0.913, 528, 0.69], [0.985, 344, 1.04],
    [0.207, 215, 0.8], [0.798, 223, 0.83],
  ].map(([x, y, size], i) => {
    const bush = undergrowth(i)
    scene.add(bush)
    return { x, y, size, bush }
  })
  const sides = [
    [-0.022, 335, 383], [0.04, 385, 215], [1.021, 365, 340], [0.966, 399, 174],
  ].map(([x, y, h]) => {
    const tree = fir(false)
    scene.add(tree)
    const mound = drift(scene, x * 8)
    const cast = shadow(scene, [0, y - 18, -584], h * 1.29, h * 0.22, 0.42, '#39579c')
    cast.rotation.set(0, 0, x < 0.5 ? -0.19 : 0.19)
    return { x, y, h, tree, mound, cast }
  })
  const pines = [
    [-0.01, 456], [0.105, 270], [0.31, 192], [0.375, 133],
    [0.53, 132], [0.85, 236], [0.955, 350], [1.03, 525],
  ].map(([x, h], i) => {
    const pine = fir(i === 1 || i === 6)
    scene.add(pine)
    return { pine, x, h }
  })
  const warmth = glow(scene, [0, 607, -710], 1, '#ffb35a', 0.69)
  const shade = shadow(scene, [0, 618, -720], 1, 1, 0.28, '#4c4f91')
  shade.rotation.x = 0
  return (width: number) => {
    sky.scale.x = Math.max(1050, width)
    ground.scale.x = width / 1600
    distantSnow.position.x = width / 2
    distantSnow.scale.x = width
    sky.position.x = ground.position.x = width / 2
    moon.position.x = width * 0.245
    moon.scale.setScalar(Math.min(1, width / 850))
    const size = Math.min(1.06, width / 660)
    house.position.set(width * 0.7, 622, -1030)
    house.scale.setScalar(size)
    rails.position.set(width * 0.5, 569, -655)
    rails.scale.set(width / 1000, 0.92 * size, 1)
    shade.position.x = warmth.position.x = house.position.x
    warmth.scale.set(420 * size, 145, 1)
    shade.scale.set(320 * size, 46, 1)
    path(width)
    const scale = Math.min(1, width / 1130)
    for (const { x, y, h, tree, mound, cast } of sides) {
      tree.position.set(x * width, y, -406 - y * 0.25)
      tree.scale.setScalar(h * scale / 422)
      cast.position.x = x * width + (x < 0.5 ? 1 : -1) * h * scale * 0.26
      cast.scale.setScalar(scale)
      mound.position.set(x * width, y, -285)
      mound.scale.set(h * 0.54 * scale, h * 0.105 * scale, 15)
    }
    for (const { x, y, size, bush } of thickets) {
      const level = y < 250 ? y + (1 - scale) * 108 : y
      bush.position.set(x * width, level, y > 500 ? -530 : -115)
      bush.scale.setScalar(size * scale)
    }
    for (const { x, pine, h } of pines) {
      pine.position.set(x * width, 610, x > 0.5 && x < 0.9 ? -1160 : -1010)
      pine.scale.setScalar(h / 422 * Math.min(1, 0.33 + width / 1650))
    }
  }
}
