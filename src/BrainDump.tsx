import { useRef, useState } from 'react'
import type { Strings } from './i18n'
import { parseDump, type Draft } from './parseDump'

type Props = {
  t: Strings
  categories: string[]
  onApprove: (drafts: Draft[]) => void
}

export default function BrainDump({ t, categories, onApprove }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [text, setText] = useState('')
  const [drafts, setDrafts] = useState<(Draft & { key: number })[] | null>(null)

  const change = (key: number, fields: Partial<Draft>) =>
    setDrafts((all) => all!.map((d) => (d.key === key ? { ...d, ...fields } : d)))
  const ready = drafts?.filter((d) => d.title.trim()) ?? []

  function approve() {
    onApprove(ready.map(({ title, due, category }) => ({ title: title.trim(), due, category })))
    setText('')
    setDrafts(null)
    dialog.current?.close()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="bg-brand-soft w-full cursor-pointer rounded-2xl p-4 text-start"
      >
        <span className="text-brand block text-lg font-semibold">{t.dumpTitle}</span>
        <span className="text-muted block text-sm">{t.dumpSubtitle}</span>
      </button>

      <dialog
        ref={dialog}
        aria-label={t.dumpTitle}
        className="bg-card text-ink m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl p-4 backdrop:bg-black/30"
      >
        <div className="space-y-3">
          <h2 className="text-brand text-xl font-semibold">{drafts ? t.dumpReview : t.dumpTitle}</h2>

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
            <button type="button" onClick={() => dialog.current?.close()} className="field cursor-pointer">
              {t.close}
            </button>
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
              className="bg-brand min-h-11 cursor-pointer rounded-xl px-5 font-semibold text-white disabled:opacity-50"
            >
              {drafts ? t.dumpApprove(ready.length) : t.dumpSort}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
