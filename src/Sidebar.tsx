import type { Strings } from './i18n'
import Logo from './Logo'

type Props = {
  t: Strings
  name: string
  onName: (name: string) => void
  categories: { name: string; open: number }[]
  totalOpen: number
  filter: string
  onFilter: (category: string) => void
  onSwitchLang: () => void
}

export default function Sidebar({ t, name, onName, categories, totalOpen, filter, onFilter, onSwitchLang }: Props) {
  const initial = [...name.trim()][0]?.toUpperCase()
  const items = [{ value: '', label: t.all, open: totalOpen }].concat(
    categories.map((c) => ({ value: c.name, label: c.name, open: c.open })),
  )

  return (
    <div className="flex min-h-full flex-col gap-6 p-4">
      <Logo className="text-3xl" />

      <section aria-label={t.profile} className="bg-sage-soft flex items-center gap-3 rounded-3xl p-3">
        <span
          aria-hidden="true"
          className="bg-sage font-logo grid size-12 shrink-0 place-items-center rounded-full text-xl text-white"
        >
          {initial ?? (
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c1.5-4 4.5-5 8-5s6.5 1 8 5" strokeLinecap="round" />
            </svg>
          )}
        </span>
        <label className="text-muted flex min-w-0 flex-1 flex-col gap-1.5 text-xs">
          {t.yourName}
          <input
            className="field text-ink w-full min-w-0"
            dir="auto"
            value={name}
            onChange={(e) => onName(e.target.value)}
            placeholder={t.namePlaceholder}
            maxLength={30}
          />
        </label>
      </section>

      <nav aria-label={t.filter}>
        <h2 className="text-muted mb-2 px-3 text-sm font-semibold">{t.categories}</h2>
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.value}>
              <button
                type="button"
                onClick={() => onFilter(item.value)}
                aria-current={filter === item.value ? 'true' : undefined}
                className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl px-3 text-start ${
                  filter === item.value ? 'bg-sage text-white' : 'hover:bg-sage-soft'
                }`}
              >
                <bdi className="min-w-0 truncate">{item.label}</bdi>
                <span className="text-sm opacity-80">{item.open}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <button type="button" onClick={onSwitchLang} className="field mt-auto cursor-pointer text-sm">
        {t.switchTo}
      </button>
    </div>
  )
}
