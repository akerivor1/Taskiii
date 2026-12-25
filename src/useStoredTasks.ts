import { useEffect, useState } from 'react'
import { parseTasks, STORAGE_KEY, type Task } from './tasks'

// Temporary browser storage, to be replaced by Supabase.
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

export function useStoredTasks() {
  const [tasks, setTasks] = useState<Task[]>(() => parseTasks(readStored(STORAGE_KEY)))
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    setSaveFailed(!writeStored(STORAGE_KEY, JSON.stringify(tasks)))
  }, [tasks])

  // Keeps two open tabs from overwriting each other's changes.
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setTasks(parseTasks(e.newValue))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  return { tasks, setTasks, saveFailed }
}
