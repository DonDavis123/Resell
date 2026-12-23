import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (isSignUp && !name.trim()) {
      setMessage('Please enter your name.')
      return
    }
    setBusy(true)
    setMessage('')
    const { data, error } = isSignUp
      ? await supabase.auth.signUp({
          email,
          password,
          options: { data: { name: name.trim() }, emailRedirectTo: window.location.origin },
        })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setMessage(error.message)
    else if (!data.session) setMessage('Check your email to confirm your account.')
    else navigate('/')
  }

  const field = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3'

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow">
        <h1 className="text-2xl font-extrabold text-teal-800">{isSignUp ? 'Create account' : 'Log in to ReSell'}</h1>
        {isSignUp && (
          <input className={field} type="text" required autoComplete="name" aria-label="Name" placeholder="Name"
            value={name} onChange={e => setName(e.target.value)} />
        )}
        <input className={field} type="email" required autoComplete="email" aria-label="Email" placeholder="Email"
          value={email} onChange={e => setEmail(e.target.value)} />
        <input className={field} type="password" required minLength={6} aria-label="Password" placeholder="Password"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          value={password} onChange={e => setPassword(e.target.value)} />
        <button disabled={busy} className="w-full rounded-xl bg-teal-800 py-3 font-bold text-white disabled:opacity-60">
          {busy ? 'Please wait' : isSignUp ? 'Sign up' : 'Log in'}
        </button>
        <p role="status" className="text-sm text-rose-700">{message}</p>
        <button type="button" onClick={() => { setIsSignUp(v => !v); setMessage('') }} className="text-sm underline">
          {isSignUp ? 'I already have an account' : 'Create a new account'}
        </button>
        <Link to="/" className="block text-sm underline">Back to home</Link>
      </form>
    </main>
  )
}