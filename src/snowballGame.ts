import * as T from 'three'
import { gardenPose, gardenWindow } from './gardenJourney'
import { snowGarden } from './snowGarden'
import { levels, roundTime, santaHit, Showdown, target, type Difficulty } from './showdown'

function cue(game: Showdown) {
  if (game.result) return game.result
  if (game.readyIn > 0) return 'Get ready!'
  if (game.ducking) return 'In cover'
  if (game.incoming) return 'Duck now!'
  if (game.age >= game.warningAt) return 'Get ready to duck!'
  if (game.elves.length === 1) return 'Hit the elf!'
  return game.elves.some(elf => elf.hitAt !== undefined) ? 'Hit! +10 · One left!' : 'Hit both elves!'
}

export function snowballGame(
  scene: T.Scene,
  renderer: T.WebGLRenderer,
  motion: MediaQueryList,
  redraw: () => void,
  resize: () => void,
) {
  const menu = document.querySelector<HTMLElement>('#menu-overlay')!
  const start = document.querySelector<HTMLButtonElement>('#snow-start')!
  const skip = document.querySelector<HTMLButtonElement>('#snow-skip')!
  const panel = document.querySelector<HTMLElement>('#showdown')!
  const field = document.querySelector<HTMLElement>('#snow-field')!
  const aim = document.querySelector<HTMLElement>('#snow-aim')!
  const duck = document.querySelector<HTMLButtonElement>('#snow-duck')!
  const pause = document.querySelector<HTMLButtonElement>('#snow-pause')!
  const dialog = document.querySelector<HTMLDialogElement>('#snow-dialog')!
  const title = document.querySelector<HTMLElement>('#snow-title')!
  const info = document.querySelector<HTMLElement>('#snow-info')!
  const play = document.querySelector<HTMLButtonElement>('#snow-play')!
  const back = document.querySelector<HTMLButtonElement>('#snow-back')!
  const message = document.querySelector<HTMLElement>('#snow-message')!
  const score = document.querySelector<HTMLElement>('#snow-score')!
  const lives = document.querySelector<HTMLElement>('#snow-lives')!
  const time = document.querySelector<HTMLElement>('#snow-time')!
  let garden: ReturnType<typeof snowGarden> | undefined
  let game: Showdown | undefined
  let journey: { start: number, entering: boolean } | undefined
  let outside = false
  const view = gardenWindow(scene, renderer)
  let last = 0
  let selected = 1
  let pointer: number | undefined
  let space = false

  const playing = () => !!game && !dialog.open
  function show(heading: string, text: string, action?: string) {
    title.textContent = heading
    info.textContent = text
    dialog.classList.toggle('welcome', !action)
    if (action) play.textContent = action
    space = false
    pointer = undefined
    if (game) game.ducking = false
    dialog.showModal()
  }

  function arrive() {
    if (!journey) return
    outside = journey.entering
    journey = undefined
    view.reset()
    skip.hidden = true
    start.hidden = outside
    if (outside) {
      show('Snowball Showdown', '5 hearts · 60 seconds · 10 points per elf')
    } else {
      renderer.domElement.removeAttribute('aria-hidden')
      menu.inert = false
      menu.classList.remove('snow-trip')
      resize()
      start.focus({ preventScroll: true })
    }
  }

  function travel(entering: boolean) {
    journey = { start: performance.now(), entering }
    if (motion.matches) arrive()
    else {
      skip.hidden = false
      skip.focus({ preventScroll: true })
    }
    redraw()
  }

  start.onclick = () => {
    garden ??= snowGarden()
    menu.inert = true
    menu.classList.add('snow-trip')
    resize()
    renderer.domElement.setAttribute('aria-hidden', 'true')
    travel(true)
  }
  skip.onclick = () => {
    arrive()
    redraw()
  }
  for (const difficulty of Object.keys(levels) as Difficulty[]) {
    const button = document.querySelector<HTMLButtonElement>('#snow-' + difficulty)!
    button.onclick = () => playRound(difficulty)
  }
  play.onclick = () => {
    if (game) playRound(game.difficulty)
  }

  function playRound(difficulty: Difficulty) {
    if (!game || game.over) {
      const entrance = motion.matches ? 'none' : game ? 'replay' : 'welcome'
      game = new Showdown(entrance, difficulty)
      selected = 1
      aim.hidden = true
    }
    updatePanel(game)
    panel.hidden = false
    dialog.close()
    field.focus({ preventScroll: true })
    last = performance.now()
    redraw()
  }
  function exit() {
    game = undefined
    dialog.close()
    panel.hidden = true
    dialog.classList.remove('welcome')
    travel(false)
  }
  back.onclick = exit
  dialog.oncancel = event => {
    event.preventDefault()
    if (game && !game.over) play.click()
    else exit()
  }
  function suspend() {
    if (playing()) show('Paused', 'The clock has stopped.', 'Resume')
  }
  pause.onclick = suspend
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend()
  })
  window.addEventListener('blur', suspend)

  field.onpointerdown = event => {
    if (!game || event.button !== 0 || dialog.open) return
    aim.hidden = true
    game.throwAt(event.clientX, event.clientY, innerWidth, innerHeight)
  }
  duck.onpointerdown = event => {
    if (!game || event.button !== 0 || pointer !== undefined || dialog.open) return
    duck.setPointerCapture(event.pointerId)
    pointer = event.pointerId
    game.ducking = true
  }
  duck.onlostpointercapture = event => {
    if (game && event.pointerId === pointer) {
      pointer = undefined
      game.ducking = space
    }
  }
  document.addEventListener('keydown', event => {
    if (journey && event.key === 'Escape') {
      event.preventDefault()
      skip.click()
      return
    }
    if (!game || dialog.open) return
    if (event.key === 'Escape') {
      event.preventDefault()
      suspend()
    } else if (event.code === 'Space') {
      event.preventDefault()
      space = game.ducking = true
    } else if (event.key.startsWith('Arrow')) {
      event.preventDefault()
      const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1
      selected = (selected + step + game.bankCount) % game.bankCount
      aim.hidden = false
      field.focus()
    } else if (event.key === 'Enter' && event.target === field) {
      aim.hidden = false
      const { x, y } = target(selected, innerWidth, innerHeight, game.difficulty)
      game.throwAt(x, y, innerWidth, innerHeight)
    }
  })
  document.addEventListener('keyup', event => {
    if (game && event.code === 'Space') {
      space = false
      game.ducking = pointer !== undefined
    }
  })

  function label(element: HTMLElement, value: string) {
    if (element.textContent !== value) element.textContent = value
  }

  function render(ms: number, room: (seconds: number, progress: number) => void) {
    const seconds = motion.matches ? 0 : ms / 1000
    if (journey) {
      const elapsed = (ms - journey.start) / (journey.entering ? 2400 : 1650)
      if (motion.matches || elapsed >= 1) arrive()
      else {
        const progress = journey.entering ? elapsed : 1 - elapsed
        const pose = gardenPose(progress)
        if (pose.approach === 1) {
          garden!(renderer, undefined, seconds, pose.settle)
        } else {
          view.draw(pose.outside, () => garden!(renderer, undefined, seconds, pose.settle))
          room(seconds, progress)
        }
        return true
      }
    }
    if (!outside) return false
    if (!game) {
      garden!(renderer, undefined, seconds, 1)
      return true
    }
    if (playing()) {
      game.advance(Math.max(0, ms - last))
      last = ms
      if (game.over) {
        const heading = game.lives ? 'Time’s up!' : 'Out of hearts!'
        const reason = !game.lives && game.friendHit
          ? game.result === santaHit ? 'You hit Santa! ' : 'You hit the reindeer! '
          : ''
        show(heading, reason + 'You scored ' + game.score + ' points.', 'Play again')
      }
    }
    updatePanel(game)
    garden!(renderer, game, seconds, 1)
    return true
  }

  function updatePanel(game: Showdown) {
    label(message, cue(game))
    const danger = game.friendHit || (game.incoming && !game.ducking)
    message.classList.toggle('danger', danger)
    label(score, 'Score ' + game.score)
    label(lives, '♥'.repeat(game.lives) + '♡'.repeat(5 - game.lives))
    lives.setAttribute('aria-label', game.lives === 1 ? '1 heart' : game.lives + ' hearts')
    label(time, Math.ceil((roundTime - game.time) / 1000) + 's')
    duck.setAttribute('aria-pressed', String(game.ducking))
    if (!aim.hidden) {
      const { x, y } = target(selected, innerWidth, innerHeight, game.difficulty)
      aim.style.left = x + 'px'
      aim.style.top = y + 'px'
    }
  }

  const centre = new T.Vector3()
  function position(camera: T.PerspectiveCamera) {
    centre.set(0, 4.47, -0.99).project(camera)
    // The projected width can grow without bound as the camera passes the wreath.
    if (journey && Math.abs(centre.x) > 2) {
      start.hidden = true
      return
    }
    start.style.left = (1 + centre.x) * 50 + '%'
    start.style.top = (1 - centre.y) * 50 + '%'
    const x = centre.x
    centre.set(1, 4.47, -0.99).project(camera)
    start.style.setProperty('--size', (centre.x - x) * camera.aspect * innerHeight + 'px')
    start.hidden = false
  }
  const animating = () => !!journey || playing() || (outside && !game && !motion.matches)
  return { position, render, animating }
}
