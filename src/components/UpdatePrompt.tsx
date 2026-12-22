/// <reference types="vite-plugin-pwa/react" />
import { useRegisterSW } from 'virtual:pwa-register/react'

export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null // nothing new, show nothing

  return (
    <div role="alert" className="fixed inset-x-4 bottom-4 z-50 flex items-center justify-between rounded-lg bg-gray-900 p-4 text-white">
      <span>A new version is available.</span>
      <button onClick={() => updateServiceWorker(true)} className="rounded bg-teal-600 px-3 py-2">
        Update now
      </button>
    </div>
  )
}