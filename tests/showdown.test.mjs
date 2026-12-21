import assert from 'node:assert/strict'
import test from 'node:test'
import {
  Showdown, flightTime, hideTime, incomingTime, levels, riseTime, roundTime, target, onTarget, welcomeDip,
} from '../src/showdown.ts'

const spots = levels.easy.spots
const releaseAt = 4000 // Easy mode
const intermediateReleaseAt = 2500

test('each snowbank has a distinct target in landscape and portrait', () => {
  for (const [width, height] of [[1200, 700], [360, 780]]) {
    for (const index of spots.keys()) {
      const { x, y } = target(index, width, height)
      for (const other of spots.keys())
        assert.equal(onTarget(other, x, y, width, height), index === other)
    }
  }
})

test('seven Intermediate banks keep separate 44-pixel or larger targets with room for antlers', () => {
  assert.equal(levels.easy.spots.length, 5)
  assert.equal(levels.intermediate.spots.length, 7)
  for (const [width, height] of [[320, 568], [375, 812], [768, 1024], [860, 1000], [568, 320], [1280, 720]]) {
    const banks = levels.intermediate.spots.map((_, i) => target(i, width, height, 'intermediate'))
    for (const bank of banks) {
      const { x, y, size } = bank
      assert.ok(size * 0.64 >= 44)
      assert.ok(x - size * 0.4 >= 0 && x + size * 0.44 <= width)
      assert.ok(y - size * 0.4 > 54 && y + size * 0.32 < height * 0.78)
      for (const other of banks) {
        if (bank === other) continue
        const gap = Math.max(Math.abs(other.x - x), Math.abs(other.y - y))
        assert.ok(gap > size * 0.44 + other.size * 0.32)
      }
    }
  }
})

test('a miss takes time to reload and a hit scores once on arrival', () => {
  const game = new Showdown()
  game.throwAt(10, 10, 1000, 1000)
  game.advance(flightTime)
  game.throwAt(500, 400, 1000, 1000)
  assert.equal(game.shot, undefined)
  game.advance(250)
  game.throwAt(500, 400, 1000, 1000)
  game.advance(flightTime - 1)
  assert.equal(game.score, 0)
  game.advance(1)
  assert.equal(game.score, 10)
  game.advance(900)
  assert.notEqual(game.elves[0].spot, 1)
  assert.equal(game.score, 10)
  assert.equal(game.lives, 5)
})

test('only snowballs that arrive before release interrupt the elf, even on a slow frame', () => {
  for (const early of [0, 1]) {
    const game = new Showdown()
    game.advance(releaseAt - flightTime - early)
    game.throwAt(500, 400, 1000, 1000)
    game.advance(flightTime + 50)
    assert.equal(game.incoming, !early)
    assert.equal(game.score, early * 10)
  }
})

test('ducking blocks throws and protects the player only at impact', () => {
  const game = new Showdown()
  game.ducking = true
  game.throwAt(500, 400, 1000, 1000)
  assert.equal(game.shot, undefined)
  game.advance(releaseAt + incomingTime)
  assert.equal(game.lives, 5)
  game.advance(900)
  game.advance(releaseAt + incomingTime - 1)
  game.ducking = false
  game.advance(1)
  assert.equal(game.lives, 4)
})

test('five hits or 60 seconds end play and prevent further throws', () => {
  for (const timedOut of [true, false]) {
    const game = new Showdown()
    if (timedOut) {
      game.ducking = true
      game.advance(roundTime)
    } else {
      for (let i = 0; i < 5; i++) {
        game.advance(releaseAt + incomingTime)
        game.advance(900)
      }
    }
    assert.equal(game.over, true)
    assert.equal(game.lives, timedOut ? 5 : 0)
    game.throwAt(500, 400, 1000, 1000)
    assert.equal(game.shot, undefined)
  }
})

test('a shot still in flight at the end of a round earns no points', () => {
  const game = new Showdown()
  game.ducking = true
  for (let i = 0; i < 10; i++) {
    game.advance(releaseAt + incomingTime)
    game.advance(900)
  }
  game.ducking = false
  game.advance(roundTime - game.time - flightTime + 1)
  const { x, y } = target(game.elves[0].spot, 500, 600)
  game.throwAt(x, y, 500, 600)
  assert.ok(game.shot)
  game.advance(flightTime)
  assert.equal(game.score, 0)
})

