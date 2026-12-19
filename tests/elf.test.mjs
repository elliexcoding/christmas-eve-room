import assert from 'node:assert/strict'
import test from 'node:test'
import { elfScale, hidingPlaces, places } from '../src/hidingPlaces.ts'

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
