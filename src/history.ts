import type { Task } from './tasks'

export type Period = 'all' | 'week' | 'month'

export type HistoryFilter = { category: string; period: Period; search: string }

const DAYS: Record<Exclude<Period, 'all'>, number> = { week: 7, month: 30 }

/** Finished tasks, latest first. A task with no known finish time shows only under "all". */
export function history(tasks: Task[], { category, period, search }: HistoryFilter, now = Date.now()): Task[] {
  const since = period === 'all' ? 0 : now - DAYS[period] * 86_400_000
  const needle = search.trim().toLowerCase()
  return tasks
    .filter(
      (t) =>
        t.done &&
        (!category || t.category === category) &&
        t.completedAt >= since &&
        t.title.toLowerCase().includes(needle),
    )
    .sort((a, b) => b.completedAt - a.completedAt)
}
