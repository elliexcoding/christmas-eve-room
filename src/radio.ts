import * as T from 'three'
import { ball, batch, box, brass, cylinder, glow, gold, group, line, pi, shadow, texture } from './model'
import { decorationButton } from './toys'

function receiver(root: T.Group) {
  const body = group(root, [-5.78, 2.964, -0.74])
  body.scale.setScalar(0.8)
  body.rotation.y = 0.32
  shadow(body, [0, 0.001, 0], 1.93, 1.04)
  const cream = '#ffe1a2'
  const leather = '#542318'
  for (const x of [-0.43, 0.43]) {
    box(body, leather, [0.17, 0.1, 0.34], [x, 0.05, 0], 0.03)
    box(body, gold, [0.12, 0.05, 0.12], [x, 0.79, 0], 0.015)
  }
  line(body, leather, 0.031, [
    [-0.43, 0.8, 0], [-0.39, 0.94, 0], [-0.29, 0.97, 0],
    [0.29, 0.97, 0], [0.39, 0.94, 0], [0.43, 0.8, 0],
  ])
  box(body, '#b7212c', [1.29, 0.73, 0.45], [0, 0.43, 0], 0.1)
  box(body, gold, [1.24, 0.68, 0.09], [0, 0.43, 0.196], 0.045)
  box(body, cream, [1.19, 0.63, 0.08], [0, 0.43, 0.21], 0.04)

  // Circular speaker grille and a pair of brass tuning knobs.
  for (const [r, z, finish] of [[0.28, 0.25, brass], [0.252, 0.265, '#391e18']] as const) {
    cylinder(body, finish, r, r, 0.024, [-0.27, 0.43, z], 48).rotation.x = pi / 2
  }
  for (let i = -4; i <= 4; i++) {
    const y = i * 0.052
    const width = 2 * Math.sqrt(0.254 ** 2 - y ** 2)
    box(body, gold, [width, 0.021, 0.025], [-0.27, 0.43 + y, 0.282], 0.009)
  }
  for (const x of [0.185, 0.443]) {
    cylinder(body, leather, 0.092, 0.092, 0.06, [x, 0.285, 0.28]).rotation.x = pi / 2
    cylinder(body, gold, 0.072, 0.072, 0.024, [x, 0.285, 0.313]).rotation.x = pi / 2
  }
  box(body, leather, [0.48, 0.21, 0.03], [0.31, 0.56, 0.255], 0.015)
  const dial = new T.MeshStandardMaterial({ color: '#205449', emissive: '#ff970e', emissiveIntensity: 0 })
  box(body, dial, [0.44, 0.17, 0.02], [0.31, 0.56, 0.267])
  for (let i = -5; i <= 5; i++) {
    box(body, cream, [0.009, i % 2 ? 0.04 : 0.075, 0.008], [0.31 + i * 0.038, 0.59, 0.28])
  }
  box(body, '#df2021', [0.015, 0.16, 0.008], [0.25, 0.56, 0.29])
  ball(body, brass, 0.034, [-0.42, 0.8, -0.13])
  line(body, brass, 0.01, [[-0.42, 0.8, -0.13], [-0.6, 1.34, -0.13]])
  ball(body, gold, 0.024, [-0.6, 1.34, -0.13])
  batch(body)
  const light = glow(body, [0.31, 0.56, 0.31], 0.85, '#ffac3e')
  light.visible = false
  return { body, dial, light }
}

// Draw the notes locally so their shapes do not depend on the device's music fonts.
function noteTexture(pair: boolean) {
  return texture(128, 128, c => {
    const path = new Path2D()
    function quaver(x: number, y: number) {
      const head = new Path2D()
      head.ellipse(x, y, 20, 13, -0.38, 0, 2 * pi)
      path.addPath(head)
      path.rect(x + 10, y - 72, 9, 71)
    }
    if (pair) {
      quaver(29, 101)
      quaver(84, 87)
      path.moveTo(39, 29)
      path.lineTo(103, 15)
      path.lineTo(103, 32)
      path.lineTo(39, 46)
      path.closePath()
    } else {
      quaver(47, 98)
      path.moveTo(57, 26)
      path.bezierCurveTo(75, 21, 108, 48, 89, 74)
      path.quadraticCurveTo(89, 50, 57, 46)
      path.closePath()
    }
    c.lineJoin = 'round'
    c.strokeStyle = '#703311'
    c.lineWidth = 8
    c.stroke(path)
    c.fillStyle = '#ffda67'
    c.fill(path)
    c.strokeStyle = '#fff4bb'
    c.lineWidth = 2
    c.stroke(path)
  })
}

function musicalNotes(body: T.Group) {
  const maps = [noteTexture(false), noteTexture(true)]
  const notes = Array.from({ length: 6 }, (_, i) => {
    const material = new T.SpriteMaterial({ map: maps[i % 2], depthWrite: false })
    const note = new T.Sprite(material)
    body.add(note)
    note.visible = false
    return note
  })

  return (progress: number) => {
    notes.forEach((note, i) => {
      const t = (progress - i * 0.11) / 0.45
      note.visible = t > 0 && t < 1
      if (!note.visible) return
      const swell = Math.sin(pi * t)
      const direction = i % 2 ? 1 : -1
      const x = -0.25 + t * 0.85 + direction * 0.29 * swell
      note.position.set(x, 0.65 + 1.68 * t, 0.37)
      note.scale.setScalar(0.24 + 0.24 * swell)
      note.material.rotation = 0.35 * direction * Math.cos(2 * pi * t)
      note.material.opacity = Math.min(1, 4 * swell)
    })
  }
}

export function radio(root: T.Group, camera: T.Camera, motion: MediaQueryList, redraw: () => void) {
  const { body, dial, light } = receiver(root)
  const notes = musicalNotes(body)
  const menu = document.querySelector<HTMLElement>('#menu-overlay')!
  const elf = document.querySelector<HTMLButtonElement>('#elf-start')!
  const { button, project } = decorationButton(menu, {
    base: group(body, [0, 0, 0.15]), width: 1.34, height: 1,
    label: 'Light up the radio and show musical notes',
  })
  const duration = 4
  let start: number | undefined
  let timer: number | undefined

  function finish() {
    window.clearTimeout(timer)
    timer = undefined
    start = undefined
    notes(0)
    light.visible = false
    dial.emissiveIntensity = 0
    if (motion.matches) redraw()
  }

  button.onclick = () => {
    if (start !== undefined) return
    start = performance.now() / 1000
    if (motion.matches) redraw()
  }

  return (seconds: number) => {
    const hidden = menu.inert || elf.hidden
    if (button.hidden !== hidden) button.hidden = hidden
    if (!hidden) project(camera)
    if (start === undefined) return
    const elapsed = (motion.matches ? performance.now() / 1000 : seconds) - start
    if (hidden || elapsed >= duration) return finish()

    // The still room only renders on demand. Request one more frame to clear the notes.
    if (motion.matches && timer === undefined) {
      timer = window.setTimeout(finish, (duration - elapsed) * 1000)
    }
    const t = motion.matches ? 0.5 : Math.max(0, elapsed / duration)
    notes(t)
    const brightness = 1 - T.MathUtils.smoothstep(t, 0.83, 1)
    light.visible = true
    light.material.opacity = brightness * 0.75
    dial.emissiveIntensity = brightness * 1.65
  }
}
