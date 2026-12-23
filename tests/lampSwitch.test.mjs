import assert from 'node:assert/strict'
import test from 'node:test'
import { lampSwitch } from '../src/lampSwitch.ts'

test('the lamp starts on and reverses a fade without a jump', () => {
  const lamp = lampSwitch()
  assert.equal(lamp.brightness(0), 1)
  assert.equal(lamp.toggle(1), false)
  const midway = lamp.brightness(1.45)
  assert.ok(midway > 0 && midway < 1)
  assert.equal(lamp.toggle(1.45), true)
  assert.equal(lamp.brightness(1.45), midway)
  assert.ok(lamp.brightness(1.6) > midway)
  assert.equal(lamp.brightness(20), 1)
  lamp.toggle(21)
  assert.equal(lamp.brightness(40), 0)
})

test('ending a fade with the clock reset keeps the chosen lighting', () => {
  const lamp = lampSwitch()
  lamp.toggle(5)
  assert.equal(lamp.brightness(0, true), 0)
  assert.equal(lamp.brightness(5.1), 0)
  lamp.toggle(10)
  assert.equal(lamp.brightness(0, true), 1)
  assert.equal(lamp.brightness(10.1), 1)
})
