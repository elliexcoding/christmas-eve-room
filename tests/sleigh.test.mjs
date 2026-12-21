import assert from 'node:assert/strict'
import test from 'node:test'
import { sleighFlight } from '../src/sleigh.ts'

test('the first crossing starts 7–14 seconds after the first frame and lasts six seconds', () => {
  for (const delay of [7, 14]) {
    const flight = sleighFlight(() => (delay - 7) / 7)
    const start = 100 + delay
    assert.equal(flight(100), undefined)
    assert.equal(flight(start - 0.1), undefined)
    assert.equal(flight(start), 0)
    assert.equal(flight(start + 3), 0.5)
    assert.equal(flight(start + 6), undefined)
  }
})

test('each crossing gets a fresh gap of 20–35 seconds', () => {
  const draws = [0, 1, 0]
  const flight = sleighFlight(() => draws.shift())
  flight(1)
  assert.equal(flight(8), 0)
  assert.equal(flight(14), undefined)
  assert.equal(flight(48.9), undefined)
  assert.equal(flight(49), 0)
  assert.equal(flight(55), undefined)
  assert.equal(flight(75), 0)
})

test('reduced motion hides Santa and cancels the current crossing', () => {
  const flight = sleighFlight(() => 0)
  flight(1)
  assert.equal(flight(11), 0.5)
  assert.equal(flight(0), undefined)
  assert.equal(flight(12), undefined)
  assert.equal(flight(19), 0)
})
