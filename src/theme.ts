import * as T from 'three'
import { flightEffects } from './flight'
import { type Destination, flightDuration, flightPose } from './flightPose'
import { landscape } from './landscape'
import { group, pi, randomSource, texture } from './model'
import { moon } from './moon'
import { wallpaper } from './room'

function starryWallpaper() {
  const map = texture(512, 512, (c) => {
    const random = randomSource(42)
    c.fillStyle = '#202551'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 125; i++) {
      const x = random() * 512, y = random() * 512
      c.fillStyle = i % 4 ? '#8ca7dc' : '#ffe594'
      c.beginPath()
      c.arc(x, y, random() * 2 + 0.7, 0, 2 * pi)
      c.fill()
      if (i % 11 === 0) {
        c.save()
        c.translate(x, y)
        c.fill(new Path2D('M0 -12Q1 -1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12'))
        c.restore()
      }
    }
    c.strokeStyle = '#819bd477'
    c.lineWidth = 2
    c.stroke(new Path2D('M41 175L96 128 138 139 188 167 166 230 225 255 251 196 188 167'))
    for (const [x, y] of [[41, 175], [96, 128], [138, 139], [188, 167], [166, 230], [225, 255], [251, 196]]) {
      c.fillStyle = '#ffe594'
      c.beginPath()
      c.arc(x, y, 4, 0, 2 * pi)
      c.fill()
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(7, 3)
  return map
}

export function christmasTheme(
  scene: T.Scene,
  canvas: HTMLCanvasElement,
  windowLight: T.PointLight,
  motion: MediaQueryList,
  redraw: () => void,
) {
  const menu = document.querySelector<HTMLElement>('#menu-overlay')!
  const skip = document.querySelector<HTMLButtonElement>('#skip-flight')!
  let effects: ReturnType<typeof flightEffects> | undefined
  let flight: { started: number; destination: Destination } | undefined
  let surface: T.Group | undefined
  const button = document.querySelector<HTMLButtonElement>('#theme-switch')!
  const winter = group(scene)
  const space = group(scene)
  const snow = landscape(winter)
  const wall = wallpaper()
  const original = wall.map
  const description = canvas.getAttribute('aria-label')!
  let stars: T.Texture | undefined
  let cosmic = false

  function prepareMoon() {
    stars ??= starryWallpaper()
    surface ??= moon(space)
  }

  function select(enabled: boolean) {
    if (enabled) prepareMoon()
    cosmic = enabled
    winter.visible = !enabled
    space.visible = enabled
    wall.map = enabled ? stars! : original
    canvas.setAttribute(
      'aria-label',
      enabled
        ? 'Christmas on the Moon. Earth shines above a rocket outside. Planets hang on the Christmas tree.'
        : description,
    )
    const label = enabled ? 'Back to Christmas' : 'Christmas in space'
    button.setAttribute('aria-label', label)
    button.dataset.label = label
    button.classList.toggle('cosmic', enabled)
  }

  // Remember the room when the player reloads the page in this tab.
  try {
    cosmic = sessionStorage.getItem('cosmic-christmas') === 'on'
  } catch {
    // Storage is optional.
  }
  select(cosmic)

  function arrive(destination: Destination) {
    select(destination === 'moon')
    if (flight) {
      flight = undefined
      effects!.reset()
      winter.position.y = 0
      surface!.position.y = 0
      menu.inert = false
      skip.hidden = true
      button.focus({ preventScroll: true })
    }
    redraw()
    try {
      sessionStorage.setItem('cosmic-christmas', cosmic ? 'on' : 'off')
    } catch {
      // The switch still works when storage is blocked.
    }
  }

  button.onclick = () => {
    const destination = cosmic ? 'winter' : 'moon'
    if (motion.matches) return arrive(destination)
    prepareMoon()
    effects ??= flightEffects(scene, windowLight)
    menu.inert = true
    skip.hidden = false
    skip.focus({ preventScroll: true })
    flight = { started: performance.now() / 1000, destination }
  }
  skip.onclick = () => {
    if (flight) arrive(flight.destination)
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && flight) arrive(flight.destination)
  })

  function fly(camera: T.Camera, seconds: number) {
    if (!flight) return
    const t = Math.max(0, seconds - flight.started)
    if (t >= flightDuration || motion.matches) {
      arrive(flight.destination)
      return
    }
    const pose = flightPose(t, flight.destination)
    if (pose.lunar !== cosmic) {
      select(pose.lunar)
      redraw()
    }
    winter.position.y = pose.winterY
    surface!.position.y = pose.surfaceY
    effects!.update(pose, camera)
    return pose.approach
  }

  const centre = new T.Vector3()
  const edge = new T.Vector3()
  function update(camera: T.PerspectiveCamera, seconds: number) {
    if (!cosmic) snow(seconds)
    centre.set(-2.98, 4.76, -1.17).project(camera)
    edge.set(-2.48, 4.76, -1.17).project(camera)
    button.style.setProperty('--width', ((edge.x - centre.x) * camera.aspect * innerHeight).toFixed(1) + 'px')
    button.style.left = (centre.x + 1) * 50 + '%'
    button.style.top = (((1 - centre.y) * innerHeight) / 2).toFixed(1) + 'px'
    if (button.hidden) button.hidden = false
  }
  return { wall, space, update, fly }
}
