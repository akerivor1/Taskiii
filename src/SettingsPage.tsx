import type { AuthStrings } from './authStrings'
import Avatar from './Avatar'
import type { EffectSettings as Effects } from './effects'
import EffectSettings from './EffectSettings'
import type { Lang, Strings } from './i18n'
import NotificationSettings from './NotificationSettings'
import { THEMES } from './themes'

type Props = {
  t: Strings
  lang: Lang
  name: string
  onName: (name: string) => void
  theme: string
  onTheme: (theme: string) => void
  categories: string[]
  effects: Effects
  onEffects: (effects: Effects) => void
  onSwitchLang: () => void
  auth: AuthStrings
  email: string
  onSignOut: () => void
}

const card = 'border-line bg-card rounded-3xl border p-4 shadow-sm'

export default function SettingsPage(props: Props) {
  const { t, name, theme } = props

  return (
    <div className="space-y-4">
      <section aria-label={t.profile} className={`${card} flex items-center gap-3`}>
        <Avatar name={name} />
        <label className="text-muted flex min-w-0 flex-1 flex-col gap-1.5 text-sm">
          {t.yourName}
          <input
            className="field text-ink w-full min-w-0"
            dir="auto"
            value={name}
            onChange={(e) => props.onName(e.target.value)}
            placeholder={t.namePlaceholder}
            maxLength={30}
          />
        </label>
      </section>

      <fieldset className={card}>
        <legend className="sr-only">{t.theme}</legend>
        <p aria-hidden="true" className="text-muted mb-3 text-sm font-semibold">
          {t.theme}
        </p>
        <div className="flex gap-4">
          {THEMES.map((option, i) => (
            <button
              key={option.id}
              type="button"
              onClick={() => props.onTheme(option.id)}
              aria-label={t.themeNames[i]}
              title={t.themeNames[i]}
              aria-pressed={theme === option.id}
              className={`size-12 cursor-pointer rounded-full ${theme === option.id ? 'ring-brand-ink ring-2 ring-offset-2' : ''}`}
              style={{ backgroundColor: option.color }}
            />
          ))}
        </div>
      </fieldset>

      <div className={card}>
        <EffectSettings t={t} categories={props.categories} settings={props.effects} onChange={props.onEffects} />
      </div>

      <div className={card}>
        <NotificationSettings t={t} lang={props.lang} />
      </div>

      <button type="button" onClick={props.onSwitchLang} className="field w-full cursor-pointer">
        {t.switchTo}
      </button>

      <div className={`${card} space-y-2`}>
        <p className="text-muted text-sm">
          {props.auth.signedInAs} <bdi className="text-ink break-all">{props.email}</bdi>
        </p>
        <button type="button" onClick={props.onSignOut} className="field w-full cursor-pointer">
          {props.auth.signOut}
        </button>
      </div>
    </div>
  )
}
