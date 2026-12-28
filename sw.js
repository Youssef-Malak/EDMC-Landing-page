self.addEventListener('push', e => { const d = e.data.json();
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, tag: d.tag, icon: 'icon-192.png', silent: !d.sound, dir: 'rtl', lang: 'ar' })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow('./#reminders')); });
