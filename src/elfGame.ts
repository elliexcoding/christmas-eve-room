import * as T from 'three'
import { createElf } from './elf'
import { elfScale, hidingPlaces, type Difficulty, type HidingPlace } from './hidingPlaces'

const hintDelaySeconds = 15
const hideAgainDelaySeconds = 2
const styles = ['ribbon', 'right', 'left'] as const

function animateWrap(
  wrap: HTMLElement,
  style: (typeof styles)[number],
  opening: boolean,
  reducedMotion: boolean,
) {
  const timing: KeyframeAnimationOptions = {
    duration: reducedMotion ? 0 : style === 'ribbon' ? 600 : 460,
    delay: opening ? 320 : 0,
    fill: 'both',
    easing: 'ease-in-out',
  }
  if (style !== 'ribbon') {
    const offset = style === 'right' ? 100 : -100
    const x = opening ? [0, offset] : [-offset, 0]
    return wrap.animate({ transform: x.map((v) => `translateX(${v}%)`) }, timing)
  }

  // Close the paper, unfurl the ribbon, then tie the bow. Reverse to open.
  timing.direction = opening ? 'reverse' : 'normal'
  const [left, right] = wrap.querySelectorAll('.paper')
  const sheet = (side: number) => [
    { transform: `translateX(${side * 51}%)` },
    { transform: 'translateX(0)', offset: 0.52 },
    { transform: 'translateX(0)' },
  ]
  right.animate(sheet(1), timing)
  wrap.querySelector('.ribbon')!.animate(
    { transform: ['scaleX(0)', 'scaleX(0)', 'scaleX(1)', 'scaleX(1)'], offset: [0, 0.52, 0.84, 1] },
    timing,
  )
  wrap.querySelector('.bow')!.animate(
    { transform: ['scale(0)', 'scale(0)', 'scale(1.1)', 'scale(1)'], offset: [0, 0.69, 0.9, 1] },
    timing,
  )
  // All four animations share a timeline. The last one drives the game callback.
  return left.animate(sheet(-1), timing)
}

