"use client";

import { KikiMark } from "@/components/brand/kiki-mark";
import { usePushSubscription } from "./use-push-subscription";

export function NotificationSettings({ enabled, endpointHash, publicKey }: {
  enabled: boolean; endpointHash: string | null; publicKey: string | null;
}) {
  const push = usePushSubscription(enabled, endpointHash, publicKey);
  const canEnable = Boolean(publicKey && push.ready && push.supported && push.permission !== "denied");
  return (
    <section className="glass space-y-5 p-6" aria-labelledby="notification-title">
      <div className="flex items-start gap-3">
        <KikiMark className="h-11 w-11 shrink-0" />
        <div>
          <h2 id="notification-title" className="section-title">Pengingat Kiki</h2>
          <p className="mt-1 text-sm leading-6 text-muted">Sebentar saja untuk cek pengeluaran hari ini.</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Setiap hari, 12.00 WIB</p>
          <p className="mt-1 text-xs text-muted">{push.enabled ? "Aktif untuk akunmu" : "Pengingat belum aktif"}</p>
        </div>
        <button
          type="button" role="switch" aria-label="Pengingat harian" aria-checked={push.enabled}
          disabled={push.pending || (!push.enabled && !canEnable)}
          onClick={() => { void (push.enabled ? push.disable() : push.enable()); }}
          className={`relative h-8 w-14 shrink-0 rounded-full border border-line/15 transition-colors ${push.enabled ? "bg-accent" : "bg-line/15"}`}
        >
          <span className={`absolute left-1 top-1 h-6 w-6 rounded-full bg-canvas shadow-sm transition-transform ${push.enabled ? "translate-x-6" : "translate-x-0"}`} />
        </button>
      </div>
      {push.enabled && (
        <div className="space-y-3 border-t border-line/10 pt-4">
          <p className="text-sm leading-6 text-muted">
            {push.connected ? "Perangkat ini sudah terhubung." : "Perangkat ini belum terhubung. Izin diperlukan di setiap perangkat."}
          </p>
          <button type="button" className="secondary w-full" disabled={push.pending || (!push.connected && !canEnable)}
            onClick={() => { void (push.connected ? push.detach() : push.enable()); }}>
            {push.connected ? "Lepaskan perangkat ini" : "Aktifkan di perangkat ini"}
          </button>
        </div>
      )}
      {!publicKey ? (
        <p role="status" className="text-sm leading-6 text-muted">Layanan notifikasi sedang disiapkan.</p>
      ) : push.ready && !push.supported ? (
        <p role="status" className="text-sm leading-6 text-muted">Notifikasi belum didukung di browser ini. Di iPhone/iPad, tambahkan Jatahin ke Layar Utama dan buka dari sana.</p>
      ) : push.permission === "denied" ? (
        <p role="status" className="text-sm leading-6 text-muted">Izin notifikasi diblokir. Ubah izin Jatahin di pengaturan browser atau perangkat untuk mengaktifkannya.</p>
      ) : null}
      <p className="text-xs leading-6 text-muted">
        Pengingat dimulai setelah kamu mengizinkan notifikasi. Mematikan pengingat
        berlaku untuk semua perangkat akunmu. Pesan yang sudah dikirim mungkin
        masih muncul. Di iPhone/iPad, gunakan Jatahin dari Layar Utama.
      </p>
      {push.pending && <p role="status" className="text-sm text-muted">Menyimpan pengaturan…</p>}
      {push.result.message && <p role={push.result.status === "error" ? "alert" : "status"}
        className={`rounded-xl px-3 py-2 text-sm leading-6 ${push.result.status === "error" ? "bg-danger/10 text-danger" : "bg-accent/10 text-accent"}`}>
        {push.result.message}
      </p>}
    </section>
  );
}
