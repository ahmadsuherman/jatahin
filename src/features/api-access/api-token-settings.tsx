"use client";

import { useState } from "react";
import { Feedback } from "@/components/ui/form-controls";
import { initialResult } from "@/lib/action-result";
import { useHydrated } from "@/lib/use-hydrated";
import { createApiTokenAction, revokeApiTokenAction, type ApiTokenResult } from "./actions";

type Confirm = "replace" | "revoke" | null;

const endpoints = [
  {
    title: "Ringkasan jatah",
    path: "/api/v1/summary",
    example: "/api/v1/summary",
    description: "Saldo, periode jatah aktif, alokasi per pengeluaran rutin, pengeluaran tambahan, total hari ini, dan 10 transaksi terbaru. Tanpa parameter.",
  },
  {
    title: "Daftar transaksi",
    path: "/api/v1/transactions",
    example: "/api/v1/transactions?since=2026-10-01&limit=50",
    description: "Transaksi dari semua periode, terbaru lebih dulu. Parameter opsional: since dan until (tanggal YYYY-MM-DD atau waktu ISO 8601), serta limit 1–200 (bawaan 50). Jika hasMore bernilai true, pakai nilai at transaksi terakhir sebagai until untuk halaman berikutnya.",
  },
] as const;

export function ApiTokenSettings({ prefix, createdAt }: { prefix: string | null; createdAt: string | null }) {
  const ready = useHydrated();
  const [result, setResult] = useState<ApiTokenResult>(initialResult);
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [token, setToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const active = Boolean(prefix);

  async function run(intent: "create" | "revoke") {
    if (pending) return;
    setPending(true);
    setCopied(false);
    try {
      const next = intent === "create"
        ? await createApiTokenAction({ intent })
        : await revokeApiTokenAction({ intent });
      setResult(next);
      if (next.status === "success") setToken(next.token ?? null);
    } catch {
      setResult({ status: "error", message: "Koneksi terputus. Coba lagi sebentar." });
    } finally {
      setPending(false);
      setConfirm(null);
    }
  }

  async function copy() {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
    } catch {
      setResult({ status: "error", message: "Belum bisa menyalin otomatis. Pilih teks token lalu salin manual." });
    }
  }

  const origin = ready ? window.location.origin : "https://jatahin.example";
  const disabled = pending || !ready;
  return (
    <section className="glass space-y-5 p-6" aria-labelledby="api-token-title">
      <div>
        <h2 id="api-token-title" className="section-title">Akses API (baca saja)</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Token khusus untuk membaca ringkasan jatah dan transaksi dari aplikasi lain.
          Token tidak bisa mengubah data dan tidak memakai password akunmu.
        </p>
      </div>
      <div className="rounded-xl border border-line/10 px-4 py-3 text-sm">
        {active ? (
          <>
            <p className="font-medium">Token aktif: <code className="font-mono">{prefix}…</code></p>
            {createdAt && (
              <p className="mt-1 text-xs text-muted">
                Dibuat {new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long", timeStyle: "short" }).format(new Date(createdAt))} WIB
              </p>
            )}
          </>
        ) : (
          <p className="text-muted">Belum ada token aktif.</p>
        )}
      </div>
      {token && (
        <div className="space-y-3 rounded-xl bg-accent/10 p-4">
          <p className="text-sm font-medium">Salin token sekarang. Token ini hanya ditampilkan sekali.</p>
          <code className="block break-all rounded-lg bg-canvas/70 px-3 py-2 font-mono text-xs" aria-label="Token API baru">{token}</code>
          <button type="button" className="secondary w-full" onClick={() => { void copy(); }}>
            {copied ? "Tersalin" : "Salin token"}
          </button>
        </div>
      )}
      {confirm ? (
        <div className="space-y-3 border-t border-line/10 pt-4">
          <p role="alert" className="text-sm leading-6">
            {confirm === "replace"
              ? "Token lama langsung tidak berlaku. Aplikasi yang masih memakainya perlu diperbarui."
              : "Semua akses API dengan token ini langsung berhenti."}
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={disabled}
              className={confirm === "revoke" ? "secondary border-danger/60 text-danger hover:border-danger hover:bg-danger/10" : "primary"}
              onClick={() => { void run(confirm === "replace" ? "create" : "revoke"); }}>
              {pending ? "Menyimpan…" : confirm === "replace" ? "Ya, ganti token" : "Ya, cabut token"}
            </button>
            <button type="button" className="secondary" disabled={pending} onClick={() => setConfirm(null)}>Batal</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {active ? (
            <>
              <button type="button" className="secondary" disabled={disabled} onClick={() => setConfirm("replace")}>Ganti token</button>
              <button type="button" disabled={disabled}
                className="secondary border-danger/60 text-danger hover:border-danger hover:bg-danger/10"
                onClick={() => setConfirm("revoke")}>Cabut token</button>
            </>
          ) : (
            <button type="button" className="primary" disabled={disabled} onClick={() => { void run("create"); }}>
              {pending ? "Menyimpan…" : "Buat token"}
            </button>
          )}
        </div>
      )}
      <Feedback result={result} />
      <details className="text-sm">
        <summary className="cursor-pointer font-medium">Cara memakai</summary>
        <div className="mt-3 space-y-5 text-xs leading-6 text-muted">
          <p>
            Kirim token di header <code className="font-mono">Authorization: Bearer …</code>.
            Hanya metode GET yang diterima. Waktu memakai zona WIB (+07:00).
          </p>
          {endpoints.map((endpoint) => (
            <div key={endpoint.path} className="space-y-2">
              <h3 className="text-sm font-semibold text-ink">{endpoint.title}</h3>
              <p><code className="font-mono text-accent">GET {endpoint.path}</code></p>
              <p>{endpoint.description}</p>
              <code className="block break-all rounded-lg bg-canvas/70 px-3 py-2 font-mono">
                curl -H &quot;Authorization: Bearer jth_…&quot; &quot;{origin}{endpoint.example}&quot;
              </code>
            </div>
          ))}
          <p>Simpan token seperti password. Jika bocor, segera ganti atau cabut.</p>
        </div>
      </details>
    </section>
  );
}
