import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'
import { applyPending, diff, remaining, type Pending } from './sync'
import { parseTasks, type Task } from './tasks'
import { readStored, writeStored } from './storage'
import { tasksKey } from './userStorage'

type Row = Omit<Task, 'createdAt' | 'completedAt'> & { created_at: number; completed_at: number }

const toRow = ({ createdAt, completedAt, ...task }: Task): Row => ({
  ...task,
  created_at: createdAt,
  completed_at: completedAt,
})
const fromRow = ({ id, title, done, created_at, due, category, color, scheduled, completed_at }: Row): Task => ({
  id,
  title,
  done,
  createdAt: created_at,
  due,
  category,
  color,
  scheduled: scheduled ?? '',
  completedAt: completed_at ?? 0,
})

const PAGE = 1000

function createStore(userId: string, onChange: (tasks: Task[]) => void) {
  const cacheKey = tasksKey(userId)
  const pendingKey = `taskiii.pending.${userId}`

  const readPending = (fallback: Task[]): Pending => {
    const raw = readStored(pendingKey)
    // Never synced on this device: everything saved here still has to be uploaded.
    if (raw === null) return Object.fromEntries(fallback.map((t) => [t.id, t]))
    try {
      return JSON.parse(raw) as Pending
    } catch {
      return {}
    }
  }

  let tasks = parseTasks(readStored(cacheKey))
  let pending = readPending(tasks)
  let running = false
  let again = false

  function save() {
    const cached = writeStored(cacheKey, JSON.stringify(tasks))
    return writeStored(pendingKey, JSON.stringify(pending)) && cached
  }

  async function push() {
    const sent = { ...pending }
    const upserts = Object.values(sent).filter((t): t is Task => t !== null)
    const deletions = Object.keys(sent).filter((id) => sent[id] === null)
    if (upserts.length) {
      const { error } = await supabase.from('tasks').upsert(upserts.map(toRow))
      if (error) throw error
    }
    if (deletions.length) {
      const { error } = await supabase.from('tasks').delete().in('id', deletions)
      if (error) throw error
    }
    pending = remaining(pending, sent)
    save()
  }

  async function pull() {
    const rows: Row[] = []
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await supabase.from('tasks').select('*').order('created_at').order('id').range(from, from + PAGE - 1)
      if (error) throw error
      rows.push(...(data as Row[]))
      if (data.length < PAGE) break
    }
    tasks = applyPending(rows.map(fromRow), pending)
    save()
    onChange(tasks)
  }

  return {
    get tasks() {
      return tasks
    },

    update(change: (tasks: Task[]) => Task[]) {
      const next = change(tasks)
      pending = { ...pending, ...diff(tasks, next) }
      tasks = next
      const saved = save()
      onChange(tasks)
      return saved
    },

    /** Sends then fetches, one run at a time. Returns false if the server was not reached. */
    async sync(): Promise<boolean | undefined> {
      if (running) {
        again = true
        return
      }
      running = true
      try {
        do {
          again = false
          await push()
          await pull()
        } while (again || Object.keys(pending).length > 0)
        return true
      } catch {
        return false
      } finally {
        running = false
      }
    },

    /** Another tab of the same account wrote to storage. */
    reload() {
      tasks = parseTasks(readStored(cacheKey))
      pending = readPending(tasks)
      onChange(tasks)
    },

    keys: [cacheKey, pendingKey],
  }
}

export function useTasks(userId: string) {
  const [tasks, setState] = useState<Task[]>([])
  const [cloud, setCloud] = useState<'loading' | 'ok' | 'offline'>('loading')
  const [saveFailed, setSaveFailed] = useState(false)
  const store = useRef<ReturnType<typeof createStore>>(null)
  store.current ??= createStore(userId, setState)

  const sync = () =>
    void store.current!.sync().then((ok) => {
      if (ok !== undefined) setCloud(ok ? 'ok' : 'offline')
    })

  useEffect(() => {
    const current = store.current!
    setState(current.tasks)
    sync()
    const onVisible = () => document.visibilityState === 'visible' && sync()
    const onStorage = (e: StorageEvent) => e.key !== null && current.keys.includes(e.key) && current.reload()
    window.addEventListener('online', sync)
    window.addEventListener('storage', onStorage)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('online', sync)
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  function setTasks(change: (tasks: Task[]) => Task[]) {
    setSaveFailed(!store.current!.update(change))
    sync()
  }

  return { tasks, setTasks, saveFailed, cloud }
}
