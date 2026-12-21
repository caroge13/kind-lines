export const ENCOURAGEMENTS = [
  'Every little step counts.',
  'Another step toward a kinder world.',
  'Little things make a difference.',
  'The path grows with you.',
] as const

export function encouragementForCount(count: number) {
  return ENCOURAGEMENTS[(Math.max(1, count) - 1) % ENCOURAGEMENTS.length]
}
