// Each bank specifies the eye position as fractions of the screen and a size multiplier.
const easyBanks = [
  [0.18, 0.40, 0.86], [0.5, 0.40, 0.86], [0.82, 0.40, 0.86],
  [0.32, 0.64, 1], [0.68, 0.64, 1],
]
const wideBanks = [
  [0.14, 0.39, 0.86], [0.38, 0.39, 0.86], [0.62, 0.39, 0.86], [0.86, 0.39, 0.86],
  [0.255, 0.63, 1], [0.5, 0.63, 1], [0.745, 0.63, 1],
]
const narrowBanks = [
  [0.32, 0.255, 0.86], [0.68, 0.255, 0.86],
  [0.18, 0.46, 0.93], [0.5, 0.46, 0.93], [0.82, 0.46, 0.93],
  [0.32, 0.665, 1], [0.68, 0.665, 1],
]

// All times are milliseconds of active play. Pausing stops this clock.
export const levels = {
  easy: { spots: easyBanks, startingSpots: [1], releaseAt: 4000 },
  intermediate: { spots: wideBanks, startingSpots: [1, 4], releaseAt: 2500 },
} as const
export type Difficulty = keyof typeof levels
export const roundTime = 60_000
export const incomingTime = 1000
export const flightTime = 320
export const hideTime = 400
export const riseTime = 500
const exchangeTime = hideTime + riseTime
export const welcomeDip = 240

export function wideGarden(difficulty: Difficulty, width: number, height: number) {
  return difficulty === 'intermediate' && width >= 0.86 * height
}

export function target(index: number, width: number, height: number, difficulty: Difficulty = 'easy') {
  const wide = wideGarden(difficulty, width, height)
  const narrow = difficulty === 'intermediate' && !wide
  const [x, y, scale] = (narrow ? narrowBanks : levels[difficulty].spots)[index]
  const maxWidth = wide ? 0.305 : 0.4
  const size = Math.min(width * maxWidth, height * (narrow ? 0.215 : 0.28)) * scale
  return { x: x * width, y: y * height, size }
}

export function onTarget(index: number, x: number, y: number, width: number, height: number, difficulty: Difficulty = 'easy') {
  const elf = target(index, width, height, difficulty)
  const radius = Math.max(22, elf.size * 0.32)
  return Math.abs(x - elf.x) <= radius && Math.abs(y - elf.y) <= radius
}

export const santaHit = 'You hit Santa! −1 heart'
export const santaSign = { x: 0.332, y: 0.047, radius: 0.106 }

// Only penalise a direct hit. Leave the space around the hat and sign safe.
function hitsSanta(santa: ReturnType<typeof target>, x: number, y: number) {
  const dx = (x - santa.x) / santa.size
  const dy = (santa.y - y) / santa.size
  const head = (dx / 0.244) ** 2 + (dy / 0.3) ** 2 <= 1
  const hat = (dx / 0.22) ** 2 + ((dy - 0.18) / 0.166) ** 2 <= 1
  const pompom = Math.hypot(dx + 0.21, dy - 0.205) <= 0.073
  const coat = dy < -0.13 && dy > -0.3 && Math.abs(dx) < 0.293
  const mitten = Math.hypot(dx - 0.318, dy + 0.165) <= 0.065
  const board = Math.hypot(dx - santaSign.x, dy - santaSign.y) <= santaSign.radius
  return head || hat || pompom || coat || mitten || board
}

type Result = 'Hit! +10' | 'You ducked!' | 'You lost a heart!' | typeof santaHit
type Elf = { spot: number, hitAt?: number }
type Shot = { x: number, y: number, start: number, hit?: Elf | 'santa' }

export class Showdown {
  time = 0
  score = 0
  lives = 5
  readonly elves: Elf[]
  santaSpot = 3
  ducking = false
  duckDepth = 0
  private duckVelocity = 0
  shot?: Shot
  result?: Result
  private appeared = 0
  private ready = 0
  private opening = 0

