"use client";

import { KikiMark } from "@/components/brand/kiki-mark";
import { Icon } from "@/components/ui/icon";
import { reminderMessage } from "@/domain/daily-reminder";
import { usePushSubscription } from "./use-push-subscription";

// Pratinjau memakai teks yang benar-benar dikirim, agar tidak berbeda.
const reminderText = reminderMessage("contoh");

export function NotificationSettings({ enabled, endpointHash, publicKey }: {
  enabled: boolean; endpointHash: string | null; publicKey: string | null;
}) {
  const push = usePushSubscription(enabled, endpointHash, publicKey);
  const canEnable = Boolean(publicKey && push.ready && push.supported && push.permission !== "denied");
  return (
    <section className="space-y-5" aria-label="Pengingat Kiki">
      <div className="glass space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold">Setiap hari, 12.00 WIB</p>
            <p className="mt-1 text-xs text-muted">{push.enabled ? "Aktif untuk akunmu" : "Pengingat belum aktif"}</p>
          </div>
          <button
            type="button" role="switch" aria-label="Pengingat harian" aria-checked={push.enabled}
            disabled={push.pending || (!push.enabled && !canEnable)}
            onClick={() => { void (push.enabled ? push.disable() : push.enable()); }}
            className="switch-key"
          >
            <span aria-hidden="true">
              {push.enabled && <Icon name="check" strokeWidth={3} className="h-4 w-4 text-accent" />}
            </span>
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
        {push.pending && <p role="status" className="text-sm text-muted">Menyimpan pengaturan…</p>}
        {push.result.message && <p role={push.result.status === "error" ? "alert" : "status"}
          className={`rounded-xl px-3 py-2 text-sm leading-6 ${push.result.status === "error" ? "bg-danger/10 text-danger" : "bg-accent/10 text-accent"}`}>
          {push.result.message}
        </p>}
      </div>
      <div>
        <h2 className="section-title mb-3">Contoh pengingatnya</h2>
        <div className="kiki-card !gap-3 !p-4">
          <KikiMark className="h-11 w-11 shrink-0" />
          <div className="min-w-0 text-sm">
            <p className="font-semibold">{reminderText.title}</p>
            <p className="mt-0.5 leading-6 text-muted">{reminderText.body}</p>
          </div>
        </div>
      </div>
      <p className="text-xs leading-6 text-muted">
        Pengingat dimulai setelah kamu mengizinkan notifikasi. Mematikan pengingat
        berlaku untuk semua perangkat akunmu. Pesan yang sudah dikirim mungkin
        masih muncul. Di iPhone/iPad, gunakan Jatahin dari Layar Utama.
      </p>
    </section>
  );
}
