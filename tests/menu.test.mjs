import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { hintDelaySeconds } from '../src/hidingPlaces.ts'
import { levels } from '../src/showdown.ts'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->/g, '')
const buttons = [...html.matchAll(/<button\b[^>]*\sid\s*=\s*["']([^"']+)["']/gi)].map(match => match[1])

// Both games install handlers for every level during room initialisation.
for (const [prefix, difficulties] of [['elf', hintDelaySeconds], ['snow', levels]]) {
  test(`each ${prefix} difficulty has one menu button`, () => {
    for (const difficulty of Object.keys(difficulties)) {
      const id = `${prefix}-${difficulty}`
      assert.equal(buttons.filter(button => button === id).length, 1,
        `Provide exactly one <button id="${id}"> in index.html`)
    }
  })
}
