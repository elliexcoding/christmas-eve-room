import assert from 'node:assert/strict'
import test from 'node:test'
import {
  Showdown, flightTime, hideTime, incomingTime, releaseAt, riseTime, roundTime, target, spots, onTarget, welcomeDip,
} from '../src/showdown.ts'

test('each snowbank has a distinct target in landscape and portrait', () => {
  for (const [width, height] of [[1200, 700], [360, 780]]) {
    for (const index of spots.keys()) {
      const { x, y } = target(index, width, height)
      for (const other of spots.keys())
        assert.equal(onTarget(other, x, y, width, height), index === other)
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
  assert.notEqual(game.spot, 1)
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
  const { x, y } = target(game.spot, 500, 600)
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
    const { spot, santaSpot } = game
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

test('Santa’s hat, mittens and sign count, but empty space and other banks are safe', () => {
  for (const [width, height] of [[1280, 800], [320, 600], [710, 330]]) {
    for (const index of spots.keys()) {
      const { x, y, size } = target(index, width, height)
      function throwAt(aimX, aimY) {
        const game = new Showdown()
        game.santaSpot = index
        game.spot = (index + 1) % spots.length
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
  assert.deepEqual([game.spot, game.santaSpot], [1, 3])
  game.advance(1)
  const { spot, santaSpot } = game
  assert.notEqual(spot, 1)
  assert.notEqual(santaSpot, 3)
  assert.equal(game.readyIn, riseTime)
  const { x, y } = target(spot, 1000, 1000)
  game.advance(riseTime - 1)
  game.throwAt(x, y, 1000, 1000)
  assert.equal(game.shot, undefined)
  game.advance(1)
  assert.deepEqual([game.spot, game.santaSpot], [spot, santaSpot])
  assert.equal(game.age, 0)
  game.throwAt(x, y, 1000, 1000)
  game.advance(flightTime)
  assert.equal(game.score, 20)
})
