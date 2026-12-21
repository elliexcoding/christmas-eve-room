import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { treeLightShow } from '../src/treeLights.ts'

function row() {
  return {
    bulb: new T.MeshBasicMaterial({ color: '#fff8bc' }),
    halos: [new T.SpriteMaterial({ color: '#ff9d2d' })],
  }
}

test('the tree flashes MERRY CHRISTMAS with standard Morse spacing', () => {
  const rows = [row(), row()]
  const show = treeLightShow(rows)
  // Sample the middle of each 200 ms unit, including a pause before and after.
  const signal = []
  for (let seconds = 0.1; seconds < show.duration - 8; seconds += 0.2) {
    show.pose(seconds / show.duration)
    for (const { bulb, halos } of rows) {
      assert.equal(bulb.color.r > 0.5, halos[0].opacity > 0.5)
      assert.equal(bulb.color.r, rows[0].bulb.color.r)
    }
    signal.push(rows[0].bulb.color.r > 0.5 ? '1' : '0')
  }
  const symbols = { '1': '.', '111': '-', '0': '', '000': ' ', '0000000': '/' }
  const encoded = signal.join('').replace(/1+|0+/g, run => symbols[run] ?? '?')
  assert.equal(encoded, ' -- . .-. .-. -.--/-.-. .... .-. .. ... - -- .- ... ')
})

test('colours travel between rows after the message and reset on interruption', () => {
  const rows = Array.from({ length: 7 }, row)
  const show = treeLightShow(rows)
  const colours = new Set()
  for (let remaining = 7; remaining > 1; remaining -= 0.1) {
    show.pose(1 - remaining / show.duration)
    const { r, g, b } = rows[0].bulb.color
    colours.add([r, g, b].indexOf(Math.max(r, g, b)))
  }
  assert.equal(colours.size, 3)
  assert.notEqual(rows[0].bulb.color.getHex(), rows[1].bulb.color.getHex())
  assert.notEqual(rows[0].halos[0].color.getHex(), rows[1].halos[0].color.getHex())
  show.pose(0)
  for (const { bulb, halos } of rows) {
    assert.equal(bulb.color.getHexString(), 'fff8bc')
    assert.equal(halos[0].color.getHexString(), 'ff9d2d')
    assert.ok(halos[0].opacity > 0)
  }
})
