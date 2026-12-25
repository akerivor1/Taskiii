import { useState } from 'react'
import { googleCalendarUrl, icsEvent } from './calendar'
import type { Lang, Strings } from './i18n'
import { localDate, type Task } from './tasks'

export const locale = (lang: Lang) => (lang === 'he' ? 'he-IL' : 'en-GB')

export function formatWhen(scheduled: string, lang: Lang) {
  return new Date(scheduled).toLocaleString(locale(lang), {
    weekday: 'short',
    day: 'numeric',
    month: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function downloadIcs(task: Task) {
  const url = URL.createObjectURL(new Blob([icsEvent(task)], { type: 'text/calendar' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: 'taskiii.ics' })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

type EditorProps = { task: Task; t: Strings; onSchedule: (scheduled: string) => void }

/** Date and time picker for one task, with calendar export once it has a time. */
export function ScheduleEditor({ task, t, onSchedule }: EditorProps) {
  return (
    <div className="bg-card text-ink border-line space-y-2 rounded-xl border p-2 text-sm">
      <label className="text-muted flex flex-col gap-1">
        {t.when}
        <input
          type="datetime-local"
          className="field text-ink w-full min-w-0"
          value={task.scheduled}
          onChange={(e) => onSchedule(e.target.value)}
        />
      </label>
      {task.scheduled && (
        <div className="flex flex-wrap gap-2">
          <a className="field grid place-items-center" href={googleCalendarUrl(task)} target="_blank" rel="noreferrer">
            {t.addGoogle}
          </a>
          <button type="button" className="field cursor-pointer" onClick={() => downloadIcs(task)}>
            {t.addApple}
          </button>
          <button type="button" className="field cursor-pointer" onClick={() => onSchedule('')}>
            {t.unschedule}
          </button>
        </div>
      )}
    </div>
  )
}

type PageProps = {
  tasks: Task[]
  t: Strings
  lang: Lang
  onSchedule: (id: string, scheduled: string) => void
}

export default function SchedulePage({ tasks, t, lang, onSchedule }: PageProps) {
  const [editing, setEditing] = useState('')
  const open = tasks.filter((task) => !task.done)
  const planned = open.filter((task) => task.scheduled).sort((a, b) => a.scheduled.localeCompare(b.scheduled))
  const days = [...new Set(planned.map((task) => task.scheduled.slice(0, 10)))]
  const today = localDate()

  const row = (task: Task, time: string) => (
    <li key={task.id} className="border-line bg-card space-y-2 rounded-2xl border p-3">
      <button
        type="button"
        aria-expanded={editing === task.id}
        onClick={() => setEditing(editing === task.id ? '' : task.id)}
        className="flex min-h-11 w-full cursor-pointer items-center gap-3 text-start"
      >
        <span className="text-brand-ink shrink-0 font-semibold">{time}</span>
        <bdi className="min-w-0 break-words">{task.title}</bdi>
      </button>
      {editing === task.id && <ScheduleEditor task={task} t={t} onSchedule={(s) => onSchedule(task.id, s)} />}
    </li>
  )

  return (
    <div className="space-y-4">
      {days.length === 0 && (
        <p className="border-line text-muted rounded-2xl border border-dashed p-6 text-center">{t.scheduleEmpty}</p>
      )}
      {days.map((day) => (
        <section key={day} className="space-y-2">
          <h3 className={`font-semibold ${day < today ? 'text-warm' : ''}`}>
            {day === today
              ? t.today
              : new Date(`${day}T00:00`).toLocaleDateString(locale(lang), { weekday: 'long', day: 'numeric', month: 'long' })}
          </h3>
          <ul className="space-y-2">
            {planned.filter((task) => task.scheduled.startsWith(day)).map((task) => row(task, task.scheduled.slice(11)))}
          </ul>
        </section>
      ))}
      {open.some((task) => !task.scheduled) && (
        <section className="space-y-2">
          <h3 className="text-muted font-semibold">{t.unscheduled}</h3>
          <ul className="space-y-2">{open.filter((task) => !task.scheduled).map((task) => row(task, '+'))}</ul>
        </section>
      )}
    </div>
  )
}