test('ducking and standing move smoothly regardless of frame rate', () => {
  const game = new Showdown()
  const slow = new Showdown()
  for (const ducking of [true, false]) {
    game.ducking = slow.ducking = ducking
    for (let i = 0; i < 30; i++) {
      const previous = game.duckDepth
      game.advance(10)
      assert.ok(ducking ? game.duckDepth > previous : game.duckDepth < previous)
      assert.ok(Math.abs(game.duckDepth - previous) < 0.1)
    }
    slow.advance(300)
    assert.ok(Math.abs(slow.duckDepth - game.duckDepth) < 1e-10)
    assert.ok(Math.abs(game.duckDepth - Number(ducking)) < 0.005)
  }
})

test('releasing mid-duck preserves momentum and allows an immediate throw', () => {
  const game = new Showdown()
  game.ducking = true
  game.advance(70)
  const depth = game.duckDepth
  game.ducking = false
  game.throwAt(500, 400, 1000, 1000)
  assert.ok(game.shot)
  game.advance(1)
  assert.ok(game.duckDepth > depth && game.duckDepth < depth + 0.01)
  game.advance(100)
  assert.ok(game.duckDepth < depth)
})

test('ducking just before impact protects the player before the animation finishes', () => {
  const game = new Showdown()
  game.advance(releaseAt + incomingTime - 1)
  game.ducking = true
  game.advance(1)
  assert.ok(game.duckDepth < 0.01)
  assert.equal(game.lives, 5)
  assert.equal(game.result, 'You ducked!')
})

test('a Santa hit costs one heart on arrival and cancels the elf throw', () => {
  const game = new Showdown()
  game.score = 20
  const { x, y } = target(game.santaSpot, 375, 812)
  game.advance(releaseAt - flightTime - 1)
  game.throwAt(x, y, 375, 812)
  game.advance(flightTime - 1)
  assert.equal(game.lives, 5)
  game.advance(1)
  assert.equal(game.result, 'You hit Santa! −1 heart')
  assert.equal(game.score, 20)
  assert.equal(game.lives, 4)
  game.advance(600)
  game.throwAt(x, y, 375, 812)
  assert.equal(game.shot, undefined)
  game.advance(500)
  assert.equal(game.lives, 4)
  assert.equal(game.incoming, false)
})

test('a miss near Santa and a snowball arriving after he hides cost nothing', () => {
  const game = new Showdown()
  const { x, y, size } = target(game.santaSpot, 1280, 800)
  game.throwAt(x + 0.31 * size, y - 0.29 * size, 1280, 800)
  game.advance(releaseAt - flightTime)
  assert.equal(game.result, undefined)
  game.throwAt(x, y, 1280, 800)
  game.advance(flightTime)
  assert.equal(game.incoming, true)
  assert.equal(game.lives, 5)
})

test('Santa changes snowbanks, avoids both elf positions and can take the last heart', () => {
  const game = new Showdown()
  for (let lives = 5; lives > 0; lives--) {
    const { santaSpot } = game
    const { spot } = game.elves[0]
    assert.notEqual(spot, santaSpot)
    const { x, y } = target(santaSpot, 900, 600)
    game.throwAt(x, y, 900, 600)
    game.advance(flightTime)
    assert.equal(game.lives, lives - 1)
    assert.equal(game.over, lives === 1)
    game.advance(900)
    if (!game.over) {
      assert.notEqual(game.santaSpot, spot)
      assert.notEqual(game.santaSpot, santaSpot)
    }
  }
  assert.equal(game.score, 0)
  assert.equal(new Showdown().lives, 5)
})

