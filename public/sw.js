// Shows reminders. It deliberately caches nothing.
self.addEventListener('push', (event) => {
  const { title = 'Taskiii', body = '', url = '/', key } = event.data?.json() ?? {}
  event.waitUntil(self.registration.showNotification(title, { body, tag: key, icon: '/icon-192.png', data: { url } }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL(event.notification.data?.url ?? '/', self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(([open]) =>
      open ? open.focus().then((c) => c.navigate(url)).catch(() => {}) : self.clients.openWindow(url),
    ),
  )
})
