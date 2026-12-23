/// <reference lib="webworker" />
import { precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

// tells TypeScript that `self` is a service worker, not a browser window
declare let self: ServiceWorkerGlobalScope

precacheAndRoute(self.__WB_MANIFEST) // save app files for offline use
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')))

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting() // for the update prompt
})

registerRoute(
  ({ url }) => url.pathname === '/share-target',
  async ({ request }) => {
    const form = await request.formData()
    const files = form.getAll('photos').filter((f): f is File => f instanceof File).slice(0, 5)

    await caches.delete('shared-photos') // clear any old ones
    const cache = await caches.open('shared-photos')
    await Promise.all(files.map((file, i) =>
      cache.put(`/shared/${i}`, new Response(file, { headers: { 'Content-Type': file.type } })),
    ))
    return Response.redirect('/new', 303) // open the New Ad form
  },
  'POST',
)

self.addEventListener('push', (event) => {
    let data: { title?: string; body?: string; url?: string }
  try {
    data = event.data?.json() ?? {}
  } catch {
    data = { body: event.data?.text() } // plain text message
  }

  event.waitUntil(self.registration.showNotification(data.title ?? 'ReSell', {
    body: data.body,
    icon: '/icons/icon-192.png',
    data: { url: data.url ?? '/chats' },
  }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(self.clients.openWindow(event.notification.data.url))
})