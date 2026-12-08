/* Notifications contain only stable IDs. Current account and record versions are checked by the application before any write. */
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', event => {
    const data = event.notification.data;
    if (data?.kind !== 'supplement') return;
    event.notification.close();
    event.waitUntil((async () => {
        const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        const client = clients.find(item => new URL(item.url).origin === self.location.origin);
        if (client) {
            await client.focus();
            client.postMessage({ ...data, type: 'atlas-supplement-reminder', action: ['taken', 'skipped', 'snoozed'].includes(event.action) ? event.action : '' });
        } else {
            // Opening a closed application shows the pending dose for explicit confirmation.
            await self.clients.openWindow('/#/supplements');
        }
    })());
});
