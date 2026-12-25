import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { place, group, type Update } from './model'
import { santaLetter } from './letter'
import { roomLighting } from './lighting'
import { furniture } from './furniture'
import { radio } from './radio'
import { room } from './room'
import { roomView } from './roomView'
import { christmasTheme } from './theme'
import { hearth } from './hearth'
import { tree } from './tree'
import { decorations } from './decorations'
import { toyButtons, type Toy } from './toys'
import { roomShuffle } from './shuffle'
import { elfGame } from './elfGame'
import { approachWindow } from './gardenJourney'
import { snowballGame } from './snowballGame'

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!
if (!canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) {
  const message = document.createElement('p')
  message.className = 'scene-error'
  message.textContent =
    'This scene needs WebGL 2. Enable hardware acceleration in your browser and reload the page.'
  canvas.replaceWith(message)
  throw new Error('WebGL 2 unavailable')
}
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
const scene = new T.Scene()
scene.background = new T.Color('#171630')
const pmrem = new T.PMREMGenerator(renderer)
const studio = new RoomEnvironment()
scene.environment = pmrem.fromScene(studio).texture
studio.dispose()
pmrem.dispose()
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const windowLight = place(scene, new T.PointLight(0x87c4ff, 12, 7), [4.3, 3.1, -0.6])
const updates: Update[] = []
const camera = new T.PerspectiveCamera(34, 1, 0.1, 100)
function redrawShadows() {
  renderer.shadowMap.needsUpdate = true
  if (motion.matches) scheduleFrame()
}
const theme = christmasTheme(scene, canvas, windowLight, motion, redrawShadows)
const toys: Toy[] = []
const shuffle = roomShuffle(redrawShadows)
const view = roomView(motion, resize)
const lighting = roomLighting(scene, camera, motion, scheduleFrame)
const builders: Record<string, (root: T.Group) => Update | void> = {
  room: (root) => room(root, theme.wall, lighting.addFairyLight),
  hearth: (root) => hearth(root, shuffle, lighting.addFairyLight),
  tree: (root) => tree(root, theme.space, toys, shuffle, scene.environment),
  // Finish the letter flight before the lamp and toys check whether the menu is available.
  letter: (root) => santaLetter(root, camera, motion, redrawShadows, view.centre),
  floorLamp: lighting.floorLamp,
  furniture: (root) => furniture(root, toys),
  radio: (root) => radio(root, camera, motion, scheduleFrame),
  decorations: (root) => decorations(root, toys, shuffle, theme.space),
}
for (const [name, build] of Object.entries(builders)) {
  const root = group(scene)
  root.name = name
  const update = build(root)
  if (update) updates.push(update)
}
updates.push(toyButtons(toys, camera, motion, redrawShadows))
const pointer = new T.Vector2()
const offset = new T.Vector2()
function sizeCanvas() {
  const { width: w, height: h, fov } = view.layout()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(3500000 / (w * h))))
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.fov = fov
  camera.updateProjectionMatrix()
}
function resize() {
  sizeCanvas()
  scheduleFrame()
}
function renderRoom(seconds: number, journey = 0) {
  const { x, y } = offset
  camera.position.set(x * 0.32, 3.6 + y * 0.17, 12)
  camera.lookAt(0, 2.05, 0)
  if (journey || camera.zoom !== 1) approachWindow(camera, journey)
  view.followFlight(theme.fly(camera, seconds))
  camera.updateMatrixWorld()
  theme.update(camera, seconds)
  updateElf(camera, seconds)
  showdown.position(camera)
  for (const update of updates) update(seconds)
  renderer.render(scene, camera)
}

let pendingFrame = 0

function frame(ms: number) {
  if (showdown.render(ms, renderRoom)) {
    if (showdown.animating()) pendingFrame = requestAnimationFrame(frame)
    return
  }
  if (motion.matches) {
    pointer.set(0, 0)
    offset.set(0, 0)
    renderRoom(0)
    return
  }
  offset.lerp(pointer, 0.045)
  renderRoom(ms * 0.001)
  pendingFrame = requestAnimationFrame(frame)
}

function scheduleFrame() {
  cancelAnimationFrame(pendingFrame)
  if (!document.hidden) pendingFrame = requestAnimationFrame(frame)
}

canvas.addEventListener('pointermove', (e) => {
  if (motion.matches || e.pointerType === 'touch') return
  pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
})
canvas.addEventListener('pointerleave', () => pointer.set(0, 0))
window.addEventListener('resize', () => {
  resize()
  // Recheck keyboard focus after the first frame projects the buttons for the new orientation.
  const focused = document.activeElement
  if (focused?.matches('#menu-overlay > button:focus-visible, #elf-target.marked')) {
    requestAnimationFrame(() => {
      if (focused === document.activeElement) focused.scrollIntoView({ inline: 'center', block: 'nearest' })
    })
  }
})
document.addEventListener('visibilitychange', scheduleFrame)
motion.addEventListener('change', scheduleFrame)
const updateElf = elfGame(scene, scheduleFrame, theme.space, shuffle)
const showdown = snowballGame(scene, renderer, motion, scheduleFrame, sizeCanvas)
resize()
