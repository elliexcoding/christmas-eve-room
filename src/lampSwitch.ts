import * as T from 'three'

export function lampSwitch() {
  let on = true
  let from = 1
  let start = 0

  function brightness(seconds: number, instant = false) {
    const target = Number(on)
    if (instant) from = target
    if (from === target) return target
    const progress = T.MathUtils.smoothstep(seconds - start, 0, 0.9)
    if (progress === 1) from = target
    return T.MathUtils.lerp(from, target, progress)
  }

  function toggle(seconds: number) {
    from = brightness(seconds)
    start = seconds
    on = !on
    return on
  }
  return { brightness, toggle }
}
