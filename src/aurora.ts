// Coordinates are pixels measured from the top left of the winter sky.
export function auroraY(x: number, seconds: number) {
  const sweep = x / 105 + 0.16 * Math.sin(seconds * 0.21)
  const ripple = x / 43 - 0.38 * Math.sin(seconds * 0.29)
  return 295 + 62 * Math.sin(sweep) + 14 * Math.cos(ripple)
}
