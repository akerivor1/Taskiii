import type { Lang, Strings } from './i18n'
import { localDate, type Task } from './tasks'

type Props = {
  task: Task
  t: Strings
  lang: Lang
  onToggle: (from: Element) => void
  onDelete: () => void
}

/** Dark or light text, whichever reads better on a user-picked background. */
function textOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b > 140 ? '#2f3633' : '#ffffff'
}

export default function TaskItem({ task, t, lang, onToggle, onDelete }: Props) {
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
      className="border-line flex items-center gap-2 rounded-2xl border p-2 shadow-sm"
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
        {(task.category || task.due) && (
          <p className="mt-1 flex flex-wrap gap-2 text-xs">
            {task.category && (
              <span dir="auto" className="bg-card text-muted border-line rounded-full border px-2 py-0.5">
                {task.category}
              </span>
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
        onClick={onDelete}
        aria-label={`${t.remove}: ${task.title}`}
        title={t.remove}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl hover:bg-black/5"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 7h16M10 4h4M6 7l1 13h10l1-13M10 11v5M14 11v5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </li>
  )
}
