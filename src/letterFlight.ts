import { MathUtils } from 'three'

const { smoothstep, lerp } = MathUtils
export const letterDuration = 4.2

export function letterPose(seconds: number) {
  const turn = smoothstep(seconds, 0, 1.55)
  const drift = smoothstep(seconds, 0.6, 2.65)
  const curl = smoothstep(seconds, 0.65, 2.25)
  const rise = smoothstep(seconds, 2.53, 3.45)
  const sway = Math.sin(Math.PI * drift)
  return {
    x: 0.94 * sway * Math.cos(drift * Math.PI) + 0.43 * drift,
    y: lerp(2.72, 1.16, drift) + 0.17 * Math.sin(turn * Math.PI) + 1.4 * rise,
    z: lerp(5.3, 0.82, drift) - 1.24 * smoothstep(seconds, 2.53, 3.1),
    scale: lerp(1, 0.34, drift),
    tilt: -0.14 + 0.32 * sway + 0.14 * rise,
    yaw: -0.32 * Math.sin(2 * Math.PI * drift),
    roll: -0.04 + 0.32 * Math.sin(2 * Math.PI * drift) + 0.12 * rise,
    curl,
  }
}
