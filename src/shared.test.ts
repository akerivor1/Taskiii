import { describe, expect, it } from 'vitest'
import { sharedText } from './shared'

describe('sharedText', () => {
  it('joins what the share menu sends', () => {
    expect(sharedText('?title=Meeting&text=%D7%9C%D7%A7%D7%A0%D7%95%D7%AA&url=')).toBe('Meeting\nלקנות')
    expect(sharedText('')).toBe('')
  })
})
