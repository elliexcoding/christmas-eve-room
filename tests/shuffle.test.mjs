import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Vector3 } from 'three'
import { extremeRounds, extremeSpots } from '../src/hidingPlaces.ts'
import { layouts, nextLayouts, roomShuffle } from '../src/shuffle.ts'

for (const [mode, min, max] of [['extreme', 3, 5], ['legendary', 6, 8]]) {
  test(`${mode} moves ${min}–${max} pieces from home and between rounds`, () => {
    for (const previous of [[], ...layouts]) {
      const choices = nextLayouts(previous, mode)
      assert.ok(choices.length > 1)
      for (const next of choices) {
        const changed = new Set(previous).symmetricDifference(new Set(next))
        assert.ok(changed.size >= min && changed.size <= max)
      }
    }
  })
}

test('each layout keeps the rug clear and swaps decorations in pairs', () => {
  for (const layout of layouts) {
    assert.equal(new Set(layout).size, layout.length)
    for (const group of [
      ['horse', 'train', 'book'], ['redGift', 'creamGift'], ['greenSock', 'redSock'], ['ruby', 'gold'],
    ]) {
      const count = group.filter(name => layout.includes(name)).length
      assert.ok(count === 0 || count === group.length)
    }
  }
})

test('a hiding place follows a turned book and returns without drift', () => {
  let redraws = 0
  const shuffle = roomShuffle(() => redraws++)
  const shelf = new Group()
  shelf.position.set(4, 0, 0)
  const book = new Group()
  shelf.add(book)
  book.position.set(1, 2, 3)
  shuffle.add('book', book, [2, 0, 0], Math.PI / 2)
  shuffle.apply([])
  assert.equal(redraws, 0)
  const eyes = [5, 2, 4]
  for (let i = 0; i < 3; i++) {
    shuffle.apply(['book'])
    assert.deepEqual(shuffle.eyes('book', eyes), [8, 2, 3])
    shuffle.apply([])
    assert.deepEqual(book.position.toArray(), [1, 2, 3])
    assert.equal(book.rotation.y, 0)
    assert.deepEqual(shuffle.eyes('book', eyes), [5, 2, 4])
  }
  assert.equal(redraws, 6)
})

test('the green stocking carries its hiding place when it swaps with the red one', () => {
  const shuffle = roomShuffle(() => {})
  const green = new Group()
  const red = new Group()
  red.position.set(1, 0, 0)
  shuffle.swap('greenSock', green, 'redSock', red)
  shuffle.apply(['greenSock', 'redSock'])
  assert.equal(green.position.x, 1)
  assert.equal(red.position.x, 0)
  assert.deepEqual(shuffle.eyes('greenSock', [0, 2, 3]), [1, 2, 3])
  shuffle.apply([])
  assert.equal(green.position.x, 0)
  assert.equal(red.position.x, 1)
})

test('the elf and decoys use the latest positions throughout one hiding cycle', () => {
  const next = extremeRounds(() => 0)
  const clues = new Set()
  const anchors = new Set()
  for (let i = 0; i < extremeSpots.length; i++) {
    const shift = new Vector3(i % 2 ? 1 : -1, 0, 0)
    const locate = (_, eyes) => new Vector3(...eyes).add(shift).toArray()
    const { elf, decoys } = next(i, false, 'extreme', locate)
    clues.add(elf.hint)
    const centres = []
    for (const place of [elf, ...decoys.map(decoy => decoy.place)]) {
      const spot = extremeSpots.find(p => p.hint === place.hint)
      if (spot.anchor) anchors.add(spot.anchor)
      assert.deepEqual(place.eyes, spot.anchor ? locate(spot.anchor, spot.eyes) : spot.eyes)
      const [x, y, z] = place.eyes
      const scale = 320 / 12.3 * 12 / (12 - z)
      const centre = new Vector3(x * scale, (3.6 - y) * scale, 0)
      for (const other of centres) assert.ok(centre.distanceTo(other) >= 44)
      centres.push(centre)
    }
  }
  assert.equal(clues.size, 30)
  assert.deepEqual([...anchors].sort(), ['book', 'greenSock', 'guard', 'horse', 'redGift', 'teddy', 'train'])
})
