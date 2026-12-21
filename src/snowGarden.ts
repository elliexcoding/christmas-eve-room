import * as T from 'three'
import { createElf } from './elf'
import { createReindeer, createSanta } from './santa'
import { bow, light } from './festive'
import {
  ball, batch, box, cylinder, glow, gold, group, line, lit, pi, place, randomSource, ruby, shadow, texture,
  type Point,
} from './model'
import {
  flightTime, hideTime, incomingTime, levels, reindeerHit, riseTime, santaHit, target, wideGarden,
  welcomeDip, type Difficulty, type Showdown,
} from './showdown'
import { gift, paperRibbon } from './tree'
import { drift } from './snowfield'
import { winterGarden } from './winterGarden'

const snow = '#ebf7ff'
const red = '#d51132'
const green = '#065039'

// Keep the parts below the snow out of sight, even at the thin edges of the drifts.
// The room shares materials with the garden, so only clip these copies.
function behindBank(model: T.Group) {
  const plane = new T.Plane(new T.Vector3(0, 1, 0))
  model.traverse(part => {
    if (!(part instanceof T.Mesh)) return
    part.material = part.material.clone()
    part.material.clippingPlanes = [plane]
  })
  return (x: number, y: number, size: number, depth: number, tilt: number) => {
    plane.constant = size * 0.565 - y
    model.visible = depth < 1
    model.scale.setScalar(size)
    model.position.set(x, y - size * 0.94 * depth, 0)
    model.rotation.z = tilt
  }
}

const { smoothstep } = T.MathUtils

// Rise slightly past the resting position, then settle back into the snow.
function rise(elapsed: number, duration: number) {
  const peak = duration * 0.73
  const up = smoothstep(elapsed, 0, peak)
  const settle = smoothstep(elapsed, peak, duration)
  return 1 - up - 0.045 * (up - settle)
}

function characterDepths(game: Showdown | undefined, animate: boolean) {
  if (!game) return { elf: 0, friend: 1 }
  if (!animate) {
    const depth = Number(!!game.result || game.incoming)
    return { elf: depth, friend: depth }
  }
  if (game.incoming) {
    const elapsed = game.age - game.releaseAt
    return { elf: smoothstep(elapsed, 115, 360), friend: smoothstep(elapsed, 0, 280) }
  }
  if (!game.readyIn) return { elf: 0, friend: 0 }
  const elapsed = riseTime - game.readyIn
  if (elapsed >= 0) {
    const delay = 75
    return { elf: rise(elapsed, riseTime - delay), friend: rise(elapsed - delay, riseTime - delay) }
  }
  if (!game.result) return { elf: smoothstep(elapsed, -welcomeDip, 0), friend: 1 }
  if (game.friendHit) return { elf: smoothstep(game.age, 0, 270), friend: smoothstep(game.age, 140, hideTime) }
  if (game.result === 'Hit! +10') return { elf: smoothstep(game.age, 0, 340), friend: smoothstep(game.age, 40, 335) }
  return { elf: 1, friend: 1 }
}

function snowbank(scene: T.Scene, index: number) {
  const bank = group(scene)
  const shade = shadow(bank, [0.09, -0.22, -0.1], 2.33, 0.49, 0.4, '#365c9c')
  shade.rotation.x = 0
  const random = randomSource(101 + index)
  const pile = group(bank)
  const ridge = drift(bank, index * 3.7)
  ridge.position.set(0, -0.213, 0.1)
  ridge.scale.set(0.82 + random() * 0.11, 0.33 + 0.045 * Math.sin(index * 2), 0.27)
  for (const side of [-1, 1]) {
    const lip = drift(bank, index * 2 + side)
    lip.position.set(side * (0.42 + random() * 0.16), -0.21 + random() * 0.038, 0.31)
    lip.scale.set(0.32 + random() * 0.19, 0.045 + random() * 0.069, 0.08)
    for (let i = 0; i < 3; i++) {
      const x = side * (0.52 + random() * 0.17)
      const r = 0.009 + random() * 0.024
      ball(pile, '#deeefe', r, [x, lip.position.y + r * 0.3, 0.29])
    }
  }
  const side = index === 1 || index === 4 ? 1 : -1
  const holly = group(pile, [side * 0.47, -0.136, 0.41])
  holly.rotation.z = side * (random() * 0.62 - 0.31)
  for (let i = -1; i <= 1; i++)
    ball(holly, green, 1, [i * 0.063, i ? 0 : 0.04, 0], [0.04, 0.09, 0.022]).rotation.z = -i * 1.1
  for (let i = -1; i <= 1; i++) ball(holly, red, 0.032, [i * 0.04, i ? -0.033 : 0.006, 0.03])
  batch(pile)
  return bank
}

