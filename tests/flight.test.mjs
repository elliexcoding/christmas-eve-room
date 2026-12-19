import assert from 'node:assert/strict'
import test from 'node:test'
import { flightDuration, flightPose } from '../src/flightPose.ts'

test('the star field covers the change from the cottage to the Moon', () => {
  let previous = flightPose(0)
  assert.equal(previous.lunar, false)
  assert.equal(previous.launch, 0)
  for (let i = 1; i <= 120; i++) {
    const current = flightPose((i * flightDuration) / 120)
    assert.ok(current.launch >= previous.launch)
    if (previous.lunar !== current.lunar) {
      assert.equal(previous.skyOpacity, 1)
      assert.equal(current.skyOpacity, 1)
      assert.equal(current.launch, 1)
      assert.ok(current.surfaceY < -3)
    }
    previous = current
  }
  assert.equal(previous.lunar, true)
})

test('the camera and window light settle after touchdown, even after a delayed frame', () => {
  const landed = flightPose(flightDuration)
  for (const key of ['shake', 'roll', 'speed', 'approach', 'skyOpacity', 'ignition', 'surfaceY']) {
    assert.equal(Math.abs(landed[key]), 0, key)
  }
  assert.deepEqual(flightPose(flightDuration + 10), landed)
})
