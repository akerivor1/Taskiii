import { useState } from 'react'
import type { Strings } from './i18n'
import { parseDump, type Draft } from './parseDump'

type Props = {
  t: Strings
  categories: string[]
  initialText: string
  onApprove: (drafts: Draft[]) => void
}

export default function BrainDump({ t, categories, initialText, onApprove }: Props) {
  const [text, setText] = useState(initialText)
  const [drafts, setDrafts] = useState<(Draft & { key: number })[] | null>(null)

  const change = (key: number, fields: Partial<Draft>) =>
    setDrafts((all) => all!.map((d) => (d.key === key ? { ...d, ...fields } : d)))
  const ready = drafts?.filter((d) => d.title.trim()) ?? []

  function approve() {
    onApprove(ready.map(({ title, due, category }) => ({ title: title.trim(), due, category })))
    setText('')
    setDrafts(null)
  }

  return (
    <section className="border-line bg-card space-y-3 rounded-3xl border p-4 shadow-sm">
      <div>
        <h2 className="text-brand-ink text-xl font-semibold">{drafts ? t.dumpReview : t.dumpTitle}</h2>
        {!drafts && <p className="text-muted text-sm">{t.dumpSubtitle}</p>}
      </div>

          {drafts === null ? (
            <textarea
              className="field min-h-40 w-full py-2"
              dir="auto"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.dumpPlaceholder}
              aria-label={t.dumpTitle}
            />
          ) : (
            <ul className="space-y-2">
              {drafts.map((d) => (
                <li key={d.key} className="border-line space-y-2 rounded-2xl border p-2">
                  <div className="flex gap-2">
                    <input
                      className="field min-w-0 flex-1"
                      dir="auto"
                      value={d.title}
                      onChange={(e) => change(d.key, { title: e.target.value })}
                      aria-label={t.newTask}
                      maxLength={200}
                    />
                    <button
                      type="button"
                      onClick={() => setDrafts(drafts.filter((x) => x.key !== d.key))}
                      aria-label={`${t.remove}: ${d.title}`}
                      className="size-11 shrink-0 cursor-pointer text-2xl"
                    >
                      ×
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <input
                      type="date"
                      className="field min-w-0"
                      value={d.due}
                      onChange={(e) => change(d.key, { due: e.target.value })}
                      aria-label={t.due}
                    />
                    {d.category && (
                      <span dir="auto" className="border-line rounded-full border px-2 py-0.5">
                        {d.category}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            {drafts && (
              <button type="button" onClick={() => setDrafts(null)} className="field cursor-pointer">
                {t.dumpBack}
              </button>
            )}
            <button
              type="button"
              disabled={drafts ? ready.length === 0 : parseDump(text, []).length === 0}
              onClick={
                drafts
                  ? approve
                  : () => setDrafts(parseDump(text, categories).map((d, key) => ({ ...d, key })))
              }
              className="bg-brand min-h-11 cursor-pointer rounded-xl px-5 font-semibold text-ink disabled:opacity-50"
            >
              {drafts ? t.dumpApprove(ready.length) : t.dumpSort}
            </button>
          </div>
    </section>
  )
}
