import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { approachWindow, gardenPose } from '../src/gardenJourney.ts'

test('the journey starts in the room and settles outdoors even after a late frame', () => {
  assert.deepEqual(gardenPose(-1), { look: 0, approach: 0, outside: 0, settle: 0 })
  assert.deepEqual(gardenPose(1.2), { look: 1, approach: 1, outside: 1, settle: 1 })
  for (let i = 1; i <= 100; i++) {
    const previous = gardenPose((i - 1) / 100)
    const current = gardenPose(i / 100)
    for (const key of Object.keys(previous)) assert.ok(current[key] >= previous[key])
    if (current.approach === 1) assert.equal(current.outside, 1)
  }
})

test('the camera centres the upper window pane in portrait and landscape', () => {
  for (const [fov, aspect] of [[96, 0.5], [39, 1.8], [39, 3.5]]) {
    const camera = new PerspectiveCamera(fov, aspect, 0.1, 100)
    camera.position.set(0, 3.6, 12)
    approachWindow(camera, 1)
    camera.updateMatrixWorld()
    const pane = new Vector3(5.13, 4.13, -1.27).project(camera)
    assert.ok(Math.abs(pane.x) < 1e-6 && Math.abs(pane.y) < 1e-6)
    assert.ok(pane.z > -1 && pane.z < 1)
    // The opening must cover the viewport before switching to the garden.
    for (const [x, y] of [[4.5, 3.55], [5.75, 4.78]]) {
      const corner = new Vector3(x, y, -1.27).project(camera)
      assert.ok(Math.abs(corner.x) > 1 && Math.abs(corner.y) > 1)
    }
    camera.position.set(0, 3.6, 12)
    approachWindow(camera, 0)
    assert.equal(camera.zoom, 1)
  }
})
