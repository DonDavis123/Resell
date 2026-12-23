import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'

type ChatRow = { id: string; seller_id: string; ads: { title: string } | null }

export default function Chats() {
  const [chats, setChats] = useState<ChatRow[]>([])
  const [userId, setUserId] = useState<string>()
  const [message, setMessage] = useState('Loading...')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id))
    // the security rules return only your own chats
    supabase.from('chats').select('id, seller_id, ads(title)')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) return setMessage('Could not load chats. Check your connection.')
        setChats(data as unknown as ChatRow[])
        setMessage(data.length ? '' : 'No chats yet.')
      })
  }, [])

  return (
    <main className="mx-auto max-w-md p-4">
      <Link to="/profile" className="text-teal-700">← Back</Link>
      <h1 className="mb-4 mt-2 text-2xl font-bold">My Chats</h1>
      {message && <p>{message}</p>}
      <ul className="space-y-3">
        {chats.map((chat) => (
          <li key={chat.id}>
            <Link to={`/chat/${chat.id}`} className="block rounded-lg border border-gray-300 p-3">
              <p className="font-semibold">{chat.ads?.title ?? 'Ad'}</p>
              <p className="text-sm text-gray-600">{chat.seller_id === userId ? 'From a buyer' : 'With the seller'}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}