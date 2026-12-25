import type { Session, User } from '@supabase/supabase-js'
import { useEffect, useState, type ReactNode } from 'react'
import AuthScreen from './AuthScreen'
import Logo from './Logo'
import { recovering, supabase } from './supabase'
import { adoptAnonymousData } from './userStorage'

export default function AuthGate({ children }: { children: (user: User) => ReactNode }) {
  // undefined while the stored session is still being read.
  const [auth, setAuth] = useState<{ session: Session | null; recovering: boolean }>()

  useEffect(() => {
    const update = (session: Session | null) => {
      if (session) {
        try {
          adoptAnonymousData(session.user.id, localStorage)
        } catch {
          // Storage is blocked; the app shows its own warning about that.
        }
      }
      setAuth({ session, recovering })
    }
    const { data } = supabase.auth.onAuthStateChange((_, session) => update(session))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!auth) {
    return (
      <p className="grid min-h-dvh place-items-center text-4xl">
        <Logo />
      </p>
    )
  }
  if (!auth.session) return <AuthScreen key="signedOut" initialMode="login" />
  if (auth.recovering) return <AuthScreen key="recovery" initialMode="newPassword" />
  return children(auth.session.user)
}
