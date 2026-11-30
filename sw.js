const CACHE_NAME = 'kassala-radio-shell-v2'
const SHELL_ROOT = new URL('./', self.registration.scope).toString()
const APP_SHELL = [SHELL_ROOT, new URL('./manifest.webmanifest', SHELL_ROOT).toString(), new URL('./icons/radio-mark.svg', SHELL_ROOT).toString()]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))))
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || request.url.includes('/api/') || request.destination === 'audio') return
  event.respondWith(fetch(request).then((response) => {
    const copy = response.clone()
    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
    return response
  }).catch(() => caches.match(request).then((cached) => cached || caches.match(SHELL_ROOT))))
})
