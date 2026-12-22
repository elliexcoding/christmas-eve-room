import assert from 'node:assert/strict'
import test from 'node:test'
import { auroraY } from '../src/aurora.ts'

test('reduced motion keeps the original northern lights in place', () => {
  for (let x = 0; x <= 2048; x += 16) {
    assert.equal(auroraY(x, 0), 295 + 62 * Math.sin(x / 105) + 14 * Math.cos(x / 43))
  }
})

test('the folds drift independently by less than 16 sky pixels without sudden jumps', () => {
  const drift = (x, t) => auroraY(x, t) - auroraY(x, 0)
  assert.ok(drift(700, 6) > 0)
  assert.ok(drift(1000, 6) < 0)
  for (let x = 0; x <= 2048; x += 16) {
    for (let t = 0; t < 60; t += 0.25) {
      assert.ok(Math.abs(drift(x, t)) < 16)
      assert.ok(Math.abs(auroraY(x, t + 0.25) - auroraY(x, t)) < 1)
    }
  }
})
