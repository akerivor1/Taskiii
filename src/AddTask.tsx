import { useState, type FormEvent } from 'react'
import type { Strings } from './i18n'
import { textOn, type Task } from './tasks'

const COLORS = ['#ffffff', '#dceadf', '#d8e9f3', '#e5e0f3', '#fbe5d3', '#f4eedc']

type Props = {
  t: Strings
  categories: string[]
  onAdd: (task: Pick<Task, 'title' | 'due' | 'category' | 'color' | 'scheduled'>) => void
}

export default function AddTask({ t, categories, onAdd }: Props) {
  const [title, setTitle] = useState('')
  const [due, setDue] = useState('')
  const [category, setCategory] = useState('')
  const [scheduled, setScheduled] = useState('')
  const [color, setColor] = useState(COLORS[0])

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onAdd({ title: title.trim(), due, category: category.trim(), color, scheduled })
    setTitle('')
    setDue('')
    setScheduled('')
  }

  const custom = !COLORS.includes(color)

  return (
    <form onSubmit={submit} className="border-line bg-card space-y-3 rounded-2xl border p-4 shadow-sm">
      <div className="flex gap-2">
        <input
          className="field min-w-0 flex-1"
          dir="auto"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.placeholder}
          aria-label={t.newTask}
          maxLength={200}
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="bg-brand min-h-11 rounded-xl px-5 font-semibold text-ink disabled:opacity-50"
        >
          {t.add}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-muted flex min-w-0 flex-col gap-1 text-sm">
          {t.due}
          <input type="date" className="field text-ink w-full min-w-0" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <label className="text-muted flex min-w-0 flex-col gap-1 text-sm">
          {t.category}
          <input
            className="field text-ink w-full min-w-0"
            dir="auto"
            list="categories"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={t.categoryHint}
            maxLength={40}
          />
          <datalist id="categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
      </div>

      <label className="text-muted flex min-w-0 flex-col gap-1 text-sm">
        {t.when}
        <input
          type="datetime-local"
          className="field text-ink w-full min-w-0"
          value={scheduled}
          onChange={(e) => setScheduled(e.target.value)}
        />
      </label>

      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="text-muted mb-1 text-sm">{t.color}</legend>
        {COLORS.map((c, i) => (
          <button
            key={c}
            type="button"
            onClick={() => setColor(c)}
            aria-label={t.colorNames[i]}
            aria-pressed={color === c}
            className={`size-9 rounded-full border ${color === c ? 'border-brand-ink ring-brand-ink ring-2' : 'border-line'}`}
            style={{ backgroundColor: c }}
          />
        ))}
        {/* The native color field stays clickable but invisible, under an eyedropper icon. */}
        <label
          title={t.customColor}
          className={`border-line has-focus-visible:outline-brand-ink relative grid size-9 cursor-pointer place-items-center rounded-full border has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${custom ? 'ring-brand-ink ring-2' : ''}`}
          style={{ backgroundColor: custom ? color : undefined, color: custom ? textOn(color) : undefined }}
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path
              d="M14.5 5.5l4 4M17 3.5a2.1 2.1 0 013.500 3.5l-3 3-3.500-3.500zM15 8l-9 9-1 3 3-1 9-9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            aria-label={t.customColor}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </fieldset>
    </form>
  )
}
