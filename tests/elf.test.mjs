import assert from 'node:assert/strict'
import test from 'node:test'
import {
  availableDecoySpots, decoyReplies, elfScale, extremeRounds, extremeSpots, hidingPlaces, hintDelaySeconds, places,
} from '../src/hidingPlaces.ts'

for (const difficulty of ['easy', 'hard']) {
  test(`${difficulty} has separate hiding places for the book and the horse`, () => {
    const rug = places.filter((spot) => spot[difficulty][2] > 2.8)
    assert.ok(rug.some(({ hint }) => hint.includes('pony')))
    assert.ok(rug.some(({ hint }) => hint.includes('Once upon')))
  })

  test(`${difficulty} uses all hiding places before reuse without repeating across cycles`, () => {
    let turn = 0
    const next = hidingPlaces(difficulty, () => (turn++ < places.length ? 0.999 : 0))
    let previous
    for (let i = 0; i < 3; i++) {
      const seen = new Set()
      for (let j = 0; j < places.length; j++) {
        const place = next()
        const eyes = place.eyes.join(',')
        assert.notEqual(eyes, previous)
        assert.ok(!seen.has(eyes))
        assert.ok(place.hint.trim())
        seen.add(eyes)
        previous = eyes
      }
    }
  })
}

test('easy uses a full-sized upright elf with a red hat in every place', () => {
  const next = hidingPlaces('easy')
  for (let i = 0; i < places.length; i++) {
    const place = next()
    assert.equal(place.size, 1)
    assert.equal(place.tilt, 0)
    assert.equal(place.greenHat, false)
  }
})

test('hard varies the size and hat independently of the chosen place', () => {
  const rolls = [0, 0, 0, 0, 0.999, 0.999]
  const next = hidingPlaces('hard', () => rolls.shift())
  const small = next()
  const large = next()
  assert.equal(small.size, 0.65)
  assert.ok(large.size > 0.89 && large.size <= 0.9)
  assert.equal(small.greenHat, true)
  assert.equal(large.greenHat, false)
})

test('the projected size has a lower limit on small screens', () => {
  for (const pixels of [25, 32, 40, 100, 200]) {
    assert.ok(elfScale(0.65, pixels) * pixels >= 36)
    assert.ok(elfScale(1, pixels) * pixels >= 42)
  }
  assert.ok(elfScale(0.65, 30) < elfScale(0.9, 30))
  assert.ok(elfScale(0.9, 30) < elfScale(1, 30))
  assert.equal(elfScale(0.65, 120), 0.65)
  assert.equal(elfScale(1, 120), 1)
})

test('extreme uses 30 distinct places and clues without repeating at the boundary', () => {
  assert.equal(extremeSpots.length, 30)
  let roll = 0
  const next = extremeRounds(() => roll)
  let previous
  for (roll of [0, 0.999, 0]) {
    const seen = new Set()
    const clues = new Set()
    for (let i = 0; i < 30; i++) {
      const { elf } = next(i, false)
      const eyes = elf.eyes.join(',')
      assert.notEqual(eyes, previous)
      previous = eyes
      seen.add(eyes)
      assert.ok(elf.hint.trim())
      clues.add(elf.hint)
      assert.ok(elf.disguise)
      assert.equal(elf.size, 0.65 + roll * 0.25)
    }
    assert.equal(seen.size, 30)
    assert.equal(clues.size, 30)
  }
})

test('the silver disguise is specific to the window and tree in space', () => {
  const winter = extremeRounds(() => 0)
  const space = extremeRounds(() => 0)
  const silvers = []
  for (let i = 0; i < 30; i++) {
    const cottage = winter(i, false).elf
    const lunar = space(i, true).elf
    assert.deepEqual(lunar.eyes, cottage.eyes)
    assert.notEqual(cottage.disguise, 'silver')
    if (lunar.disguise === 'silver') silvers.push(lunar.hint)
    else assert.equal(lunar.disguise, cottage.disguise)
  }
  assert.ok(silvers.some(hint => hint.includes('glass')))
  assert.ok(silvers.some(hint => hint.includes('tree')))
})

test('three different decoys share each round without covering another figure', () => {
  const seen = new Set()
  for (const roll of [0, 0.25, 0.5, 0.75, 0.999]) {
    const next = extremeRounds(() => roll)
    for (let i = 0; i < 30; i++) {
      const { elf, decoys } = next(i, false)
      assert.equal(decoys.length, 3)
      assert.equal(new Set(decoys.map(d => d.kind)).size, 3)
      for (const { kind, place } of decoys) {
        assert.equal(place.camouflage, 'paint', kind)
        seen.add(kind)
        assert.ok(decoyReplies[kind].trim())
      }
      // Project onto a 320px portrait screen with the room's 12.3-unit field of view.
      const centres = []
      for (const { eyes: [x, y, z] } of [elf, ...decoys.map(d => d.place)]) {
        const pixels = (320 / 12.3) * 12 / (12 - z)
        const left = x * pixels
        const top = (3.6 - y) * pixels
        for (const [cx, cy] of centres) assert.ok(Math.hypot(cx - left, cy - top) >= 44)
        centres.push([left, top])
      }
    }
  }
  assert.deepEqual([...seen].sort(), ['gingerbread', 'impostor', 'reindeer', 'santa', 'snowman'])
})

test('every sequence of legal placements leaves room for the remaining decoys', () => {
  function check(occupied) {
    const free = availableDecoySpots(occupied)
    assert.ok(free.length >= 4 - occupied.length, JSON.stringify(occupied))
    if (occupied.length < 3) {
      for (const spot of free) check([...occupied, spot.eyes])
    }
  }
  for (const elf of extremeSpots) check([elf.eyes])
})

test('five finds unlock one Golden Elf round, then the cycle starts again', () => {
  const next = extremeRounds(() => 0)
  const golden = []
  for (let finds = 0; finds < 14; finds++) {
    if (next(finds, false).golden) golden.push(finds)
  }
  assert.deepEqual(golden, [5, 11])
  assert.equal(next(0, true).golden, false)
})

test('companions wear paint in both levels and only the Legendary elf copies the background', () => {
  assert.equal(hintDelaySeconds.extreme, 30)
  assert.equal(hintDelaySeconds.legendary, 30)
  for (const space of [false, true]) {
    const extreme = extremeRounds(() => 0.25)
    const legendary = extremeRounds(() => 0.25)
    for (let finds = 0; finds < extremeSpots.length; finds++) {
      const painted = extreme(finds, space, 'extreme')
      const hidden = legendary(finds, space, 'legendary')
      assert.equal(painted.elf.camouflage, 'paint')
      assert.deepEqual(hidden.elf, { ...painted.elf, camouflage: 'background' })
      assert.equal(hidden.golden, painted.golden)
      assert.deepEqual(hidden.decoys, painted.decoys)
      for (const { place } of hidden.decoys) {
        const spot = extremeSpots.find(spot => spot.hint === place.hint)
        assert.equal(place.camouflage, 'paint')
        assert.equal(place.disguise, space && spot.lunar ? 'silver' : spot.disguise)
      }
    }
  }
})

test('changing the level changes camouflage without repeating the hiding place', () => {
  const next = extremeRounds(() => 0)
  const hidden = next(0, false, 'legendary').elf
  const painted = next(0, false, 'extreme').elf
  assert.notDeepEqual(hidden.eyes, painted.eyes)
  assert.equal(hidden.camouflage, 'background')
  assert.equal(painted.camouflage, 'paint')
  for (const level of ['easy', 'hard']) assert.equal(hidingPlaces(level)().camouflage, undefined)
})
