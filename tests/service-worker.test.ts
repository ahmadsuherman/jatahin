import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

test("service worker menampilkan pengingat, membatasi payload dan membuka Hari Ini di origin sendiri", async () => {
  type Event = { data?: { json(): unknown }; notification?: { close(): void }; waitUntil(promise: Promise<unknown>): void };
  const listeners = new Map<string, (event: Event) => void>();
  const shown: { title: string; options: { body: string; data: { url: string }; renotify: boolean } }[] = [];
  const urls: string[] = [];
  let focused = false, closed = false;
  const self = {
    location: { origin: "https://jatahin.example" },
    addEventListener: (name: string, callback: (event: Event) => void) => listeners.set(name, callback),
    skipWaiting: async () => undefined,
    registration: { showNotification: async (title: string, options: typeof shown[number]["options"]) => { shown.push({ title, options }); } },
    clients: {
      claim: async () => undefined,
      matchAll: async () => [{ url: "https://jatahin.example/profil", navigate: async (url: string) => { urls.push(url); }, focus: async () => { focused = true; } }],
      openWindow: async (url: string) => { urls.push(url); },
    },
  };
  runInNewContext(readFileSync("public/sw.js", "utf8"), { self, URL });
  assert.equal(listeners.has("fetch"), false);
  const waits: Promise<unknown>[] = [];
  listeners.get("push")!({ data: { json: () => ({ title: "Kiki", body: "x".repeat(500), url: "https://evil.invalid", tag: "daily" }) }, waitUntil: (promise) => waits.push(promise) });
  await Promise.all(waits);
  assert.equal(shown.length, 1);
  assert.equal(shown[0].title, "Kiki");
  assert.equal(shown[0].options.body.length, 250);
  assert.equal(shown[0].options.data.url, "/hari-ini");
  assert.equal(shown[0].options.renotify, false);
  listeners.get("push")!({ data: { json: () => ({ body: "invalid" }) }, waitUntil: (promise) => waits.push(promise) });
  listeners.get("push")!({ data: { json: () => { throw new Error("BadJSON"); } }, waitUntil: (promise) => waits.push(promise) });
  assert.equal(shown.length, 1);
  listeners.get("notificationclick")!({ notification: { close: () => { closed = true; } }, waitUntil: (promise) => waits.push(promise) });
  await Promise.all(waits);
  assert.deepEqual(urls, ["https://jatahin.example/hari-ini"]);
  assert.equal(focused, true);
  assert.equal(closed, true);
});
