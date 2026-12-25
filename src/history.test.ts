import { describe, expect, it } from 'vitest'
import { history } from './history'
import type { Task } from './tasks'

const DAY = 86_400_000
const now = 100 * DAY
const task = (id: string, extra: Partial<Task>): Task => ({
  id,
  title: id,
  done: true,
  createdAt: 0,
  due: '',
  category: '',
  color: '#ffffff',
  scheduled: '',
  completedAt: now,
  ...extra,
})

const tasks = [
  task('open', { done: false }),
  task('old', { completedAt: now - 40 * DAY }),
  task('recent', { completedAt: now - DAY, category: 'בית' }),
  task('unknown', { completedAt: 0 }),
]
const ids = (filter: Partial<Parameters<typeof history>[1]>) =>
  history(tasks, { category: '', period: 'all', search: '', ...filter }, now).map((t) => t.id)

describe('history', () => {
  it('lists finished tasks, latest first', () => {
    expect(ids({})).toEqual(['recent', 'old', 'unknown'])
  })

  it('filters by period, category and text', () => {
    expect(ids({ period: 'month' })).toEqual(['recent'])
    expect(ids({ category: 'בית' })).toEqual(['recent'])
    expect(ids({ search: ' OL ' })).toEqual(['old'])
  })
})
