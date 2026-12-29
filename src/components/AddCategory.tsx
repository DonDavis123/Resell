import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

export default function AddCategory() {
  const [message, setMessage] = useState('')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const name = String(new FormData(form).get('name')).trim()
    if (name.length < 3) return setMessage('Enter at least 3 characters.')

    const { error } = await supabase.from('categories').insert({ name })
    if (error) {
      return setMessage(error.code === '23505' ? 'That category already exists.' : `Could not add: ${error.message}`)
    }
    form.reset()
    setMessage(`"${name}" added.`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 rounded-xl border border-slate-200 p-4">
      <h2 className="font-bold">Add category</h2>
      <div className="flex gap-2">
        <input name="name" required maxLength={30} aria-label="Category name" placeholder="e.g. Toys"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 p-2" />
        <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white">Add</button>
      </div>
      <p role="status" className="text-sm text-slate-500">{message}</p>
    </form>
  )
}