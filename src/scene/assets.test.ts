import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SPRITES } from './assets'

function pngSize(filePath: string) {
  const bytes = readFileSync(filePath)
  expect(bytes.subarray(1, 4).toString('ascii')).toBe('PNG')
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  }
}

describe('runtime sprite catalog', () => {
  it('matches the library PNG dimensions', () => {
    for (const sprite of Object.values(SPRITES)) {
      const filePath = resolve('src/assets/library', `${sprite.key}.png`)
      expect(pngSize(filePath), sprite.key).toEqual({
        width: sprite.width,
        height: sprite.height,
      })
    }
  })
})