  readonly difficulty: Difficulty
  readonly bankCount: number
  readonly releaseAt: number
  readonly warningAt: number

  constructor(entrance: 'welcome' | 'replay' | 'none' = 'none', difficulty: Difficulty = 'easy') {
    this.difficulty = difficulty
    const level = levels[difficulty]
    this.elves = level.startingSpots.map(spot => ({ spot }))
    this.bankCount = level.spots.length
    this.releaseAt = level.releaseAt
    this.warningAt = this.releaseAt - 1400
    if (entrance !== 'none') this.opening = riseTime
    if (entrance === 'welcome') this.opening += welcomeDip
  }

  // The characters are in position when the next throw becomes available.
  get readyIn() {
    return this.result ? exchangeTime - this.age : this.opening
  }

  get age() {
    return this.time - this.appeared
  }

  get over() {
    return this.time >= roundTime || this.lives === 0
  }

  get incoming() {
    return !this.result && this.age >= this.releaseAt
  }

  throwAt(x: number, y: number, width: number, height: number) {
    if (this.over || this.readyIn > 0 || this.ducking || this.incoming || this.time < this.ready) return
    const shot: Shot = { x: x / width, y: y / height, start: this.time }
    shot.hit = this.elves.find(elf =>
      elf.hitAt === undefined && onTarget(elf.spot, x, y, width, height, this.difficulty))
    const santa = target(this.santaSpot, width, height, this.difficulty)
    if (!shot.hit && hitsSanta(santa, x, y)) shot.hit = 'santa'
    this.shot = shot
    this.ready = this.time + 550
  }

  private pickBank(excluded: number[]) {
    const choices = levels[this.difficulty].spots.map((_, i) => i).filter(i => !excluded.includes(i))
    return choices[Math.floor(Math.random() * choices.length)]
  }

  // A critically damped spring preserves velocity when the player changes direction.
  // Only the animation follows the spring. Protection follows the button immediately.
  private animateDuck(ms: number) {
    const goal = this.ducking ? 1 : 0
    const offset = this.duckDepth - goal
    const rate = 0.026 // 90% of the movement in 150 ms
    const decay = Math.exp(-rate * ms)
    const travel = (this.duckVelocity + rate * offset) * ms
    this.duckDepth = goal + (offset + travel) * decay
    this.duckVelocity = (this.duckVelocity - rate * travel) * decay
  }

  advance(ms: number) {
    if (this.over) return
    this.animateDuck(ms)
    const leadIn = Math.min(ms, this.opening)
    this.opening -= leadIn
    const previousAge = this.age
    this.time = Math.min(roundTime, this.time + (ms - leadIn))
    if (this.result) {
      // Reserve a safe bank for Santa before placing the second elf.
      if (previousAge < hideTime && this.age >= hideTime) {
        const previous = this.elves.map(elf => elf.spot)
        const [first, second] = this.elves
        first.spot = this.pickBank(previous)
        this.santaSpot = this.pickBank([...previous, first.spot, this.santaSpot])
        if (second) second.spot = this.pickBank([first.spot, this.santaSpot, second.spot])
        for (const elf of this.elves) elf.hitAt = undefined
      }
      if (this.readyIn <= 0) {
        this.result = undefined
        this.appeared = this.time
      }
      return
    }
    if (this.shot && this.time >= this.shot.start + flightTime) {
      const impact = this.shot.start + flightTime
      const hit = this.shot.hit
      this.shot = undefined
      if (hit && impact < this.appeared + this.releaseAt) {
        if (hit !== 'santa') {
          hit.hitAt = this.time
          this.score += 10
          if (this.elves.every(elf => elf.hitAt !== undefined)) this.result = 'Hit! +10'
        } else {
          this.lives--
          this.result = santaHit
        }
      }
    }
    if (!this.result && this.age >= this.releaseAt + incomingTime) {
      if (!this.ducking) this.lives--
      this.result = this.ducking ? 'You ducked!' : 'You lost a heart!'
    }
    if (this.result) this.appeared = this.time
  }
}
