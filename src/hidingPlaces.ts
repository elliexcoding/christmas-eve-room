import type { Piece } from './shuffle'
import type { Point } from './model'

export const hintDelaySeconds = { easy: 0, hard: 15, extreme: 30, legendary: 30 }
export type Difficulty = keyof typeof hintDelaySeconds

type Camouflage = 'paint' | 'background'

export interface HidingPlace {
  eyes: Point
  size: number
  tilt: number
  hint: string
  greenHat: boolean
  disguise?: Disguise
  camouflage?: Camouflage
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

export type Disguise = 'pine' | 'velvet' | 'biscuit' | 'midnight' | 'honey' | 'silver'

interface ExtremeSpot {
  anchor?: Piece
  eyes: Point
  tilt: number
  disguise: Disguise
  hint: string
  lunar?: boolean
}

export const extremeSpots: readonly ExtremeSpot[] = [
  { anchor: 'horse', eyes: [1.79, 0.99, 3], tilt: -0.23, disguise: 'honey', hint: 'I’ve saddled up for a ride.' },
  { anchor: 'book', eyes: [-1.65, 0.36, 3.32], tilt: 0.24, disguise: 'biscuit', hint: 'I’m between the pages of a story.' },
  { anchor: 'train', eyes: [-1.54, 0.74, 1.72], tilt: 0.22, disguise: 'velvet', hint: 'I’m driving the train.' },
  { eyes: [3.12, 1.54, 1.51], tilt: 0.32, disguise: 'pine', hint: 'Save me a marshmallow!' },
  { eyes: [-2.39, 1.23, 0.75], tilt: -0.38, disguise: 'honey', hint: 'Look for the tall cream present.' },
  { eyes: [1.13, 3.38, 0.51], tilt: 0.34, disguise: 'honey', hint: 'The candles on the right keep me warm.' },
  { eyes: [4.26, 2.17, -0.24], tilt: -0.32, disguise: 'velvet', hint: 'Peek over the back of the armchair.' },
  { eyes: [-3.04, 2.61, 1.17], tilt: -0.48, disguise: 'pine', hint: 'I’m among the baubles on the right.', lunar: true },
  { eyes: [3.87, 2.11, -0.93], tilt: -0.36, disguise: 'biscuit', hint: 'I can smell a gingerbread chimney.' },
  { eyes: [-0.12, 3.96, -0.23], tilt: -0.3, disguise: 'velvet', hint: 'I’m near the bow on the wreath.' },
  { anchor: 'guard', eyes: [1.42, 1.25, 1.17], tilt: 0.43, disguise: 'midnight', hint: 'I’m on guard with a soldier.' },
  { eyes: [-3.81, 1.23, 1.92], tilt: 0.28, disguise: 'honey', hint: 'Look for a golden ribbon under the tree.' },
  { eyes: [3.86, 2.99, -1.63], tilt: 2.96, disguise: 'midnight', hint: 'Can you see me through the glass?', lunar: true },
  { eyes: [-1.67, 2.42, 1.19], tilt: 0.46, disguise: 'velvet', hint: 'Check the left stocking.' },
  { eyes: [-5.28, 2.47, 0.42], tilt: 0.56, disguise: 'midnight', hint: 'I’m reading on the top shelf.' },
  { eyes: [-5.4, 3.17, -0.13], tilt: 0.64, disguise: 'biscuit', hint: 'I climbed on top of the bookcase.' },
  { eyes: [2.52, 3.61, -0.26], tilt: -0.44, disguise: 'velvet', hint: 'Check the folds of the red curtain.' },
  { eyes: [2.39, 2.26, 0.32], tilt: 0.29, disguise: 'honey', hint: 'Who tied back the curtain?' },
  { anchor: 'train', eyes: [-0.69, 0.51, 2.28], tilt: -0.29, disguise: 'pine', hint: 'I’m just ahead of the engine.' },
  { eyes: [-2.61, 3.28, -0.38], tilt: -0.38, disguise: 'midnight', hint: 'Look for mountains on the snowboard.' },
  { anchor: 'teddy', eyes: [4.56, 1.46, 1.17], tilt: -0.22, disguise: 'biscuit', hint: 'I’m next to Teddy.' },
  { eyes: [-4.08, 3.87, 1.33], tilt: 0.32, disguise: 'pine', hint: 'I’m high up below the tree star.', lunar: true },
  { eyes: [-4.19, 2.04, 1.91], tilt: -0.33, disguise: 'pine', hint: 'I’m lighting up the left branches.', lunar: true },
  { anchor: 'redGift', eyes: [-2.67, 0.89, 2.33], tilt: 0.18, disguise: 'velvet', hint: 'I picked the little red present with a gold bow.' },
  { eyes: [-1.95, 3.39, 0.62], tilt: 0.28, disguise: 'honey', hint: 'Look beside the left candles.' },
  { anchor: 'greenSock', eyes: [0.45, 2.45, 1.14], tilt: -0.44, disguise: 'pine', hint: 'I peeked inside the green stocking.' },
  { eyes: [0.12, 3.37, 0.46], tilt: 0.19, disguise: 'pine', hint: 'Follow the garland to its middle.' },
  { eyes: [3.52, 0.84, 2.96], tilt: 0.25, disguise: 'velvet', hint: 'Time to put my feet up on the stool.' },
  { eyes: [4.96, 2.57, 0.17], tilt: 2.84, disguise: 'honey', hint: 'I’m hanging from the lampshade.' },
  { eyes: [2.63, 1.22, 1.89], tilt: 0.24, disguise: 'biscuit', hint: 'I’m by the little candle on the table.' },
]

function drawFrom<T>(items: readonly T[], random: () => number) {
  let remaining: T[] = []
  let previous: T | undefined
  return () => {
    if (!remaining.length) remaining = [...items]
    const choices = remaining.filter((spot) => spot !== previous)
    const spot = choices[Math.floor(random() * choices.length)]
    previous = spot
    remaining.splice(remaining.indexOf(spot), 1)
    return spot
  }
}

function smallSize(random: () => number) {
  return 0.65 + random() * 0.25
}

export function hidingPlaces(difficulty: 'easy' | 'hard', random = Math.random) {
  const draw = drawFrom(places, random)
  return (): HidingPlace => {
    const spot = draw()
    return {
      eyes: spot[difficulty],
      size: difficulty === 'easy' ? 1 : smallSize(random),
      tilt: difficulty === 'easy' ? 0 : spot.tilt,
      hint: spot.hint,
      greenHat: difficulty === 'hard' && random() < 0.33,
    }
  }
}

export const decoyReplies = {
  impostor: 'A silver bell! This elf is a copycat.',
  snowman: 'Brrr! You found a snowman.',
  reindeer: 'Sniff, sniff! Any carrots for me?',
  gingerbread: 'You caught the gingerbread man!',
  santa: 'Ho ho ho! It’s mini Santa.',
}
export type Decoy = keyof typeof decoyReplies

// Compare positions on the back plane of the room from the camera at (0, 3.6, 12).
// Leave room for separate 44px touch targets even at a viewport width of 320px.
function separated(a: Point, b: Point) {
  const sa = 12 / (12 - a[2])
  const sb = 12 / (12 - b[2])
  return Math.hypot(a[0] * sa - b[0] * sb, (a[1] - 3.6) * sa - (b[1] - 3.6) * sb) > 2.1
}

export function availableDecoySpots(occupied: readonly Point[], spots = extremeSpots) {
  return spots.filter(spot => occupied.every(eyes => separated(spot.eyes, eyes)))
}

export function extremeRounds(random = Math.random) {
  // Draw by identity so a moved hiding place still counts towards the same cycle.
  const draw = drawFrom(extremeSpots.map((_, index) => index), random)
  return (
    finds: number,
    space: boolean,
    mode: 'extreme' | 'legendary' = 'extreme',
    locate?: (anchor: Piece, eyes: Point) => Point,
  ) => {
    const spots = extremeSpots.map(spot =>
      locate && spot.anchor ? { ...spot, eyes: locate(spot.anchor, spot.eyes) } : spot,
    )
    const kinds = Object.keys(decoyReplies) as Decoy[]
    const occupied: Point[] = []
    function position(spot: ExtremeSpot, camouflage: Camouflage): HidingPlace {
      occupied.push(spot.eyes)
      return {
        ...spot,
        camouflage,
        disguise: space && spot.lunar ? 'silver' : spot.disguise,
        size: smallSize(random),
        greenHat: false,
      }
    }
    const elf = position(spots[draw()], mode === 'legendary' ? 'background' : 'paint')
    const decoys = Array.from({ length: 3 }, () => {
      const [kind] = kinds.splice(Math.floor(random() * kinds.length), 1)
      const free = availableDecoySpots(occupied, spots)
      return { kind, place: position(free[Math.floor(random() * free.length)], 'paint') }
    })
    return { elf, decoys, golden: finds % 6 === 5 }
  }
}

// The face spans about 39% of the model height. Keep it legible on small screens.
export function elfScale(size: number, pixelsPerUnit: number) {
  // Preserve some variation on phones, from 36–41 pixels on Hard and Extreme to 43 on Easy.
  const minimumPixels = 36 + (size - 0.65) * 20
  return Math.max(size, minimumPixels / pixelsPerUnit)
}
