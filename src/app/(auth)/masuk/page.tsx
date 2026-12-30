import type { Metadata } from "next";
import AppLink from "@/components/ui/app-link";
import { privateRobots } from "@/lib/seo";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { authIsConfigured } from "@/lib/env";
import { GoogleButton } from "@/features/auth/google-button";
import { Icon } from "@/components/ui/icon";
import { PageIntro } from "@/features/public/public-ui";
import { PublicShell } from "@/features/public/public-shell";
export const metadata: Metadata = {
  title: "Masuk",
  robots: { ...privateRobots, follow: true },
};
const facts = [
  ["shield", "Catatanmu pribadi. Hanya tabungan bersama yang terlihat oleh anggotanya."],
  ["wallet", "Tidak terhubung ke rekening bank dan tidak memindahkan uang."],
  ["device", "Buka dari ponsel mana pun dengan akun yang sama."],
] as const;
export const dynamic = "force-dynamic";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const configured = authIsConfigured();
  // Arahkan ke Beranda hanya jika akunnya masih ada. Cookie sesi untuk akun
  // yang sudah dihapus akan membuat /masuk dan /beranda saling mengalihkan.
  const userId = configured ? (await auth())?.user.id : undefined;
  if (userId && (await db.user.findUnique({ where: { id: userId }, select: { id: true } })))
    redirect("/beranda");
  const { error } = await searchParams;
  return (
    <PublicShell>
      <div className="space-y-5">
        <PageIntro eyebrow="Sedikit lebih teratur, setiap hari" title="Hari ini cukup. Besok tetap aman.">
          <p>Dari uang yang kamu punya, beri setiap rupiah tempatnya. Kiki menemanimu: satu centang, satu suap.</p>
        </PageIntro>
        <section className="glass p-6">
          <h2 className="text-2xl font-semibold tracking-tight">Mulai dari jatahmu.</h2>
          <p className="mb-5 mt-2 text-sm leading-6 text-muted">
            Cukup akun Google, tanpa password baru.
          </p>
          <GoogleButton disabled={!configured} />
          {(!configured || error) && (
            <p role={error ? "alert" : "status"} className={`mt-4 rounded-xl px-3 py-2 text-sm leading-6 ${error ? "bg-danger/10 text-danger" : "bg-amber/10 text-muted"}`}>
              {configured
                ? "Belum berhasil masuk. Silakan coba kembali."
                : "Masuk belum tersedia. Silakan coba lagi nanti."}
            </p>
          )}
          <ul className="mt-6 space-y-3 border-t border-line/10 pt-5 text-sm leading-6 text-muted">
            {facts.map(([icon, text]) => (
              <li key={text} className="flex items-start gap-3"><Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-accent" />{text}</li>
            ))}
          </ul>
          <AppLink href="/kebijakan-privasi" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-accent underline underline-offset-4">
            Baca Kebijakan Privasi
          </AppLink>
        </section>
      </div>
    </PublicShell>
  );
}
