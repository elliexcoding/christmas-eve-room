import * as T from 'three'
import '@fontsource/dancing-script/latin-600.css'
import { ball, box, contactShadow, glow, gold, group, mesh, pi, randomSource, ruby, texture } from './model'
import { decorationButton } from './toys'
import { letterDuration, letterPose } from './letterFlight'
import { envelopeFace, parchment, script, writeWish } from './stationery'

function envelope(root: T.Group, redraw: () => void) {
  const base = group(root, [-1.72, 0.35, 0.64])
  contactShadow(base, [0, 0, 0], 1.16, 0.41, 'box')
  const paper = group(base, [0, 0.336, 0])
  paper.rotation.set(-0.32, 0.18, 0.03)
  box(paper, '#d4a15a', [1, 0.65, 0.046], [0, 0, 0], 0.018)
  const map = texture(640, 420, envelopeFace)
  document.fonts.load('600 119px ' + script).then(() => {
    envelopeFace(map.image.getContext('2d')!)
    map.needsUpdate = true
    redraw()
  }).catch(() => {}) // The first drawing uses the browser's cursive fallback.
  const face = new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffe8db', emissiveIntensity: 0.57 })
  mesh(paper, new T.PlaneGeometry(0.99, 0.64), face, [0, 0, 0.024])
  ball(paper, ruby, 0.122, [0, -0.105, 0.045], [1, 1, 0.34])
  mesh(paper, new T.TorusGeometry(0.092, 0.009, 8, 32), gold, [0, -0.105, 0.074])
  const star = new T.Shape()
  star.moveTo(0, 0.072)
  for (let i = 1; i < 10; i++) {
    const a = pi / 2 + i * pi / 5
    const r = i % 2 ? 0.031 : 0.072
    star.lineTo(r * Math.cos(a), r * Math.sin(a))
  }
  mesh(paper, new T.ShapeGeometry(star), gold, [0, -0.105, 0.089])
  glow(paper, [0, -0.105, 0.11], 0.68, '#ffa844', 0.29)
  return base
}

function flyingLetter(root: T.Group, stationery: HTMLCanvasElement) {
  const sheet = group(root)
  const map = texture(800, 900, c => c.drawImage(stationery, 0, 0))
  const geometry = new T.PlaneGeometry(2.2, 2.475, 24, 120)
  const { position, uv } = geometry.attributes
  const colour = new T.BufferAttribute(new Float32Array(position.count * 3), 3)
  geometry.setAttribute('color', colour)
  mesh(sheet, geometry, new T.MeshBasicMaterial({ map, vertexColors: true }), [0, 0, 0])
  mesh(sheet, geometry, new T.MeshBasicMaterial({
    color: '#ffdda0', side: T.BackSide, vertexColors: true,
  }), [0, 0, 0])

  const ribbon = group(sheet, [0, 0, 0.16])
  const band = mesh(ribbon, new T.TorusGeometry(0.36, 0.065, 12, 32), ruby, [0, 0, 0])
  band.rotation.y = pi / 2
  band.scale.set(0.71, 1, 2.4)
  ball(ribbon, gold, 0.105, [0, 0, 0.29], [1, 1, 0.5])

  // Leave a narrow strip between the two rolls so the edges never cross.
  function bend(curl: number, seconds: number) {
    const flat = 1.08 - 0.9 * curl
    for (let i = 0; i < position.count; i++) {
      const x = (uv.getX(i) - 0.5) * 2.2
      const y = (uv.getY(i) - 0.5) * 2.475
      const winding = Math.max(0, Math.abs(y) - flat)
      const radius = 0.17 - 0.026 * winding
      const angle = winding / (0.17 - 0.013 * winding)
      const bow = 0.11 * x * x + 0.06 * Math.sin(4 * x + seconds * 5 + y) * (1 - curl)
      position.setXYZ(i, x, Math.sign(y) * (Math.min(Math.abs(y), flat) + radius * Math.sin(angle)),
        bow + radius * (1 - Math.cos(angle)))
      const shade = 0.91 + 0.09 * Math.cos(x * 3) - 0.34 * Math.sin(angle)
      colour.setXYZ(i, shade, shade, shade)
    }
    position.needsUpdate = colour.needsUpdate = true
  }

  const random = randomSource(1212)
  const spark = texture(64, 64, c => {
    const halo = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    halo.addColorStop(0, '#fff')
    halo.addColorStop(0.3, '#ffce7777')
    halo.addColorStop(1, '#ff9a3200')
    c.fillStyle = halo
    c.fillRect(0, 0, 64, 64)
    c.fillStyle = '#fff'
    c.fill(new Path2D('M32 3 Q34 30 55 32 Q34 34 32 61 Q30 34 9 32 Q30 30 32 3'))
  })
  const dust = Array.from({ length: 32 }, (_, i) => {
    const mote = glow(root, [0, 0, 0], 0.28, i % 3 ? '#ffb73d' : '#fff7b3', 1)
    mote.material.map = spark
    return { mote, delay: random() * 0.76, angle: random() * 2 * pi }
  })

  function pose(seconds: number) {
    const { x, y, z, tilt, yaw, roll, curl, scale } = letterPose(seconds)
    sheet.position.set(x, y, z)
    sheet.rotation.set(tilt, yaw, roll)
    sheet.scale.setScalar(scale)
    ribbon.visible = curl > 0.87
    ribbon.scale.x = T.MathUtils.smoothstep(curl, 0.87, 1)
    ribbon.scale.y = 1 + 2.5 * (1 - curl)
    bend(curl, seconds)
    for (const { mote, delay, angle } of dust) {
      const t = seconds - delay
      const at = letterPose(t)
      const radius = at.scale * (0.78 + delay * 0.6)
      const up = T.MathUtils.smoothstep(t, 2.62, 3.44)
      mote.position.set(
        at.x * (1 - up) + radius * Math.cos(angle + t * 3),
        at.y + radius * Math.sin(angle + t * 3) + 3.7 * up,
        Math.max(0.92, at.z + 0.15),
      )
      const size = T.MathUtils.smoothstep(t, 0, 0.7) * (1 - T.MathUtils.smoothstep(t, 3.17, 3.44))
      mote.scale.setScalar(size * (0.125 + 0.078 * Math.cos(t * 9 + angle)))
    }
  }
  function write(wish: string) {
    const c = map.image.getContext('2d')!
    c.drawImage(stationery, 0, 0)
    if (wish) writeWish(c, wish)
    map.needsUpdate = true
  }
  return { pose, write }
}

