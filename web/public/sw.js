// shortcut: no offline cache, the app needs the network for live status anyway.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('push', (e) => {
  const d = e.data ? e.data.json() : { title: 'Aula UGO', body: '' }
  e.waitUntil(self.registration.showNotification(d.title, {
    body: d.body, tag: d.tag, icon: '/android-chrome-192x192.png', badge: '/favicon-32x32.png',
  }))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const url = { reminder: '/calendario', ending: '/profilo' }[e.notification.tag] || '/'
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((cs) => {
    const c = cs.find((c) => 'focus' in c)
    return c ? c.navigate(url).then((c) => c && c.focus()) : self.clients.openWindow(url)
  }))
})
