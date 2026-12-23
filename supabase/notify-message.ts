import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'npm:@supabase/supabase-js@2'

const env = (name: string) => Deno.env.get(name)!
webpush.setVapidDetails('mailto:team@example.com', env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'))
const supabase = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))

Deno.serve(async (req) => {
  if (req.headers.get('x-webhook-secret') !== env('WEBHOOK_SECRET'))
    return new Response('Unauthorized', { status: 401 })

  const { record } = await req.json() // the new message
  const { data: chat } = await supabase.from('chats')
    .select('buyer_id, seller_id').eq('id', record.chat_id).single()
  if (!chat) return new Response('Chat not found', { status: 404 })

  // notify the other person, using the sender's name
  const recipient = record.sender_id === chat.buyer_id ? chat.seller_id : chat.buyer_id
  const { data: sender } = await supabase.auth.admin.getUserById(record.sender_id)
  const payload = JSON.stringify({
    title: sender.user?.user_metadata.full_name ?? 'New message',
    body: record.message,
    url: `/chat/${record.chat_id}`,
  })

  const { data: subs } = await supabase.from('push_subscriptions')
    .select('endpoint, subscription').eq('user_id', recipient)

  await Promise.all((subs ?? []).map(async (s) => {
    try {
      await webpush.sendNotification(s.subscription, payload)
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode
      if (status === 404 || status === 410)
        await supabase.from('push_subscriptions').delete().eq('endpoint', s.endpoint) // expired
      else console.error(error)
    }
  }))

  return new Response('ok')
})