function snowman(scene: T.Scene) {
  const man = group(scene)
  const cast = shadow(man, [74, -11, -6], 337, 68, 0.48, '#3c5a9f')
  cast.rotation.set(0, 0, -0.13)
  const shade = shadow(man, [23, -6, -4], 255, 51, 0.61, '#3f5e9b')
  shade.rotation.x = 0
  ball(man, snow, 57, [0, 46, 0])
  ball(man, snow, 40, [0, 119, 0])
  for (const s of [-1, 1]) {
    ball(man, '#281d28', 4.5, [s * 14, 124, 37])
    line(man, '#522e23', 3.5, [[s * 36, 58, 0], [s * 63, 74, 0], [s * 76, 96, 0]])
    line(man, '#522e23', 3, [[s * 63, 74, 0], [s * 89, 77, 0]])
  }
  for (const y of [31, 51, 71]) ball(man, '#322338', 5, [1, y, 54])
  cylinder(man, '#ff7211', 0, 7, 31, [14, 114, 45]).rotation.z = -1.7
  const hat = group(man, [0, 150, 0])
  hat.rotation.z = -0.15
  cylinder(hat, '#19203a', 49, 49, 9, [0, 0, 0])
  cylinder(hat, '#19203a', 32, 32, 44, [0, 23, 0])
  cylinder(hat, red, 33, 33, 12, [0, 12, 0])
  ball(hat, snow, 1, [0, 46, 0], [33, 6, 33])
  ball(man, red, 1, [0, 92, 0], [43, 12, 42])
  box(man, red, [17, 52, 12], [-22, 71, 46], 5).rotation.z = -0.29
  batch(man)
  return man
}

function parapet(scene: T.Scene) {
  const fort = group(scene, [0, 0, 500])
  for (let i = -5; i <= 5; i++) {
    const x = i * 100
    for (let j = 0; j < 7; j++) {
      box(fort, j % 2 ? '#b3d4f6' : '#cbe4ff', [101, 83, 62], [x + j % 2 * 50, 115 - 81 * j, 0], 12)
    }
    ball(fort, snow, 1, [x, 153, 22], [71, 24 + Math.cos(i * 3) * 8, 35])
    if (i === 5) continue
    const cord: Point[] = []
    for (let j = 0; j <= 8; j++) {
      const at: Point = [x + j * 12.5, 124 - Math.sin(pi * j / 8) * 36, 48]
      cord.push(at)
      if (j % 2) light(fort, [at[0], at[1], 54], 3.6)
    }
    line(fort, green, 5, cord)
    if (i % 2 === 0) bow(fort, [x, 122, 58], 32)
  }
  batch(fort)
  return fort
}

function snowfall(scene: T.Scene) {
  const random = randomSource(12)
  const dot = texture(32, 32, c => {
    c.fillStyle = 'white'
    c.beginPath()
    c.arc(16, 16, 15, 0, 2 * pi)
    c.fill()
  })
  const layers = [2.6, 5.2].map((size, i) => {
    const flakes = Array.from({ length: i ? 85 : 290 }, () => [random(), random(), random()])
    const positions = new T.BufferAttribute(new Float32Array(flakes.length * 3), 3)
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', positions)
    const material = new T.PointsMaterial({ map: dot, transparent: true, opacity: 0.72, depthWrite: false })
    const dots = place(scene, new T.Points(geometry, material), [0, 0, i ? 690 : -220])
    dots.frustumCulled = false
    return { flakes, positions, size, material }
  })
  return (width: number, pixels: number, seconds: number) => {
    for (const { flakes, positions, size, material } of layers) {
      material.size = size * pixels / 1000
      flakes.forEach(([x, y, speed], j) => {
        const drift = Math.sin(seconds * 0.9 + j) * 14
        const fall = (y * 1040 + seconds * size * (11 + 11 * speed)) % 1040
        positions.setXYZ(j, x * width + drift, 1020 - fall, 0)
      })
      positions.needsUpdate = true
    }
  }
}

