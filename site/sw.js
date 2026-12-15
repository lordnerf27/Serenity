// Replaces the retired web app's service worker (D46). Browsers that visited the old app still
// run its offline copy, which keeps showing the old screens; on its next update check the browser
// fetches this file instead. It deletes every cache the old app stored, unregisters itself, and
// reloads any open tab so it shows the notice page.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) await caches.delete(key);
      await self.registration.unregister();
      for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url);
    })(),
  );
});
