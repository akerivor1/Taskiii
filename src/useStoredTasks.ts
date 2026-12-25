import { useEffect, useState } from 'react'
import { parseTasks, type Task } from './tasks'

// Temporary browser storage, to be replaced by a Supabase table.
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStored(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function useStoredTasks(storageKey: string) {
  const [tasks, setTasks] = useState<Task[]>(() => parseTasks(readStored(storageKey)))
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    setSaveFailed(!writeStored(storageKey, JSON.stringify(tasks)))
  }, [storageKey, tasks])

  // Keeps two open tabs from overwriting each other's changes.
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === storageKey) setTasks(parseTasks(e.newValue))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [storageKey])

  return { tasks, setTasks, saveFailed }
}
