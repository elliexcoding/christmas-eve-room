import * as T from 'three'

export interface Toy {
  base: T.Group
  label: string
  width: number
  height: number
  duration: number
  pose: (progress: number) => void
}

export function pulse(t: number, start: number, duration: number) {
  if (t <= start || t >= start + duration) return 0
  return Math.sin(Math.PI * (t - start) / duration) ** 2
}

// Use elapsed time so a late frame cannot leave a toy part-way through a movement.
export function playOnce({ duration, pose }: Pick<Toy, 'duration' | 'pose'>) {
  let start: number | undefined
  return {
    play(seconds: number) {
      start ??= seconds
    },
    update(seconds: number, enabled: boolean) {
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

export function toyButtons(toys: Toy[], camera: T.Camera, motion: MediaQueryList, redrawShadows: () => void) {
  const menu = document.querySelector<HTMLElement>('#menu-overlay')!
  const elfStart = document.querySelector<HTMLButtonElement>('#elf-start')!
  const centre = new T.Vector3()
  const top = new T.Vector3()
  const targets = toys.map(toy => {
    const button = document.createElement('button')
    button.type = 'button'
    const aspect = toy.width / toy.height
    button.className = aspect > 2 ? 'toy wide' : 'toy'
    button.setAttribute('aria-label', toy.label)
    button.hidden = true
    menu.append(button)
    const animation = playOnce(toy)
    button.onclick = () => animation.play(performance.now() / 1000)
    const anchor = toy.base.localToWorld(new T.Vector3(0, toy.height / 2, 0))
    const upperEdge = toy.base.localToWorld(new T.Vector3(0, toy.height, 0))
    return { button, animation, anchor, upperEdge, aspect }
  })

  return (seconds: number) => {
    const hidden = motion.matches || menu.inert || elfStart.hidden
    for (const { button, animation, anchor, upperEdge, aspect } of targets) {
      if (animation.update(seconds, !hidden)) redrawShadows()
      if (button.hidden !== hidden) button.hidden = hidden
      if (hidden) continue
      centre.copy(anchor).project(camera)
      top.copy(upperEdge).project(camera)
      const height = (top.y - centre.y) * innerHeight
      button.style.left = ((1 + centre.x) * innerWidth / 2).toFixed(1) + 'px'
      button.style.top = ((1 - centre.y) * innerHeight / 2).toFixed(1) + 'px'
      button.style.width = (height * aspect).toFixed(1) + 'px'
      button.style.height = height.toFixed(1) + 'px'
    }
  }
}
