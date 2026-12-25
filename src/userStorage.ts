import { STORAGE_KEY } from './tasks'

export const tasksKey = (userId: string) => `${STORAGE_KEY}.${userId}`
export const nameKey = (userId: string) => `taskiii.name.${userId}`

/**
 * Tasks saved before accounts existed move to the first account that signs in on
 * this browser, so they are not lost and no second account sees them.
 */
export function adoptAnonymousData(userId: string, storage: Storage) {
  for (const [from, to] of [
    [STORAGE_KEY, tasksKey(userId)],
    ['taskiii.name', nameKey(userId)],
  ]) {
    const value = storage.getItem(from)
    if (value === null || storage.getItem(to) !== null) continue
    storage.setItem(to, value)
    storage.removeItem(from)
  }
}
