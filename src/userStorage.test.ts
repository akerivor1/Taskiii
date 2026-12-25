import { describe, expect, it } from 'vitest'
import { adoptAnonymousData, tasksKey } from './userStorage'

function memory(initial: Record<string, string>): Storage {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  } as Storage
}

describe('adoptAnonymousData', () => {
  it('moves old tasks to the first account only', () => {
    const storage = memory({ 'taskiii.tasks': '[1]' })
    adoptAnonymousData('a', storage)
    adoptAnonymousData('b', storage)
    expect(storage.getItem(tasksKey('a'))).toBe('[1]')
    expect(storage.getItem(tasksKey('b'))).toBeNull()
  })

  it('never overwrites what an account already has', () => {
    const storage = memory({ 'taskiii.tasks': '[1]', [tasksKey('a')]: '[2]' })
    adoptAnonymousData('a', storage)
    expect(storage.getItem(tasksKey('a'))).toBe('[2]')
    expect(storage.getItem('taskiii.tasks')).toBe('[1]')
  })
})
