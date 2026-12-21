import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { connectTrain, playOnce } from '../src/toys.ts'
import { trainRoute } from '../src/trainRoute.ts'

function room(storage = new Map()) {
  const toys = {}
  for (const name of ['train', 'horse', 'nutcracker', 'gingerbread', 'teddy']) {
    toys[name] = { duration: name === 'teddy' ? 1 : 2, pose() {} }
  }
  const journeys = []
  connectTrain(toys, { duration: 10, pose: t => journeys.push(t) }, () => ({
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
  }))
  const animations = Object.fromEntries(Object.entries(toys).map(([name, toy]) =>
    [name, toy.playback ?? playOnce(toy)]))
  return {
    journeys,
    select(name, time) { animations[name].play(time) },
    update(time, enabled = true) {
      for (const animation of Object.values(animations)) animation.update(time, enabled)
    },
  }
}

test('only the fifth distinct toy starts the journey, after its own animation', () => {
  const { select, update, journeys } = room()
  for (const name of ['horse', 'nutcracker', 'horse', 'gingerbread', 'train']) select(name, 1)
  update(4)
  assert.deepEqual(journeys, [])
  select('teddy', 5)
  select('teddy', 5.5)
  update(5.9)
  assert.deepEqual(journeys, [])
  update(7)
  assert.deepEqual(journeys, [0.1])
  update(18)
  select('horse', 19)
  update(22)
  assert.deepEqual(journeys, [0.1, 0])
  select('train', 23)
  update(25)
  assert.equal(journeys.at(-1), 0.2)
})

test('a flight keeps progress and a reload restores only this tab’s Golden Train', () => {
  const tab = new Map()
  const first = room(tab)
  for (const name of ['teddy', 'gingerbread', 'nutcracker']) first.select(name, 1)
  first.update(1.1, false)
  const next = room(tab)
  next.select('horse', 1)
  next.select('train', 2)
  next.update(3.9)
  assert.deepEqual(next.journeys, [])
  next.update(5)
  assert.deepEqual(next.journeys, [0.1])
  next.update(5.1, false)
  next.update(8)
  assert.deepEqual(next.journeys, [0.1, 0])
  const restored = room(tab)
  assert.deepEqual(restored.journeys, [0])
  restored.select('train', 1)
  restored.update(2)
  assert.deepEqual(restored.journeys, [0, 0.1])
  assert.deepEqual(room().journeys, [])
})

test('a flight during the fifth movement defers departure until the room is ready', () => {
  const { select, update, journeys } = room()
  for (const name of ['teddy', 'horse', 'gingerbread', 'train', 'nutcracker']) select(name, 1)
  update(2, false)
  update(6, false)
  assert.deepEqual(journeys, [])
  update(7)
  update(8)
  assert.equal(journeys.at(-1), 0.1)
})

test('both routes circle the tree and meet the train straight at the rug', () => {
  const base = new T.Group()
  base.position.set(-1.51, 0.02, 2.14)
  base.rotation.y = -0.09
  for (const space of [false, true]) {
    const route = trainRoute(base, space)
    const points = route.getSpacedPoints(120)
    assert.ok(points[0].distanceTo(new T.Vector3(0.26, 0, 0)) < 0.001)
    assert.ok(points.at(-1).distanceTo(points[0]) < 0.001)
    assert.ok(route.getTangentAt(0).x > 0.99)
    const wagon = 1 - 0.725 / route.getLength()
    assert.ok(route.getPointAt(wagon).distanceTo(new T.Vector3(-0.465, 0, 0)) < 0.002)
    assert.ok(route.getTangentAt(wagon).x > 0.999)
    const world = points.map(p => base.localToWorld(p))
    assert.ok(world.every(p => p.y >= 0 && p.z > -1.2))
    assert.ok(world.some(p => p.x < -5))
    assert.ok(world.some(p => p.z < -0.6))
    assert.ok(world.some(p => p.x < -3.5 && p.z > 1.6))
    const peak = Math.max(...world.map(p => p.y))
    assert.equal(peak > 3.6, space)
  }
})
