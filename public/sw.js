self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let message;
  try { message = event.data?.json(); } catch { return; }
  if (!message || typeof message.title !== "string" || typeof message.body !== "string") return;
  event.waitUntil(self.registration.showNotification(message.title.slice(0, 100), {
    body: message.body.slice(0, 250),
    icon: "/icons/jatahin-192.png",
    badge: "/icons/jatahin-192.png",
    tag: typeof message.tag === "string" ? message.tag.slice(0, 64) : "jatahin-daily",
    renotify: false,
    data: { url: "/hari-ini" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL("/hari-ini", self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (new URL(client.url).origin === self.location.origin && "focus" in client) {
        await client.navigate(url);
        await client.focus();
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
