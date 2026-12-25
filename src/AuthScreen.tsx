import { useState, type FormEvent } from 'react'
import { authStrings, type AuthStrings } from './authStrings'
import { LANG_KEY, strings, type Lang } from './i18n'
import Logo from './Logo'
import { linkError, supabase } from './supabase'
import { readStored, writeStored } from './useStoredTasks'

export type Mode = 'login' | 'signup' | 'forgot' | 'newPassword'

export default function AuthScreen({ initialMode }: { initialMode: Mode }) {
  const [lang, setLang] = useState<Lang>(() => (readStored(LANG_KEY) === 'en' ? 'en' : 'he'))
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<keyof AuthStrings['errors'] | ''>('')
  const [notice, setNotice] = useState<'checkMail' | 'resetSent' | 'linkExpired' | ''>(linkError ? 'linkExpired' : '')
  const a = authStrings[lang]

  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr'

  function show(next: Mode) {
    setMode(next)
    setPassword('')
    setError('')
    setNotice('')
  }

  async function send() {
    const redirectTo = window.location.origin
    if (mode === 'login') return supabase.auth.signInWithPassword({ email, password })
    if (mode === 'forgot') return supabase.auth.resetPasswordForEmail(email, { redirectTo })
    if (mode === 'newPassword') return supabase.auth.updateUser({ password })
    return supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } })
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { data, error } = await send()
      if (error) {
        const code = error.code ?? ''
        setError(Object.hasOwn(a.errors, code) ? (code as keyof AuthStrings['errors']) : 'other')
      } else if (mode === 'forgot') {
        setNotice('resetSent')
      } else if (mode === 'signup' && !(data && 'session' in data && data.session)) {
        setNotice('checkMail')
      }
      // Otherwise the session changes and AuthGate takes over.
    } catch {
      setError('other')
    } finally {
      setBusy(false)
    }
  }

  const titles = { login: a.login, signup: a.signup, forgot: a.forgot, newPassword: a.newPassword }
  const actions = { login: a.submitLogin, signup: a.submitSignup, forgot: a.submitForgot, newPassword: a.submitPassword }
  const link = 'text-brand-ink min-h-11 w-full cursor-pointer text-sm underline'

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-4 py-6">
      <div className="text-center">
        <h1 className="text-5xl">
          <Logo />
        </h1>
        <p className="text-muted">{strings[lang].subtitle}</p>
      </div>

      <form onSubmit={submit} className="border-line bg-card space-y-3 rounded-3xl border p-5 shadow-sm">
        <h2 className="text-xl font-semibold">{titles[mode]}</h2>

        {mode !== 'newPassword' && (
          <label className="text-muted flex flex-col gap-1 text-sm">
            {a.email}
            <input
              className="field text-ink"
              type="email"
              dir="ltr"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        )}
        {mode !== 'forgot' && (
          <label className="text-muted flex flex-col gap-1 text-sm">
            {mode === 'newPassword' ? a.newPassword : a.password}
            <input
              className="field text-ink"
              type="password"
              dir="ltr"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={mode === 'login' ? undefined : 8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode !== 'login' && <span>{a.passwordHint}</span>}
          </label>
        )}

        {error && (
          <p role="alert" className="bg-warm-soft text-warm rounded-xl p-3 text-sm">
            {a.errors[error]}
          </p>
        )}
        {notice && (
          <p role="status" className="bg-brand-soft rounded-xl p-3 text-sm">
            {a[notice]}
          </p>
        )}

        <button type="submit" disabled={busy} className="bg-brand text-ink min-h-11 w-full cursor-pointer rounded-xl font-semibold disabled:opacity-50">
          {busy ? a.wait : actions[mode]}
        </button>

        {mode === 'login' && (
          <button type="button" className={link} onClick={() => show('forgot')}>
            {a.forgot}
          </button>
        )}
        {mode !== 'newPassword' && (
          <button type="button" className={link} onClick={() => show(mode === 'login' ? 'signup' : 'login')}>
            {mode === 'login' ? a.noAccount : a.haveAccount}
          </button>
        )}
      </form>

      <button
        type="button"
        onClick={() => {
          const next = lang === 'he' ? 'en' : 'he'
          writeStored(LANG_KEY, next)
          setLang(next)
        }}
        className={link}
      >
        {strings[lang].switchTo}
      </button>
    </main>
  )
}
