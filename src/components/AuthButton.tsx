import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export default function AuthButton() {
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!session) return <Link to="/login" className="font-semibold">Log in</Link>

  return (
    <button onClick={() => supabase.auth.signOut()} title={session.user.email} className="font-semibold">
      Log out
    </button>
  )
}