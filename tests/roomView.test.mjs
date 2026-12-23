import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { extremeSpots, places } from '../src/hidingPlaces.ts'
import { roomLayout } from '../src/roomView.ts'

test('portrait enlarges the room, with overlapping tree, fire and window views', () => {
  for (const [width, height] of [[320, 568], [375, 812], [430, 932], [768, 1024]]) {
    const room = roomLayout(width, height, false, false)
    assert.ok(room.canvasWidth > width)
    assert.ok(room.canvasWidth < 3 * width)
    const all = roomLayout(width, height, true, false)
    assert.equal(all.canvasWidth, width)
    assert.ok(all.fov > room.fov)
    const garden = roomLayout(width, height, false, true)
    assert.equal(garden.canvasWidth, width)
    assert.equal(garden.fov, room.fov)
  }
})

test('landscape keeps the existing framing in every view', () => {
  for (const [width, height] of [[812, 375], [1280, 720]]) {
    const room = roomLayout(width, height, false, false)
    assert.equal(room.canvasWidth, width)
    assert.equal(room.portrait, false)
    assert.ok(Math.abs(room.fov - 2 * Math.atan(0.338) * 180 / Math.PI) < 1e-10)
    assert.deepEqual(roomLayout(width, height, true, true), room)
  }
})

test('every hiding place has room for a tap clear of the portrait controls', () => {
  const positions = [...places.flatMap(p => [p.easy, p.hard]), ...extremeSpots.map(p => p.eyes)]
  for (const [width, height] of [[320, 568], [375, 812], [430, 932], [768, 1024]]) {
    const { canvasWidth, fov } = roomLayout(width, height, false, false)
    const camera = new PerspectiveCamera(fov, canvasWidth / height, 0.1, 100)
    camera.position.set(0, 3.6, 12)
    camera.lookAt(0, 2.05, 0)
    camera.updateMatrixWorld()
    for (const eyes of positions) {
      const point = new Vector3(...eyes).project(camera)
      const x = (1 + point.x) * canvasWidth / 2
      const y = (1 - point.y) * height / 2
      assert.ok(x >= 22 && x <= canvasWidth - 22, String(eyes))
      assert.ok(y > 90 && y < height - 130, `${eyes} at ${width}×${height}: ${y}`)
    }
  }
})
