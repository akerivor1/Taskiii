import type { Strings } from './i18n'
import Logo from './Logo'
import Avatar from './Avatar'
import type { Route } from './useRoute'

type Props = {
  t: Strings
  name: string
  route: Route
  onRoute: (route: Route) => void
  categories: { name: string; open: number }[]
  totalOpen: number
  filter: string
  onFilter: (category: string) => void
}

const row = 'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 text-start'
const look = (active: boolean) => (active ? 'bg-brand font-semibold' : 'hover:bg-brand-soft')

export default function Sidebar({ t, name, route, onRoute, categories, totalOpen, filter, onFilter }: Props) {
  const pages: { route: Route; icon: string; label: string }[] = [
    { route: 'tasks', icon: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', label: t.navTasks },
    { route: 'schedule', icon: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', label: t.navSchedule },
    { route: 'history', icon: 'M5 12l5 5 9-10', label: t.navHistory },
    { route: 'add', icon: 'M12 5v14M5 12h14', label: t.newTask },
    { route: 'dump', icon: 'M5 5h14v10H10l-5 4z', label: t.navDump },
    { route: 'connections', icon: 'M9 15l6-6M10 6l2-2a4 4 0 016 6l-2 2M14 18l-2 2a4 4 0 01-6-6l2-2', label: t.navConnections },
  ]
  const items = [{ value: '', label: t.all, open: totalOpen }].concat(
    categories.map((c) => ({ value: c.name, label: c.name, open: c.open })),
  )

  return (
    <div className="flex min-h-full flex-col gap-6 p-4">
      <Logo className="text-3xl" />

      <nav aria-label={t.menu}>
        <ul className="space-y-1">
          {pages.map((page) => (
            <li key={page.route}>
              <button
                type="button"
                onClick={() => onRoute(page.route)}
                aria-current={route === page.route ? 'page' : undefined}
                className={`${row} ${look(route === page.route)}`}
              >
                <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d={page.icon} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {page.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label={t.filter}>
        <h2 className="text-muted mb-2 px-3 text-sm font-semibold">{t.categories}</h2>
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.value}>
              <button
                type="button"
                onClick={() => onFilter(item.value)}
                aria-current={route === 'tasks' && filter === item.value ? 'true' : undefined}
                className={`${row} justify-between ${route === 'tasks' && filter === item.value ? 'bg-brand-soft font-semibold' : 'hover:bg-brand-soft'}`}
              >
                <bdi className="min-w-0 truncate">{item.label}</bdi>
                <span className="text-muted text-sm">{item.open}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <button
        type="button"
        onClick={() => onRoute('settings')}
        aria-current={route === 'settings' ? 'page' : undefined}
        className={`${row} mt-auto py-2 ${look(route === 'settings')}`}
      >
        <Avatar name={name} />
        <span className="min-w-0">
          <bdi className="block truncate">{name.trim() || t.profile}</bdi>
          <span className="text-muted block text-xs">{t.settings}</span>
        </span>
      </button>
    </div>
  )
}
