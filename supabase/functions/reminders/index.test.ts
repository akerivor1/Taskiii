import { describe, expect, it, vi } from 'vitest'
import { dueReminders, handle, isPushService, type Settings, type Task } from './index'

const settings: Settings = {
  user_id: 'a',
  before_task: true,
  minutes_before: 15,
  deadline: true,
  deadline_time: '18:00',
  morning: true,
  morning_time: '08:00',
  timezone: 'Asia/Jerusalem',
  lang: 'he',
}
const task = (extra: Partial<Task>): Task => ({ id: '1', title: 'משימה', due: '', scheduled: '', ...extra })
// Israel is UTC+2 in January.
const at = (local: string) => new Date(`2030-01-10T${local}:00+02:00`)
const keys = (s: Partial<Settings>, t: Task[], time: string) =>
  dueReminders({ ...settings, ...s }, t, at(time)).map((r) => r.key.split(':')[0])

describe('dueReminders', () => {
  it('reminds before a planned task, in the local time zone', () => {
    const planned = [task({ scheduled: '2030-01-10T14:00' })]
    expect(keys({ morning: false }, planned, '13:44')).toEqual([])
    expect(keys({ morning: false }, planned, '13:45')).toEqual(['task'])
    expect(keys({ morning: false }, planned, '14:10')).toEqual([])
  })

  it('reminds the evening before a deadline, and in the morning of the day', () => {
    expect(keys({}, [task({ due: '2030-01-11' })], '18:05')).toEqual(['due'])
    expect(keys({}, [task({ due: '2030-01-10' })], '08:00')).toEqual(['morning'])
    expect(keys({}, [task({ due: '2030-01-10' })], '09:00')).toEqual([])
  })

  it('stays quiet for reminders that are switched off', () => {
    const off = { before_task: false, deadline: false, morning: false }
    expect(keys(off, [task({ due: '2030-01-10', scheduled: '2030-01-10T08:00' })], '08:00')).toEqual([])
  })
})

it('accepts only browser push services', () => {
  expect(isPushService('https://web.push.apple.com/abc')).toBe(true)
  expect(isPushService('https://fcm.googleapis.com/fcm/send/abc')).toBe(true)
  for (const bad of ['http://fcm.googleapis.com/x', 'https://evil.example/push.apple.com', 'https://xpush.apple.com.evil.io', 'nonsense']) {
    expect(isPushService(bad)).toBe(false)
  }
})

/** Just enough of the database client for the sender. */
function fakeDb(tables: Record<string, any[]>) {
  return {
    tables,
    from(name: string) {
      const filters: ((row: any) => boolean)[] = []
      let action: (rows: any[]) => any = (rows) => rows
      const run = () => ({ data: action(tables[name].filter((r) => filters.every((f) => f(r)))), error: null })
      const query: any = {
        select: () => query,
        eq: (k: string, v: unknown) => (filters.push((r) => r[k] === v), query),
        is: (k: string, v: unknown) => (filters.push((r) => (r[k] ?? null) === v), query),
        single: () => ((action = (rows) => rows[0]), query),
        maybeSingle: () => query.single(),
        update: (patch: object) => ((action = (rows) => rows.forEach((r) => Object.assign(r, patch))), query),
        delete: () => ((action = (rows) => (tables[name] = tables[name].filter((r) => !rows.includes(r)))), query),
        insert: async (row: any) => {
          if (tables[name].some((r) => r.user_id === row.user_id && r.key === row.key)) return { error: 'duplicate' }
          tables[name].push(row)
          return { error: null }
        },
        then: (resolve: (v: unknown) => void) => resolve(run()),
      }
      return query
    },
  }
}

describe('handle', () => {
  const setup = () => {
    const db = fakeDb({
      push_keys: [{ id: 1, public_key: null, private_key: null, cron_secret: 's' }],
      push_subscriptions: [{ user_id: 'a', endpoint: 'https://web.push.apple.com/1', p256dh: 'p', auth: 'x' }],
      notification_settings: [settings],
      tasks: [{ ...task({ scheduled: '2030-01-10T14:00' }), user_id: 'a', done: false }],
      sent_reminders: [],
    })
    const webpush = {
      generateVAPIDKeys: () => ({ publicKey: 'pub', privateKey: 'priv' }),
      setVapidDetails: vi.fn(),
      sendNotification: vi.fn(async () => {}),
    }
    const call = (body: object, secret = '') =>
      handle(new Request('http://x', { method: 'POST', headers: { 'x-cron-secret': secret }, body: JSON.stringify(body) }), db, webpush, at('13:50'))
    return { db, webpush, call }
  }

  it('hands out only the public key, and sends only for the scheduler', async () => {
    const { call, webpush } = setup()
    expect(await (await call({ action: 'key' })).json()).toEqual({ publicKey: 'pub' })
    expect((await call({})).status).toBe(403)
    expect(webpush.sendNotification).not.toHaveBeenCalled()
  })

  it('sends each reminder once', async () => {
    const { call, webpush } = setup()
    await call({}, 's')
    await call({}, 's')
    expect(webpush.sendNotification).toHaveBeenCalledTimes(1)
  })

  it('retries after a failure and forgets dead subscriptions', async () => {
    const { call, webpush, db } = setup()
    webpush.sendNotification.mockRejectedValueOnce({ statusCode: 500 })
    await call({}, 's')
    expect(db.tables.sent_reminders).toEqual([])
    webpush.sendNotification.mockRejectedValueOnce({ statusCode: 410 })
    await call({}, 's')
    expect(db.tables.push_subscriptions).toEqual([])
  })
})
