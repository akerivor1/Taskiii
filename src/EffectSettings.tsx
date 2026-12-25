import { EFFECTS, playEffect, type Effect, type EffectSettings as Settings } from './effects'
import type { Strings } from './i18n'

type Props = {
  t: Strings
  categories: string[]
  settings: Settings
  onChange: (settings: Settings) => void
}

export default function EffectSettings({ t, categories, settings, onChange }: Props) {
  const options = EFFECTS.map((effect) => (
    <option key={effect} value={effect}>
      {t.effectNames[effect]}
    </option>
  ))

  function setCategory(category: string, value: string, from: Element) {
    const byCategory = { ...settings.byCategory }
    if (value === '') delete byCategory[category]
    else byCategory[category] = value as Effect
    onChange({ ...settings, byCategory })
    playEffect((value || settings.all) as Effect, from)
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-muted mb-2 px-3 text-sm font-semibold">{t.effects}</legend>
      <label className="flex items-center justify-between gap-2 px-3 text-sm">
        {t.effectAll}
        <select
          className="field w-36"
          value={settings.all}
          onChange={(e) => {
            const all = e.target.value as Effect
            onChange({ ...settings, all })
            playEffect(all, e.target)
          }}
        >
          {options}
        </select>
      </label>
      {categories.length > 0 && (
        <details>
          <summary className="min-h-11 cursor-pointer px-3 py-2 text-sm">{t.effectByCategory}</summary>
          <div className="space-y-2">
            {categories.map((category) => (
              <label key={category} className="flex items-center justify-between gap-2 px-3 text-sm">
                <bdi className="min-w-0 truncate">{category}</bdi>
                <select
                  className="field w-36 shrink-0"
                  value={Object.hasOwn(settings.byCategory, category) ? settings.byCategory[category] : ''}
                  onChange={(e) => setCategory(category, e.target.value, e.target)}
                >
                  <option value="">{t.effectDefault}</option>
                  {options}
                </select>
              </label>
            ))}
          </div>
        </details>
      )}
    </fieldset>
  )
}