export function elfGame(scene: T.Scene, redraw: () => void) {
  const menu = document.querySelector<HTMLElement>('#menu-overlay')!
  const wrap = document.querySelector<HTMLElement>('#gift-wrap')!
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let round = 0
  let wipe: Animation | undefined
  const start = document.querySelector<HTMLButtonElement>('#elf-start')!
  const controls = document.querySelector<HTMLElement>('#elf-controls')!
  const message = document.querySelector<HTMLElement>('#elf-message')!
  const action = document.querySelector<HTMLButtonElement>('#elf-action')!
  const end = document.querySelector<HTMLButtonElement>('#elf-end')!
  const target = document.querySelector<HTMLButtonElement>('#elf-target')!
  const elf = createElf()
  scene.add(elf.root)
  const level = document.querySelector<HTMLDialogElement>('#elf-level')!
  const places = { easy: hidingPlaces('easy'), hard: hidingPlaces('hard') }
  let difficulty: Difficulty = 'easy'
  let hintTimer: number | undefined
  let hideAgainTimer: number | undefined

  const home: HidingPlace = { eyes: [0, 0.62, 1.81], size: 1.05, tilt: -0.08, hint: '', greenHat: false }
  let place = home
  let phase: 'search' | 'hint' | 'revealed' | 'found' = 'search'

  function position(at: HidingPlace) {
    place = at
    elf.root.position.set(...at.eyes)
    elf.root.rotation.set(-0.1, Math.atan2(-at.eyes[0], 12 - at.eyes[2]), at.tilt, 'YXZ')
    elf.setGreenHat(at.greenHat)
    phase = 'search'
    target.disabled = false
    target.classList.remove('marked')
    start.hidden = at !== home
    controls.hidden = target.hidden = at === home
    redraw()
  }

  function removeWrap() {
    for (const animation of wrap.getAnimations({ subtree: true })) animation.cancel()
    wipe = undefined
    wrap.hidden = true
    menu.inert = false
  }

  function enableAction(label: string) {
    window.clearTimeout(hintTimer)
    action.disabled = false
    action.textContent = label
  }

  function waitForHint() {
    const deadline = performance.now() + hintDelaySeconds * 1000
    function tick() {
      const remaining = deadline - performance.now()
      if (remaining <= 0) return enableAction('Hint')
      action.textContent = `Hint in ${Math.ceil(remaining / 1000)}s`
      hintTimer = window.setTimeout(tick, Math.min(1000, remaining))
    }
    tick()
  }

  function hideAfterCountdown() {
    const deadline = performance.now() + hideAgainDelaySeconds * 1000
    function tick() {
      const remaining = deadline - performance.now()
      if (remaining <= 0) return hide()
      message.textContent = `You found me! Hiding again in ${Math.ceil(remaining / 1000)}…`
      hideAgainTimer = window.setTimeout(tick, Math.min(1000, remaining))
    }
    tick()
  }

  function hide() {
    if (wipe) return
    menu.inert = true
    wrap.hidden = false
    const style = styles[round % styles.length]
    wrap.dataset.style = style
    const animate = (opening: boolean) => animateWrap(wrap, style, opening, reducedMotion.matches)

    // Move only while the paper covers the whole room, even on slow displays.
    const cover = animate(false)
    wipe = cover
    cover.onfinish = () => {
      if (wipe !== cover) return
      round++
      position(places[difficulty]())
      action.hidden = false
      message.textContent = 'Find the elf!'
      action.disabled = difficulty === 'hard'
      action.textContent = action.disabled ? `Hint in ${hintDelaySeconds}s` : 'Hint'
      const reveal = animate(true)
      wipe = reveal
      reveal.onfinish = () => {
        if (wipe !== reveal) return
        removeWrap()
        if (difficulty === 'hard') waitForHint()
        controls.focus({ preventScroll: true })
      }
    }
  }

  function finish() {
    removeWrap()
    window.clearTimeout(hintTimer)
    window.clearTimeout(hideAgainTimer)
    position(home)
    start.focus({ preventScroll: true })
  }

  start.onclick = () => level.showModal()
  document.querySelector<HTMLButtonElement>('#elf-back')!.onclick = () => level.close()
  for (const mode of ['easy', 'hard'] as const) {
    document.querySelector<HTMLButtonElement>(`#elf-${mode}`)!.onclick = () => {
      difficulty = mode
      level.close()
      hide()
    }
  }
  end.onclick = finish
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && (wipe || place !== home)) finish()
  })
  action.onclick = () => {
    if (phase === 'search') {
      phase = 'hint'
      message.textContent = place.hint
      action.textContent = 'Show me'
    } else {
      phase = 'revealed'
      action.hidden = true
      message.textContent = 'Here I am!'
      target.classList.add('marked')
      target.focus({ preventScroll: true })
    }
  }
  target.onclick = () => {
    phase = 'found'
    redraw()
    target.classList.add('marked')
    target.disabled = true
    window.clearTimeout(hintTimer)
    action.hidden = true
    controls.focus({ preventScroll: true })
    hideAfterCountdown()
  }
  position(home)

  const centre = new T.Vector3()
  const edge = new T.Vector3()
  return (camera: T.Camera, seconds: number) => {
    elf.update(seconds, phase === 'found', place !== home && difficulty === 'easy')
    const button = place === home ? start : target
    centre.copy(elf.root.position).project(camera)
    edge.copy(elf.root.position)
    edge.y += 1
    edge.project(camera)
    const pixelsPerUnit = ((edge.y - centre.y) * innerHeight) / 2
    const scale = place === home ? place.size : elfScale(place.size, pixelsPerUnit)
    elf.root.scale.setScalar(scale)
    const unit = pixelsPerUnit * scale
    button.style.setProperty('--size', unit.toFixed(1) + 'px')
    button.style.left = (((1 + centre.x) * innerWidth) / 2).toFixed(1) + 'px'
    const y = ((1 - centre.y) * innerHeight) / 2
    button.style.top = y.toFixed(1) + 'px'
    if (place === home) start.style.setProperty('--offset', (y - innerHeight / 2).toFixed(1) + 'px')
  }
}
