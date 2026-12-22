import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'

test('Claude Code loads the shared agent guide', () => {
  assert.match(readFileSync('CLAUDE.md', 'utf8'), /^@AGENTS\.md\s*$/m, 'Restore @AGENTS.md in CLAUDE.md')
})

test('the agent guide leads to all project guides and their local links resolve', () => {
  const guides = new Set(['README.md', 'ARCHITECTURE.md', ...globSync('docs/**/*.md')])
  const linked = new Set(['AGENTS.md'])
  for (const guide of linked) {
    const markdown = readFileSync(guide, 'utf8')
    for (const [, href] of markdown.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:[a-z]+:|#)/i.test(href)) continue
      const [path] = href.split('#')
      const target = join(dirname(guide), path)
      if (guides.has(target)) linked.add(target)
      assert.ok(existsSync(target), `Fix the broken link to ${path} in ${guide}`)
    }
  }
  for (const guide of guides) {
    assert.ok(linked.has(guide), `Link ${guide} from AGENTS.md or another linked guide`)
  }
})
