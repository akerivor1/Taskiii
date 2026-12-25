export type Task = {
  id: string
  title: string
  done: boolean
  createdAt: number
  /** Local calendar date, YYYY-MM-DD, or '' when there is no deadline. */
  due: string
  category: string
  color: string
  /** Local date and time, YYYY-MM-DDTHH:mm, or '' when not planned. */
  scheduled: string
  /** When it was marked done, in milliseconds; 0 when open or unknown. */
  completedAt: number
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
    // Tasks saved before scheduling existed have no such field.
    return Array.isArray(data)
      ? data.filter(isTask).map((t) => ({
          ...t,
          scheduled: typeof t.scheduled === 'string' ? t.scheduled : '',
          completedAt: typeof t.completedAt === 'number' ? t.completedAt : 0,
        }))
      : []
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

/** Dark or light text, whichever reads better on a user-picked background. */
export function textOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b > 140 ? '#2f3633' : '#ffffff'
}
