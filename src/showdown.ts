// All times are milliseconds of active play. Pausing stops this clock.
export const roundTime = 60_000
export const warningAt = 2600
export const releaseAt = 4000
export const incomingTime = 1000
export const flightTime = 320
export const hideTime = 400
export const riseTime = 500
const exchangeTime = hideTime + riseTime
export const welcomeDip = 240
export const spots = [
  [0.18, 0.40], [0.5, 0.40], [0.82, 0.40],
  [0.32, 0.64], [0.68, 0.64],
]

export function target(index: number, width: number, height: number) {
  const [x, y] = spots[index]
  const size = Math.min(width * 0.4, height * 0.28) * (index < 3 ? 0.86 : 1)
  return { x: x * width, y: y * height, size }
}

export function onTarget(index: number, x: number, y: number, width: number, height: number) {
  const elf = target(index, width, height)
  const radius = Math.max(22, elf.size * 0.32)
  return Math.abs(x - elf.x) <= radius && Math.abs(y - elf.y) <= radius
}

export const santaHit = 'You hit Santa! −1 heart'
export const santaSign = { x: 0.332, y: 0.047, radius: 0.106 }

// Only penalise a direct hit. Leave the space around the hat and sign safe.
function hitsSanta(index: number, x: number, y: number, width: number, height: number) {
  const santa = target(index, width, height)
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
type Shot = { x: number, y: number, start: number, hit?: 'elf' | 'santa' }

export class Showdown {
  time = 0
  score = 0
  lives = 5
  spot = 1
  santaSpot = 3
  ducking = false
  duckDepth = 0
  private duckVelocity = 0
  shot?: Shot
  result?: Result
  private appeared = 0
  private ready = 0
  private opening = 0

  constructor(entrance: 'welcome' | 'replay' | 'none' = 'none') {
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
    return !this.result && this.age >= releaseAt
  }

  throwAt(x: number, y: number, width: number, height: number) {
    if (this.over || this.readyIn > 0 || this.ducking || this.incoming || this.time < this.ready) return
    const shot: Shot = { x: x / width, y: y / height, start: this.time }
    if (onTarget(this.spot, x, y, width, height)) shot.hit = 'elf'
    else if (hitsSanta(this.santaSpot, x, y, width, height)) shot.hit = 'santa'
    this.shot = shot
    this.ready = this.time + 550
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
      // Change banks only while both characters are below the snow.
      if (previousAge < hideTime && this.age >= hideTime) {
        const previous = this.spot
        this.spot = (previous + 1 + Math.floor(Math.random() * (spots.length - 1))) % spots.length
        // Do not put Santa where the player was just aiming at the elf.
        const choices = spots.map((_, i) => i)
          .filter(i => i !== previous && i !== this.spot && i !== this.santaSpot)
        this.santaSpot = choices[Math.floor(Math.random() * choices.length)]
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
      if (hit && impact < this.appeared + releaseAt) {
        if (hit === 'elf') {
          this.score += 10
          this.result = 'Hit! +10'
        } else {
          this.lives--
          this.result = santaHit
        }
        this.appeared = this.time
        return
      }
    }
    if (this.age >= releaseAt + incomingTime) {
      if (!this.ducking) this.lives--
      this.result = this.ducking ? 'You ducked!' : 'You lost a heart!'
      this.appeared = this.time
    }
  }
}
