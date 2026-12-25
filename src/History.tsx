import { useState } from 'react'
import { history, type Period } from './history'
import type { Lang, Strings } from './i18n'
import { locale } from './Schedule'
import type { Task } from './tasks'

type Props = {
  tasks: Task[]
  categories: string[]
  t: Strings
  lang: Lang
  onRestore: (id: string) => void
  onDelete: (task: Task) => void
}

export default function History({ tasks, categories, t, lang, onRestore, onDelete }: Props) {
  const [category, setCategory] = useState('')
  const [period, setPeriod] = useState<Period>('all')
  const [search, setSearch] = useState('')
  const activeCategory = categories.includes(category) ? category : ''
  const done = history(tasks, { category: activeCategory, period, search })

  return (
    <div className="space-y-3">
      <input
        type="search"
        className="field w-full"
        dir="auto"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={t.search}
        aria-label={t.search}
      />
      <div className="flex flex-wrap gap-2">
        <select className="field flex-1 text-sm" value={period} onChange={(e) => setPeriod(e.target.value as Period)} aria-label={t.period}>
          <option value="all">{t.periodAll}</option>
          <option value="week">{t.periodWeek}</option>
          <option value="month">{t.periodMonth}</option>
        </select>
        <select className="field flex-1 text-sm" value={activeCategory} onChange={(e) => setCategory(e.target.value)} aria-label={t.filter}>
          <option value="">{t.allCategories}</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <p className="text-muted text-sm" aria-live="polite">
        {t.doneCount(done.length)}
      </p>

      {done.length === 0 && (
        <p className="border-line text-muted rounded-2xl border border-dashed p-6 text-center">{t.historyEmpty}</p>
      )}
      <ul className="space-y-2">
        {done.map((task) => (
          <li key={task.id} className="border-line bg-card flex flex-wrap items-center gap-2 rounded-2xl border p-3">
            <div className="min-w-0 flex-1">
              <p className="break-words">
                <bdi>{task.title}</bdi>
              </p>
              <p className="text-muted flex flex-wrap gap-2 text-xs">
                {task.category && <bdi>{task.category}</bdi>}
                {task.completedAt > 0 && (
                  <span>{new Date(task.completedAt).toLocaleDateString(locale(lang))}</span>
                )}
              </p>
            </div>
            <button type="button" className="field cursor-pointer text-sm" onClick={() => onRestore(task.id)}>
              {t.restore}
            </button>
            <button
              type="button"
              className="size-11 cursor-pointer text-2xl"
              onClick={() => onDelete(task)}
              aria-label={`${t.remove}: ${task.title}`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
