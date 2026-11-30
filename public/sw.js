const CACHE_NAME = 'kassala-radio-shell-v3'
const APP_ROOT = new URL('./', self.registration.scope).toString()
const SHELL = [
  APP_ROOT,
  new URL('./manifest.webmanifest', APP_ROOT).toString(),
  new URL('./icons/radio-icon-192.png', APP_ROOT).toString(),
  new URL('./icons/radio-icon-512.png', APP_ROOT).toString(),
  new URL('./icons/radio-mark.svg', APP_ROOT).toString(),
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith('kassala-radio-') && key !== CACHE_NAME).map((key) => caches.delete(key)),
  )))
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || request.destination === 'audio' || request.url.includes('/api/')) return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => {
      if (response.ok) return response
      return caches.match(APP_ROOT).then((cached) => cached || response)
    }).catch(() => caches.match(APP_ROOT)))
    return
  }

  const isAppAsset = url.pathname.includes('/assets/') || url.pathname.includes('/icons/') || url.pathname.endsWith('/manifest.webmanifest')
  if (!isAppAsset) return
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone()
      void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
    }
    return response
  })))
})