export function snowGarden() {
  const scene = new T.Scene()
  scene.background = new T.Color('#12265c')
  scene.add(new T.HemisphereLight(0xeaf3ff, 0x8d9de2, 1.85))
  place(scene, new T.DirectionalLight(0xfff1d5, 2.05), [-4, 8, 4])
  place(scene, new T.DirectionalLight(0x9adfff, 1.4), [4, 3, -4])
  const backdrop = winterGarden(scene)
  const flakes = snowfall(scene)
  const banks = levels.intermediate.spots.map((_, i) => snowbank(scene, i))
  const fort = parapet(scene)
  const man = snowman(scene)
  const apron = drift(man, 4)
  apron.position.set(9, -12, 65)
  apron.scale.set(112, 17, 8)
  const gifts = group(scene)
  const shade = shadow(gifts, [0.2, -0.08, 0], 4.3, 1.06, 0.56, '#3f5e9b')
  shade.rotation.x = 0
  const ribbon = paperRibbon(gold)
  gift(gifts, green, ribbon, [0.44, 0, -0.25], 1.25, 1.09, -0.24)
  gift(gifts, red, ribbon, [-0.46, 0, 0.46], 1.03, 0.75, 0.18)
  gift(gifts, '#fff0bd', paperRibbon(ruby), [0.63, 0, 0.64], 0.69, 0.57, -0.18)
  const dusting = drift(gifts, 8)
  dusting.position.set(0.33, -0.019, 1.08)
  dusting.scale.set(1.24, 0.23, 0.09)
  gifts.rotation.x = 0.15
  batch(gifts)
  const elves = [false, true].map(greenHat => {
    const elf = createElf()
    if (greenHat) elf.dress({ greenHat }, false)
    scene.add(elf.root)
    const held = ball(elf.wavingArm, '#ffffff', 0.103, [0, -0.26, 0.05])
    const incoming = ball(scene, '#ffffff', 1, [0, 0, 810])
    return { elf, held, incoming, position: behindBank(elf.root) }
  })
  const { santa, board } = createSanta()
  const reindeer = createReindeer()
  scene.add(santa, reindeer)
  const positionReindeer = behindBank(reindeer)
  const positionSanta = behindBank(santa)
  const outgoing = ball(scene, '#ffffff', 1, [0, 0, 800])
  const burst = group(scene)
  for (let i = 0; i < 16; i++) {
    const angle = i * pi / 8
    ball(burst, lit('#ffffff'), 0.06 + (i % 3) * 0.04, [Math.cos(angle), Math.sin(angle), 0])
  }
  glow(burst, [0, 0, 0], 3.2, '#c5eaff', 0.48)

  // The camera and the hit areas share the same layout on every screen.
  const height = 1000
  function splash(impact: ReturnType<typeof target>, elapsed: number) {
    burst.visible = true
    burst.position.set(impact.x, height - impact.y - elapsed ** 2 * 0.00045, 850)
    burst.scale.setScalar(impact.size * 0.5 * (0.25 + elapsed / 360))
  }

  const camera = new T.OrthographicCamera(0, 1, height, 0, 1, 5000)
  camera.position.z = 2500
  let layout: Difficulty | undefined
  function resize(width: number, difficulty: Difficulty) {
    layout = difficulty
    const wide = wideGarden(difficulty, width, height)
    camera.right = width
    backdrop(width)
    fort.position.x = width / 2
    fort.scale.x = Math.max(0.84, width / 1000)
    man.position.set(width * (wide ? 0.075 : 0.112), 245, 265)
    man.scale.setScalar(Math.min(0.86, width / 970))
    gifts.position.set(width * (wide ? 0.925 : 0.891), 270, 255)
    gifts.scale.setScalar(Math.min(80, width * 0.069))
    banks.forEach((bank, i) => {
      bank.visible = i < levels[difficulty].spots.length
      if (!bank.visible) return
      const { x, y, size } = target(i, width, height, difficulty)
      bank.position.set(x, height - y - size * 0.39, 60)
      bank.scale.set(Math.min(size, width * (wide ? 0.145 : 0.19)), size, size)
    })
  }

  return (renderer: T.WebGLRenderer, game: Showdown | undefined, seconds: number, settle: number) => {
    const width = height * innerWidth / innerHeight
    const waving = !game || (!game.result && game.readyIn > riseTime)
    const difficulty = waving ? 'easy' : game.difficulty
    if (camera.right !== width || layout !== difficulty) resize(width, difficulty)
    camera.zoom = 1 + (1 - settle) * 0.27
    camera.position.y = 100 * (1 - settle)
    camera.updateProjectionMatrix()
    const age = game?.age ?? 0
    board.visible = !!game?.showSantaSign
    const santaAt = target(game?.santaSpot ?? 3, width, height, difficulty)
    const reindeerAt = game?.reindeerSpot === undefined || waving
      ? undefined : target(game.reindeerSpot, width, height, difficulty)
    const hiding = characterDepths(game, !!seconds)
    const reacting = game?.result && game.readyIn > riseTime && seconds
    const shake = reacting && game.friendHit ? 0.13 * Math.sin(age / 50) * Math.exp(-age / 300) : 0
    const tilt = 0.1 * hiding.friend
    const santaTilt = tilt + (game?.result === santaHit ? shake : 0)
    positionSanta(santaAt.x, height - santaAt.y, santaAt.size, hiding.friend, santaTilt)
    if (reindeerAt) {
      const { x, y, size } = reindeerAt
      positionReindeer(x, height - y, size, hiding.friend, -tilt + (game?.result === reindeerHit ? shake : 0))
    } else reindeer.visible = false
    const depth = seconds ? game?.duckDepth ?? 0 : Number(!!game?.ducking)
    fort.position.y = T.MathUtils.lerp(-8, 320, depth)
    flakes(width, renderer.domElement.height, seconds)

    burst.visible = false
    if (game?.result && game.result !== 'Hit! +10' && seconds && age < 360) {
      const friend = game.result === reindeerHit ? reindeerAt : game.result === santaHit ? santaAt : undefined
      splash(friend ?? { x: width / 2, y: 580, size: 290 }, age)
    }
    elves.forEach(({ elf, held, incoming, position }, i) => {
      const player = game?.elves[i]
      incoming.visible = false
      // Only the first elf waves at the welcome screen.
      if (i > 0 && (!player || waving)) {
        elf.root.visible = false
        return
      }
      const at = target(player?.spot ?? 1, width, height, difficulty)
      const { x, y, size } = at
      elf.update(seconds, waving, false)
      elf.wavingArm.rotation.x = 0
      held.visible = false
      if (game && player?.hitAt !== undefined) {
        const elapsed = game.time - player.hitAt
        const sink = seconds ? smoothstep(elapsed, 0, 340) : 1
        position(x, height - y, size, sink, 0.68 * sink)
        if (seconds && elapsed < 360) splash(at, elapsed)
        return
      }
      position(x, height - y, size, hiding.elf, -0.17 * hiding.elf)
      if (!game) return
      if (waving) {
        elf.wavingArm.rotation.z = T.MathUtils.lerp(elf.wavingArm.rotation.z, 0.56, hiding.elf)
      } else if (game.incoming) {
        const elapsed = age - game.releaseAt
        if (seconds) {
          const swing = smoothstep(elapsed, 0, 150)
          elf.wavingArm.rotation.x = -swing * pi / 2
          elf.wavingArm.rotation.z = 2.1 * (1 - swing)
        }
        const t = elapsed / incomingTime
        incoming.visible = true
        incoming.position.x = T.MathUtils.lerp(x + 0.31 * size, width / 2, t)
        incoming.position.y = T.MathUtils.lerp(height - y - 0.08 * size, 420, t) + 560 * t * (1 - t)
        incoming.scale.setScalar(0.1 * size + 75 * t * t)
      } else if (age >= game.warningAt) {
        held.visible = true
        const lift = seconds ? smoothstep(age, game.warningAt, game.warningAt + 280) : 1
        elf.wavingArm.rotation.z = 0.56 + 1.54 * lift
      }
    })
    const shot = game?.shot
    outgoing.visible = !!shot
    if (shot && game) {
      const t = (game.time - shot.start) / flightTime
      outgoing.position.x = width * T.MathUtils.lerp(0.5, shot.x, t)
      outgoing.position.y = T.MathUtils.lerp(135, height * (1 - shot.y), t) + 420 * t * (1 - t)
      outgoing.scale.setScalar(49 - 29 * t)
    }
    const clipping = renderer.localClippingEnabled
    renderer.localClippingEnabled = true
    renderer.render(scene, camera)
    renderer.localClippingEnabled = clipping
  }
}
