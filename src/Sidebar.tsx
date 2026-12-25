import type { EffectSettings as Effects } from './effects'
import EffectSettings from './EffectSettings'
import type { Strings } from './i18n'
import Logo from './Logo'

export const THEMES = [
  { id: 'sage', color: '#4f6f5c' },
  { id: 'lavender', color: '#655c8c' },
  { id: 'sea', color: '#3e6b78' },
  { id: 'sand', color: '#8a5e45' },
]

type Props = {
  t: Strings
  name: string
  onName: (name: string) => void
  categories: { name: string; open: number }[]
  totalOpen: number
  filter: string
  onFilter: (category: string) => void
  onSwitchLang: () => void
  theme: string
  onTheme: (theme: string) => void
  effects: Effects
  onEffects: (effects: Effects) => void
}

export default function Sidebar({ t, name, onName, categories, totalOpen, filter, onFilter, onSwitchLang, theme, onTheme, effects, onEffects }: Props) {
  const initial = [...name.trim()][0]?.toUpperCase()
  const items = [{ value: '', label: t.all, open: totalOpen }].concat(
    categories.map((c) => ({ value: c.name, label: c.name, open: c.open })),
  )

  return (
    <div className="flex min-h-full flex-col gap-6 p-4">
      <Logo className="text-3xl" />

      <section aria-label={t.profile} className="bg-brand-soft flex items-center gap-3 rounded-3xl p-3">
        <span
          aria-hidden="true"
          className="bg-brand font-logo grid size-12 shrink-0 place-items-center rounded-full text-xl text-white"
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
                  filter === item.value ? 'bg-brand text-white' : 'hover:bg-brand-soft'
                }`}
              >
                <bdi className="min-w-0 truncate">{item.label}</bdi>
                <span className="text-sm opacity-80">{item.open}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <EffectSettings t={t} categories={categories.map((c) => c.name)} settings={effects} onChange={onEffects} />

      <fieldset className="mt-auto">
        <legend className="text-muted mb-2 px-3 text-sm font-semibold">{t.theme}</legend>
        <div className="flex gap-3 px-3">
          {THEMES.map((option, i) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onTheme(option.id)}
              aria-label={t.themeNames[i]}
              title={t.themeNames[i]}
              aria-pressed={theme === option.id}
              className={`size-10 cursor-pointer rounded-full ${theme === option.id ? 'ring-ink ring-2 ring-offset-2' : ''}`}
              style={{ backgroundColor: option.color }}
            />
          ))}
        </div>
      </fieldset>

      <button type="button" onClick={onSwitchLang} className="field cursor-pointer text-sm">
        {t.switchTo}
      </button>
    </div>
  )
}
