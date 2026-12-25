import { useEffect, useState } from 'react'
import AddTask from './AddTask'
import { LANG_KEY, strings, type Lang } from './i18n'
import TaskItem from './TaskItem'
import { sortTasks, type SortBy, type Task } from './tasks'
import { readStored, useStoredTasks, writeStored } from './useStoredTasks'

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (readStored(LANG_KEY) === 'en' ? 'en' : 'he'))
  const { tasks, setTasks, saveFailed } = useStoredTasks()
  const [sortBy, setSortBy] = useState<SortBy>('due')
  const [filter, setFilter] = useState('')
  const [deleted, setDeleted] = useState<Task[]>([])
  const t = strings[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr'
    writeStored(LANG_KEY, lang)
  }, [lang])

  const categories = [...new Set(tasks.map((task) => task.category).filter(Boolean))].sort()
  // A filter whose last task was deleted falls back to showing everything.
  const activeFilter = categories.includes(filter) ? filter : ''
  const visible = sortTasks(
    tasks.filter((task) => !activeFilter || task.category === activeFilter),
    sortBy,
  )

  function remove(task: Task) {
    setTasks((all) => all.filter((x) => x.id !== task.id))
    setDeleted((stack) => [...stack, task])
  }

  function undo() {
    const last = deleted[deleted.length - 1]
    setTasks((all) => [...all, last])
    setDeleted((stack) => stack.slice(0, -1))
  }

  return (
    <main className="mx-auto max-w-xl space-y-4 px-4 py-6 pb-28">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-sage text-3xl font-bold" dir="ltr">
            Taskiii
          </h1>
          <p className="text-muted text-sm">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setLang(lang === 'he' ? 'en' : 'he')}
          lang={lang === 'he' ? 'en' : 'he'}
          className="field cursor-pointer text-sm"
        >
          {t.switchTo}
        </button>
      </header>

      {saveFailed && (
        <p role="alert" className="bg-warm-soft text-warm rounded-xl p-3 text-sm">
          {t.saveFailed}
        </p>
      )}

      <AddTask
        t={t}
        categories={categories}
        onAdd={(fields) => {
          setTasks((all) => [...all, { ...fields, id: crypto.randomUUID(), done: false, createdAt: Date.now() }])
          setFilter('')
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted text-sm" aria-live="polite">
          {t.openCount(visible.filter((task) => !task.done).length)}
        </p>
        <div className="flex flex-wrap gap-2">
          {categories.length > 0 && (
            <select
              className="field max-w-44 text-sm"
              value={activeFilter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label={t.filter}
            >
              <option value="">{t.all}</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
          <select
            className="field text-sm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            aria-label={t.sort}
          >
            <option value="due">{t.sortDue}</option>
            <option value="oldest">{t.sortOldest}</option>
            <option value="newest">{t.sortNewest}</option>
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="border-line text-muted rounded-2xl border border-dashed p-8 text-center">{t.empty}</p>
      ) : (
        <ul className="space-y-2">
          {visible.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              t={t}
              lang={lang}
              onToggle={() =>
                setTasks((all) => all.map((x) => (x.id === task.id ? { ...x, done: !x.done } : x)))
              }
              onDelete={() => remove(task)}
            />
          ))}
        </ul>
      )}

      {deleted.length > 0 && (
        <div
          role="status"
          className="bg-ink fixed inset-x-4 bottom-4 mx-auto flex max-w-sm items-center justify-between rounded-xl px-4 py-2 text-white shadow-lg"
        >
          <span>{t.deleted}</span>
          <button type="button" onClick={undo} className="min-h-11 cursor-pointer px-3 font-semibold underline">
            {t.undo}
          </button>
        </div>
      )}
    </main>
  )
}
