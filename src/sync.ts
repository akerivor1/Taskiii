import type { Task } from './tasks'

/** Changes not yet confirmed by the server, by task id. null means deleted. */
export type Pending = Record<string, Task | null>

export function diff(before: Task[], after: Task[]): Pending {
  const old = new Map(before.map((t) => [t.id, t]))
  const changes: Pending = {}
  for (const task of after) {
    if (old.get(task.id) !== task) changes[task.id] = task
    old.delete(task.id)
  }
  for (const id of old.keys()) changes[id] = null
  return changes
}

/** The server's list with the not-yet-sent changes laid on top. */
export function applyPending(remote: Task[], pending: Pending): Task[] {
  const merged = new Map(remote.map((t) => [t.id, t]))
  for (const [id, task] of Object.entries(pending)) {
    if (task) merged.set(id, task)
    else merged.delete(id)
  }
  return [...merged.values()]
}

/** Drops what was sent, keeping anything changed again while the request ran. */
export function remaining(pending: Pending, sent: Pending): Pending {
  return Object.fromEntries(
    Object.entries(pending).filter(([id, task]) => !(id in sent) || JSON.stringify(sent[id]) !== JSON.stringify(task)),
  )
}
