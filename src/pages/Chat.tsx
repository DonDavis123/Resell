import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { supabase } from '../lib/supabase'

const MAX_LENGTH = 500

type Message = { id: string; sender_id: string; message: string; created_at: string }

export default function Chat() {
  const { chatId = '' } = useParams()
  const navigate = useNavigate()
  const { key } = useLocation()
  const [messages, setMessages] = useState<Message[]>([])
  const [userId, setUserId] = useState<string>()
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)

  // key is "default" when the chat was the first page opened (e.g. from a notification)
  function goBack() {
    if (key === 'default') navigate('/chats')
    else navigate(-1)
  }

  // adds messages without repeating any, oldest first
  function add(incoming: Message[]) {
    setMessages((list) => {
      const byId = new Map([...list, ...incoming].map((m) => [m.id, m]))
      return [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at))
    })
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id))

    const channel = supabase
      .channel(`chat-${chatId}-${crypto.randomUUID()}`)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `chat_id=eq.${chatId}` },
        (payload) => add([payload.new as Message]))
      .subscribe()

    supabase.from('messages').select('id, sender_id, message, created_at')
      .eq('chat_id', chatId).order('created_at')
      .then(({ data }) => data && add(data))

    return () => { supabase.removeChannel(channel) }
  }, [chatId])

  useEffect(() => {
    bottom.current?.scrollIntoView()
  }, [messages])

  async function send(e: FormEvent) {
    e.preventDefault()
    const message = text.trim()
    if (!message || sending) return
    if (message.length > MAX_LENGTH) return alert(`Messages can be at most ${MAX_LENGTH} characters.`)

    setSending(true)
    const { data, error } = await supabase.from('messages')
      .insert({ chat_id: chatId, sender_id: userId, message })
      .select('id, sender_id, message, created_at').single()
    setSending(false)

    if (error) return alert('Message not sent. Check your connection.') // text stays in the box
    add([data])
    setText('')
  }

  return (
    <main className="mx-auto flex h-dvh max-w-2xl flex-col p-4">
      <button type="button" onClick={goBack} className="self-start text-teal-700">← Back</button>
      <ul aria-live="polite" className="flex-1 space-y-2 overflow-y-auto py-3">
        {messages.map((m) => (
          <li key={m.id} className={`w-fit max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 ${m.sender_id === userId ? 'ml-auto bg-teal-700 text-white' : 'bg-slate-100'}`}>
            {m.message}
          </li>
        ))}
        <div ref={bottom} />
      </ul>
      <form onSubmit={send} className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Message"
          maxLength={MAX_LENGTH} placeholder="Type a message"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 p-3" />
        <button type="submit" disabled={sending || !text.trim()}
          className="rounded-xl bg-teal-800 px-5 font-bold text-white disabled:opacity-50">Send</button>
      </form>
      {text.length > MAX_LENGTH - 50 && (
        <p className="pt-1 text-right text-xs text-slate-500">{text.length}/{MAX_LENGTH}</p>
      )}
    </main>
  )
}