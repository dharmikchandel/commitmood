import { describe, expect, it } from 'vitest'
import { classifyCommit, MAX_MESSAGE_LENGTH } from './analyzer'

describe('classifyCommit', () => {
  it.each([
    ['fix: resolve production crash', 'fix'],
    ['  FIX(auth)!: allow safe redirects  ', 'fix'],
    ['Patched a regression in login', 'fix'],
    ['feat: add dark mode', 'feature'],
    ['Add keyboard navigation', 'feature'],
    ['refactor: clean up code', 'refactor'],
    ['Simplify the cache logic', 'refactor'],
    ['wip: maybe working', 'wip'],
    ['Checkpoint before a fix', 'wip'],
    ['Update the README', 'docs'],
    ['update: minor changes', 'general'],
    ['move block to the left', 'general'],
    ['suffix tweaking', 'general'],
    ['🚀', 'general'],
    ['更新设置', 'general'],
  ])('classifies %s as %s', (message, category) => {
    expect(classifyCommit(message)).toBe(category)
  })

  it('gives the commit type precedence over keywords in the subject', () => {
    expect(classifyCommit('refactor(api): remove duplicate bug fix')).toBe('refactor')
  })

  it('uses the subject rather than the commit body', () => {
    expect(classifyCommit('Rename session handler\n\nFix crash mentioned in issue')).toBe('refactor')
  })

  it.each([null, undefined, 42, '', ' \n\t ', '!!!', 'a'.repeat(MAX_MESSAGE_LENGTH + 1)])(
    'rejects invalid input %s',
    (input) => {
      expect(classifyCommit(input)).toBeNull()
    },
  )

  it('accepts a message at the character limit', () => {
    expect(classifyCommit('a'.repeat(MAX_MESSAGE_LENGTH))).toBe('general')
  })
})