test('On Easy, Santa’s hat, mittens and sign count, but empty space and other banks are safe', () => {
  for (const [width, height] of [[1280, 800], [320, 600], [710, 330]]) {
    for (const index of spots.keys()) {
      const { x, y, size } = target(index, width, height)
      function throwAt(aimX, aimY) {
        const game = new Showdown()
        game.santaSpot = index
        game.elves[0].spot = (index + 1) % spots.length
        game.throwAt(aimX, aimY, width, height)
        game.advance(flightTime)
        return game.lives
      }
      for (const [dx, dy] of [[0, -0.33], [-0.21, -0.205], [0.318, 0.165], [0.332, -0.047]]) {
        assert.equal(throwAt(x + dx * size, y + dy * size), 4)
      }
      assert.equal(throwAt(x + 0.31 * size, y - 0.29 * size), 5)
      for (const other of spots.keys()) {
        const aim = target(other, width, height)
        assert.equal(throwAt(aim.x, aim.y), index === other ? 4 : 5)
      }
    }
  }
})

test('the entrance protects both targets and preserves the full round and first throw', () => {
  for (const [entrance, duration] of [['welcome', welcomeDip + riseTime], ['replay', riseTime]]) {
    const game = new Showdown(entrance)
    game.advance(duration - 1)
    assert.equal(game.time, 0)
    assert.equal(game.readyIn, 1)
    game.throwAt(320, 640, 1000, 1000)
    assert.equal(game.shot, undefined)
    game.advance(21)
    assert.equal(game.time, 20)
    assert.equal(game.readyIn, 0)
    game.advance(releaseAt - 21)
    assert.equal(game.incoming, false)
    game.advance(1)
    assert.equal(game.incoming, true)
  }
})

test('both characters change banks while hidden and stay there throughout the rise', () => {
  const game = new Showdown()
  game.throwAt(500, 400, 1000, 1000)
  game.advance(flightTime)
  game.advance(hideTime - 1)
  assert.deepEqual([game.elves[0].spot, game.santaSpot], [1, 3])
  game.advance(1)
  const { santaSpot } = game
  const { spot } = game.elves[0]
  assert.notEqual(spot, 1)
  assert.notEqual(santaSpot, 3)
  assert.equal(game.readyIn, riseTime)
  const { x, y } = target(spot, 1000, 1000)
  game.advance(riseTime - 1)
  game.throwAt(x, y, 1000, 1000)
  assert.equal(game.shot, undefined)
  game.advance(1)
  assert.deepEqual([game.elves[0].spot, game.santaSpot], [spot, santaSpot])
  assert.equal(game.age, 0)
  game.throwAt(x, y, 1000, 1000)
  game.advance(flightTime)
  assert.equal(game.score, 20)
})

test('Intermediate gives 2.5 seconds before the elves throw and one second to duck', () => {
  for (const ducking of [true, false]) {
    const game = new Showdown('none', 'intermediate')
    game.advance(intermediateReleaseAt - 1)
    assert.equal(game.incoming, false)
    game.advance(1)
    assert.equal(game.incoming, true)
    game.advance(999)
    assert.equal(game.lives, 5)
    game.ducking = ducking
    game.advance(1)
    assert.equal(game.lives, ducking ? 5 : 4)
  }
})

function aimAt(game, spot) {
  const { x, y } = target(spot, 375, 812, game.difficulty)
  game.throwAt(x, y, 375, 812)
  game.advance(flightTime)
}

test('Intermediate awards ten points per elf in either order and ignores repeat hits', () => {
  for (const [first, second] of [[1, 4], [4, 1]]) {
    const game = new Showdown('none', 'intermediate')
    aimAt(game, first)
    assert.equal(game.score, 10)
    assert.equal(game.result, undefined)
    game.advance(300)
    aimAt(game, first)
    assert.equal(game.score, 10)
    game.advance(300)
    aimAt(game, second)
    assert.equal(game.score, 20)
    assert.equal(game.result, 'Hit! +10')
  }
})

test('Intermediate moves all four characters under cover and keeps both friends off previous elf banks', () => {
  const game = new Showdown('none', 'intermediate')
  for (let turn = 0; turn < 20; turn++) {
    const before = game.elves.map(elf => elf.spot)
    const santa = game.santaSpot
    const reindeer = game.reindeerSpot
    aimAt(game, before[0])
    game.advance(300)
    aimAt(game, before[1])
    assert.equal(game.score, (turn + 1) * 20)
    game.advance(hideTime - 1)
    assert.deepEqual(game.elves.map(elf => elf.spot), before)
    game.advance(1)
    const after = game.elves.map(elf => elf.spot)
    assert.equal(new Set([...after, game.santaSpot, game.reindeerSpot]).size, 4)
    assert.ok(game.reindeerSpot >= 0 && game.reindeerSpot < 7)
    assert.ok(![...before, reindeer].includes(game.reindeerSpot))
    assert.ok(![...before, santa].includes(game.santaSpot))
    assert.ok(after.every((spot, i) => spot !== before[i]))
    game.advance(riseTime)
  }
})

