import { describe, expect, it } from 'vitest'
import { localDate, parseTasks, sortTasks, type Task } from './tasks'

const task = (id: string, extra: Partial<Task> = {}): Task => ({
  id,
  title: id,
  done: false,
  createdAt: 0,
  due: '',
  category: '',
  color: '#ffffff',
  scheduled: '',
  completedAt: 0,
  ...extra,
})

const ids = (tasks: Task[]) => tasks.map((t) => t.id)

describe('sortTasks', () => {
  const list = [
    task('undated', { createdAt: 1 }),
    task('later', { createdAt: 2, due: '2030-02-01' }),
    task('soon', { createdAt: 3, due: '2030-01-01' }),
    task('finished', { createdAt: 0, due: '2020-01-01', done: true }),
  ]

  it('orders by deadline, with undated and then finished tasks last', () => {
    expect(ids(sortTasks(list, 'due'))).toEqual(['soon', 'later', 'undated', 'finished'])
  })

  it('orders by age in both directions', () => {
    expect(ids(sortTasks(list, 'oldest'))).toEqual(['undated', 'later', 'soon', 'finished'])
    expect(ids(sortTasks(list, 'newest'))).toEqual(['soon', 'later', 'undated', 'finished'])
  })
})

describe('parseTasks', () => {
  it('survives missing or damaged storage', () => {
    expect(parseTasks(null)).toEqual([])
    expect(parseTasks('{oops')).toEqual([])
    expect(parseTasks('{}')).toEqual([])
  })

  it('keeps only well-formed tasks', () => {
    expect(ids(parseTasks(JSON.stringify([task('ok'), { id: 'bad' }, null])))).toEqual(['ok'])
  })
})

describe('localDate', () => {
  it('uses the local calendar day', () => {
    expect(localDate(new Date(2030, 0, 5, 23, 59))).toBe('2030-01-05')
  })
})
