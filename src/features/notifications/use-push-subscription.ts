"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { initialResult, type ActionResult } from "@/lib/action-result";
import { subscribePushAction, disablePushAction, detachPushAction } from "./actions";
import { decodePushKey, pushSupported, registerPushWorker, pushEndpointHash, pushKeyMatches } from "./push-browser";

export function usePushSubscription(initialEnabled: boolean, endpointHash: string | null, publicKey: string | null) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [connected, setConnected] = useState(false);
  const [ready, setReady] = useState(false);
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ActionResult>(initialResult);
  const busy = useRef(false);
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  useEffect(() => { setEnabled(initialEnabled); }, [initialEnabled]);
  useEffect(() => {
    let cancelled = false;
    const available = pushSupported();
    setSupported(available);
    setPermission("Notification" in window ? Notification.permission : "default");
    if (!available || !publicKey) { setReady(true); return; }
    async function prepare() {
      try {
        const worker = await registerPushWorker();
        const subscription = await worker.pushManager.getSubscription();
        const matches = Boolean(subscription && pushKeyMatches(subscription, publicKey!) &&
          endpointHash === await pushEndpointHash(subscription));
        if (cancelled) return;
        registration.current = worker;
        setConnected(matches && Notification.permission === "granted");
        if (endpointHash && (!matches || Notification.permission !== "granted")) {
          const detached = await detachPushAction({ intent: "detach" });
          if (detached.status === "success") router.refresh();
        }
      } catch {
        if (!cancelled) setResult({ status: "error", message: "Perangkat belum siap menerima notifikasi. Muat ulang untuk mencoba kembali." });
      } finally { if (!cancelled) setReady(true); }
    }
    void prepare();
    return () => { cancelled = true; };
  }, [endpointHash, publicKey, router]);

  async function enable() {
    if (busy.current || !publicKey || !supported) return;
    busy.current = true;
    setPending(true);
    let subscription: PushSubscription | null = null;
    let created = false;
    try {
      const permitted = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
      setPermission(permitted);
      if (permitted !== "granted") {
        setResult({ status: "error", message: permitted === "denied"
          ? "Izin notifikasi diblokir. Izinkan Jatahin melalui pengaturan browser atau perangkat."
          : "Izin belum diberikan. Pengingat belum diaktifkan di perangkat ini." });
        return;
      }
      const worker = registration.current ?? await registerPushWorker();
      registration.current = worker;
      subscription = await worker.pushManager.getSubscription();
      if (subscription && !pushKeyMatches(subscription, publicKey)) {
        await subscription.unsubscribe();
        subscription = null;
      }
      if (!subscription) {
        subscription = await worker.pushManager.subscribe({
          userVisibleOnly: true, applicationServerKey: decodePushKey(publicKey),
        });
        created = true;
      }
      const next = await subscribePushAction({ intent: "subscribe", subscription: subscription.toJSON() });
      setResult(next);
      if (next.status === "success") {
        setEnabled(true); setConnected(true); router.refresh();
      } else if (created) await subscription.unsubscribe();
    } catch {
      if (created && subscription) await subscription.unsubscribe().catch(() => false);
      setResult({ status: "error", message: "Belum berhasil mengaktifkan notifikasi. Periksa koneksi dan coba kembali." });
    } finally { busy.current = false; setPending(false); }
  }

  async function stop(allDevices: boolean) {
    if (busy.current) return;
    busy.current = true; setPending(true);
    try {
      const next = allDevices ? await disablePushAction({ intent: "disable" }) : await detachPushAction({ intent: "detach" });
      setResult(next);
      if (next.status === "success") {
        if (allDevices) setEnabled(false);
        setConnected(false);
        const subscription = await registration.current?.pushManager.getSubscription();
        await subscription?.unsubscribe().catch(() => false);
        router.refresh();
      }
    } catch { setResult({ status: "error", message: "Belum berhasil menyimpan. Periksa koneksi dan coba kembali." }); }
    finally { busy.current = false; setPending(false); }
  }
  return { enabled, connected, ready, supported, permission, pending, result, enable, disable: () => stop(true), detach: () => stop(false) };
}