test('a late first hit still leaves the other elf free to throw on the same frame', () => {
  const game = new Showdown('none', 'intermediate')
  game.advance(intermediateReleaseAt - flightTime - 1)
  const { x, y } = target(1, 1000, 1000, game.difficulty)
  game.throwAt(x, y, 1000, 1000)
  game.advance(flightTime + incomingTime + 1)
  assert.equal(game.score, 10)
  assert.equal(game.lives, 4)
})

test('the first hit never extends the Intermediate deadline for the second snowball', () => {
  for (const early of [0, 1]) {
    const game = new Showdown('none', 'intermediate')
    aimAt(game, 4)
    game.advance(intermediateReleaseAt - game.time - flightTime - early)
    const { x, y } = target(1, 1000, 1000, game.difficulty)
    game.throwAt(x, y, 1000, 1000)
    game.advance(flightTime + 50)
    assert.equal(game.incoming, !early)
    assert.equal(game.score, early ? 20 : 10)
  }
})

test('hitting Santa after one elf keeps the points and cancels the remaining attack', () => {
  const game = new Showdown('none', 'intermediate')
  aimAt(game, 4)
  game.advance(300)
  aimAt(game, game.santaSpot)
  assert.equal(game.lives, 4)
  assert.equal(game.score, 10)
  game.advance(hideTime + riseTime)
  game.advance(intermediateReleaseAt - 1)
  assert.equal(game.incoming, false)
  assert.equal(game.lives, 4)
  assert.equal(game.score, 10)
})

test('only Intermediate has a reindeer and a direct hit costs one heart on arrival', () => {
  assert.equal(new Showdown().reindeerSpot, undefined)
  const game = new Showdown('none', 'intermediate')
  assert.ok(Number.isInteger(game.reindeerSpot))
  aimAt(game, 1)
  game.advance(300)
  const { x, y } = target(game.reindeerSpot, 375, 812, game.difficulty)
  game.throwAt(x, y, 375, 812)
  game.advance(flightTime - 1)
  assert.equal(game.lives, 5)
  game.advance(1)
  assert.equal(game.lives, 4)
  assert.equal(game.score, 10)
  assert.equal(game.result, 'You hit the reindeer! −1 heart')
  game.advance(hideTime + riseTime)
  assert.equal(game.lives, 4)
  assert.equal(game.age, 0)
})

test('on Intermediate the former signs and grips are safe to hit', () => {
  for (const spot of ['santaSpot', 'reindeerSpot']) {
    for (const [dx, dy] of [[0.332, -0.047], [0.335, 0.167]]) {
      const game = new Showdown('none', 'intermediate')
      const { x, y, size } = target(game[spot], 375, 812, game.difficulty)
      game.throwAt(x + dx * size, y + dy * size, 375, 812)
      game.advance(flightTime)
      assert.equal(game.lives, 5)
      assert.equal(game.result, undefined)
      game.advance(intermediateReleaseAt - flightTime)
      assert.equal(game.incoming, true)
    }
  }
})

test('direct antler hits count but gaps around the antlers and late hits are safe', () => {
  for (const [width, height] of [[320, 568], [1280, 720]]) {
    for (const [dx, dy, late, lives] of [
      [-0.28, -0.23, false, 4],
      [0.05, -0.31, false, 5], [0.22, -0.32, false, 5], [0, 0, true, 5],
    ]) {
      const game = new Showdown('none', 'intermediate')
      const { x, y, size } = target(game.reindeerSpot, width, height, game.difficulty)
      if (late) game.advance(intermediateReleaseAt - flightTime)
      game.throwAt(x + dx * size, y + dy * size, width, height)
      game.advance(flightTime)
      assert.equal(game.lives, lives)
      assert.equal(game.incoming, late)
    }
  }
})
