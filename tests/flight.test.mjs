import assert from 'node:assert/strict'
import test from 'node:test'
import { flightDuration, flightPose } from '../src/flightPose.ts'

for (const destination of ['moon', 'winter']) {
  const outbound = destination === 'moon'
  const departure = outbound ? 'winterY' : 'surfaceY'
  const arrival = outbound ? 'surfaceY' : 'winterY'

  test(`the flight to ${destination} changes scenery once behind the stars`, () => {
    let previous = flightPose(0, destination)
    assert.equal(previous.lunar, !outbound)
    assert.equal(Math.abs(previous[departure]), 0)
    let changes = 0
    for (let i = 1; i <= 120; i++) {
      const current = flightPose((i * flightDuration) / 120, destination)
      assert.ok(current[departure] <= previous[departure])
      if (previous.lunar !== current.lunar) {
        changes++
        assert.equal(previous.skyOpacity, 1)
        assert.equal(current.skyOpacity, 1)
        assert.ok(current.winterY < -5)
        assert.ok(current.surfaceY < -3)
      }
      previous = current
    }
    assert.equal(changes, 1)
    assert.equal(previous.lunar, outbound)
  })

  test(`the approach to ${destination} ends with a settled view, even after a delayed frame`, () => {
    const approach = flightPose(3.6, destination)
    assert.ok(approach[arrival] > flightPose(2.5, destination)[arrival])
    assert.ok(approach[arrival] < 0)
    const landed = flightPose(flightDuration, destination)
    for (const key of ['shake', 'roll', 'speed', 'approach', 'skyOpacity', 'ignition', arrival]) {
      assert.equal(Math.abs(landed[key]), 0, key)
    }
    assert.deepEqual(flightPose(flightDuration + 10, destination), landed)
  })
}

test('the planet passes upwards on the return flight', () => {
  assert.ok(flightPose(1.5, 'winter').planetY < 0)
  assert.ok(flightPose(2.8, 'winter').planetY > 0)
})
