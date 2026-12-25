import { describe, expect, it } from 'vitest'
import { effectFor, parseEffects } from './effects'

describe('effect settings', () => {
  it('lets a category override the general choice', () => {
    const settings = parseEffects('{"all":"stars","byCategory":{"לימודים":"none"}}')
    expect(effectFor(settings, 'לימודים')).toBe('none')
    expect(effectFor(settings, 'בית')).toBe('stars')
    expect(effectFor(settings, '')).toBe('stars')
    expect(effectFor(settings, 'constructor')).toBe('stars')
  })

  it('falls back when storage is missing or damaged', () => {
    for (const raw of [null, '{oops', 'null', '{"all":"fire","byCategory":{"a":"fire"}}']) {
      expect(parseEffects(raw)).toEqual({ all: 'confetti', byCategory: {} })
    }
  })
})
