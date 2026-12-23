import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import Home from './pages/Home'
import Login from './pages/Login'
import UpdatePrompt from './components/UpdatePrompt'
import PendingSync from './components/PendingSync'
import { syncPendingAds } from './lib/sync'

export default function App() {
  // undefined = still checking, null = logged out
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <p className="p-6">Loading…</p>

    useEffect(() => {
    syncPendingAds() // on app start
    window.addEventListener('online', syncPendingAds) // on reconnect
    return () => window.removeEventListener('online', syncPendingAds)
  }, [])
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={session ? <Navigate to="/" replace /> : <Login key="login" />} />
        <Route path="/signup" element={session ? <Navigate to="/" replace /> : <Login key="signup" isSignUp />} />
        <Route path="*" element={session ? <Home /> : <Navigate to="/login" replace />} />
      </Routes>
      <UpdatePrompt />
      <PendingSync />
    </BrowserRouter>
  )
}