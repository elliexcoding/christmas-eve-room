import * as T from 'three'

export interface Toy {
  base: T.Group
  label: string
  width: number
  height: number
  duration: number
  clicks?: number
  narrow?: boolean
  castsShadow?: boolean
  playback?: ReturnType<typeof playOnce>
  pose: (progress: number) => void
}

export function pulse(t: number, start: number, duration: number) {
  if (t <= start || t >= start + duration) return 0
  return Math.sin(Math.PI * (t - start) / duration) ** 2
}

// Use elapsed time so a late frame cannot leave a toy part-way through a movement.
export function playOnce({ duration, pose, clicks = 1 }: Pick<Toy, 'duration' | 'pose' | 'clicks'>) {
  let start: number | undefined
  let count = 0
  return {
    play(seconds: number) {
      if (start !== undefined) return
      count++
      if (count === clicks) {
        start = seconds
        count = 0
      }
    },
    update(seconds: number, enabled: boolean) {
      if (!enabled) count = 0
      if (start === undefined) return false
      if (!enabled || seconds >= start + duration) {
        start = undefined
        pose(0)
      } else {
        pose(Math.max(0, seconds - start) / duration)
      }
      return true
    },
  }
}

export function decorationButton(
  menu: HTMLElement,
  { base, width, height, label }: Pick<Toy, 'base' | 'width' | 'height' | 'label'>,
) {
  const button = document.createElement('button')
  button.type = 'button'
  const aspect = width / height
  button.className = aspect > 2 ? 'toy wide' : 'toy'
  button.setAttribute('aria-label', label)
  button.hidden = true
  menu.append(button)
  const anchor = base.localToWorld(new T.Vector3(0, height / 2, 0))
  const upperEdge = base.localToWorld(new T.Vector3(0, height, 0))
  const centre = new T.Vector3()
  const top = new T.Vector3()
  function project(camera: T.Camera) {
    centre.copy(anchor).project(camera)
    top.copy(upperEdge).project(camera)
    const pixels = (top.y - centre.y) * innerHeight
    button.style.left = (1 + centre.x) * 50 + '%'
    button.style.top = ((1 - centre.y) * innerHeight / 2).toFixed(1) + 'px'
    button.style.width = (pixels * aspect).toFixed(1) + 'px'
    button.style.height = pixels.toFixed(1) + 'px'
  }
  return { button, project }
}

export function toyButtons(toys: Toy[], camera: T.Camera, motion: MediaQueryList, redrawShadows: () => void) {
  const menu = document.querySelector<HTMLElement>('#menu-overlay')!
  const elfStart = document.querySelector<HTMLButtonElement>('#elf-start')!
  const targets = toys.map(toy => {
    const { button, project } = decorationButton(menu, toy)
    if (toy.narrow) button.classList.add('narrow')
    if (toy.clicks) button.classList.add('repeat')
    const animation = toy.playback ?? playOnce(toy)
    button.onclick = () => animation.play(performance.now() / 1000)
    return { toy, button, animation, project }
  })

  return (seconds: number) => {
    const hidden = motion.matches || menu.inert || elfStart.hidden
    for (const { toy, button, animation, project } of targets) {
      if (animation.update(seconds, !hidden)) {
        if (toy.castsShadow !== false) redrawShadows()
        if (button.ariaLabel !== toy.label) button.ariaLabel = toy.label
      }
      if (button.hidden !== hidden) button.hidden = hidden
      if (!hidden) project(camera)
    }
  }
}

const trainToys = ['train', 'horse', 'nutcracker', 'gingerbread', 'teddy'] as const

export function connectTrain(
  toys: Record<typeof trainToys[number], Toy>,
  journey: Pick<Toy, 'pose' | 'duration'>,
  storage: () => Pick<Storage, 'getItem' | 'setItem'> = () => sessionStorage,
) {
  const key = 'christmas-train-toys'
  const selected = new Set<string>()
  try {
    const saved = storage().getItem(key)?.split(',')
    for (const name of trainToys) if (saved?.includes(name)) selected.add(name)
  } catch {
    // Keep playing in memory when the browser blocks storage.
  }
  const trip = playOnce(journey)
  let departure: number | undefined
  let golden = selected.size === trainToys.length
  if (golden) journey.pose(0)
  for (const name of trainToys) {
    const toy = toys[name]
    const normal = playOnce(toy)
    toy.playback = {
      play(seconds) {
        if (name === 'train' && golden) return trip.play(seconds)
        normal.play(seconds)
        if (selected.has(name)) return
        selected.add(name)
        try {
          storage().setItem(key, [...selected].join(','))
        } catch {
          // The current room still remembers this toy.
        }
        if (selected.size === trainToys.length) departure = seconds + toy.duration
      },
      update(seconds, enabled) {
        if (name !== 'train') return normal.update(seconds, enabled)
        if (!enabled) departure = undefined
        if (enabled && !golden && selected.size === trainToys.length) {
          // An interruption cancels the last toy's movement. Depart when the room returns.
          departure ??= seconds
          if (seconds < departure) return normal.update(seconds, enabled)
          normal.update(seconds, false)
          golden = true
          trip.play(departure)
          departure = undefined
        }
        return golden ? trip.update(seconds, enabled) : normal.update(seconds, enabled)
      },
    }
  }
}
