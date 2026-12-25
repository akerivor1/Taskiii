import { useEffect, useState } from 'react'
import type { Lang, Strings } from './i18n'
import { isSubscribed, needsInstall, pushSupported, subscribe, unsubscribe } from './push'
import { supabase } from './supabase'

const DEFAULTS = {
  before_task: true,
  minutes_before: 15,
  deadline: false,
  deadline_time: '18:00',
  morning: false,
  morning_time: '08:00',
}
type Prefs = typeof DEFAULTS
const COLUMNS = Object.keys(DEFAULTS).join(',')

export default function NotificationSettings({ t, lang }: { t: Strings; lang: Lang }) {
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS)
  const [error, setError] = useState<'notifyDenied' | 'notifyFailed' | ''>('')

  async function save(next: Prefs) {
    setPrefs(next)
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const { error } = await supabase.from('notification_settings').upsert({ ...next, timezone, lang })
    setError(error ? 'notifyFailed' : '')
  }

  useEffect(() => {
    void (async () => {
      if (!(await isSubscribed())) return
      const { data } = await supabase.from('notification_settings').select(COLUMNS).maybeSingle()
      if (data) setPrefs(data as unknown as Prefs)
      setOn(true)
    })().catch(() => setError('notifyFailed'))
  }, [])

  async function toggle() {
    setBusy(true)
    setError('')
    try {
      if (on) {
        await unsubscribe()
        setOn(false)
      } else if ((await subscribe()) === 'denied') {
        setError('notifyDenied')
      } else {
        const { data } = await supabase.from('notification_settings').select(COLUMNS).maybeSingle()
        await save((data as unknown as Prefs) ?? DEFAULTS)
        setOn(true)
      }
    } catch {
      setError('notifyFailed')
    } finally {
      setBusy(false)
    }
  }

  const check = 'accent-brand-ink size-6 shrink-0 cursor-pointer'
  const row = 'flex min-h-11 cursor-pointer items-center gap-3 text-sm'
  const blocked = needsInstall() ? t.notifyInstall : !pushSupported() ? t.notifyUnsupported : ''

  return (
    <div className="space-y-3">
      <label className={`${row} justify-between`}>
        <span className="text-muted font-semibold">{t.notifications}</span>
        <input type="checkbox" role="switch" className={check} checked={on} disabled={busy || !!blocked} onChange={toggle} />
      </label>
      {blocked && <p className="text-muted text-sm">{blocked}</p>}
      {error && (
        <p role="alert" className="bg-warm-soft text-warm rounded-xl p-3 text-sm">
          {t[error]}
        </p>
      )}

      {on && (
        <div className="space-y-2">
          <label className={row}>
            <input type="checkbox" className={check} checked={prefs.before_task} onChange={(e) => save({ ...prefs, before_task: e.target.checked })} />
            {t.notifyBefore}
          </label>
          {prefs.before_task && (
            <select
              className="field w-full text-sm"
              aria-label={t.notifyHowEarly}
              value={prefs.minutes_before}
              onChange={(e) => save({ ...prefs, minutes_before: Number(e.target.value) })}
            >
              {[0, 5, 15, 30, 60].map((n) => (
                <option key={n} value={n}>
                  {t.minutesBefore(n)}
                </option>
              ))}
            </select>
          )}
          {(
            [
              ['deadline', 'deadline_time', t.notifyDeadline],
              ['morning', 'morning_time', t.notifyMorning],
            ] as const
          ).map(([flag, time, label]) => (
            <div key={flag} className="flex items-center justify-between gap-2">
              <label className={row}>
                <input type="checkbox" className={check} checked={prefs[flag]} onChange={(e) => save({ ...prefs, [flag]: e.target.checked })} />
                {label}
              </label>
              {prefs[flag] && (
                <input
                  type="time"
                  className="field w-32 text-sm"
                  aria-label={`${t.notifyTime}: ${label}`}
                  value={prefs[time]}
                  onChange={(e) => e.target.value && save({ ...prefs, [time]: e.target.value })}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
