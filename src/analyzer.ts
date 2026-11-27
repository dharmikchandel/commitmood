export const MAX_MESSAGE_LENGTH = 280

export const moods = {
  fix: {
    label: 'Bug fix', mood: 'Production Hero', emoji: '🦸', score: 92,
    explanation: 'Something broke, you showed up, and production lives to see another day.',
    verdicts: [
      'Hero behaviour. You saved the day.',
      'Somewhere, an on-call engineer just slept through the night.',
      'The bug had one job. You had other plans.',
    ],
  },
  feature: {
    label: 'Feature', mood: 'Shipping Energy', emoji: '🚀', score: 88,
    explanation: 'New functionality landed. Somewhere, a changelog just got a little more interesting.',
    verdicts: [
      'That’s a new feature. Somebody alert the changelog.',
      'Look at you, turning tickets into actual software.',
      'A feature escaped the backlog. Nature is healing.',
    ],
  },
  refactor: {
    label: 'Refactor', mood: 'Perfectionist', emoji: '🧹', score: 76,
    explanation: 'You made the code a little easier to live with. Future you owes you a coffee.',
    verdicts: [
      'You touched 47 files just to feel something.',
      'Same behaviour, fewer reasons to cry.',
      'You rearranged the furniture and somehow the tests still pass.',
    ],
  },
  wip: {
    label: 'Work in progress', mood: 'Cautious Optimist', emoji: '🫠', score: 42,
    explanation: 'The work is ongoing. For now, this commit is a save point.',
    verdicts: [
      'We believe in you. Sort of.',
      'This commit is held together by hope and a TODO.',
      'Half done is a very generous estimate.',
    ],
  },
  docs: {
    label: 'Docs', mood: 'Team Librarian', emoji: '📚', score: 81,
    explanation: 'You left behind instructions someone can actually follow.',
    verdicts: [
      'You wrote it down. Historians will speak of this.',
      'Somebody, somewhere, just closed a very confused Slack draft.',
      'A README that matches the code? In this economy?',
    ],
  },
  general: {
    label: 'General', mood: 'Agent of Mystery', emoji: '🕵️', score: 57,
    explanation: 'The message leaves a little room for interpretation. The diff may have answers.',
    verdicts: [
      'The classic “trust me bro” commit.',
      'A plot twist with no supporting documentation.',
      'There were changes. A bold and technically accurate claim.',
    ],
  },
} as const

export type Category = keyof typeof moods

const prefixCategories: Record<string, Category> = {
  fix: 'fix', bugfix: 'fix', hotfix: 'fix', feat: 'feature', feature: 'feature',
  refactor: 'refactor', perf: 'refactor', style: 'refactor', wip: 'wip',
  docs: 'docs', chore: 'general', update: 'general', build: 'general',
  ci: 'general', test: 'general', revert: 'general',
}

const keywordRules: [Category, RegExp][] = [
  ['wip', /\b(?:wip|work[ -]in[ -]progress|maybe working|checkpoint|unfinished)\b/i],
  ['fix', /\b(?:fix(?:ed|es|ing)?|bugs?|bugfix|hotfix|crash(?:ed|es)?|regression|patch(?:ed|es|ing)?)\b/i],
  ['refactor', /\b(?:refactor(?:ed|ing)?|clean[ -]?up|simplify|rename|tidy)\b/i],
  ['docs', /\b(?:docs|documentation|readme|docstrings?)\b/i],
  ['feature', /\b(?:feat|feature|add(?:ed|s|ing)?|introduce|implement)\b/i],
]

export function classifyCommit(input: unknown): Category | null {
  if (typeof input !== 'string' || input.length > MAX_MESSAGE_LENGTH) return null

  const subject = input.trim().split(/\r?\n/, 1)[0]
  if (!/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(subject)) return null

  const prefix = /^([a-z]+)(?:\([^)\n]+\))?!?:/i.exec(subject)?.[1].toLowerCase()
  if (prefix && Object.hasOwn(prefixCategories, prefix)) return prefixCategories[prefix]

  return keywordRules.find(([, pattern]) => pattern.test(subject))?.[0] ?? 'general'
}
