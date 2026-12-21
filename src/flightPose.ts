import { MathUtils } from 'three'

const smooth = MathUtils.smoothstep
const touchdown = 4.1
export const flightDuration = 5.6
export type Destination = 'moon' | 'winter'

// All distances use elapsed time, so a missed frame cannot change the landing position.
export function flightPose(t: number, destination: Destination) {
  const outbound = destination === 'moon'
  const direction = outbound ? 1 : -1
  const launch = smooth(t, 0.38, 2.05)
  const speed = smooth(t, 0.68, 2.1) * (1 - smooth(t, 2.45, 3.38))
  // The winter sky and cottage travel further than the lunar surface.
  const descent = smooth(t, outbound ? 2.92 : 2.5, touchdown)
  const impact = Math.max(0, t - touchdown)
  const bounce = Math.sin(impact * 19) * Math.exp(-impact * 5) * (1 - smooth(impact, 0.7, 1))
  const rumble = smooth(t, 0, 0.52) * (1 - smooth(t, 0.7, 1.9))
  return {
    approach: smooth(t, 0.52, 2.65) * (1 - smooth(t, touchdown + 0.15, flightDuration)),
    shake: rumble * (Math.sin(t * 43) + 0.5 * Math.sin(t * 67)) * 0.046 - 0.15 * bounce,
    roll: rumble * Math.sin(t * 31) * 0.008 + direction * speed * 0.026,
    direction,
    speed,
    planetY: direction * (3.26 - 6.5 * smooth(t, 1.04, 3.28)),
    distance: 12 * smooth(t, 0.66, 3.55),
    lunar: outbound ? t >= 2.25 : t < 2.25,
    winterY: outbound ? -5.6 * launch : -5.6 * (1 - descent) + bounce * 0.05,
    surfaceY: outbound ? -3.3 * (1 - descent) + bounce * 0.05 : -3.3 * launch,
    skyOpacity: smooth(t, 0.83, 1.85) * (1 - smooth(t, 2.5, 3.37)),
    ignition: rumble * (0.9 + 0.1 * Math.sin(t * 39)),
  }
}
