import type { Metadata } from "next";
import AppLink from "@/components/ui/app-link";
import { privateRobots } from "@/lib/seo";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { authIsConfigured } from "@/lib/env";
import { googleSignIn } from "@/features/auth/actions";
import { Icon } from "@/components/ui/icon";
import { PageIntro } from "@/features/public/public-ui";
import { PublicShell } from "@/features/public/public-shell";
export const metadata: Metadata = {
  title: "Masuk",
  robots: { ...privateRobots, follow: true },
};
const facts = [
  ["shield", "Catatanmu pribadi dan hanya tampil di akunmu."],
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
          <form action={googleSignIn}>
            <input type="hidden" name="intent" value="google" />
            <button disabled={!configured} className="secondary google-key !min-h-14 w-full !gap-3 !font-semibold">
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22 12.2c0-.7-.1-1.4-.2-2.2H12v4.2h5.6c-.3 1.3-1 2.4-2.1 3.1v2.6h3.4c2-1.8 3.1-4.4 3.1-7.7Z"
                />
                <path
                  fill="#34A853"
                  d="M12 22c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1.9-3.5.9-2.7 0-5-1.8-5.8-4.3H2.7v2.7A10.4 10.4 0 0 0 12 22Z"
                />
                <path
                  fill="#FBBC05"
                  d="M6.2 13.5a6.4 6.4 0 0 1 0-3V7.8H2.7a10 10 0 0 0 0 8.4Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 6.2c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 2.7 7.8l3.5 2.7C7 8 9.3 6.2 12 6.2Z"
                />
              </svg>
              Masuk dengan Google
            </button>
          </form>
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
