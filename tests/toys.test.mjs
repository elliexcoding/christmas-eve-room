import assert from 'node:assert/strict'
import test from 'node:test'
import { playOnce, pulse } from '../src/toys.ts'

test('a delayed movement stays at rest before and after its turn', () => {
  assert.equal(pulse(0, 0.25, 0.5), 0)
  assert.equal(pulse(0.25, 0.25, 0.5), 0)
  assert.equal(pulse(0.5, 0.25, 0.5), 1)
  assert.equal(pulse(0.75, 0.25, 0.5), 0)
  assert.equal(pulse(1, 0.25, 0.5), 0)
})

test('a toy finishes once, ignores extra clicks while moving and can play again', () => {
  const poses = []
  const toy = playOnce({ duration: 2, pose: t => poses.push(t) })
  assert.equal(toy.update(0, true), false)
  toy.play(1)
  toy.update(1.5, true)
  toy.play(2)
  toy.update(2.5, true)
  assert.equal(toy.update(3, true), true)
  assert.equal(toy.update(4, true), false)
  assert.deepEqual(poses, [0.25, 0.75, 0])

  toy.play(5)
  toy.update(6, true)
  toy.update(20, true)
  assert.deepEqual(poses.slice(-2), [0.5, 0])
})

test('switching off motion resets each active toy even if the frame clock returns to zero', () => {
  const poses = [0, 0]
  const toys = poses.map((_, i) => playOnce({ duration: 4, pose: t => { poses[i] = t } }))
  toys[0].play(10)
  toys[1].play(11)
  for (const toy of toys) toy.update(12, true)
  assert.deepEqual(poses, [0.5, 0.25])
  for (const toy of toys) {
    assert.equal(toy.update(0, false), true)
    assert.equal(toy.update(13, true), false)
  }
  assert.deepEqual(poses, [0, 0])
})
