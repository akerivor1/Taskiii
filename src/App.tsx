import type { User } from '@supabase/supabase-js'
import { useEffect, useRef, useState } from 'react'
import AddTask from './AddTask'
import { authStrings } from './authStrings'
import BrainDump from './BrainDump'
import Connections from './Connections'
import History from './History'
import { effectFor, EFFECTS_KEY, parseEffects, playEffect } from './effects'
import { LANG_KEY, strings, type Lang } from './i18n'
import Logo from './Logo'
import SchedulePage from './Schedule'
import SettingsPage from './SettingsPage'
import { unsubscribe } from './push'
import { sharedText } from './shared'
import { supabase } from './supabase'
import Sidebar from './Sidebar'
import TaskItem from './TaskItem'
import { localDate, sortTasks, type SortBy, type Task } from './tasks'
import { useRoute, type Route } from './useRoute'
import { nameKey } from './userStorage'
import { readStored, writeStored } from './storage'
import { useTasks } from './useTasks'

const THEME_KEY = 'taskiii.theme'

export default function App({ user }: { user: User }) {
  const NAME_KEY = nameKey(user.id)
  const [lang, setLang] = useState<Lang>(() => (readStored(LANG_KEY) === 'en' ? 'en' : 'he'))
  const { tasks, setTasks, saveFailed, cloud } = useTasks(user.id)
  const [sortBy, setSortBy] = useState<SortBy>('due')
  const [filter, setFilter] = useState('')
  const [deleted, setDeleted] = useState<Task[]>([])
  const [name, setName] = useState(() => readStored(NAME_KEY) ?? '')
  const drawer = useRef<HTMLDialogElement>(null)
  const [theme, setTheme] = useState(() => readStored(THEME_KEY) ?? 'sage')
  const [effects, setEffects] = useState(() => parseEffects(readStored(EFFECTS_KEY)))
  const [route, setRoute] = useRoute()
  // Shared text only fills the brain dump; nothing is added until it is approved.
  const [shared] = useState(() => sharedText(window.location.search))

  useEffect(() => {
    if (!shared) return
    window.history.replaceState(null, '', `${window.location.pathname}#/dump`)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }, [shared])
  const t = strings[lang]

  useEffect(() => {
    writeStored(EFFECTS_KEY, JSON.stringify(effects))
  }, [effects])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    writeStored(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    writeStored(NAME_KEY, name)
  }, [NAME_KEY, name])

  // The drawer is for narrow screens; close it if the window grows past them.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 48rem)')
    const close = () => wide.matches && drawer.current?.close()
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr'
    writeStored(LANG_KEY, lang)
  }, [lang])

  const categories = [...new Set(tasks.map((task) => task.category).filter(Boolean))].sort()
  // A filter whose last task was deleted falls back to showing everything.
  const activeFilter = categories.includes(filter) ? filter : ''
  const visible = sortTasks(
    // Finished tasks stay here for the rest of the day, then live in the history.
    tasks.filter(
      (task) =>
        (!activeFilter || task.category === activeFilter) &&
        (!task.done || (task.completedAt > 0 && localDate(new Date(task.completedAt)) === localDate())),
    ),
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

  const openIn = (list: Task[]) => list.filter((task) => !task.done).length
  const goTo = (next: Route) => {
    drawer.current?.close()
    setRoute(next)
  }
  const sidebar = {
    t,
    name,
    route,
    onRoute: goTo,
    categories: categories.map((c) => ({ name: c, open: openIn(tasks.filter((task) => task.category === c)) })),
    totalOpen: openIn(tasks),
    filter: activeFilter,
    onFilter: (category: string) => {
      setFilter(category)
      goTo('tasks')
    },
  }
  const schedule = (id: string, scheduled: string) =>
    setTasks((all) => all.map((x) => (x.id === id ? { ...x, scheduled } : x)))
  const toggle = (id: string) =>
    setTasks((all) =>
      all.map((x) => (x.id === id ? { ...x, done: !x.done, completedAt: x.done ? 0 : Date.now() } : x)),
    )
  const titles: Record<Route, string> = { connections: t.navConnections, history: t.navHistory, schedule: t.navSchedule, tasks: t.navTasks, add: t.newTask, dump: t.navDump, settings: t.settings }

  return (
    <div className="md:flex">
      <aside className="border-line bg-card sticky top-0 hidden h-dvh w-72 shrink-0 overflow-y-auto border-e md:block">
        <Sidebar {...sidebar} />
      </aside>

      <dialog
        ref={drawer}
        aria-label={t.menu}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="bg-card text-ink ms-0 me-auto h-dvh max-h-dvh w-72 max-w-[85vw] backdrop:bg-black/30"
      >
        <div className="flex h-full flex-col overflow-y-auto">
          <button
            type="button"
            onClick={() => drawer.current?.close()}
            aria-label={t.close}
            className="me-2 mt-2 size-11 shrink-0 cursor-pointer self-end text-2xl"
          >
            ×
          </button>
          <div className="flex-1">
            <Sidebar {...sidebar} />
          </div>
        </div>
      </dialog>

      <main className="mx-auto w-full max-w-xl space-y-4 px-4 py-6 pb-28">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => drawer.current?.showModal()}
          aria-label={t.menu}
          className="field grid size-11 cursor-pointer place-items-center !px-0 md:hidden"
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          </svg>
        </button>
        <div>
          <h1 className="text-3xl md:hidden">
            <Logo />
          </h1>
          <h2 className="text-muted md:text-ink md:text-2xl md:font-semibold">{titles[route]}</h2>
          {route === 'tasks' && activeFilter && (
            <p dir="auto" className="text-brand-ink font-semibold">
              {activeFilter}
            </p>
          )}
        </div>
      </header>

      {saveFailed && (
        <p role="alert" className="bg-warm-soft text-warm rounded-xl p-3 text-sm">
          {t.saveFailed}
        </p>
      )}
      {cloud === 'offline' && (
        <p role="status" className="bg-warm-soft text-warm rounded-xl p-3 text-sm">
          {t.cloudFailed}
        </p>
      )}

      <div hidden={route !== 'dump'}>
        <BrainDump
          t={t}
          categories={categories}
          initialText={shared}
          onApprove={(drafts) => {
            const now = Date.now()
            setTasks((all) => [
              ...all,
              ...drafts.map((draft, i) => ({
                ...draft,
                color: '#ffffff',
              scheduled: '',
              completedAt: 0,
                id: crypto.randomUUID(),
                done: false,
                createdAt: now + i,
              })),
            ])
            setFilter('')
            goTo('tasks')
          }}
        />
      </div>

      <div hidden={route !== 'add'}>
        <AddTask
          t={t}
          categories={categories}
          onAdd={(fields) => {
            setTasks((all) => [...all, { ...fields, id: crypto.randomUUID(), done: false, createdAt: Date.now(), completedAt: 0 }])
            setFilter('')
            goTo('tasks')
          }}
        />
      </div>

      {route === 'schedule' && <SchedulePage tasks={tasks} t={t} lang={lang} onSchedule={schedule} />}

      {route === 'history' && (
        <History
          tasks={tasks}
          categories={categories}
          t={t}
          lang={lang}
          onRestore={toggle}
          onDelete={remove}
        />
      )}

      {route === 'connections' && <Connections t={t} onPaste={() => goTo('dump')} />}

      {route === 'settings' && (
        <SettingsPage
          t={t}
          lang={lang}
          name={name}
          onName={setName}
          theme={theme}
          onTheme={setTheme}
          categories={categories}
          effects={effects}
          onEffects={setEffects}
          onSwitchLang={() => setLang(lang === 'he' ? 'en' : 'he')}
          auth={authStrings[lang]}
          email={user.email ?? ''}
          onSignOut={async () => {
            window.location.hash = ''
            // Reminders must not keep arriving for an account that left this device.
            await unsubscribe().catch(() => {})
            await supabase.auth.signOut({ scope: 'local' })
          }}
        />
      )}

      {route === 'tasks' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-muted text-sm" aria-live="polite">
              {t.openCount(openIn(visible))}
            </p>
            <div className="flex flex-wrap gap-2">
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
            <p className="border-line text-muted rounded-2xl border border-dashed p-8 text-center">{cloud === 'loading' ? t.loading : t.empty}</p>
          ) : (
            <ul className="space-y-2">
              {visible.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  t={t}
                  lang={lang}
                  onToggle={(from) => {
                    if (!task.done) playEffect(effectFor(effects, task.category), from)
                    toggle(task.id)
                  }}
                  onDelete={() => remove(task)}
              onSchedule={(scheduled) => schedule(task.id, scheduled)}
                />
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => goTo('add')}
            aria-label={t.newTask}
            title={t.newTask}
            className="bg-brand fixed end-4 bottom-4 grid size-14 cursor-pointer place-items-center rounded-full text-3xl shadow-lg"
          >
            +
          </button>
        </>
      )}

      {deleted.length > 0 && (
        <div
          role="status"
          className="bg-ink fixed inset-x-4 bottom-20 mx-auto flex max-w-sm items-center justify-between rounded-xl px-4 py-2 text-white shadow-lg"
        >
          <span>{t.deleted}</span>
          <button type="button" onClick={undo} className="min-h-11 cursor-pointer px-3 font-semibold underline">
            {t.undo}
          </button>
        </div>
      )}
      </main>
    </div>
  )
}