export function santaLetter(
  root: T.Group, camera: T.Camera, motion: MediaQueryList, redraw: () => void, centre: () => void,
) {
  const menu = document.querySelector<HTMLElement>('#menu-overlay')!
  const elf = document.querySelector<HTMLButtonElement>('#elf-start')!
  const dialog = document.querySelector<HTMLDialogElement>('#letter')!
  const stationery = dialog.querySelector('canvas')!
  const wish = dialog.querySelector('textarea')!
  const send = document.querySelector<HTMLButtonElement>('#letter-send')!
  const skip = document.querySelector<HTMLButtonElement>('#letter-skip')!
  const status = document.querySelector<HTMLElement>('#letter-status')!
  const base = envelope(root, redraw)
  const { button, project } = decorationButton(menu, {
    base, label: 'Write a letter to Santa', width: 1.04, height: 0.69,
  })
  button.setAttribute('aria-haspopup', 'dialog')
  const flight = group(root)
  flight.visible = false
  let letter: ReturnType<typeof flyingLetter> | undefined
  let start: number | undefined
  let timeout: number | undefined

  function clearStatus() {
    window.clearTimeout(timeout)
    status.textContent = ''
  }
  function finish() {
    start = undefined
    letter?.write('')
    flight.visible = false
    base.visible = true
    menu.inert = false
    skip.hidden = true
    button.hidden = false
    button.focus({ preventScroll: true })
    status.textContent = 'Off to the North Pole!'
    timeout = window.setTimeout(clearStatus, 2400)
    redraw()
  }
  parchment(stationery.getContext('2d')!)
  button.onclick = () => {
    clearStatus()
    dialog.showModal()
  }
  wish.onfocus = () => {
    if (wish.value === wish.defaultValue) wish.select()
  }
  wish.oninput = () => { send.disabled = !wish.value.trim() }
  document.querySelector<HTMLButtonElement>('#letter-back')!.onclick = () => dialog.close()
  send.onclick = () => {
    dialog.close()
    const message = wish.value
    wish.value = wish.defaultValue
    if (motion.matches) return finish()
    letter ??= flyingLetter(flight, stationery)
    letter.write(message)
    centre()
    menu.inert = true
    flight.visible = true
    skip.hidden = false
    skip.focus({ preventScroll: true })
    start = performance.now() / 1000
  }
  skip.onclick = finish
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && start !== undefined) finish()
  })

  return (seconds: number) => {
    if (start !== undefined) {
      const elapsed = seconds - start
      if (motion.matches || elapsed >= letterDuration) finish()
      else letter!.pose(elapsed)
    }
    const hidden = menu.inert || elf.hidden
    if (hidden && status.textContent) clearStatus()
    if (button.hidden !== hidden) button.hidden = hidden
    if (!hidden) project(camera)
    const visible = !elf.hidden && start === undefined
    if (base.visible !== visible) {
      base.visible = visible
      redraw()
    }
  }
}
