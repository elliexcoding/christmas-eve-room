import { MathUtils } from 'three'

// Keep the entire scene on one canvas so scrolling never changes the elf's camouflage.
export function roomLayout(width: number, height: number, overview: boolean, garden: boolean) {
  const portrait = width / height < 0.8
  // Leave space above and below the scene for controls. Adjacent views must overlap.
  const roomWidth = portrait && !overview ? Math.round(Math.min(height * 1.18, width * 2.5)) : width
  const aspect = roomWidth / height
  const span = MathUtils.mapLinear(MathUtils.clamp(aspect, 0.55, 1.5), 0.55, 1.5, 12.3, 13.35)
  // Keep the same vertical framing when the journey starts on the narrower garden canvas.
  const fov = MathUtils.radToDeg(2 * Math.atan(Math.max(0.338, span / (24 * aspect))))
  return { portrait, canvasWidth: garden ? width : roomWidth, fov }
}

export function roomView(motion: MediaQueryList, resize: () => void) {
  const viewport = document.querySelector<HTMLElement>('#room-view')!
  const menu = document.querySelector<HTMLElement>('#menu-overlay')!
  const views = document.querySelector<HTMLElement>('#room-views')!
  const sections = views.querySelectorAll<HTMLButtonElement>('button[data-position]')
  const fullRoom = views.querySelector<HTMLButtonElement>('#full-room')!
  let overview = false
  let fraction = 0.5
  let range = 0
  let flying = false

  function markView() {
    const nearest = Math.round(fraction * 2) / 2
    for (const button of sections) {
      const selected = !overview && Number(button.dataset.position) === nearest
      button.setAttribute('aria-pressed', String(selected))
    }
    fullRoom.setAttribute('aria-pressed', String(overview))
  }

  function layout() {
    const { clientWidth: width, clientHeight: height } = viewport
    const { portrait, canvasWidth, fov } = roomLayout(width, height, overview, menu.classList.contains('snow-trip'))
    views.hidden = !portrait
    viewport.style.setProperty('--room-width', canvasWidth + 'px')
    range = canvasWidth - width
    viewport.scrollLeft = fraction * range
    markView()
    return { width: canvasWidth, height, fov }
  }

  viewport.addEventListener('scroll', () => {
    if (!range || menu.inert) return
    fraction = MathUtils.clamp(viewport.scrollLeft / range, 0, 1)
    markView()
  })

  fullRoom.onclick = () => {
    if (overview) return
    overview = true
    resize()
  }
  for (const button of sections) {
    button.onclick = () => {
      const position = Number(button.dataset.position)
      if (overview) {
        overview = false
        fraction = position
        resize()
      } else {
        viewport.scrollTo({ left: range * position, behavior: motion.matches ? 'instant' : 'smooth' })
      }
    }
  }

  // The flight aims the camera at the window. Restore the original view even after Skip flight.
  function followFlight(approach: number | undefined) {
    if (approach === undefined && !flying) return
    flying = approach !== undefined
    if (range) viewport.scrollLeft = MathUtils.lerp(fraction, 0.5, approach ?? 0) * range
  }
  function centre() {
    fraction = 0.5
    viewport.scrollLeft = fraction * range
    markView()
  }
  return { layout, followFlight, centre }
}
