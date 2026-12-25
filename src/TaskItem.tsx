import { useState } from 'react'
import type { Lang, Strings } from './i18n'
import { formatWhen, ScheduleEditor } from './Schedule'
import { localDate, textOn, type Task } from './tasks'

type Props = {
  task: Task
  t: Strings
  lang: Lang
  onToggle: (from: Element) => void
  onDelete: () => void
  onSchedule: (scheduled: string) => void
}

export default function TaskItem({ task, t, lang, onToggle, onDelete, onSchedule }: Props) {
  const [planning, setPlanning] = useState(false)
  const today = localDate()
  const passed = !task.done && task.due !== '' && task.due < today
  const dueText =
    task.due === today
      ? t.today
      : task.due &&
        new Date(`${task.due}T00:00`).toLocaleDateString(lang === 'he' ? 'he-IL' : 'en-GB', {
          day: 'numeric',
          month: 'short',
          year: task.due.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
        })

  return (
    <li
      className="border-line flex flex-wrap items-center gap-2 rounded-2xl border p-2 shadow-sm"
      style={{ backgroundColor: task.color, color: textOn(task.color) }}
    >
      <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
        <input
          type="checkbox"
          checked={task.done}
          onChange={(e) => onToggle(e.target)}
          aria-label={`${task.done ? t.markOpen : t.markDone}: ${task.title}`}
          className="accent-brand-ink size-6 cursor-pointer"
        />
      </label>

      <div className="min-w-0 flex-1">
        <p className={`break-words ${task.done ? 'line-through opacity-70' : ''}`}>
          <bdi>{task.title}</bdi>
        </p>
        {(task.category || task.due || task.scheduled) && (
          <p className="mt-1 flex flex-wrap gap-2 text-xs">
            {task.category && (
              <span dir="auto" className="bg-card text-muted border-line rounded-full border px-2 py-0.5">
                {task.category}
              </span>
            )}
            {task.scheduled && (
              <span className="bg-brand-soft text-ink rounded-full px-2 py-0.5">{formatWhen(task.scheduled, lang)}</span>
            )}
            {task.due && (
              <span
                className={`rounded-full px-2 py-0.5 ${passed ? 'bg-warm-soft text-warm' : 'bg-card text-muted'}`}
              >
                {passed ? `${t.passed} · ${dueText}` : dueText}
              </span>
            )}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => setPlanning(!planning)}
        aria-expanded={planning}
        aria-label={`${t.schedule}: ${task.title}`}
        title={t.schedule}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl hover:bg-black/5"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <button
        type="button"
        onClick={onDelete}
        aria-label={`${t.remove}: ${task.title}`}
        title={t.remove}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl hover:bg-black/5"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 7h16M10 4h4M6 7l1 13h10l1-13M10 11v5M14 11v5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {planning && (
        <div className="basis-full">
          <ScheduleEditor task={task} t={t} onSchedule={onSchedule} />
        </div>
      )}
    </li>
  )
}
