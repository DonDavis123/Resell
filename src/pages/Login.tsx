import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { supabase } from '../lib/supabase'

const rules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'An uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'A lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'A number', test: (p: string) => /\d/.test(p) },
  { label: 'A symbol, like ! @ # $', test: (p: string) => /[^A-Za-z0-9\s]/.test(p) },
]

export default function Login({ isSignUp = false }: { isSignUp?: boolean }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  function goBack() {
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/')
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (isSignUp) {
      // letters (any language), spaces, dots, apostrophes and hyphens
      if (!/^[\p{L}\p{M} .'-]{2,50}$/u.test(name.trim())) {
        return setMessage('Enter a name of 2 to 50 letters.')
      }
      if (!rules.every(r => r.test(password))) {
        return setMessage('Your password does not meet all the rules.')
      }
    }

    setBusy(true)
    setMessage('')
    const { data, error } = isSignUp
      ? await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { name: name.trim() }, emailRedirectTo: window.location.origin },
        })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) setMessage(error.message)
    else if (!data.session) setMessage('Check your email to confirm your account.')
    else navigate('/')
  }

  const field = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3'

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow">
        <button type="button" onClick={goBack} className="text-teal-700">← Back</button>
        <h1 className="text-2xl font-extrabold text-teal-800">{isSignUp ? 'Create account' : 'Log in to ReSell'}</h1>
        {isSignUp && (
          <input className={field} type="text" required maxLength={50} autoComplete="name" aria-label="Name" placeholder="Name"
            value={name} onChange={e => setName(e.target.value)} />
        )}
        <input className={field} type="email" required autoComplete="email" aria-label="Email" placeholder="Email"
          value={email} onChange={e => setEmail(e.target.value)} />
        <input className={field} type="password" required aria-label="Password" placeholder="Password"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          value={password} onChange={e => setPassword(e.target.value)} />
        {isSignUp && (
          <ul aria-label="Password rules" className="space-y-1 text-sm">
            {rules.map(r => {
              const ok = r.test(password)
              return (
                <li key={r.label} className={ok ? 'text-teal-700' : 'text-slate-500'}>
                  <span aria-hidden="true">{ok ? '✓' : '○'}</span> {r.label}
                  <span className="sr-only">{ok ? ' (done)' : ' (not yet)'}</span>
                </li>
              )
            })}
          </ul>
        )}
        <button disabled={busy} className="w-full rounded-xl bg-teal-800 py-3 font-bold text-white disabled:opacity-60">
          {busy ? 'Please wait' : isSignUp ? 'Sign up' : 'Log in'}
        </button>
        <p role="status" className="text-sm text-rose-700">{message}</p>
        <Link to={isSignUp ? '/login' : '/signup'} replace className="block text-sm underline">
          {isSignUp ? 'I already have an account' : 'Create a new account'}
        </Link>
      </form>
    </main>
  )
}