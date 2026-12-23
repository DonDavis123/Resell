import { supabase } from './supabase'

export async function enablePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window))
    return 'Notifications are not supported on this browser.'
  if ((await Notification.requestPermission()) !== 'granted') return 'Notifications are not allowed.'

  const worker = await navigator.serviceWorker.ready
  const subscription = (await worker.pushManager.getSubscription()) ??
    (await worker.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: import.meta.env.VITE_VAPID_PUBLIC_KEY,
    }))

  const { error } = await supabase.from('push_subscriptions')
    .upsert({ endpoint: subscription.endpoint, subscription: subscription.toJSON() })
  return error ? 'Could not turn on notifications.' : 'Notifications are on.'
}

export async function disablePush() {
  const worker = await navigator.serviceWorker?.getRegistration()
  const subscription = await worker?.pushManager?.getSubscription()
  if (!subscription) return
  await supabase.from('push_subscriptions').delete().eq('endpoint', subscription.endpoint)
  await subscription.unsubscribe()
}