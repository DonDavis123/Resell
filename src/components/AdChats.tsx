import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'

type Row = { id: string; messages: { message: string }[] }

export default function AdChats({ adId }: { adId: string }) {
  const [chats, setChats] = useState<Row[]>()

  useEffect(() => {
    supabase.from('chats')
      .select('id, messages(message, created_at)')
      .eq('ad_id', adId)
      .order('created_at', { referencedTable: 'messages', ascending: false })
      .limit(1, { referencedTable: 'messages' }) // latest message only
      .then(({ data }) => setChats(data ?? []))
  }, [adId])

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="mb-2 font-bold">Chats about this item ({chats?.length ?? 0})</h2>
      {chats?.length === 0 && <p className="text-sm">No messages yet.</p>}
      <ul className="space-y-2">
        {chats?.map((chat, i) => (
          <li key={chat.id}>
            <Link to={`/chat/${chat.id}`} className="block rounded-lg border p-3">
              <p className="font-semibold">Buyer {i + 1}</p>
              <p className="truncate text-sm text-slate-600">{chat.messages[0]?.message ?? 'No messages yet'}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}