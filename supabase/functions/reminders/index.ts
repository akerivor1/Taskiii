// Supabase Edge Function "reminders". Deploy with "Verify JWT" turned off:
// sending is protected by the x-cron-secret header instead.

export type Settings = {
  user_id: string
  before_task: boolean
  minutes_before: number
  deadline: boolean
  deadline_time: string
  morning: boolean
  morning_time: string
  timezone: string
  lang: string
}
export type Task = { id: string; title: string; due: string; scheduled: string }
export type Reminder = { key: string; title: string; body: string; url: string }

const TEXT = {
  he: {
    soon: (time: string) => `בשעה ${time}`,
    deadline: 'מחר הדדליין',
    morning: 'המשימות להיום',
    more: (n: number) => `ועוד ${n}`,
  },
  en: {
    soon: (time: string) => `At ${time}`,
    deadline: 'Due tomorrow',
    morning: "Today's tasks",
    more: (n: number) => `and ${n} more`,
  },
}

/** A send run may be late or missed, so each reminder stays due for this long. */
const WINDOW = 60
const MINUTE = 60_000

/** The user's wall clock as "YYYY-MM-DDTHH:mm". */
export function localNow(now: Date, timezone: string): string {
  const format = (zone: string) =>
    new Intl.DateTimeFormat('sv-SE', { timeZone: zone, dateStyle: 'short', timeStyle: 'short' })
      .format(now)
      .replace(' ', 'T')
  try {
    return format(timezone)
  } catch {
    return format('Asia/Jerusalem')
  }
}

// Wall-clock arithmetic: both sides are read as if they were UTC.
const minutes = (local: string) => Date.parse(`${local}:00Z`) / MINUTE

function list(tasks: Task[], more: (n: number) => string): string {
  const shown = tasks.slice(0, 3).map((t) => t.title)
  if (tasks.length > 3) shown.push(more(tasks.length - 3))
  return shown.join(' · ')
}

/** Everything that should be on screen now. `tasks` are the user's open tasks. */
export function dueReminders(settings: Settings, tasks: Task[], now: Date): Reminder[] {
  const text = settings.lang === 'en' ? TEXT.en : TEXT.he
  const local = localNow(now, settings.timezone)
  const today = local.slice(0, 10)
  const tomorrow = new Date(Date.parse(`${today}T00:00:00Z`) + 24 * 60 * MINUTE).toISOString().slice(0, 10)
  const reached = (time: string) => {
    const late = minutes(local) - minutes(`${today}T${time}`)
    return late >= 0 && late < WINDOW
  }
  const reminders: Reminder[] = []

  if (settings.before_task) {
    for (const task of tasks.filter((t) => t.scheduled)) {
      const left = minutes(task.scheduled) - minutes(local)
      if (left <= settings.minutes_before && left > -5) {
        reminders.push({
          key: `task:${task.id}:${task.scheduled}`,
          title: task.title,
          body: text.soon(task.scheduled.slice(11)),
          url: '/#/schedule',
        })
      }
    }
  }

  const dueTomorrow = tasks.filter((t) => t.due === tomorrow)
  if (settings.deadline && dueTomorrow.length && reached(settings.deadline_time)) {
    reminders.push({ key: `due:${tomorrow}`, title: text.deadline, body: list(dueTomorrow, text.more), url: '/' })
  }

  const forToday = tasks.filter((t) => t.due === today || t.scheduled.startsWith(today))
  if (settings.morning && forToday.length && reached(settings.morning_time)) {
    reminders.push({ key: `morning:${today}`, title: text.morning, body: list(forToday, text.more), url: '/' })
  }

  return reminders
}

/** Only real browser push services, so a subscription cannot point the server elsewhere. */
export function isPushService(endpoint: string): boolean {
  try {
    const { protocol, hostname } = new URL(endpoint)
    const hosts = ['fcm.googleapis.com', 'push.apple.com', 'push.services.mozilla.com', 'notify.windows.com']
    return protocol === 'https:' && hosts.some((h) => hostname === h || hostname.endsWith(`.${h}`))
  } catch {
    return false
  }
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

// deno-lint-ignore no-explicit-any
export async function handle(request: Request, db: any, webpush: any, now = new Date()): Promise<Response> {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  const must = <T>({ data, error }: { data: T; error: unknown }) => {
    if (error) throw error
    return data
  }
  const readKeys = async () => must<any>(await db.from('push_keys').select('*').eq('id', 1).single())

  let keys = await readKeys()
  if (!keys.public_key) {
    const made = webpush.generateVAPIDKeys()
    // The filter keeps the first pair if two calls arrive together.
    must(
      await db
        .from('push_keys')
        .update({ public_key: made.publicKey, private_key: made.privateKey })
        .eq('id', 1)
        .is('public_key', null),
    )
    keys = await readKeys()
  }

  const body = await request.json().catch(() => ({}))
  if (body.action === 'key') return json({ publicKey: keys.public_key })
  if (request.headers.get('x-cron-secret') !== keys.cron_secret) return json({ error: 'forbidden' }, 403)

  webpush.setVapidDetails('https://taskiii.pages.dev', keys.public_key, keys.private_key)
  const subscriptions = must<any[]>(await db.from('push_subscriptions').select('*'))
  let sent = 0

  for (const userId of new Set(subscriptions.map((s) => s.user_id))) {
    const settings = must<Settings | null>(
      await db.from('notification_settings').select('*').eq('user_id', userId).maybeSingle(),
    )
    if (!settings) continue
    const tasks = must<Task[]>(
      await db.from('tasks').select('id,title,due,scheduled').eq('user_id', userId).eq('done', false),
    )

    for (const reminder of dueReminders(settings, tasks, now)) {
      // The primary key makes this fail if the reminder already went out.
      const claim = await db.from('sent_reminders').insert({ user_id: userId, key: reminder.key })
      if (claim.error) continue
      let delivered = 0
      for (const sub of subscriptions.filter((s) => s.user_id === userId)) {
        if (!isPushService(sub.endpoint)) continue
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            JSON.stringify(reminder),
            { TTL: WINDOW * 60 },
          )
          delivered++
        } catch (error) {
          const status = (error as { statusCode?: number }).statusCode
          // The browser dropped this subscription.
          if (status === 404 || status === 410) await db.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
          else console.error('push failed', status)
        }
      }
      // Nothing arrived: try again on the next run.
      if (!delivered) await db.from('sent_reminders').delete().eq('user_id', userId).eq('key', reminder.key)
      sent += delivered
    }
  }
  return json({ sent })
}

const deno = (globalThis as any).Deno
if (deno) {
  const supabaseModule = 'npm:@supabase/supabase-js@2'
  const pushModule = 'npm:web-push@3.6.7'
  const { createClient } = await import(/* @vite-ignore */ supabaseModule)
  const webpush = (await import(/* @vite-ignore */ pushModule)).default
  // Both are provided by Supabase to every function; nothing to configure.
  const secretKey =
    deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? JSON.parse(deno.env.get('SUPABASE_SECRET_KEYS')).default
  const db = createClient(deno.env.get('SUPABASE_URL'), secretKey)

  deno.serve((request: Request) =>
    handle(request, db, webpush).catch((error) => {
      console.error(error)
      return json({ error: 'failed' }, 500)
    }),
  )
}
