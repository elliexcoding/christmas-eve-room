import * as T from 'three'

interface Row {
  bulb: T.MeshBasicMaterial
  halos: T.SpriteMaterial[]
}

const morse: Record<string, string> = {
  M: '--', E: '.', R: '.-.', Y: '-.--', C: '-.-.', H: '....', I: '..', S: '...', T: '-', A: '.-',
}

// Each digit lasts one dot. Leave three dots of darkness at either end.
const message = 'MERRY CHRISTMAS'.split(' ').map(word =>
  [...word].map(letter =>
    [...morse[letter]].map(mark => mark === '.' ? '1' : '111').join('0'),
  ).join('000'),
).join('0000000')
const signal = '000' + message + '000'
const unit = 0.2
const messageDuration = unit * signal.length

export function treeLightShow(rows: Row[]) {
  const warm = rows[0].bulb.color.clone()
  const amber = rows[0].halos[0].color.clone()
  const colour = new T.Color()
  const duration = messageDuration + 8
  return {
    duration,
    pose(t: number) {
      const seconds = t * duration
      const elapsed = seconds - messageDuration
      const on = t === 0 || signal[Math.floor(seconds / unit)] === '1'
      const fade = T.MathUtils.smoothstep(seconds, duration - 1, duration)
      rows.forEach(({ bulb, halos }, i) => {
        if (elapsed >= 0) {
          colour.setHSL(elapsed / 2.4 - i / 7, 1, 0.52)
          bulb.color.copy(colour).lerp(warm, fade)
          for (const halo of halos) {
            halo.color.copy(colour).lerp(amber, fade)
            halo.opacity = 1
          }
        } else {
          bulb.color.copy(warm).multiplyScalar(on ? 1 : 0.04)
          for (const halo of halos) {
            halo.color.copy(amber)
            halo.opacity = on ? 1 : 0
          }
        }
      })
    },
  }
}
