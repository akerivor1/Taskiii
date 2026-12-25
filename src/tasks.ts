export type Task = {
  id: string
  title: string
  done: boolean
  createdAt: number
  /** Local calendar date, YYYY-MM-DD, or '' when there is no deadline. */
  due: string
  category: string
  color: string
}

export type SortBy = 'due' | 'oldest' | 'newest'

export const STORAGE_KEY = 'taskiii.tasks'

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false
  const t = value as Record<string, unknown>
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.done === 'boolean' &&
    typeof t.createdAt === 'number' &&
    typeof t.due === 'string' &&
    typeof t.category === 'string' &&
    typeof t.color === 'string'
  )
}

export function parseTasks(raw: string | null): Task[] {
  try {
    const data: unknown = JSON.parse(raw ?? '[]')
    return Array.isArray(data) ? data.filter(isTask) : []
  } catch {
    return []
  }
}

/** Open tasks come first; in the deadline order, undated tasks come after dated ones. */
export function sortTasks(tasks: Task[], sortBy: SortBy): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    if (sortBy === 'newest') return b.createdAt - a.createdAt
    if (sortBy === 'due' && a.due !== b.due) {
      if (!a.due) return 1
      if (!b.due) return -1
      return a.due < b.due ? -1 : 1
    }
    return a.createdAt - b.createdAt
  })
}

export function localDate(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
