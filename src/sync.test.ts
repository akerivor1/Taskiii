import { describe, expect, it } from 'vitest'
import { applyPending, diff, remaining } from './sync'
import type { Task } from './tasks'

const task = (id: string, title = id): Task => ({ id, title, done: false, createdAt: 0, due: '', category: '', color: '#ffffff', scheduled: '', completedAt: 0 })

describe('sync', () => {
  it('records additions, edits and deletions', () => {
    const [a, b] = [task('a'), task('b')]
    const edited = { ...a, done: true }
    expect(diff([a, b], [edited, task('c')])).toEqual({ a: edited, b: null, c: task('c') })
    expect(diff([a, b], [a, b])).toEqual({})
  })

  it('keeps unsent changes on top of the server list', () => {
    const merged = applyPending([task('a'), task('b')], { a: task('a', 'new'), b: null, c: task('c') })
    expect(merged.map((t) => t.title)).toEqual(['new', 'c'])
  })

  it('keeps a change made while the previous one was being sent', () => {
    const sent = { a: task('a'), b: null }
    expect(remaining({ a: task('a', 'again'), b: null, c: task('c') }, sent)).toEqual({
      a: task('a', 'again'),
      c: task('c'),
    })
  })
})
