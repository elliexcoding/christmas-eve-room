import * as T from 'three'
import type { RoomShuffle } from './shuffle'
import { createElf } from './elf'
import {
  decoyReplies,
  elfScale,
  extremeRounds,
  hidingPlaces,
  hintDelaySeconds,
  type Decoy,
  type Difficulty,
  type HidingPlace,
} from './hidingPlaces'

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

export function elfGame(scene: T.Scene, redraw: () => void, space: T.Group, shuffle: RoomShuffle) {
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
  const nextExtreme = extremeRounds()
  let finds = 0
  let prompt = ''
  let feedbackTimer: number | undefined
  let difficulty: Difficulty = 'easy'
  let hintTimer: number | undefined
  let hideAgainTimer: number | undefined

  const home: HidingPlace = { eyes: [0, 0.62, 1.81], size: 1.05, tilt: -0.08, hint: '', greenHat: false }
  let place = home
  let phase: 'search' | 'hint' | 'revealed' | 'found' = 'search'

  type Model = ReturnType<typeof createElf>
  type Figure = { button: HTMLButtonElement; model: Model; at: HidingPlace }
  let figures: Figure[] = []
  const models = new Map<Decoy, Model>()
  const decoyButtons = Array.from({ length: 3 }, () => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'elf-figure'
    button.tabIndex = -1
    button.hidden = true
    menu.append(button)
    return button
  })

  function feedback(kind: Decoy) {
    window.clearTimeout(feedbackTimer)
    message.textContent = decoyReplies[kind]
    feedbackTimer = window.setTimeout(() => {
      message.textContent = phase === 'hint' ? place.hint : phase === 'revealed' ? 'Here I am!' : prompt
    }, 2200)
  }

  function pose(model: Model, at: HidingPlace, golden: boolean) {
    model.root.visible = true
    model.root.position.set(...at.eyes)
    model.root.rotation.set(-0.1, Math.atan2(-at.eyes[0], 12 - at.eyes[2]), at.tilt, 'YXZ')
    model.dress(at, golden)
  }

  function position(at: HidingPlace, extreme?: ReturnType<typeof nextExtreme>) {
    place = at
    phase = 'search'
    target.disabled = false
    target.tabIndex = -1
    target.classList.remove('marked')
    start.hidden = at !== home
    controls.hidden = target.hidden = at === home
    pose(elf, at, false)
    figures = [{ button: at === home ? start : target, model: elf, at }]
    for (const model of models.values()) model.root.visible = false
    for (const button of decoyButtons) button.hidden = true
    if (extreme) {
      for (const [i, { kind, place }] of extreme.decoys.entries()) {
        let model = models.get(kind)
        if (!model) {
          model = createElf(kind)
          scene.add(model.root)
          models.set(kind, model)
        }
        pose(model, place, extreme.golden)
        const button = decoyButtons[i]
        button.hidden = button.disabled = false
        button.onclick = () => feedback(kind)
        figures.push({ button, model, at: place })
      }
      // Give screen readers the same order as the figures on screen.
      const horizontal = ({ at }: Figure) => at.eyes[0] / (12 - at.eyes[2])
      figures.sort((a, b) => horizontal(a) - horizontal(b))
      for (const [i, { button }] of figures.entries()) {
        button.setAttribute('aria-label', `Check figure ${i + 1} from the left`)
        menu.append(button)
      }
    } else {
      target.setAttribute('aria-label', 'Found the elf')
    }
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

  function waitForHint(delay: number) {
    const deadline = performance.now() + delay * 1000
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
      if (difficulty === 'extreme' || difficulty === 'legendary') {
        shuffle.next(difficulty)
        const extreme = nextExtreme(finds, space.visible, difficulty, shuffle.eyes)
        position(extreme.elf, extreme)
        if (difficulty === 'legendary') {
          prompt = extreme.golden ? 'Golden Elf! Look for the curled hat.' : 'Find the camouflaged elf!'
        } else {
          prompt = extreme.golden ? 'Golden Elf! Find the gold bell.' : 'Find the elf with the gold bell!'
        }
      } else {
        position(places[difficulty]())
        prompt = 'Find the elf!'
      }
      action.hidden = false
      message.textContent = prompt
      const delay = hintDelaySeconds[difficulty]
      action.disabled = delay > 0
      action.textContent = delay ? `Hint in ${delay}s` : 'Hint'
      const reveal = animate(true)
      wipe = reveal
      reveal.onfinish = () => {
        if (wipe !== reveal) return
        removeWrap()
        if (delay) waitForHint(delay)
        controls.focus({ preventScroll: true })
      }
    }
  }

  function finish() {
    removeWrap()
    window.clearTimeout(hintTimer)
    window.clearTimeout(hideAgainTimer)
    window.clearTimeout(feedbackTimer)
    finds = 0
    shuffle.apply([])
    position(home)
    start.focus({ preventScroll: true })
    start.scrollIntoView({ inline: 'center', block: 'nearest' })
  }

  start.onclick = () => level.showModal()
  document.querySelector<HTMLButtonElement>('#elf-back')!.onclick = () => level.close()
  for (const mode of Object.keys(hintDelaySeconds) as Difficulty[]) {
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
    window.clearTimeout(feedbackTimer)
    if (phase === 'search') {
      phase = 'hint'
      message.textContent = place.hint
      action.textContent = 'Show me'
    } else {
      phase = 'revealed'
      elf.reveal()
      redraw()
      action.hidden = true
      message.textContent = 'Here I am!'
      target.classList.add('marked')
      target.tabIndex = 0
      target.focus({ preventScroll: true })
      target.scrollIntoView({ inline: 'center', block: 'nearest' })
    }
  }
  target.onclick = () => {
    phase = 'found'
    elf.reveal()
    window.clearTimeout(feedbackTimer)
    if (difficulty === 'extreme' || difficulty === 'legendary') finds++
    for (const button of decoyButtons) button.disabled = true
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
  function project({ button, model, at }: Figure, camera: T.Camera) {
    centre.copy(model.root.position).project(camera)
    edge.copy(model.root.position)
    edge.y += 1
    edge.project(camera)
    const pixelsPerUnit = ((edge.y - centre.y) * innerHeight) / 2
    const scale = at === home ? at.size : elfScale(at.size, pixelsPerUnit)
    model.root.scale.setScalar(scale)
    const unit = pixelsPerUnit * scale
    button.style.setProperty('--size', unit.toFixed(1) + 'px')
    button.style.left = (1 + centre.x) * 50 + '%'
    const y = ((1 - centre.y) * innerHeight) / 2
    button.style.top = y.toFixed(1) + 'px'
    if (at === home) start.style.setProperty('--offset', (y - innerHeight / 2).toFixed(1) + 'px')
  }

  return (camera: T.Camera, seconds: number) => {
    const easy = place !== home && difficulty === 'easy'
    for (const figure of figures) {
      figure.model.update(seconds, figure.model === elf && phase === 'found', easy)
      project(figure, camera)
    }
  }
}
