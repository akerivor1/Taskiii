import { useEffect, useState } from 'react'

export const ROUTES = ['tasks', 'schedule', 'history', 'add', 'dump', 'connections', 'settings'] as const
export type Route = (typeof ROUTES)[number]

const current = (): Route => ROUTES.find((r) => window.location.hash === `#/${r}`) ?? 'tasks'

/** Screens live in the URL hash, so the browser's back button works. */
export function useRoute() {
  const [route, setRoute] = useState(current)

  useEffect(() => {
    const sync = () => {
      setRoute(current())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  return [route, (next: Route) => void (window.location.hash = `/${next}`)] as const
}
