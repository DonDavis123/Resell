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