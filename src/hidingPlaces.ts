import type { Point } from './model'

export type Difficulty = 'easy' | 'hard'

export interface HidingPlace {
  eyes: Point
  size: number
  tilt: number
  hint: string
  greenHat: boolean
}

interface Spot {
  easy: Point
  hard: Point
  tilt: number
  hint: string
}

// Keep the eyes just clear of the scenery, even when the rest of the elf is hidden.
export const places: readonly Spot[] = [
  { easy: [1.78, 1.05, 2.99], hard: [1.79, 0.88, 2.99], tilt: -0.23, hint: 'Fancy a pony ride?' },
  { easy: [-1.65, 0.51, 3.32], hard: [-1.65, 0.34, 3.32], tilt: 0.24, hint: 'Once upon a time…' },
  { easy: [-1.63, 0.82, 1.72], hard: [-1.54, 0.61, 1.72], tilt: 0.22, hint: 'All aboard!' },
  { easy: [3.12, 1.55, 1.53], hard: [3.04, 1.31, 1.51], tilt: 0.32, hint: 'I can smell hot chocolate.' },
  { easy: [-2.45, 1.34, 0.76], hard: [-2.39, 1.19, 0.75], tilt: -0.38, hint: 'I love unwrapping presents.' },
  { easy: [1.08, 3.54, 0.29], hard: [1.18, 3.27, 0.29], tilt: 0.34, hint: 'It’s warm above the fire.' },
  { easy: [4.29, 2.27, -0.24], hard: [4.26, 2.08, -0.24], tilt: -0.32, hint: 'What a comfy chair!' },
  { easy: [-3.06, 2.65, 0.86], hard: [-3.04, 2.61, 0.91], tilt: -0.48, hint: 'I’m hiding among the baubles.' },
  { easy: [3.98, 2.1, -1.66], hard: [3.94, 1.88, -1.66], tilt: -0.36, hint: 'I can smell gingerbread.' },
  { easy: [-0.09, 4.22, -0.57], hard: [-0.12, 3.97, -0.57], tilt: -0.3, hint: 'I’m near a big red bow.' },
  { easy: [1.52, 0.95, 0.57], hard: [1.71, 1.23, 0.41], tilt: 0.43, hint: 'I’m on guard with a soldier.' },
  { easy: [-3.91, 1.38, 1.73], hard: [-3.81, 1.13, 1.72], tilt: 0.28, hint: 'Look for a golden ribbon.' },
  { easy: [3.91, 3.61, -1.63], hard: [3.91, 3.14, -1.63], tilt: 2.96, hint: 'Can you see me through the glass?' },
  { easy: [-1.68, 2.41, 0.4], hard: [-1.55, 2.41, 0.4], tilt: 0.46, hint: 'Has Santa filled the stockings?' },
]

export function hidingPlaces(difficulty: Difficulty, random = Math.random) {
  let remaining: Spot[] = []
  let previous: Spot | undefined
  return (): HidingPlace => {
    if (!remaining.length) remaining = [...places]
    const choices = remaining.filter((spot) => spot !== previous)
    const spot = choices[Math.floor(random() * choices.length)]
    previous = spot
    remaining.splice(remaining.indexOf(spot), 1)
    return {
      eyes: spot[difficulty],
      size: difficulty === 'easy' ? 1 : 0.65 + random() * 0.25,
      tilt: difficulty === 'easy' ? 0 : spot.tilt,
      hint: spot.hint,
      greenHat: difficulty === 'hard' && random() < 0.33,
    }
  }
}

// The face spans about 39% of the model height. Keep it legible on small screens.
export function elfScale(size: number, pixelsPerUnit: number) {
  // Preserve some variation on phones, from 36–41 pixels on Hard to 43 on Easy.
  const minimumPixels = 36 + (size - 0.65) * 20
  return Math.max(size, minimumPixels / pixelsPerUnit)
}
