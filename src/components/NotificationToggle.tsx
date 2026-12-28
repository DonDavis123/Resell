import { useEffect, useState } from 'react'
import { disablePush, enablePush } from '../lib/push'

const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

// is this device currently subscribed?
async function isSubscribed() {
  if (!supported || Notification.permission !== 'granted') return false
  const registration = await navigator.serviceWorker.getRegistration()
  return Boolean(await registration?.pushManager.getSubscription())
}

export default function NotificationToggle() {
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    isSubscribed().then(setOn)
  }, [])

  async function toggle() {
    setBusy(true)
    setMessage('')
    try {
      if (on) await disablePush()
      else await enablePush()
    }  catch (e) {
      console.error(e)
      setMessage(`Failed: ${(e as { message?: string }).message ?? String(e)}`)
    }
    const now = await isSubscribed()
    setOn(now)
    if (!on && !now && Notification.permission === 'denied')
      setMessage('Notifications are blocked. Allow them in your browser or app settings.')
    setBusy(false)
  }

  if (!supported) return <p className="text-sm text-slate-500">Notifications are not supported on this device.</p>

  return (
    <div>
      <button type="button" onClick={toggle} disabled={busy} aria-pressed={on}
        className="w-full rounded-lg border border-teal-700 p-3 font-semibold text-teal-800 disabled:opacity-50">
        {busy ? 'Please wait...' : on ? 'Turn off notifications' : 'Turn on notifications'}
      </button>
      <p role="status" className="mt-1 text-sm text-slate-500">
        {message || (on ? 'Notifications are on.' : 'Notifications are off.')}
      </p>
    </div>
  )
}