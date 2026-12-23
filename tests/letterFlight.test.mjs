import assert from 'node:assert/strict'
import test from 'node:test'
import { letterDuration, letterPose } from '../src/letterFlight.ts'

test('the open letter rolls up before it enters the fireplace', () => {
  assert.deepEqual(letterPose(-1), letterPose(0))
  assert.equal(letterPose(0).curl, 0)
  let previous = 0
  for (let frame = 0; frame < 210; frame++) {
    const pose = letterPose(frame / 60)
    assert.ok(pose.curl >= previous && pose.curl <= 1)
    previous = pose.curl
    // The front of the stone arch is at z = 0.26.
    if (pose.z < 0.26) {
      assert.equal(pose.curl, 1)
      assert.ok(Math.abs(pose.x) + 1.1 * pose.scale < 1.17)
      assert.ok(pose.y > 1.35)
    }
  }
})

test('the scroll passes under the arch and disappears behind the stones', () => {
  const entrance = letterPose(2.84)
  assert.ok(entrance.z < 0.26 && entrance.y < 1.8)
  const end = letterPose(letterDuration)
  assert.ok(end.z < 0 && end.y > 2.2)
  assert.deepEqual(letterPose(60), end)
})
